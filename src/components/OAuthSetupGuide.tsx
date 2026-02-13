import { useState } from 'react';
import { X, CheckCircle, Copy, ExternalLink, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { useLanguage } from './LanguageContext';
import { toast } from 'sonner@2.0.3';
import { safeAsync } from '../utils/errorHandler';

interface OAuthSetupGuideProps {
  onClose: () => void;
}

export function OAuthSetupGuide({ onClose }: OAuthSetupGuideProps) {
  const { language } = useLanguage();
  const [copiedStep, setCopiedStep] = useState<string | null>(null);

  const copyToClipboard = async (text: string, step: string) => {
    const result = await safeAsync(async () => {
      // Try modern Clipboard API first
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        setCopiedStep(step);
        toast.success(language === 'ar' ? 'تم النسخ!' : 'Copied!');
        setTimeout(() => setCopiedStep(null), 2000);
        return true;
      } else {
        // Fallback method for older browsers or non-secure contexts
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
          const successful = document.execCommand('copy');
          if (successful) {
            setCopiedStep(step);
            toast.success(language === 'ar' ? 'تم النسخ!' : 'Copied!');
            setTimeout(() => setCopiedStep(null), 2000);
            return true;
          }
          return false;
        } finally {
          document.body.removeChild(textArea);
        }
      }
    }, { silent: true, fallback: false });
    
    // If copy failed, show manual instruction
    if (!result) {
      toast.info(language === 'ar' ? 'يرجى نسخ النص يدوياً' : 'Please copy manually', {
        duration: 3000
      });
    }
  };

  const redirectUrl = window.location.origin;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto glass-dark border-primary/30">
        <CardHeader className="border-b border-gray-700 sticky top-0 bg-gray-900/95 backdrop-blur-lg z-10">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl bg-gradient-to-r from-primary to-red-500 bg-clip-text text-transparent">
                {language === 'ar' ? '⚙️ إعداد OAuth - Google & Facebook' : '⚙️ OAuth Setup - Google & Facebook'}
              </CardTitle>
              <CardDescription className="text-gray-400 mt-2">
                {language === 'ar' 
                  ? 'اتبع هذه الخطوات لتفعيل تسجيل الدخول عبر Google و Facebook' 
                  : 'Follow these steps to enable Google & Facebook sign-in'}
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          {/* Important Notice */}
          <Alert className="border-primary/30 bg-primary/10">
            <AlertCircle className="h-5 w-5 text-primary" />
            <AlertDescription className="text-gray-200">
              {language === 'ar' ? (
                <>
                  <strong>مهم:</strong> يجب إكمال هذه الخطوات في لوحة تحكم Supabase الخاصة بك. بدون هذا الإعداد، ستظهر رسالة خطأ "Provider is not enabled".
                </>
              ) : (
                <>
                  <strong>Important:</strong> You must complete these steps in your Supabase dashboard. Without this setup, you'll see "Provider is not enabled" error.
                </>
              )}
            </AlertDescription>
          </Alert>

          {/* Redirect URL */}
          <div className="glass p-4 rounded-lg border border-primary/20">
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
              <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
              {language === 'ar' ? 'عنوان URL للإعادة التوجيه' : 'Redirect URL'}
            </h3>
            <div className="bg-gray-800 p-3 rounded-lg flex items-center justify-between gap-2">
              <code className="text-primary text-sm break-all flex-1">{redirectUrl}</code>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  copyToClipboard(redirectUrl, 'redirect').catch(() => {
                    // Silently handle - already handled in function
                  });
                }}
                className="flex-shrink-0"
                type="button"
              >
                {copiedStep === 'redirect' ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              {language === 'ar' 
                ? 'استخدم هذا العنوان في إعدادات Google و Facebook OAuth' 
                : 'Use this URL in both Google and Facebook OAuth settings'}
            </p>
          </div>

          {/* Google OAuth Setup */}
          <div className="glass-dark p-5 rounded-xl border border-blue-500/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center">
                <svg className="w-8 h-8" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">
                  {language === 'ar' ? 'إعداد Google OAuth' : 'Google OAuth Setup'}
                </h3>
                <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 mt-1">
                  {language === 'ar' ? 'إلزامي' : 'Required'}
                </Badge>
              </div>
            </div>

            <div className="space-y-4 text-gray-300">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                  1
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white mb-2">
                    {language === 'ar' ? 'افتح Google Cloud Console' : 'Open Google Cloud Console'}
                  </p>
                  <a
                    href="https://console.cloud.google.com/apis/credentials"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm"
                  >
                    console.cloud.google.com
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                  2
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white mb-2">
                    {language === 'ar' ? 'أنشئ OAuth 2.0 Client ID' : 'Create OAuth 2.0 Client ID'}
                  </p>
                  <p className="text-sm">
                    {language === 'ar' 
                      ? 'اختر "Web application" وأضف عنوان URL للإعادة التوجيه أعلاه' 
                      : 'Choose "Web application" and add the redirect URL above'}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                  3
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white mb-2">
                    {language === 'ar' ? 'انسخ Client ID و Client Secret' : 'Copy Client ID and Client Secret'}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                  4
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white mb-2">
                    {language === 'ar' ? 'افتح Supabase Dashboard' : 'Open Supabase Dashboard'}
                  </p>
                  <p className="text-sm mb-2">
                    Authentication → Providers → Google
                  </p>
                  <p className="text-sm">
                    {language === 'ar' 
                      ? 'فعّل Google وأضف Client ID و Client Secret' 
                      : 'Enable Google and add Client ID & Client Secret'}
                  </p>
                </div>
              </div>
            </div>

            <Button
              className="w-full mt-4 bg-blue-600 hover:bg-blue-700"
              onClick={() => window.open('https://supabase.com/docs/guides/auth/social-login/auth-google', '_blank')}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'دليل Google الكامل' : 'Full Google Guide'}
            </Button>
          </div>

          {/* Facebook OAuth Setup */}
          <div className="glass-dark p-5 rounded-xl border border-[#1877F2]/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-[#1877F2] rounded-lg flex items-center justify-center">
                <svg className="w-8 h-8" fill="white" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">
                  {language === 'ar' ? 'إعداد Facebook OAuth' : 'Facebook OAuth Setup'}
                </h3>
                <Badge className="bg-[#1877F2]/20 text-[#1877F2] border-[#1877F2]/30 mt-1">
                  {language === 'ar' ? 'إلزامي' : 'Required'}
                </Badge>
              </div>
            </div>

            <div className="space-y-4 text-gray-300">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                  1
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white mb-2">
                    {language === 'ar' ? 'افتح Facebook Developers' : 'Open Facebook Developers'}
                  </p>
                  <a
                    href="https://developers.facebook.com/apps"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm"
                  >
                    developers.facebook.com
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                  2
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white mb-2">
                    {language === 'ar' ? 'أنشئ تطبيق Facebook جديد' : 'Create a new Facebook App'}
                  </p>
                  <p className="text-sm">
                    {language === 'ar' 
                      ? 'اختر "Consumer" كنوع التطبيق' 
                      : 'Choose "Consumer" as the app type'}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                  3
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white mb-2">
                    {language === 'ar' ? 'أضف Facebook Login' : 'Add Facebook Login'}
                  </p>
                  <p className="text-sm">
                    {language === 'ar' 
                      ? 'من Products، أضف "Facebook Login" وأضف عنوان URL للإعادة التوجيه' 
                      : 'From Products, add "Facebook Login" and add redirect URL'}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                  4
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white mb-2">
                    {language === 'ar' ? 'انسخ App ID و App Secret' : 'Copy App ID and App Secret'}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                  5
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white mb-2">
                    {language === 'ar' ? 'افتح Supabase Dashboard' : 'Open Supabase Dashboard'}
                  </p>
                  <p className="text-sm mb-2">
                    Authentication → Providers → Facebook
                  </p>
                  <p className="text-sm">
                    {language === 'ar' 
                      ? 'فعّل Facebook وأضف App ID و App Secret' 
                      : 'Enable Facebook and add App ID & App Secret'}
                  </p>
                </div>
              </div>
            </div>

            <Button
              className="w-full mt-4 bg-[#1877F2] hover:bg-[#166FE5]"
              onClick={() => window.open('https://supabase.com/docs/guides/auth/social-login/auth-facebook', '_blank')}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'دليل Facebook الكامل' : 'Full Facebook Guide'}
            </Button>
          </div>

          {/* Success Message */}
          <Alert className="border-green-500/30 bg-green-500/10">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <AlertDescription className="text-gray-200">
              {language === 'ar' ? (
                <>
                  <strong>بعد إكمال الإعداد:</strong> ستعمل أزرار Google و Facebook بشكل صحيح وسيتمكن المستخدمون من تسجيل الدخول بسهولة.
                </>
              ) : (
                <>
                  <strong>After completing setup:</strong> Google and Facebook buttons will work correctly and users can sign in easily.
                </>
              )}
            </AlertDescription>
          </Alert>

          {/* Close Button */}
          <Button
            className="w-full h-12 bg-gradient-to-r from-primary to-red-600 hover:from-red-600 hover:to-red-700"
            onClick={onClose}
          >
            {language === 'ar' ? 'فهمت، إغلاق' : 'Got it, Close'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}