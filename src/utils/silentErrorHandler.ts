/**
 * Silent Error Handler for FAWRI App
 * Handles expected errors gracefully without cluttering the console
 */

// List of error messages that should be silently handled
const SILENT_ERROR_PATTERNS = [
  'Geolocation has been disabled',
  'User denied geolocation',
  'Location access permission denied',
  'Failed to fetch',
  'Failed to send error reports',
  'network error',
  'CORS',
  'AbortError',
  'Clipboard API has been blocked',
  'Failed to execute \'writeText\' on \'Clipboard\'',
  'NotAllowedError',
  'timeout',
  'timed out',
  'OAuth callback'
];

/**
 * Check if an error should be silently handled
 */
export function shouldSilenceError(error: Error | string): boolean {
  const errorMessage = typeof error === 'string' ? error : error.message || '';
  
  return SILENT_ERROR_PATTERNS.some(pattern => 
    errorMessage.toLowerCase().includes(pattern.toLowerCase())
  );
}

/**
 * Handle error with appropriate logging level
 */
export function handleError(error: Error | string, context?: string): void {
  if (shouldSilenceError(error)) {
    // Silently ignore expected errors
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[Silent] ${context || 'Error'}:`, error);
    }
    return;
  }
  
  // Log other errors normally
  console.error(`[FAWRI Error] ${context || 'Error'}:`, error);
}

/**
 * Wrap async function with silent error handling
 */
export function wrapWithSilentHandler<T>(
  fn: () => Promise<T>,
  fallback?: T
): Promise<T> {
  return fn().catch((error) => {
    handleError(error);
    if (fallback !== undefined) {
      return fallback;
    }
    throw error;
  });
}

/**
 * Initialize global error handlers
 */
export function initializeSilentErrorHandlers(): void {
  // Override console.warn for specific patterns
  const originalWarn = console.warn;
  console.warn = (...args: any[]) => {
    const message = args.join(' ');
    
    // Silence location-related warnings
    if (
      message.includes('Location') ||
      message.includes('Geolocation') ||
      message.includes('permission denied')
    ) {
      if (process.env.NODE_ENV === 'development') {
        console.debug('[Silenced Warning]:', ...args);
      }
      return;
    }
    
    // Call original warn for other messages
    originalWarn.apply(console, args);
  };

  // Override console.error for network errors
  const originalError = console.error;
  console.error = (...args: any[]) => {
    const message = args.join(' ');
    
    // Silence network errors that are expected
    if (
      message.includes('Failed to fetch') ||
      message.includes('NetworkError') ||
      message.includes('Failed to send error reports') ||
      message.includes('Clipboard API') ||
      message.includes('NotAllowedError') ||
      message.includes('OAuth callback') ||
      message.includes('timed out')
    ) {
      if (process.env.NODE_ENV === 'development') {
        console.debug('[Silenced Error]:', ...args);
      }
      return;
    }
    
    // Call original error for other messages
    originalError.apply(console, args);
  };
  
  // Handle unhandled promise rejections silently for expected errors
  window.addEventListener('unhandledrejection', (event) => {
    const error = event.reason;
    const message = typeof error === 'string' ? error : (error?.message || '');
    
    // Silence expected promise rejections
    if (shouldSilenceError(message)) {
      event.preventDefault();
      if (process.env.NODE_ENV === 'development') {
        console.debug('[Silenced Promise Rejection]:', error);
      }
    }
  });
}
