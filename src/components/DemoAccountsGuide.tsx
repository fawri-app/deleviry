import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { useLanguage } from './LanguageContext';
import { Copy, Check, User, Car, Store, AlertCircle, Sparkles, Key, Mail, Lock } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { projectId } from '../utils/supabase/info';

export function DemoAccountsGuide() {
  const { language } = useLanguage();
  const [isCreating, setIsCreating] = useState(false);
  const [accountsCreated, setAccountsCreated] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const demoAccounts = [
    {
      type: 'customer',
      email: 'customer@fawri.test',
      password: 'Customer123!',
      name: language === 'ar' ? 'أحمد الزبون' : 'Ahmed Customer',
      icon: User,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      type: 'driver',
      email: 'driver@fawri.test',
      password: 'Driver123!',
      name: language === 'ar' ? 'محمد السائق' : 'Mohammed Driver',
      icon: Car,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      type: 'merchant',
      email: 'merchant@fawri.test',
      password: 'Merchant123!',
      name: language === 'ar' ? 'متجر فوري' : 'FAWRI Store',
      icon: Store,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200'
    }
  ];

  const createDemoAccounts = async () => {
    setIsCreating(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a7c3985e/auth/create-demo-accounts`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      const data = await response.json();

      if (response.ok) {
        setAccountsCreated(true);
        toast.success(
          language === 'ar' 
            ? '✅ تم إنشاء الحسابات التجريبية بنجاح!' 
            : '✅ Demo accounts created successfully!'
        );
      } else {
        throw new Error(data.error || 'Failed to create accounts');
      }
    } catch (error: any) {
      console.error('Create demo accounts error:', error);
      toast.error(
        language === 'ar'
          ? '❌ خطأ في إنشاء الحسابات التجريبية'
          : '❌ Failed to create demo accounts'
      );
    } finally {
      setIsCreating(false);
    }
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    toast.success(
      language === 'ar' ? '✅ تم النسخ!' : '✅ Copied!',
      { duration: 2000 }
    );
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-orange-50 p-4 md:p-8" dir={language === 'ar' || language === 'he' ? 'rtl' : 'ltr'}>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <Sparkles className="h-12 w-12 text-orange-500 animate-pulse" />
            <h1 className="text-4xl md:text-5xl bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 bg-clip-text text-transparent">
              {language === 'ar' ? 'حسابات تجريبية - فوري' : 'Demo Accounts - FAWRI'}
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {language === 'ar' 
              ? 'ابدأ الآن! أنشئ حسابات تجريبية لتجربة جميع ميزات فوري'
              : 'Get Started! Create demo accounts to explore all FAWRI features'}
          </p>
        </div>

        {/* Alert */}
        <Alert className="bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200">
          <AlertCircle className="h-5 w-5 text-orange-600" />
          <AlertDescription className="text-base">
            <strong className="text-orange-700">
              {language === 'ar' ? '⚠️ مهم:' : '⚠️ Important:'}
            </strong>{' '}
            {language === 'ar'
              ? 'لا يوجد حسابات مسجلة بعد. اضغط الزر أدناه لإنشاء حسابات تجريبية أو قم بالتسجيل كمستخدم جديد.'
              : 'No accounts exist yet. Click the button below to create demo accounts or register as a new user.'}
          </AlertDescription>
        </Alert>

        {/* Create Button */}
        <div className="flex justify-center">
          <Button
            onClick={createDemoAccounts}
            disabled={isCreating || accountsCreated}
            size="lg"
            className="bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 hover:from-orange-600 hover:via-red-600 hover:to-orange-700 text-white px-8 py-6 text-lg shadow-2xl hover:shadow-orange-500/50 transition-all duration-300 disabled:opacity-50"
          >
            {isCreating ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                {language === 'ar' ? 'جاري الإنشاء...' : 'Creating...'}
              </>
            ) : accountsCreated ? (
              <>
                <Check className="h-5 w-5 mr-2" />
                {language === 'ar' ? 'تم الإنشاء ✓' : 'Created ✓'}
              </>
            ) : (
              <>
                <Key className="h-5 w-5 mr-2" />
                {language === 'ar' ? '🚀 إنشاء الحسابات التجريبية' : '🚀 Create Demo Accounts'}
              </>
            )}
          </Button>
        </div>

        {/* Demo Accounts Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {demoAccounts.map((account) => {
            const Icon = account.icon;
            return (
              <Card
                key={account.type}
                className={`${account.bgColor} border-2 ${account.borderColor} hover:shadow-xl transition-all duration-300 hover:scale-105`}
              >
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <div className={`h-14 w-14 rounded-full bg-gradient-to-br ${account.color} flex items-center justify-center shadow-lg`}>
                      <Icon className="h-7 w-7 text-white" />
                    </div>
                    <Badge variant="outline" className="text-sm px-3 py-1">
                      {account.type.toUpperCase()}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl">
                    {language === 'ar'
                      ? account.type === 'customer' ? 'حساب زبون'
                        : account.type === 'driver' ? 'حساب سائق'
                        : 'حساب تاجر'
                      : account.type === 'customer' ? 'Customer Account'
                        : account.type === 'driver' ? 'Driver Account'
                        : 'Merchant Account'}
                  </CardTitle>
                  <CardDescription className="text-base">{account.name}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Email */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail className="h-4 w-4" />
                      <span>{language === 'ar' ? 'البريد الإلكتروني' : 'Email'}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-white rounded-lg p-2 border border-gray-200">
                      <code className="flex-1 text-sm">{account.email}</code>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(account.email, `${account.type}-email`)}
                        className="h-8 w-8 p-0"
                      >
                        {copiedField === `${account.type}-email` ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Password */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Lock className="h-4 w-4" />
                      <span>{language === 'ar' ? 'كلمة المرور' : 'Password'}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-white rounded-lg p-2 border border-gray-200">
                      <code className="flex-1 text-sm font-mono">{account.password}</code>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(account.password, `${account.type}-password`)}
                        className="h-8 w-8 p-0"
                      >
                        {copiedField === `${account.type}-password` ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Instructions */}
        <Card className="bg-white border-2 border-orange-200">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-orange-500" />
              {language === 'ar' ? 'كيفية الاستخدام' : 'How to Use'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h3 className="font-bold text-lg text-orange-600">
                  {language === 'ar' ? '1️⃣ إنشاء الحسابات' : '1️⃣ Create Accounts'}
                </h3>
                <p className="text-gray-600">
                  {language === 'ar'
                    ? 'اضغط على زر "إنشاء الحسابات التجريبية" أعلاه لإنشاء 3 حسابات تجريبية تلقائياً.'
                    : 'Click the "Create Demo Accounts" button above to automatically create 3 demo accounts.'}
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-lg text-orange-600">
                  {language === 'ar' ? '2️⃣ نسخ البيانات' : '2️⃣ Copy Credentials'}
                </h3>
                <p className="text-gray-600">
                  {language === 'ar'
                    ? 'انقر على أيقونة النسخ بجانب البريد الإلكتروني أو كلمة المرور لنسخها.'
                    : 'Click the copy icon next to email or password to copy them.'}
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-lg text-orange-600">
                  {language === 'ar' ? '3️⃣ تسجيل الدخول' : '3️⃣ Sign In'}
                </h3>
                <p className="text-gray-600">
                  {language === 'ar'
                    ? 'ارجع إلى صفحة تسجيل الدخول وأدخل البيانات المنسوخة.'
                    : 'Go back to the login page and enter the copied credentials.'}
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-lg text-orange-600">
                  {language === 'ar' ? '4️⃣ استكشف التطبيق' : '4️⃣ Explore the App'}
                </h3>
                <p className="text-gray-600">
                  {language === 'ar'
                    ? 'جرب جميع الميزات والخدمات المتاحة في كل نوع حساب!'
                    : 'Try all available features and services for each account type!'}
                </p>
              </div>
            </div>

            <Alert className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
              <AlertCircle className="h-4 w-4 text-blue-600" />
              <AlertDescription>
                <strong className="text-blue-700">
                  {language === 'ar' ? '💡 نصيحة:' : '💡 Tip:'}
                </strong>{' '}
                {language === 'ar'
                  ? 'يمكنك إنشاء حساب حقيقي جديد باستخدام بريدك الإلكتروني الخاص من خلال صفحة التسجيل.'
                  : 'You can create a real account using your own email through the registration page.'}
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 pb-4">
          <p>©KAWAMLEH - {language === 'ar' ? 'منصة فوري للنقل الذكي' : 'FAWRI Smart Transport Platform'}</p>
        </div>
      </div>
    </div>
  );
}
