import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, User, Mail, Phone, MapPin, Calendar, Shield, Sparkles, CheckCircle, Star, Crown, Award, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { useLanguage } from './LanguageContext';
import { authHelpers } from '../utils/supabase/client';
import { toast } from 'sonner@2.0.3';
import { FawriLogo } from './FawriLogo';

interface CustomerAuthProps {
  onAuthSuccess: () => void;
  onBackToSelection: () => void;
}

export function CustomerAuth({ onAuthSuccess, onBackToSelection }: CustomerAuthProps) {
  const { language, t } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Login form state
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });

  // Register form state - إعادة برمجة كاملة
  const [registerData, setRegisterData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    birthDate: '',
    password: '',
    confirmPassword: ''
  });

  // تنظيف النموذج
  const resetForms = () => {
    setLoginData({ email: '', password: '' });
    setRegisterData({
      fullName: '',
      email: '',
      phone: '',
      city: '',
      birthDate: '',
      password: '',
      confirmPassword: ''
    });
    setError('');
    setSuccess('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      // التحقق من الحقول
      if (!loginData.email || !loginData.password) {
        throw new Error(language === 'ar' ? 'يرجى ملء جميع الحقول' : 'Please fill all fields');
      }

      // التحقق من صيغة البريد الإلكتروني
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(loginData.email)) {
        throw new Error(language === 'ar' ? 'البريد الإلكتروني غير صحيح' : 'Invalid email format');
      }

      // محاولة تسجيل الدخول
      const result = await authHelpers.signIn(loginData.email, loginData.password);
      
      setSuccess(language === 'ar' ? '✅ تم تسجيل الدخول بنجاح!' : '✅ Login successful!');
      toast.success(language === 'ar' ? '🎉 مرحباً بعودتك!' : '🎉 Welcome back!');
      
      // الانتقال إلى لوحة التحكم
      setTimeout(() => {
        onAuthSuccess();
      }, 1500);

    } catch (err: any) {
      console.error('Login error:', err);
      const errorMessage = err.message || (language === 'ar' ? 'خطأ في تسجيل الدخول' : 'Login failed');
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      // التحقق من جميع الحقول المطلوبة
      if (!registerData.fullName?.trim()) {
        throw new Error(language === 'ar' ? '⚠️ الاسم الكامل مطلوب' : '⚠️ Full name is required');
      }
      
      if (!registerData.email?.trim()) {
        throw new Error(language === 'ar' ? '⚠️ البريد الإلكتروني مطلوب' : '⚠️ Email is required');
      }
      
      if (!registerData.phone?.trim()) {
        throw new Error(language === 'ar' ? '⚠️ رقم الهاتف مطلوب' : '⚠️ Phone number is required');
      }
      
      if (!registerData.city) {
        throw new Error(language === 'ar' ? '⚠️ المدينة مطلوبة' : '⚠️ City is required');
      }
      
      if (!registerData.birthDate) {
        throw new Error(language === 'ar' ? '⚠️ تاريخ الميلاد مطلوب' : '⚠️ Birth date is required');
      }
      
      if (!registerData.password) {
        throw new Error(language === 'ar' ? '⚠️ كلمة المرور مطلوبة' : '⚠️ Password is required');
      }
      
      if (!registerData.confirmPassword) {
        throw new Error(language === 'ar' ? '⚠️ تأكيد كلمة المرور مطلوب' : '⚠️ Confirm password is required');
      }

      // التحقق من طول الاسم
      if (registerData.fullName.trim().length < 3) {
        throw new Error(language === 'ar' ? 'الاسم يجب أن يكون 3 أحرف على الأقل' : 'Name must be at least 3 characters');
      }

      // التحقق من صيغة البريد الإلكتروني
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(registerData.email)) {
        throw new Error(language === 'ar' ? '❌ البريد الإلكتروني غير صحيح' : '❌ Invalid email format');
      }

      // التحقق من صيغة رقم الهاتف (فلسطيني/إسرائيلي)
      const phoneRegex = /^(\+970|\+972|0)?[0-9]{9,10}$/;
      const cleanPhone = registerData.phone.replace(/[-\s]/g, '');
      if (!phoneRegex.test(cleanPhone)) {
        throw new Error(language === 'ar' ? '❌ رقم الهاتف غير صحيح (مثال: 0599123456 أو +970599123456)' : '❌ Invalid phone number (e.g., 0599123456 or +970599123456)');
      }

      // التحقق من تاريخ الميلاد (يجب أن يكون أكبر من 16 سنة)
      const birthDate = new Date(registerData.birthDate);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 16) {
        throw new Error(language === 'ar' ? '⚠️ يجب أن يكون عمرك 16 سنة على الأقل' : '⚠️ You must be at least 16 years old');
      }
      if (age > 100) {
        throw new Error(language === 'ar' ? '⚠️ تاريخ الميلاد غير صحيح' : '⚠️ Invalid birth date');
      }

      // التحقق من طول كلمة المرور
      if (registerData.password.length < 6) {
        throw new Error(language === 'ar' ? '⚠️ كلمة المرور يجب أن تكون 6 أحرف على الأقل' : '⚠️ Password must be at least 6 characters');
      }

      // التحقق من قوة كلمة المرور
      if (!/[A-Za-z]/.test(registerData.password) || !/[0-9]/.test(registerData.password)) {
        throw new Error(language === 'ar' ? '⚠️ كلمة المرور يجب أن تحتوي على أحرف وأرقام' : '⚠️ Password must contain letters and numbers');
      }

      // التحقق من تطابق كلمة المرور
      if (registerData.password !== registerData.confirmPassword) {
        throw new Error(language === 'ar' ? '❌ كلمة المرور غير متطابقة' : '❌ Passwords do not match');
      }

      // إعداد بيانات المستخدم
      const userData = {
        email: registerData.email.toLowerCase().trim(),
        password: registerData.password,
        name: registerData.fullName.trim(),
        phoneNumber: cleanPhone,
        userType: 'customer' as const,
        city: registerData.city
      };

      console.log('📝 Registering customer with data:', { ...userData, password: '***' });

      // محاولة التسجيل
      const result = await authHelpers.signUp(userData);
      
      console.log('✅ Registration successful:', result);

      setSuccess(language === 'ar' ? '✅ تم إنشاء الحساب بنجاح!' : '✅ Account created successfully!');
      toast.success(language === 'ar' ? '🎉 مرحباً بك في فوري!' : '🎉 Welcome to FAWRI!');
      
      // تنظيف النموذج
      resetForms();
      
      // الانتقال إلى لوحة التحكم
      setTimeout(() => {
        onAuthSuccess();
      }, 1500);

    } catch (err: any) {
      console.error('❌ Registration error:', err);
      const errorMessage = err.message || (language === 'ar' ? 'خطأ في إنشاء الحساب' : 'Registration failed');
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError('');
    try {
      await authHelpers.signInWithGoogle('customer');
      toast.success(language === 'ar' ? '🔄 جاري التوجيه إلى Google...' : '🔄 Redirecting to Google...');
    } catch (err: any) {
      console.error('Google login error:', err);
      const errorMessage = err.message || (language === 'ar' ? 'خطأ في تسجيل الدخول بواسطة Google' : 'Google sign-in failed');
      setError(errorMessage);
      toast.error(errorMessage);
      setIsLoading(false);
    }
  };

  const handleFacebookLogin = async () => {
    setIsLoading(true);
    setError('');
    try {
      await authHelpers.signInWithFacebook('customer');
      toast.success(language === 'ar' ? '🔄 جاري التوجيه إلى Facebook...' : '🔄 Redirecting to Facebook...');
    } catch (err: any) {
      console.error('Facebook login error:', err);
      const errorMessage = err.message || (language === 'ar' ? 'خطأ في تسجيل الدخول بواسطة Facebook' : 'Facebook sign-in failed');
      setError(errorMessage);
      toast.error(errorMessage);
      setIsLoading(false);
    }
  };

  // قائمة المدن المدعومة
  const cities = [
    { value: 'ramallah', label: language === 'ar' ? 'رام الله' : language === 'he' ? 'רמאללה' : 'Ramallah' },
    { value: 'jerusalem', label: language === 'ar' ? 'القدس' : language === 'he' ? 'ירושלים' : 'Jerusalem' },
    { value: 'bethlehem', label: language === 'ar' ? 'بيت لحم' : language === 'he' ? 'בית לחם' : 'Bethlehem' },
    { value: 'nablus', label: language === 'ar' ? 'نابلس' : language === 'he' ? 'שכם' : 'Nablus' },
    { value: 'hebron', label: language === 'ar' ? 'الخليل' : language === 'he' ? 'חברון' : 'Hebron' },
    { value: 'gaza', label: language === 'ar' ? 'غزة' : language === 'he' ? 'עזה' : 'Gaza' },
    { value: 'haifa', label: language === 'ar' ? 'حيفا' : language === 'he' ? 'חיפה' : 'Haifa' },
    { value: 'nazareth', label: language === 'ar' ? 'الناصرة' : language === 'he' ? 'נצרת' : 'Nazareth' },
    { value: 'tel_aviv', label: language === 'ar' ? 'تل أبيب' : language === 'he' ? 'תל אביב' : 'Tel Aviv' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* خلفية متحركة محسّنة */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-primary/20 to-purple-500/20 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-blue-500/20 to-primary/20 rounded-full mix-blend-multiply filter blur-3xl animate-pulse animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-r from-pink-500/20 to-primary/20 rounded-full mix-blend-multiply filter blur-3xl animate-pulse animation-delay-4000"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* الرأس المحسّن */}
        <div className="text-center mb-8">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onBackToSelection}
            disabled={isLoading}
            className="absolute top-4 left-4 text-gray-400 hover:text-white hover:bg-gray-800 transition-all duration-300 hover:scale-105"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('back_to_selection')}
          </Button>
          
          {/* الشعار */}
          <div className="mb-6 flex justify-center">
            <div className="relative group">
              <div className="absolute -inset-4 bg-gradient-to-r from-primary via-purple-600 to-pink-500 rounded-full blur-lg opacity-30 group-hover:opacity-50 transition-opacity duration-300 animate-glow"></div>
              <div className="relative bg-gradient-to-br from-gray-800 to-gray-900 p-4 rounded-full shadow-2xl border border-primary/30">
                <FawriLogo size="2xl" className="drop-shadow-2xl" />
              </div>
            </div>
          </div>
          
          <h1 className="text-3xl mb-3 bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent font-bold">
            ⭐ {t('customer_account')}
          </h1>
          <p className="text-gray-400 text-lg mb-4">{t('customer_description')}</p>
          
          {/* إحصائيات الزبائن */}
          <div className="flex justify-center space-x-6 mb-6" dir="ltr">
            <div className="text-center">
              <div className="text-2xl bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent font-black">100K+</div>
              <div className="text-xs text-gray-500">{t('active_users')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent font-black">4.9★</div>
              <div className="text-xs text-gray-500">{t('rating')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent font-black">24/7</div>
              <div className="text-xs text-gray-500">{t('support')}</div>
            </div>
          </div>

          {/* شارات الميزات */}
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            <Badge className="bg-gradient-to-r from-primary to-purple-600 text-white border-0 px-3 py-1 hover:scale-105 transition-transform">
              🚗 {t('smart_booking')}
            </Badge>
            <Badge className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0 px-3 py-1 hover:scale-105 transition-transform">
              🛡️ {t('absolute_security')}
            </Badge>
            <Badge className="bg-gradient-to-r from-pink-500 to-pink-600 text-white border-0 px-3 py-1 hover:scale-105 transition-transform">
              💳 {t('flexible_payment')}
            </Badge>
          </div>
        </div>

        <Card className="glass-dark border border-primary/20 shadow-2xl backdrop-blur-xl">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-gray-800/50 border border-primary/20">
              <TabsTrigger 
                value="login" 
                className="text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all"
              >
                {t('login')}
              </TabsTrigger>
              <TabsTrigger 
                value="register" 
                className="text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all"
              >
                {t('register')}
              </TabsTrigger>
            </TabsList>

            {/* تبويب تسجيل الدخول */}
            <TabsContent value="login">
              <CardHeader className="pb-4 text-center">
                <CardTitle className="text-xl text-white flex items-center justify-center gap-2">
                  <User className="w-5 h-5 text-primary" />
                  {t('login_to_account')}
                </CardTitle>
                <CardDescription className="text-gray-400">
                  {t('enter_credentials')}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* رسائل الخطأ والنجاح */}
                {error && (
                  <Alert className="border-red-500/50 bg-red-500/10 animate-shake">
                    <AlertCircle className="h-4 w-4 text-red-500" />
                    <AlertDescription className="text-red-400 text-sm">
                      {error}
                    </AlertDescription>
                  </Alert>
                )}
                
                {success && (
                  <Alert className="border-emerald-500/50 bg-emerald-500/10">
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                    <AlertDescription className="text-emerald-400 text-sm">
                      {success}
                    </AlertDescription>
                  </Alert>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                  {/* البريد الإلكتروني */}
                  <div className="space-y-2">
                    <Label htmlFor="login-email" className="text-gray-300 flex items-center gap-2">
                      <Mail className="w-4 h-4 text-primary" />
                      {t('email')}
                    </Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder={t('enter_email')}
                      value={loginData.email}
                      onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                      disabled={isLoading}
                      required
                      className="bg-gray-800/50 border-primary/20 text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary"
                    />
                  </div>

                  {/* كلمة المرور */}
                  <div className="space-y-2">
                    <Label htmlFor="login-password" className="text-gray-300 flex items-center gap-2">
                      <Shield className="w-4 h-4 text-primary" />
                      {t('password')}
                    </Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder={t('enter_password')}
                        value={loginData.password}
                        onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                        disabled={isLoading}
                        required
                        className="bg-gray-800/50 border-primary/20 text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* زر تسجيل الدخول */}
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-11 bg-gradient-to-r from-primary to-purple-600 hover:from-purple-600 hover:to-primary text-white font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/50"
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>{t('loading')}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4" />
                        <span>{t('login')}</span>
                      </div>
                    )}
                  </Button>

                  {/* فاصل OAuth */}
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-700"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-gray-900/50 text-gray-400">{t('or_continue_with')}</span>
                    </div>
                  </div>

                  {/* أزرار OAuth */}
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      type="button"
                      onClick={handleGoogleLogin}
                      disabled={isLoading}
                      className="h-11 bg-white hover:bg-gray-100 text-gray-900 border border-gray-300 font-medium transition-all duration-300 hover:scale-105"
                    >
                      <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      Google
                    </Button>

                    <Button
                      type="button"
                      onClick={handleFacebookLogin}
                      disabled={isLoading}
                      className="h-11 bg-[#1877F2] hover:bg-[#166FE5] text-white border-0 font-medium transition-all duration-300 hover:scale-105"
                    >
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                      </svg>
                      Facebook
                    </Button>
                  </div>
                </form>
              </CardContent>
            </TabsContent>

            {/* تبويب التسجيل - محسّن بالكامل */}
            <TabsContent value="register">
              <CardHeader className="pb-4 text-center">
                <CardTitle className="text-xl text-white flex items-center justify-center gap-2">
                  <Award className="w-5 h-5 text-primary" />
                  {t('create_account')}
                </CardTitle>
                <CardDescription className="text-gray-400">
                  {t('join_community')}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* رسائل الخطأ والنجاح */}
                {error && (
                  <Alert className="border-red-500/50 bg-red-500/10 animate-shake">
                    <AlertCircle className="h-4 w-4 text-red-500" />
                    <AlertDescription className="text-red-400 text-sm">
                      {error}
                    </AlertDescription>
                  </Alert>
                )}
                
                {success && (
                  <Alert className="border-emerald-500/50 bg-emerald-500/10">
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                    <AlertDescription className="text-emerald-400 text-sm">
                      {success}
                    </AlertDescription>
                  </Alert>
                )}

                <form onSubmit={handleRegister} className="space-y-4">
                  {/* الاسم الكامل */}
                  <div className="space-y-2">
                    <Label htmlFor="fullName" className="text-gray-300 flex items-center gap-2">
                      <User className="w-4 h-4 text-primary" />
                      {t('full_name')} <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="fullName"
                      type="text"
                      placeholder={language === 'ar' ? 'أدخل اسمك الكامل' : 'Enter your full name'}
                      value={registerData.fullName}
                      onChange={(e) => setRegisterData({ ...registerData, fullName: e.target.value })}
                      disabled={isLoading}
                      required
                      minLength={3}
                      className="bg-gray-800/50 border-primary/20 text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary"
                    />
                  </div>

                  {/* البريد الإلكتروني */}
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-gray-300 flex items-center gap-2">
                      <Mail className="w-4 h-4 text-primary" />
                      {t('email')} <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder={language === 'ar' ? 'example@email.com' : 'example@email.com'}
                      value={registerData.email}
                      onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                      disabled={isLoading}
                      required
                      className="bg-gray-800/50 border-primary/20 text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary"
                    />
                  </div>

                  {/* رقم الهاتف */}
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-gray-300 flex items-center gap-2">
                      <Phone className="w-4 h-4 text-primary" />
                      {t('phone')} <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder={language === 'ar' ? '0599123456 أو +970599123456' : '0599123456 or +970599123456'}
                      value={registerData.phone}
                      onChange={(e) => setRegisterData({ ...registerData, phone: e.target.value })}
                      disabled={isLoading}
                      required
                      className="bg-gray-800/50 border-primary/20 text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary"
                    />
                  </div>

                  {/* المدينة */}
                  <div className="space-y-2">
                    <Label htmlFor="city" className="text-gray-300 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      {t('city')} <span className="text-red-500">*</span>
                    </Label>
                    <Select 
                      value={registerData.city} 
                      onValueChange={(value) => setRegisterData({ ...registerData, city: value })}
                      disabled={isLoading}
                      required
                    >
                      <SelectTrigger className="bg-gray-800/50 border-primary/20 text-white">
                        <SelectValue placeholder={t('choose_city')} />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-primary/20">
                        {cities.map((city) => (
                          <SelectItem key={city.value} value={city.value} className="text-white hover:bg-primary/20">
                            {city.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* تاريخ الميلاد */}
                  <div className="space-y-2">
                    <Label htmlFor="birthDate" className="text-gray-300 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary" />
                      {t('birth_date')} <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="birthDate"
                      type="date"
                      value={registerData.birthDate}
                      onChange={(e) => setRegisterData({ ...registerData, birthDate: e.target.value })}
                      disabled={isLoading}
                      required
                      max={new Date(new Date().setFullYear(new Date().getFullYear() - 16)).toISOString().split('T')[0]}
                      className="bg-gray-800/50 border-primary/20 text-white focus:border-primary focus:ring-primary"
                    />
                  </div>

                  {/* كلمة المرور */}
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-gray-300 flex items-center gap-2">
                      <Shield className="w-4 h-4 text-primary" />
                      {t('password')} <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder={language === 'ar' ? '6 أحرف على الأقل (أحرف وأرقام)' : 'Min 6 characters (letters & numbers)'}
                        value={registerData.password}
                        onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                        disabled={isLoading}
                        required
                        minLength={6}
                        className="bg-gray-800/50 border-primary/20 text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* تأكيد كلمة المرور */}
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-gray-300 flex items-center gap-2">
                      <Shield className="w-4 h-4 text-primary" />
                      {t('confirm_password')} <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder={t('confirm_password')}
                        value={registerData.confirmPassword}
                        onChange={(e) => setRegisterData({ ...registerData, confirmPassword: e.target.value })}
                        disabled={isLoading}
                        required
                        minLength={6}
                        className="bg-gray-800/50 border-primary/20 text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* زر التسجيل */}
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-11 bg-gradient-to-r from-primary to-purple-600 hover:from-purple-600 hover:to-primary text-white font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/50"
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>{t('loading')}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4" />
                        <span>{t('create_account')}</span>
                      </div>
                    )}
                  </Button>

                  {/* فاصل OAuth */}
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-700"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-gray-900/50 text-gray-400">{t('or_continue_with')}</span>
                    </div>
                  </div>

                  {/* أزرار OAuth */}
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      type="button"
                      onClick={handleGoogleLogin}
                      disabled={isLoading}
                      className="h-11 bg-white hover:bg-gray-100 text-gray-900 border border-gray-300 font-medium transition-all duration-300 hover:scale-105"
                    >
                      <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      Google
                    </Button>

                    <Button
                      type="button"
                      onClick={handleFacebookLogin}
                      disabled={isLoading}
                      className="h-11 bg-[#1877F2] hover:bg-[#166FE5] text-white border-0 font-medium transition-all duration-300 hover:scale-105"
                    >
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                      </svg>
                      Facebook
                    </Button>
                  </div>
                </form>
              </CardContent>
            </TabsContent>
          </Tabs>
        </Card>

        {/* معلومات إضافية */}
        <div className="mt-6 text-center text-sm text-gray-400">
          <p>{t('by_registering')}</p>
          <div className="mt-2 flex items-center justify-center gap-2">
            <Shield className="w-4 h-4 text-emerald-500" />
            <span className="text-emerald-400">{t('data_protected')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
