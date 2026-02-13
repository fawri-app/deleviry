// Advanced Error Handler for FAWRI Developer Dashboard
// This handles all error reports from the frontend and processes them

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface ErrorReport {
  id: string;
  timestamp: number;
  type: string;
  severity: string;
  message: string;
  stack?: string;
  userAgent: string;
  url: string;
  userId?: string;
  userType?: string;
  sessionId: string;
  language: string;
  deviceInfo: {
    platform: string;
    viewport: string;
    online: boolean;
    memory?: number;
  };
  contextData?: Record<string, any>;
  reproductionSteps?: string[];
}

interface ProcessedError {
  id: string;
  originalReport: ErrorReport;
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  affectedUsers: number;
  frequency: number;
  lastOccurred: number;
  firstOccurred: number;
  status: 'new' | 'investigating' | 'resolved' | 'ignored';
  solution?: string;
  tags: string[];
}

class ErrorProcessor {
  private supabase;
  private errorDatabase: Map<string, ProcessedError> = new Map();
  private errorPatterns: Map<string, number> = new Map();

  constructor() {
    this.supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
    
    this.loadExistingErrors();
  }

  async loadExistingErrors() {
    try {
      // In a real implementation, load from database
      console.log('Loading existing errors from database...');
    } catch (error) {
      console.error('Failed to load existing errors:', error);
    }
  }

  async processErrorReports(reports: ErrorReport[]): Promise<void> {
    for (const report of reports) {
      await this.processIndividualError(report);
    }
    
    await this.updateAnalytics();
    await this.checkForCriticalPatterns();
  }

  private async processIndividualError(report: ErrorReport): Promise<void> {
    try {
      // Generate error fingerprint for grouping similar errors
      const fingerprint = this.generateErrorFingerprint(report);
      
      let processedError = this.errorDatabase.get(fingerprint);
      
      if (processedError) {
        // Update existing error
        processedError.frequency += 1;
        processedError.lastOccurred = report.timestamp;
        processedError.affectedUsers = this.countUniqueUsers(fingerprint);
      } else {
        // Create new processed error
        processedError = {
          id: fingerprint,
          originalReport: report,
          severity: this.calculateSeverity(report),
          category: this.categorizeError(report),
          affectedUsers: 1,
          frequency: 1,
          lastOccurred: report.timestamp,
          firstOccurred: report.timestamp,
          status: 'new',
          tags: this.generateTags(report)
        };
      }
      
      this.errorDatabase.set(fingerprint, processedError);
      
      // Store in database
      await this.storeErrorReport(report, processedError);
      
      // Send immediate alerts for critical errors
      if (processedError.severity === 'critical') {
        await this.sendCriticalAlert(processedError);
      }
      
    } catch (error) {
      console.error('Failed to process individual error:', error);
    }
  }

  private generateErrorFingerprint(report: ErrorReport): string {
    // Create a unique fingerprint for grouping similar errors
    const key = `${report.type}_${report.message}_${this.extractStackSignature(report.stack)}`;
    return btoa(key).replace(/[^a-zA-Z0-9]/g, '').substring(0, 16);
  }

  private extractStackSignature(stack?: string): string {
    if (!stack) return 'no-stack';
    
    // Extract meaningful parts of stack trace
    const lines = stack.split('\n').slice(0, 3); // First 3 lines
    return lines.join('|').replace(/:\d+:\d+/g, ''); // Remove line numbers
  }

  private calculateSeverity(report: ErrorReport): 'critical' | 'high' | 'medium' | 'low' {
    // Enhanced severity calculation
    if (report.severity === 'critical' || 
        report.message.toLowerCase().includes('crash') ||
        report.message.toLowerCase().includes('fatal') ||
        report.type === 'critical') {
      return 'critical';
    }
    
    if (report.severity === 'high' || 
        report.type === 'payment' ||
        report.type === 'authentication' ||
        report.message.toLowerCase().includes('security')) {
      return 'high';
    }
    
    if (report.severity === 'medium' || 
        report.type === 'api' ||
        report.type === 'network') {
      return 'medium';
    }
    
    return 'low';
  }

  private categorizeError(report: ErrorReport): string {
    const categories = {
      'frontend': ['ui', 'react', 'component'],
      'backend': ['api', 'server', 'database'],
      'network': ['network', 'connection', 'timeout'],
      'payment': ['payment', 'transaction', 'billing'],
      'auth': ['authentication', 'login', 'permission'],
      'location': ['location', 'gps', 'geolocation'],
      'performance': ['memory', 'slow', 'performance']
    };

    for (const [category, keywords] of Object.entries(categories)) {
      if (keywords.some(keyword => 
        report.message.toLowerCase().includes(keyword) || 
        report.type.toLowerCase().includes(keyword)
      )) {
        return category;
      }
    }
    
    return 'general';
  }

  private generateTags(report: ErrorReport): string[] {
    const tags: string[] = [];
    
    // Device tags
    if (report.deviceInfo.viewport) {
      const [width] = report.deviceInfo.viewport.split('x').map(Number);
      if (width < 768) tags.push('mobile');
      else if (width < 1024) tags.push('tablet');
      else tags.push('desktop');
    }
    
    // Platform tags
    if (report.userAgent.toLowerCase().includes('ios')) tags.push('ios');
    if (report.userAgent.toLowerCase().includes('android')) tags.push('android');
    if (report.userAgent.toLowerCase().includes('chrome')) tags.push('chrome');
    if (report.userAgent.toLowerCase().includes('safari')) tags.push('safari');
    if (report.userAgent.toLowerCase().includes('firefox')) tags.push('firefox');
    
    // User type tags
    if (report.userType) tags.push(`user-${report.userType}`);
    
    // Language tags
    if (report.language) tags.push(`lang-${report.language}`);
    
    return tags;
  }

  private countUniqueUsers(fingerprint: string): number {
    // In a real implementation, query database for unique users with this error
    return Math.floor(Math.random() * 10) + 1;
  }

  private async storeErrorReport(report: ErrorReport, processed: ProcessedError): Promise<void> {
    try {
      // Store raw error report
      const { error: rawError } = await this.supabase
        .from('error_reports_raw')
        .upsert({
          id: report.id,
          timestamp: new Date(report.timestamp).toISOString(),
          type: report.type,
          severity: report.severity,
          message: report.message,
          stack: report.stack,
          user_agent: report.userAgent,
          url: report.url,
          user_id: report.userId,
          user_type: report.userType,
          session_id: report.sessionId,
          language: report.language,
          device_info: report.deviceInfo,
          context_data: report.contextData,
          reproduction_steps: report.reproductionSteps
        });

      if (rawError) {
        console.error('Failed to store raw error:', rawError);
      }

      // Store processed error summary
      const { error: processedError } = await this.supabase
        .from('error_reports_processed')
        .upsert({
          id: processed.id,
          severity: processed.severity,
          category: processed.category,
          affected_users: processed.affectedUsers,
          frequency: processed.frequency,
          last_occurred: new Date(processed.lastOccurred).toISOString(),
          first_occurred: new Date(processed.firstOccurred).toISOString(),
          status: processed.status,
          tags: processed.tags,
          sample_report_id: report.id
        });

      if (processedError) {
        console.error('Failed to store processed error:', processedError);
      }

    } catch (error) {
      console.error('Database storage failed:', error);
    }
  }

  private async sendCriticalAlert(error: ProcessedError): Promise<void> {
    try {
      console.log(`🚨 CRITICAL ERROR ALERT: ${error.originalReport.message}`);
      
      // In a real implementation, send notifications via:
      // - Email
      // - SMS
      // - Slack
      // - Discord
      // - Push notifications
      
      const alertData = {
        error_id: error.id,
        severity: error.severity,
        message: error.originalReport.message,
        affected_users: error.affectedUsers,
        frequency: error.frequency,
        timestamp: new Date().toISOString(),
        alert_type: 'critical_error'
      };

      // Store alert
      await this.supabase
        .from('developer_alerts')
        .insert(alertData);

    } catch (error) {
      console.error('Failed to send critical alert:', error);
    }
  }

  private async updateAnalytics(): Promise<void> {
    try {
      const now = new Date();
      const analytics = {
        timestamp: now.toISOString(),
        total_errors: this.errorDatabase.size,
        critical_errors: Array.from(this.errorDatabase.values())
          .filter(e => e.severity === 'critical').length,
        new_errors_today: Array.from(this.errorDatabase.values())
          .filter(e => e.firstOccurred > Date.now() - 24 * 60 * 60 * 1000).length,
        top_error_categories: this.getTopCategories(),
        error_trend: this.calculateErrorTrend(),
        system_health_score: this.calculateSystemHealth()
      };

      await this.supabase
        .from('error_analytics')
        .insert(analytics);

    } catch (error) {
      console.error('Failed to update analytics:', error);
    }
  }

  private getTopCategories(): Record<string, number> {
    const categories: Record<string, number> = {};
    
    for (const error of this.errorDatabase.values()) {
      categories[error.category] = (categories[error.category] || 0) + error.frequency;
    }
    
    return Object.fromEntries(
      Object.entries(categories)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
    );
  }

  private calculateErrorTrend(): 'increasing' | 'stable' | 'decreasing' {
    const now = Date.now();
    const lastHour = Array.from(this.errorDatabase.values())
      .filter(e => e.lastOccurred > now - 60 * 60 * 1000).length;
    const previousHour = Array.from(this.errorDatabase.values())
      .filter(e => e.lastOccurred > now - 2 * 60 * 60 * 1000 && 
                   e.lastOccurred <= now - 60 * 60 * 1000).length;

    if (lastHour > previousHour * 1.2) return 'increasing';
    if (lastHour < previousHour * 0.8) return 'decreasing';
    return 'stable';
  }

  private calculateSystemHealth(): number {
    const criticalCount = Array.from(this.errorDatabase.values())
      .filter(e => e.severity === 'critical').length;
    const highCount = Array.from(this.errorDatabase.values())
      .filter(e => e.severity === 'high').length;
    
    let health = 100;
    health -= criticalCount * 15; // Critical errors heavily impact health
    health -= highCount * 5;      // High errors moderately impact health
    
    return Math.max(0, Math.min(100, health));
  }

  private async checkForCriticalPatterns(): Promise<void> {
    try {
      // Check for error spikes
      const recentErrors = Array.from(this.errorDatabase.values())
        .filter(e => e.lastOccurred > Date.now() - 10 * 60 * 1000); // Last 10 minutes
      
      if (recentErrors.length > 50) {
        await this.sendCriticalAlert({
          id: 'error_spike',
          originalReport: {
            message: `Error spike detected: ${recentErrors.length} errors in 10 minutes`,
            timestamp: Date.now()
          } as ErrorReport,
          severity: 'critical',
          category: 'system',
          affectedUsers: new Set(recentErrors.map(e => e.originalReport.userId)).size,
          frequency: recentErrors.length,
          lastOccurred: Date.now(),
          firstOccurred: Math.min(...recentErrors.map(e => e.firstOccurred)),
          status: 'new',
          tags: ['spike', 'system-alert']
        });
      }

      // Check for new critical errors affecting many users
      const newCriticalErrors = Array.from(this.errorDatabase.values())
        .filter(e => 
          e.severity === 'critical' && 
          e.affectedUsers > 5 && 
          e.firstOccurred > Date.now() - 60 * 60 * 1000 // Last hour
        );

      for (const error of newCriticalErrors) {
        await this.sendCriticalAlert(error);
      }

    } catch (error) {
      console.error('Failed to check for critical patterns:', error);
    }
  }

  async getErrorSummary(): Promise<any> {
    const errors = Array.from(this.errorDatabase.values());
    
    return {
      totalErrors: errors.length,
      criticalErrors: errors.filter(e => e.severity === 'critical').length,
      highErrors: errors.filter(e => e.severity === 'high').length,
      mediumErrors: errors.filter(e => e.severity === 'medium').length,
      lowErrors: errors.filter(e => e.severity === 'low').length,
      topCategories: this.getTopCategories(),
      recentErrors: errors
        .sort((a, b) => b.lastOccurred - a.lastOccurred)
        .slice(0, 50)
    };
  }

  async getDetailedError(errorId: string): Promise<ProcessedError | null> {
    return this.errorDatabase.get(errorId) || null;
  }
}

// Export singleton instance
export const errorProcessor = new ErrorProcessor();