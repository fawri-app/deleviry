import React, { Component, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, MessageSquare, Bug } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { FawriLogo } from './FawriLogo';
import { errorReporter, ErrorType, ErrorSeverity } from '../utils/errorReporting';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
  errorId?: string;
}

export class FawriErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('🚨 React Error Boundary caught an error:', error, errorInfo);

    // Generate unique error ID
    const errorId = `react_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Report to our error system
    errorReporter.captureError({
      type: ErrorType.CRITICAL,
      severity: ErrorSeverity.CRITICAL,
      message: `React Error Boundary: ${error.message}`,
      stack: error.stack,
      contextData: {
        componentStack: errorInfo.componentStack,
        errorBoundary: true,
        errorName: error.name,
        props: this.props
      },
      reproductionSteps: [
        'User interaction triggered React error',
        'Component failed to render',
        'Error boundary caught the error'
      ]
    });

    this.setState({ 
      error, 
      errorInfo,
      errorId
    });

    // Call optional error handler
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  handleReportBug = () => {
    const subject = encodeURIComponent(`Bug Report - Error ID: ${this.state.errorId}`);
    const body = encodeURIComponent(`
Error Details:
- Error ID: ${this.state.errorId}
- Message: ${this.state.error?.message}
- Stack: ${this.state.error?.stack}
- Component Stack: ${this.state.errorInfo?.componentStack}
- URL: ${window.location.href}
- Time: ${new Date().toISOString()}
- User Agent: ${navigator.userAgent}

Please describe what you were doing when this error occurred:


    `);
    
    const mailtoLink = `mailto:developer@fawri.app?subject=${subject}&body=${body}`;
    window.open(mailtoLink);
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-900/10 to-black flex items-center justify-center p-4">
          {/* Animated Background */}
          <div className="fixed inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-red-500/20 via-orange-500/15 to-yellow-500/10 rounded-full blur-3xl animate-float"></div>
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-red-500/15 via-purple-500/20 to-indigo-500/10 rounded-full blur-3xl animate-float animation-delay-2000"></div>
          </div>

          <Card className="glass-dark border-red-500/30 max-w-2xl w-full">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="relative">
                  <div className="absolute -inset-4 bg-gradient-to-r from-red-500 to-orange-500 rounded-full blur-lg opacity-50 animate-pulse"></div>
                  <div className="relative bg-red-500/20 p-4 rounded-full">
                    <AlertTriangle className="w-12 h-12 text-red-400" />
                  </div>
                </div>
              </div>
              
              <div className="flex justify-center mb-4">
                <FawriLogo size="lg" />
              </div>

              <CardTitle className="text-white text-2xl mb-2">
                🚨 حدث خطأ غير متوقع
              </CardTitle>
              <p className="text-gray-400">
                عذراً، واجه التطبيق مشكلة تقنية. تم إرسال تقرير تلقائي للمطور.
              </p>
            </CardHeader>

            <CardContent className="space-y-6">
              
              {/* Error ID */}
              <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-600">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-white font-medium mb-1">معرف الخطأ</h4>
                    <p className="text-gray-400 text-sm font-mono">{this.state.errorId}</p>
                  </div>
                  <Bug className="w-6 h-6 text-red-400" />
                </div>
              </div>

              {/* Error Details (for development) */}
              {process.env.NODE_ENV === 'development' && (
                <details className="bg-gray-800/50 p-4 rounded-lg border border-gray-600">
                  <summary className="text-white cursor-pointer font-medium mb-2">
                    تفاصيل الخطأ (للمطورين)
                  </summary>
                  <div className="space-y-2 text-sm">
                    <div>
                      <strong className="text-red-400">Message:</strong>
                      <pre className="text-gray-300 mt-1 whitespace-pre-wrap bg-gray-900 p-2 rounded text-xs overflow-x-auto">
                        {this.state.error?.message}
                      </pre>
                    </div>
                    <div>
                      <strong className="text-red-400">Stack:</strong>
                      <pre className="text-gray-300 mt-1 whitespace-pre-wrap bg-gray-900 p-2 rounded text-xs overflow-x-auto max-h-32">
                        {this.state.error?.stack}
                      </pre>
                    </div>
                    <div>
                      <strong className="text-red-400">Component Stack:</strong>
                      <pre className="text-gray-300 mt-1 whitespace-pre-wrap bg-gray-900 p-2 rounded text-xs overflow-x-auto max-h-32">
                        {this.state.errorInfo?.componentStack}
                      </pre>
                    </div>
                  </div>
                </details>
              )}

              {/* User Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  onClick={this.handleReload}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  إعادة تحميل
                </Button>
                
                <Button
                  onClick={this.handleGoHome}
                  variant="outline"
                  className="border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  <Home className="w-4 h-4 mr-2" />
                  الصفحة الرئيسية
                </Button>
                
                <Button
                  onClick={this.handleReportBug}
                  variant="outline"
                  className="border-orange-500 text-orange-400 hover:bg-orange-500/20"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  إبلاغ عن المشكلة
                </Button>
              </div>

              {/* Help Text */}
              <div className="text-center">
                <p className="text-gray-500 text-sm">
                  إذا استمرت المشكلة، يرجى التواصل مع فريق الدعم الفني
                </p>
                <p className="text-gray-500 text-xs mt-2">
                  © 2025 فوري FAWRI | تطوير <span className="text-orange-400">©KAWAMLEH</span>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

// HOC for easy wrapping
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: ReactNode
) {
  return function WrappedComponent(props: P) {
    return (
      <FawriErrorBoundary fallback={fallback}>
        <Component {...props} />
      </FawriErrorBoundary>
    );
  };
}

// Hook for manual error reporting
export function useErrorHandler() {
  return React.useCallback((error: Error, errorInfo?: any) => {
    errorReporter.captureError({
      type: ErrorType.CRITICAL,
      severity: ErrorSeverity.HIGH,
      message: error.message,
      stack: error.stack,
      contextData: errorInfo
    });
  }, []);
}