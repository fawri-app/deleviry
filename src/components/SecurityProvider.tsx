import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Shield, AlertTriangle, Lock, Eye } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { Button } from './ui/button';

interface SecurityContextType {
  isSecure: boolean;
  threats: string[];
  blockSuspiciousActivity: (activity: string) => void;
}

const SecurityContext = createContext<SecurityContextType | undefined>(undefined);

interface SecurityProviderProps {
  children: ReactNode;
}

// Check if we're in development mode
const isDevelopment = process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost';

export function SecurityProvider({ children }: SecurityProviderProps) {
  const [isSecure, setIsSecure] = useState(true);
  const [threats, setThreats] = useState<string[]>([]);
  const [devToolsOpen, setDevToolsOpen] = useState(false);
  const [lastActivity, setLastActivity] = useState(Date.now());
  const [suspiciousAttempts, setSuspiciousAttempts] = useState(0);
  const [showDevToolsWarning, setShowDevToolsWarning] = useState(false);

  // Enhanced DevTools Detection (Less aggressive)
  useEffect(() => {
    let devToolsCheckCount = 0;
    const maxDevToolsChecks = 3;

    const detectDevTools = () => {
      // Skip in development mode
      if (isDevelopment) return;

      const widthThreshold = window.outerWidth - window.innerWidth > 200;
      const heightThreshold = window.outerHeight - window.innerHeight > 200;
      
      if (widthThreshold || heightThreshold) {
        devToolsCheckCount++;
        if (devToolsCheckCount >= maxDevToolsChecks) {
          setShowDevToolsWarning(true);
          // Don't block completely, just warn
        }
      } else {
        devToolsCheckCount = Math.max(0, devToolsCheckCount - 1);
        setShowDevToolsWarning(false);
      }
    };

    // Right-click protection (more lenient)
    const preventRightClick = (e: MouseEvent) => {
      // Only prevent on sensitive elements
      const target = e.target as HTMLElement;
      if (target.closest('.protected-content') && !isDevelopment) {
        e.preventDefault();
        blockSuspiciousActivity('محاولة النقر بالزر الأيمن على محتوى محمي');
      }
    };

    // Key combination protection (production only)
    const preventKeyboardShortcuts = (e: KeyboardEvent) => {
      if (isDevelopment) return;

      // Only block the most critical shortcuts
      if (
        e.keyCode === 123 || // F12
        (e.ctrlKey && e.shiftKey && e.keyCode === 73) // Ctrl+Shift+I
      ) {
        e.preventDefault();
        blockSuspiciousActivity('محاولة استخدام اختصار محظور');
      }
    };

    // Copy protection (only for marked content)
    const preventCopy = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.no-copy') && !isDevelopment) {
        e.preventDefault();
        blockSuspiciousActivity('محاولة نسخ محتوى محمي');
      }
    };

    // Activity monitoring
    const trackActivity = () => {
      setLastActivity(Date.now());
    };

    // Reduced frequency checks
    const devToolsInterval = setInterval(detectDevTools, 3000); // Every 3 seconds instead of 1

    // Event listeners (conditional based on environment)
    if (!isDevelopment) {
      document.addEventListener('contextmenu', preventRightClick);
      document.addEventListener('keydown', preventKeyboardShortcuts);
      document.addEventListener('copy', preventCopy);
      document.addEventListener('selectstart', preventCopy);
    }
    
    document.addEventListener('mousedown', trackActivity);
    document.addEventListener('keydown', trackActivity);

    // Cleanup
    return () => {
      clearInterval(devToolsInterval);
      document.removeEventListener('contextmenu', preventRightClick);
      document.removeEventListener('keydown', preventKeyboardShortcuts);
      document.removeEventListener('copy', preventCopy);
      document.removeEventListener('selectstart', preventCopy);
      document.removeEventListener('mousedown', trackActivity);
      document.removeEventListener('keydown', trackActivity);
    };
  }, []);

  // Session timeout monitoring (longer timeout)
  useEffect(() => {
    const checkSessionTimeout = () => {
      const now = Date.now();
      if (now - lastActivity > 3600000 && !isDevelopment) { // 1 hour instead of 30 minutes
        blockSuspiciousActivity('انتهاء مهلة الجلسة - إعادة تسجيل الدخول مطلوبة');
      }
    };

    const sessionInterval = setInterval(checkSessionTimeout, 300000); // Check every 5 minutes
    return () => clearInterval(sessionInterval);
  }, [lastActivity]);

  const blockSuspiciousActivity = (activity: string) => {
    // In development, just log without blocking
    if (isDevelopment) {
      console.warn(`⚠️ Security Notice (Dev Mode): ${activity}`);
      return;
    }

    setThreats(prev => [...prev.slice(-4), activity]); // Keep only last 5 threats
    setSuspiciousAttempts(prev => prev + 1);
    
    // More lenient threshold
    if (suspiciousAttempts > 10) { // Increased threshold
      setIsSecure(false);
    }

    // Reduced logging frequency
    if (suspiciousAttempts % 3 === 0) {
      console.warn(`🚨 Security Event: ${activity} at ${new Date().toISOString()}`);
    }
  };

  const value = {
    isSecure,
    threats,
    blockSuspiciousActivity
  };

  // More lenient blocking - only in production with high threat count
  if (!isSecure && !isDevelopment) {
    return (
      <div className="min-h-screen bg-red-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-xl shadow-2xl p-8 text-center">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Shield className="w-10 h-10 text-red-600" />
            </div>
            <h1 className="text-2xl mb-4 text-red-800">
              🚨 تم حظر الوصول
            </h1>
            <p className="text-gray-600 mb-6">
              تم اكتشاف نشاط مشبوه متكرر. تم حظر الوصول مؤقتاً لحماية النظام.
            </p>
            <div className="bg-red-50 rounded-lg p-4 mb-6">
              <h3 className="text-sm font-medium text-red-800 mb-2">آخر الأنشطة:</h3>
              <ul className="text-xs text-red-700 space-y-1">
                {threats.slice(-3).map((threat, index) => (
                  <li key={index}>• {threat}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <Button 
                onClick={() => {
                  setIsSecure(true);
                  setSuspiciousAttempts(0);
                  setThreats([]);
                }} 
                className="w-full bg-red-600 hover:bg-red-700 mb-2"
              >
                إعادة المحاولة
              </Button>
              <Button 
                variant="outline"
                onClick={() => window.location.reload()} 
                className="w-full"
              >
                إعادة تحميل الصفحة
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Softer dev tools warning
  if (showDevToolsWarning && !isDevelopment) {
    return (
      <div className="min-h-screen bg-yellow-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-xl shadow-2xl p-8 text-center">
            <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Eye className="w-10 h-10 text-yellow-600" />
            </div>
            <h1 className="text-2xl mb-4 text-yellow-800">
              ⚠️ تحذير أمني
            </h1>
            <p className="text-gray-600 mb-6">
              تم اكتشاف أدوات المطور مفتوحة. يُنصح بإغلاقها لحماية خصوصية البيانات.
            </p>
            <div className="space-y-2">
              <Button 
                onClick={() => setShowDevToolsWarning(false)} 
                className="w-full bg-yellow-600 hover:bg-yellow-700"
              >
                فهمت، المتابعة
              </Button>
              <p className="text-xs text-gray-500">
                هذا التحذير لحماية بياناتك الشخصية
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <SecurityContext.Provider value={value}>
      {/* Show gentle warnings only for significant threats */}
      {threats.length > 0 && threats.length <= 2 && !isDevelopment && (
        <Alert className="m-4 border-yellow-200 bg-yellow-50">
          <AlertTriangle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            تنبيه أمني: تم رصد نشاط غير اعتيادي
          </AlertDescription>
        </Alert>
      )}
      
      {/* Development mode indicator */}
      {isDevelopment && (
        <div className="fixed bottom-4 left-4 z-50">
          <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs flex items-center">
            <Lock className="w-3 h-3 mr-1" />
            وضع التطوير
          </div>
        </div>
      )}
      
      {children}
    </SecurityContext.Provider>
  );
}

export function useSecurity() {
  const context = useContext(SecurityContext);
  if (context === undefined) {
    throw new Error('useSecurity must be used within a SecurityProvider');
  }
  return context;
}