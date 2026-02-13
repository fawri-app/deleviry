import { initializeDebug, logger } from './debugHelpers';

let environmentInitialized = false;

export function setupEnvironment() {
  // Only run once to prevent duplicate event listeners
  if (environmentInitialized) {
    return process.env.NODE_ENV === 'development';
  }
  
  environmentInitialized = true;
  const isDevelopment = process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost';
  
  // Set environment class on body
  if (!document.body.className) {
    document.body.className = isDevelopment ? 'development' : 'production';
  }
  
  // Initialize debug utilities only in development
  if (isDevelopment) {
    try {
      initializeDebug();
      console.log('🚀 FAWRI - Development Mode');
    } catch (e) {
      // Silently fail if debug init fails
    }
  } else {
    console.log('🚀 FAWRI ©KAWAMLEH');
  }
  
  return isDevelopment;
}