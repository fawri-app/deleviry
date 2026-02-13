/**
 * Centralized Error Handler for FAWRI App
 * Provides utilities for graceful error handling
 */

export interface ErrorHandlerOptions {
  silent?: boolean;
  showToast?: boolean;
  fallback?: any;
  context?: string;
}

/**
 * Patterns for errors that should be silently handled
 */
const SILENT_ERROR_PATTERNS = [
  'clipboard',
  'notallowederror',
  'timeout',
  'timed out',
  'failed to fetch',
  'network error',
  'oauth callback',
  'geolocation',
  'permission denied',
  'aborted',
  'cancelled'
];

/**
 * Check if an error should be silently handled
 */
export function shouldBeSilent(error: any): boolean {
  const message = (typeof error === 'string' ? error : error?.message || '').toLowerCase();
  return SILENT_ERROR_PATTERNS.some(pattern => message.includes(pattern));
}

/**
 * Safely execute an async function with error handling
 */
export async function safeAsync<T>(
  fn: () => Promise<T>,
  options: ErrorHandlerOptions = {}
): Promise<T | null> {
  try {
    return await fn();
  } catch (error) {
    if (!options.silent && !shouldBeSilent(error)) {
      console.error(`${options.context || 'Error'}:`, error);
    }
    return options.fallback !== undefined ? options.fallback : null;
  }
}

/**
 * Safely execute a synchronous function with error handling
 */
export function safeSync<T>(
  fn: () => T,
  options: ErrorHandlerOptions = {}
): T | null {
  try {
    return fn();
  } catch (error) {
    if (!options.silent && !shouldBeSilent(error)) {
      console.error(`${options.context || 'Error'}:`, error);
    }
    return options.fallback !== undefined ? options.fallback : null;
  }
}

/**
 * Wrap a function to prevent promise rejection warnings
 */
export function wrapAsync<T extends (...args: any[]) => Promise<any>>(
  fn: T
): (...args: Parameters<T>) => Promise<void> {
  return async (...args: Parameters<T>) => {
    try {
      await fn(...args);
    } catch (error) {
      if (!shouldBeSilent(error)) {
        console.log('Async operation failed:', error);
      }
    }
  };
}

/**
 * Create a safe event handler
 */
export function safeEventHandler<T extends Event>(
  handler: (event: T) => void | Promise<void>
): (event: T) => void {
  return (event: T) => {
    try {
      const result = handler(event);
      if (result instanceof Promise) {
        result.catch(error => {
          if (!shouldBeSilent(error)) {
            console.log('Event handler error:', error);
          }
        });
      }
    } catch (error) {
      if (!shouldBeSilent(error)) {
        console.log('Event handler error:', error);
      }
    }
  };
}

/**
 * Retry an async operation with exponential backoff
 */
export async function retryAsync<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    initialDelay?: number;
    maxDelay?: number;
    onRetry?: (attempt: number, error: any) => void;
  } = {}
): Promise<T> {
  const {
    maxRetries = 3,
    initialDelay = 1000,
    maxDelay = 10000,
    onRetry
  } = options;

  let lastError: any;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      if (attempt < maxRetries) {
        const delay = Math.min(initialDelay * Math.pow(2, attempt), maxDelay);
        if (onRetry) {
          onRetry(attempt + 1, error);
        }
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
}

/**
 * Create a timeout promise
 */
export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  timeoutMessage = 'Operation timed out'
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs)
    )
  ]);
}

/**
 * Debounce async operations
 */
export function debounceAsync<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  delayMs: number
): (...args: Parameters<T>) => Promise<ReturnType<T>> {
  let timeoutId: NodeJS.Timeout | null = null;
  let pendingPromise: Promise<ReturnType<T>> | null = null;

  return (...args: Parameters<T>): Promise<ReturnType<T>> => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    if (!pendingPromise) {
      pendingPromise = new Promise((resolve, reject) => {
        timeoutId = setTimeout(async () => {
          try {
            const result = await fn(...args);
            resolve(result);
          } catch (error) {
            reject(error);
          } finally {
            pendingPromise = null;
            timeoutId = null;
          }
        }, delayMs);
      });
    }

    return pendingPromise;
  };
}

/**
 * Log error with context
 */
export function logError(
  error: any,
  context?: string,
  additionalData?: Record<string, any>
): void {
  if (shouldBeSilent(error)) {
    return;
  }

  const errorMessage = typeof error === 'string' ? error : error?.message || 'Unknown error';
  const errorStack = error?.stack;

  console.error(
    `[FAWRI Error]${context ? ` ${context}` : ''}:`,
    errorMessage,
    errorStack ? `\nStack: ${errorStack}` : '',
    additionalData ? `\nData:` : '',
    additionalData || ''
  );
}

export default {
  safeAsync,
  safeSync,
  wrapAsync,
  safeEventHandler,
  retryAsync,
  withTimeout,
  debounceAsync,
  logError,
  shouldBeSilent
};
