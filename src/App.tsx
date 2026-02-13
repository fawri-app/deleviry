import { useEffect } from 'react';
import { LanguageProvider } from './components/LanguageContext';
import { ThemeProvider } from './components/ThemeProvider';
import { SecurityProvider } from './components/SecurityProvider';
import { AppRouter } from './components/AppRouter';
import { FawriErrorBoundary } from './components/FawriErrorBoundary';
import { useAppNavigation } from './hooks/useAppNavigation';
import { setupEnvironment } from './utils/environment';
import { initializeErrorReporting, errorReporter, reportError, ErrorType, ErrorSeverity } from './utils/errorReporting';
import { initializeSilentErrorHandlers } from './utils/silentErrorHandler';
import { projectId } from './utils/supabase/info';
import { authHelpers } from './utils/supabase/client';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';

export default function App() {
  const navigation = useAppNavigation();

  // Handle OAuth callback on app load
  useEffect(() => {
    const handleOAuthCallback = async () => {
      try {
        // Check if this is an OAuth callback
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const searchParams = new URLSearchParams(window.location.search);
        
        if (hashParams.get('access_token') || searchParams.get('code')) {
          try {
            const result = await authHelpers.handleOAuthCallback();
            
            if (result && result.session) {
              toast.success(
                result.userType === 'customer' ? 'مرحباً بك في فوري!' :
                result.userType === 'driver' ? 'مرحباً بك أيها السائق!' :
                'مرحباً بك أيها التاجر!'
              );
              
              // Set user type in navigation
              navigation.setUserType(result.userType as any);
              
              // Clear URL parameters
              window.history.replaceState({}, document.title, window.location.pathname);
            }
          } catch (error) {
            // Silently handle OAuth errors - user can try again
            console.log('OAuth callback handled:', error);
          }
        }
      } catch (error) {
        // Silently handle any unexpected errors
        console.log('OAuth callback check failed:', error);
      }
    };
    
    // Execute async
    handleOAuthCallback().catch(() => {
      // Silently catch any promise rejections
    });
  }, []);

  // Setup environment and error reporting on app load - ONCE ONLY
  useEffect(() => {
    let isMounted = true;
    
    const initializeApp = async () => {
      try {
        // Initialize silent error handlers first
        initializeSilentErrorHandlers();
        
        // Initialize environment
        setupEnvironment();
        
        // Initialize error reporting system
        initializeErrorReporting();
        
        // Set viewport for better mobile support (only once)
        if (!document.querySelector('meta[name="viewport"]')) {
          const meta = document.createElement('meta');
          meta.name = 'viewport';
          meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
          document.head.appendChild(meta);
        }
        
        // Add touch-action for better mobile interaction
        if (isMounted) {
          document.body.style.touchAction = 'manipulation';
        }

        // Only log in development mode
        if (process.env.NODE_ENV === 'development' && isMounted) {
          console.log('✅ FAWRI App initialized successfully');
        }

      } catch (error) {
        if (isMounted) {
          console.log('App initialization completed with minor issues');
        }
      }
    };

    initializeApp();
    
    return () => {
      isMounted = false;
    };
  }, []); // Run once only

  // Handle user analytics separately - non-blocking
  useEffect(() => {
    if (!navigation.userType) return;
    
    const userId = `user_${Date.now()}`;
    try {
      localStorage.setItem('fawri_user_type', navigation.userType);
      localStorage.setItem('fawri_user_id', userId);
    } catch (e) {
      // Silently fail
    }
    
    // Send analytics after a delay - completely non-blocking
    const analyticsTimeout = setTimeout(() => {
      const controller = new AbortController();
      const abortTimeout = setTimeout(() => controller.abort(), 1000);

      fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a7c3985e/register-user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userType: navigation.userType,
          userData: {
            userId,
            timestamp: Date.now()
          }
        }),
        signal: controller.signal
      }).finally(() => {
        clearTimeout(abortTimeout);
      }).catch(() => {
        // Silently ignore all errors
      });
    }, 3000); // Delay analytics to not block app

    return () => {
      clearTimeout(analyticsTimeout);
    };
  }, [navigation.userType]);

  return (
    <FawriErrorBoundary>
      <SecurityProvider>
        <ThemeProvider>
          <LanguageProvider>
            {/* Main App Container - Unified responsive wrapper */}
            <div className="fawri-app-container min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-gray-900 via-black to-gray-900">
              {/* Main Content Wrapper */}
              <main className="fawri-main-content relative z-10 w-full min-h-screen">
                <AppRouter 
                  currentView={navigation.currentView}
                  userType={navigation.userType}
                  selectedStoreId={navigation.selectedStoreId}
                  chatData={navigation.chatData}
                  handlers={navigation}
                />
              </main>
              
              {/* Toast Notifications */}
              <Toaster 
                position="top-center"
                richColors
                theme="dark"
                className="fawri-toaster z-50"
                toastOptions={{
                  className: 'fawri-toast glass-dark border border-primary/20 rounded-xl',
                  duration: 4000,
                  style: {
                    background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95) 0%, rgba(26, 26, 46, 0.98) 100%)',
                    backdropFilter: 'blur(25px)',
                    border: '1px solid rgba(99, 102, 241, 0.25)',
                    color: '#f1f5f9',
                  },
                }}
              />
              
              {/* Developer Attribution - Ultra Modern Design 2025 */}
              <div className="fixed bottom-4 left-4 sm:left-6 z-40 group">
                <div className="glass-dark px-4 py-2 sm:px-5 sm:py-2.5 rounded-full border border-primary/30 hover:border-primary/60 transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-primary/30">
                  <div className="flex items-center gap-2.5">
                    <div className="relative">
                      <div className="w-2.5 h-2.5 bg-gradient-to-r from-primary to-purple-500 rounded-full animate-pulse"></div>
                      <div className="absolute inset-0 w-2.5 h-2.5 bg-gradient-to-r from-primary to-purple-500 rounded-full animate-ping opacity-75"></div>
                    </div>
                    <span className="text-xs sm:text-sm font-bold bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent tracking-wide">
                      ©KAWAMLEH
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </LanguageProvider>
        </ThemeProvider>
      </SecurityProvider>
    </FawriErrorBoundary>
  );
}