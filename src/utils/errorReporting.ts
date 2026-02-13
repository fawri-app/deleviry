import { toast } from 'sonner@2.0.3';

// Error types for better categorization
export enum ErrorType {
  AUTHENTICATION = 'auth',
  NETWORK = 'network',
  VALIDATION = 'validation',
  PAYMENT = 'payment',
  LOCATION = 'location',
  API = 'api',
  UI = 'ui',
  CRITICAL = 'critical',
  WARNING = 'warning',
  INFO = 'info'
}

export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export interface ErrorReport {
  id: string;
  timestamp: number;
  type: ErrorType;
  severity: ErrorSeverity;
  message: string;
  stack?: string;
  userAgent: string;
  url: string;
  userId?: string;
  userType?: 'customer' | 'driver' | 'merchant';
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

export interface DeveloperReport {
  id: string;
  timestamp: number;
  errorCount: number;
  uniqueErrors: number;
  criticalErrors: number;
  userCount: number;
  topErrors: {
    message: string;
    count: number;
    lastOccurred: number;
  }[];
  performanceMetrics: {
    averageLoadTime: number;
    errorRate: number;
    userSatisfaction: number;
  };
  systemHealth: {
    apiStatus: 'healthy' | 'degraded' | 'down';
    databaseStatus: 'healthy' | 'degraded' | 'down';
    errorTrend: 'increasing' | 'stable' | 'decreasing';
  };
}

class ErrorReportingService {
  private errors: ErrorReport[] = [];
  private sessionId: string;
  private maxErrors = 1000; // Keep last 1000 errors
  private reportingEndpoint = 'https://wdffiuyfjtnrmkmvpsfj.supabase.co/functions/v1/make-server-a7c3985e/error-reports';
  private batchSize = 10;
  private reportingInterval = 30000; // 30 seconds
  private pendingReports: ErrorReport[] = [];

  constructor() {
    this.sessionId = this.generateSessionId();
    this.initializeErrorHandlers();
    this.startPeriodicReporting();
    
    // Clean up old errors periodically
    setInterval(() => this.cleanupOldErrors(), 300000); // 5 minutes
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private initializeErrorHandlers(): void {
    // Global JavaScript error handler
    window.addEventListener('error', (event) => {
      try {
        this.captureError({
          type: ErrorType.CRITICAL,
          severity: ErrorSeverity.HIGH,
          message: event.message || 'Unknown error occurred',
          stack: event.error?.stack || '',
          contextData: {
            filename: event.filename || '',
            lineno: event.lineno || 0,
            colno: event.colno || 0
          }
        });
      } catch (e) {
        console.error('Failed to capture global error:', e);
      }
    });

    // Unhandled Promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
      try {
        const reason = event.reason;
        const message = typeof reason === 'string' ? reason : (reason?.message || 'Unknown rejection');
        
        // Skip non-critical errors
        const skipPatterns = [
          'Clipboard API',
          'NotAllowedError',
          'OAuth callback',
          'timeout',
          'timed out',
          'Failed to fetch'
        ];
        
        const shouldSkip = skipPatterns.some(pattern => 
          message.toLowerCase().includes(pattern.toLowerCase())
        );
        
        if (shouldSkip) {
          event.preventDefault();
          return;
        }
        
        this.captureError({
          type: ErrorType.CRITICAL,
          severity: ErrorSeverity.HIGH,
          message: `Unhandled Promise Rejection: ${message}`,
          stack: reason?.stack || '',
          contextData: {
            reason: String(reason || 'Unknown')
          }
        });
      } catch (e) {
        // Silently fail
      }
    });

    // React Error Boundary integration
    this.setupReactErrorBoundary();
  }

  private setupReactErrorBoundary(): void {
    // This will be used by React Error Boundary components
    (window as any).__FAWRI_ERROR_REPORTER__ = this.captureError.bind(this);
  }

  public captureError(errorData: Partial<ErrorReport>): void {
    try {
      const report: ErrorReport = {
        id: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
        type: errorData.type || ErrorType.CRITICAL,
        severity: errorData.severity || ErrorSeverity.MEDIUM,
        message: errorData.message || 'Unknown error occurred',
        stack: errorData.stack,
        userAgent: navigator.userAgent,
        url: window.location.href,
        userId: this.getCurrentUserId(),
        userType: this.getCurrentUserType(),
        sessionId: this.sessionId,
        language: this.getCurrentLanguage(),
        deviceInfo: this.getDeviceInfo(),
        contextData: errorData.contextData,
        reproductionSteps: errorData.reproductionSteps
      };

      this.errors.push(report);
      this.pendingReports.push(report);

      // Show user-friendly message for critical errors
      if (report.severity === ErrorSeverity.CRITICAL || report.severity === ErrorSeverity.HIGH) {
        this.showUserNotification(report);
      }

      // Auto-report critical errors immediately
      if (report.severity === ErrorSeverity.CRITICAL) {
        this.sendImmediateReport(report);
      }

      // Developer console logging
      if (process.env.NODE_ENV === 'development') {
        console.group(`🚨 FAWRI Error [${report.severity.toUpperCase()}]`);
        console.error('Message:', report.message);
        console.error('Type:', report.type);
        console.error('Stack:', report.stack);
        console.error('Context:', report.contextData);
        console.groupEnd();
      }

    } catch (e) {
      console.error('Failed to capture error:', e);
    }
  }

  private getCurrentUserId(): string | undefined {
    try {
      // Try to get user ID from localStorage or session
      return localStorage.getItem('fawri_user_id') || undefined;
    } catch {
      return undefined;
    }
  }

  private getCurrentUserType(): 'customer' | 'driver' | 'merchant' | undefined {
    try {
      return localStorage.getItem('fawri_user_type') as any || undefined;
    } catch {
      return undefined;
    }
  }

  private getCurrentLanguage(): string {
    try {
      return localStorage.getItem('fawri_language') || navigator.language || 'en';
    } catch {
      return 'en';
    }
  }

  private getDeviceInfo() {
    return {
      platform: navigator.platform || 'unknown',
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      online: navigator.onLine,
      memory: (navigator as any).deviceMemory
    };
  }

  private showUserNotification(report: ErrorReport): void {
    const language = this.getCurrentLanguage();
    
    let message = '';
    switch (language) {
      case 'ar':
        message = report.severity === ErrorSeverity.CRITICAL 
          ? 'حدث خطأ غير متوقع. سيتم إرسال تقرير للمطور.'
          : 'حدث خطأ. يرجى المحاولة مرة أخرى.';
        break;
      case 'he':
        message = report.severity === ErrorSeverity.CRITICAL
          ? 'אירעה שגיאה לא צפויה. דוח יישלח למפתח.'
          : 'אירעה שגיאה. אנא נסה שוב.';
        break;
      default:
        message = report.severity === ErrorSeverity.CRITICAL
          ? 'An unexpected error occurred. A report will be sent to the developer.'
          : 'An error occurred. Please try again.';
    }

    toast.error(message, {
      description: report.severity === ErrorSeverity.CRITICAL 
        ? `Error ID: ${report.id.split('_')[1]}` 
        : undefined,
      duration: report.severity === ErrorSeverity.CRITICAL ? 8000 : 4000
    });
  }

  private async sendImmediateReport(report: ErrorReport): Promise<void> {
    try {
      await this.sendToServer([report]);
    } catch (e) {
      // Silently fail for immediate reports too
      console.debug('[FAWRI Debug]: Immediate error report failed (non-critical)');
    }
  }

  private startPeriodicReporting(): void {
    // Increase interval to reduce load
    setInterval(() => {
      this.sendPendingReports().catch(() => {
        // Silently fail
      });
    }, 60000); // Every 60 seconds instead of 30
  }

  private async sendPendingReports(): Promise<void> {
    if (this.pendingReports.length === 0) return;

    try {
      const batch = this.pendingReports.splice(0, this.batchSize);
      await this.sendToServer(batch);
    } catch (e) {
      // Silently fail - don't put reports back to prevent infinite loops
      console.debug('[FAWRI Debug]: Batch error report failed (non-critical)');
    }
  }

  private async sendToServer(reports: ErrorReport[]): Promise<void> {
    try {
      // Add timeout to prevent hanging - reduced to 2 seconds
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const response = await fetch(this.reportingEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndkZmZpdXlmanRucm1rbXZwc2ZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY3NDc0ODAsImV4cCI6MjA3MjMyMzQ4MH0.9UnJ7ptCbkf5IMoj4o2hZwJjWBj9RpFHdIuFAfoWFyU`,
          'X-FAWRI-Session': this.sessionId
        },
        body: JSON.stringify({
          reports,
          metadata: {
            timestamp: Date.now(),
            sessionId: this.sessionId
          }
        }),
        signal: controller.signal,
        keepalive: false // Don't keep connection alive
      });

      clearTimeout(timeoutId);

      // Silently succeed or fail
      if (!response.ok) {
        console.debug('[FAWRI Debug]: Error report sent with status:', response.status);
      }
    } catch (e) {
      // Completely silent - error reporting should NEVER impact app performance
    }
  }

  private storeFailedReports(reports: ErrorReport[]): void {
    try {
      const stored = JSON.parse(localStorage.getItem('fawri_failed_reports') || '[]');
      const combined = [...stored, ...reports].slice(-50); // Keep only last 50
      localStorage.setItem('fawri_failed_reports', JSON.stringify(combined));
    } catch (e) {
      console.error('Failed to store failed reports:', e);
    }
  }

  private cleanupOldErrors(): void {
    const cutoff = Date.now() - (24 * 60 * 60 * 1000); // 24 hours
    this.errors = this.errors.filter(error => error.timestamp > cutoff);
    
    if (this.errors.length > this.maxErrors) {
      this.errors = this.errors.slice(-this.maxErrors);
    }
  }

  // Public methods for manual error reporting
  public reportUserAction(action: string, success: boolean, contextData?: any): void {
    if (!success) {
      this.captureError({
        type: ErrorType.UI,
        severity: ErrorSeverity.LOW,
        message: `User action failed: ${action}`,
        contextData: {
          action,
          ...contextData
        }
      });
    }
  }

  public reportAPIError(endpoint: string, status: number, message: string): void {
    this.captureError({
      type: ErrorType.API,
      severity: status >= 500 ? ErrorSeverity.HIGH : ErrorSeverity.MEDIUM,
      message: `API Error: ${endpoint} - ${status} - ${message}`,
      contextData: {
        endpoint,
        status,
        response: message
      }
    });
  }

  public reportNetworkError(message: string): void {
    this.captureError({
      type: ErrorType.NETWORK,
      severity: ErrorSeverity.MEDIUM,
      message: `Network Error: ${message}`,
      contextData: {
        online: navigator.onLine,
        connectionType: (navigator as any).connection?.effectiveType
      }
    });
  }

  public reportPaymentError(message: string, contextData?: any): void {
    this.captureError({
      type: ErrorType.PAYMENT,
      severity: ErrorSeverity.HIGH,
      message: `Payment Error: ${message}`,
      contextData
    });
  }

  public reportLocationError(message: string): void {
    this.captureError({
      type: ErrorType.LOCATION,
      severity: ErrorSeverity.MEDIUM,
      message: `Location Error: ${message}`,
      contextData: {
        geolocationAvailable: 'geolocation' in navigator,
        permissions: navigator.permissions ? 'available' : 'not available'
      }
    });
  }

  // Get analytics for developer dashboard
  public getErrorAnalytics(): DeveloperReport {
    const now = Date.now();
    const last24h = this.errors.filter(e => now - e.timestamp < 24 * 60 * 60 * 1000);
    const criticalErrors = last24h.filter(e => e.severity === ErrorSeverity.CRITICAL);
    
    // Count unique errors by message
    const errorCounts = new Map<string, number>();
    const lastOccurred = new Map<string, number>();
    
    last24h.forEach(error => {
      const key = error.message;
      errorCounts.set(key, (errorCounts.get(key) || 0) + 1);
      const current = lastOccurred.get(key) || 0;
      if (error.timestamp > current) {
        lastOccurred.set(key, error.timestamp);
      }
    });

    const topErrors = Array.from(errorCounts.entries())
      .map(([message, count]) => ({
        message,
        count,
        lastOccurred: lastOccurred.get(message) || 0
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const uniqueUsers = new Set(last24h.map(e => e.userId).filter(Boolean)).size;

    return {
      id: `report_${now}`,
      timestamp: now,
      errorCount: last24h.length,
      uniqueErrors: errorCounts.size,
      criticalErrors: criticalErrors.length,
      userCount: uniqueUsers,
      topErrors,
      performanceMetrics: {
        averageLoadTime: this.calculateAverageLoadTime(),
        errorRate: last24h.length / Math.max(uniqueUsers, 1),
        userSatisfaction: this.calculateUserSatisfaction()
      },
      systemHealth: {
        apiStatus: this.getAPIStatus(),
        databaseStatus: this.getDatabaseStatus(),
        errorTrend: this.getErrorTrend()
      }
    };
  }

  private calculateAverageLoadTime(): number {
    try {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return Math.round(navigation.loadEventEnd - navigation.navigationStart);
    } catch {
      return 0;
    }
  }

  private calculateUserSatisfaction(): number {
    // Simple calculation based on error frequency
    const recentErrors = this.errors.filter(e => Date.now() - e.timestamp < 60 * 60 * 1000); // Last hour
    const criticalCount = recentErrors.filter(e => e.severity === ErrorSeverity.CRITICAL).length;
    
    if (criticalCount > 5) return 20; // Very poor
    if (criticalCount > 2) return 50; // Poor
    if (recentErrors.length > 10) return 70; // Fair
    if (recentErrors.length > 5) return 85; // Good
    return 95; // Excellent
  }

  private getAPIStatus(): 'healthy' | 'degraded' | 'down' {
    const apiErrors = this.errors.filter(e => 
      e.type === ErrorType.API && 
      Date.now() - e.timestamp < 10 * 60 * 1000 // Last 10 minutes
    );
    
    if (apiErrors.length > 10) return 'down';
    if (apiErrors.length > 3) return 'degraded';
    return 'healthy';
  }

  private getDatabaseStatus(): 'healthy' | 'degraded' | 'down' {
    // Simplified - in real app this would check actual DB connectivity
    return 'healthy';
  }

  private getErrorTrend(): 'increasing' | 'stable' | 'decreasing' {
    const now = Date.now();
    const lastHour = this.errors.filter(e => now - e.timestamp < 60 * 60 * 1000);
    const previousHour = this.errors.filter(e => 
      now - e.timestamp >= 60 * 60 * 1000 && 
      now - e.timestamp < 2 * 60 * 60 * 1000
    );
    
    if (lastHour.length > previousHour.length * 1.2) return 'increasing';
    if (lastHour.length < previousHour.length * 0.8) return 'decreasing';
    return 'stable';
  }

  public getAllErrors(): ErrorReport[] {
    return [...this.errors];
  }

  public clearErrors(): void {
    this.errors = [];
    this.pendingReports = [];
  }
}

// Create global instance
export const errorReporter = new ErrorReportingService();

// Helper functions for easy use
export const reportError = (message: string, type: ErrorType = ErrorType.CRITICAL, severity: ErrorSeverity = ErrorSeverity.MEDIUM, contextData?: any) => {
  errorReporter.captureError({
    type,
    severity,
    message,
    contextData
  });
};

export const reportAPIError = (endpoint: string, status: number, message: string) => {
  errorReporter.reportAPIError(endpoint, status, message);
};

export const reportNetworkError = (message: string) => {
  errorReporter.reportNetworkError(message);
};

export const reportPaymentError = (message: string, contextData?: any) => {
  errorReporter.reportPaymentError(message, contextData);
};

export const reportLocationError = (message: string) => {
  errorReporter.reportLocationError(message);
};

export const reportUserAction = (action: string, success: boolean, contextData?: any) => {
  errorReporter.reportUserAction(action, success, contextData);
};

// React Error Boundary component
export class FawriErrorBoundary extends Error {
  constructor(message: string, public componentStack?: string) {
    super(message);
    this.name = 'FawriErrorBoundary';
  }
}

// Global error handler setup
export const initializeErrorReporting = () => {
  // Only log in development mode
  if (process.env.NODE_ENV === 'development') {
    console.log('🚀 FAWRI Error Reporting System initialized');
    console.log('📊 Error reports will be sent to developer dashboard');
  }
  
  // Don't report initialization as an error - it's just informational
  // and we don't want to spam the error reporting system
};