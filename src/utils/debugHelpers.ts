// Debug utilities for FAWRI app development

interface LogLevel {
  ERROR: 'error';
  WARN: 'warn';
  INFO: 'info';
  DEBUG: 'debug';
}

const LOG_LEVELS: LogLevel = {
  ERROR: 'error',
  WARN: 'warn',
  INFO: 'info',
  DEBUG: 'debug'
};

// Check if we're in development mode
export const isDevelopment = (): boolean => {
  return process.env.NODE_ENV === 'development' || 
         window.location.hostname === 'localhost' ||
         window.location.hostname === '127.0.0.1' ||
         window.location.port !== '';
};

// Enhanced logging with prefixes - optimized for performance
export const logger = {
  error: (message: string, data?: any) => {
    if (isDevelopment()) {
      console.error(`🚨 [FAWRI]: ${message}`, data);
    }
  },
  
  warn: (message: string, data?: any) => {
    // Only show in development
    if (isDevelopment()) {
      console.warn(`⚠️ [FAWRI]: ${message}`, data);
    }
  },
  
  info: (message: string, data?: any) => {
    if (isDevelopment()) {
      console.info(`ℹ️ [FAWRI]: ${message}`, data);
    }
  },
  
  debug: (message: string, data?: any) => {
    if (isDevelopment()) {
      console.debug(`🔍 [FAWRI]: ${message}`, data);
    }
  },
  
  location: (message: string, data?: any) => {
    if (isDevelopment()) {
      console.log(`📍 [LOCATION]: ${message}`, data);
    }
  }
};

// Performance monitoring
export const performance = {
  start: (label: string): void => {
    if (isDevelopment()) {
      console.time(`⏱️ [FAWRI PERF]: ${label}`);
    }
  },
  
  end: (label: string): void => {
    if (isDevelopment()) {
      console.timeEnd(`⏱️ [FAWRI PERF]: ${label}`);
    }
  },
  
  mark: (label: string): void => {
    if (isDevelopment() && window.performance && window.performance.mark) {
      window.performance.mark(`FAWRI_${label}`);
    }
  }
};

// Error tracking for production
export const trackError = (error: Error, context?: string): void => {
  logger.error(`Error in ${context || 'unknown context'}:`, {
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString()
  });
  
  // In production, you might want to send this to an error tracking service
  if (!isDevelopment()) {
    // Example: Send to error tracking service
    // errorTrackingService.track(error, context);
  }
};

// Network debugging
export const debugNetwork = {
  logRequest: (url: string, options?: any): void => {
    logger.debug(`🌐 Network request to: ${url}`, options);
  },
  
  logResponse: (url: string, status: number, data?: any): void => {
    const statusIcon = status < 300 ? '✅' : status < 400 ? '⚠️' : '❌';
    logger.debug(`${statusIcon} Response from ${url} (${status})`, data);
  },
  
  logError: (url: string, error: any): void => {
    logger.error(`❌ Network error for ${url}`, error);
  }
};

// Component lifecycle debugging
export const debugComponent = {
  mount: (componentName: string): void => {
    logger.debug(`🔄 Component mounted: ${componentName}`);
  },
  
  unmount: (componentName: string): void => {
    logger.debug(`💥 Component unmounted: ${componentName}`);
  },
  
  update: (componentName: string, props?: any): void => {
    logger.debug(`🔄 Component updated: ${componentName}`, props);
  },
  
  error: (componentName: string, error: Error): void => {
    logger.error(`💥 Component error in ${componentName}:`, error);
    trackError(error, `Component: ${componentName}`);
  }
};

// Browser environment debugging
export const debugEnvironment = (): void => {
  if (!isDevelopment()) return;
  
  logger.info('🔧 Environment Debug Info', {
    userAgent: navigator.userAgent,
    language: navigator.language,
    platform: navigator.platform,
    cookieEnabled: navigator.cookieEnabled,
    geolocationSupported: !!navigator.geolocation,
    onlineStatus: navigator.onLine,
    screen: {
      width: screen.width,
      height: screen.height,
      colorDepth: screen.colorDepth
    },
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight
    },
    url: window.location.href,
    timestamp: new Date().toISOString()
  });
};

// Initialize debug environment on app start
export const initializeDebug = (): void => {
  if (isDevelopment()) {
    logger.info('🚀 FAWRI Debug Mode Initialized');
    debugEnvironment();
    
    // Add development indicator to DOM
    const indicator = document.createElement('div');
    indicator.className = 'dev-indicator';
    indicator.textContent = 'DEV MODE';
    indicator.style.position = 'fixed';
    indicator.style.bottom = '1rem';
    indicator.style.left = '1rem';
    indicator.style.zIndex = '9999';
    indicator.style.background = 'rgba(255, 107, 53, 0.9)';
    indicator.style.color = 'white';
    indicator.style.padding = '0.5rem 1rem';
    indicator.style.borderRadius = '9999px';
    indicator.style.fontSize = '0.75rem';
    indicator.style.fontWeight = 'bold';
    document.body.appendChild(indicator);
  }
};

// Clean up debug indicators
export const cleanupDebug = (): void => {
  const indicator = document.querySelector('.dev-indicator');
  if (indicator) {
    indicator.remove();
  }
};

export default logger;