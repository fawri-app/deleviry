import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, User, Mail, Phone, MapPin, Calendar, Shield, Car, CreditCard, FileText, AlertCircle, CheckCircle, Sparkles, Award, Truck, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { useLanguage } from './LanguageContext';
import { authHelpers } from '../utils/supabase/client';
import { toast } from 'sonner@2.0.3';
import { FawriLogo } from './FawriLogo';

interface DriverAuthProps {
  onAuthSuccess: () => void;
  onBackToSelection: () => void;
}

export function DriverAuth({ onAuthSuccess, onBackToSelection }: DriverAuthProps) {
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

  // Register form state
  const [registerData, setRegisterData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    birthDate: '',
    driverLicense: '',
    vehicleType: '',
    vehicleModel: '',
    vehicleYear: '',
    vehiclePlate: '',
    experienceYears: '',
    emergencyContact: '',
    nationalId: '',
    password: '',
    confirmPassword: ''
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      if (!loginData.email || !loginData.password) {
        throw new Error(language === 'ar' ? 'يرجى ملء جميع الحقول' : 'Please fill all fields');
      }

      const result = await authHelpers.signIn(loginData.email, loginData.password);
      
      setSuccess(language === 'ar' ? 'تم تسجيل الدخول بنجاح' : 'Login successful');
      toast.success(language === 'ar' ? 'مرحباً بعودتك أيها السائق!' : 'Welcome back driver!');
      
      setTimeout(() => {
        onAuthSuccess();
      }, 1000);

    } catch (err: any) {
      const errorMessage = err.message || (language === 'ar' ? 'خطأ في تسجيل الدخول' : 'Login failed');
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
      await authHelpers.signInWithGoogle('driver');
      toast.success(language === 'ar' ? 'جاري التوجيه إلى Google...' : 'Redirecting to Google...');
    } catch (err: any) {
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
      await authHelpers.signInWithFacebook('driver');
      toast.success(language === 'ar' ? 'جاري التوجيه إلى Facebook...' : 'Redirecting to Facebook...');
    } catch (err: any) {
      const errorMessage = err.message || (language === 'ar' ? 'خطأ في تسجيل الدخول بواسطة Facebook' : 'Facebook sign-in failed');
      setError(errorMessage);
      toast.error(errorMessage);
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      // Validation
      if (!registerData.fullName || !registerData.email || !registerData.phone || 
          !registerData.city || !registerData.birthDate || !registerData.driverLicense ||
          !registerData.vehicleType || !registerData.vehicleModel || !registerData.vehicleYear ||
          !registerData.vehiclePlate || !registerData.experienceYears || !registerData.nationalId ||
          !registerData.emergencyContact || !registerData.password || !registerData.confirmPassword) {
        throw new Error(language === 'ar' ? 'يرجى ملء جميع الحقول' : 'Please fill all fields');
      }

      if (registerData.password !== registerData.confirmPassword) {
        throw new Error(language === 'ar' ? 'كلمة المرور غير متطابقة' : 'Passwords do not match');
      }

      if (registerData.password.length < 6) {
        throw new Error(language === 'ar' ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' : 'Password must be at least 6 characters');
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(registerData.email)) {
        throw new Error(language === 'ar' ? 'البريد الإلكتروني غير صحيح' : 'Invalid email format');
      }

      // Validate phone format (Palestinian format)
      const phoneRegex = /^(\+970|0)?[0-9]{9}$/;
      if (!phoneRegex.test(registerData.phone.replace(/[-\s]/g, ''))) {
        throw new Error(language === 'ar' ? 'رقم الهاتف غير صحيح' : 'Invalid phone number');
      }

      const userData = {
        email: registerData.email,
        password: registerData.password,
        name: registerData.fullName,
        phoneNumber: registerData.phone,
        userType: 'driver' as const,
        city: registerData.city
      };

      const result = await authHelpers.signUp(userData);
      
      setSuccess(language === 'ar' ? 'تم إنشاء حساب السائق بنجاح!' : 'Driver account created successfully!');
      toast.success(language === 'ar' ? 'مرحباً بك في شبكة فوري للسائقين!' : 'Welcome to FAWRI Driver Network!');
      
      setTimeout(() => {
        onAuthSuccess();
      }, 1000);

    } catch (err: any) {
      const errorMessage = err.message || (language === 'ar' ? 'خطأ في إنشاء الحساب' : 'Registration failed');
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const cities = [
    { value: 'ramallah', label: t('ramallah') },
    { value: 'jerusalem', label: t('jerusalem') },
    { value: 'bethlehem', label: t('bethlehem') },
    { value: 'nablus', label: t('nablus') },
    { value: 'hebron', label: t('hebron') },
    { value: 'gaza', label: t('gaza') },
    { value: 'haifa', label: t('haifa') },
    { value: 'nazareth', label: t('nazareth') },
    { value: 'tel_aviv', label: t('tel_aviv') },
  ];

  const vehicleTypes = [
    { value: 'car', label: t('car'), icon: Car },
    { value: 'van', label: t('van'), icon: Truck },
    { value: 'truck', label: t('truck'), icon: Truck },
    { value: 'motorcycle', label: t('motorcycle'), icon: Car },
    { value: 'bicycle', label: t('bicycle'), icon: Car },
  ];

  const experienceYears = [
    { value: '1', label: language === 'ar' ? 'سنة واحدة' : '1 Year' },
    { value: '2-3', label: language === 'ar' ? '2-3 سنوات' : '2-3 Years' },
    { value: '4-5', label: language === 'ar' ? '4-5 سنوات' : '4-5 Years' },
    { value: '6-10', label: language === 'ar' ? '6-10 سنوات' : '6-10 Years' },
    { value: '10+', label: language === 'ar' ? 'أكثر من 10 سنوات' : '10+ Years' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Enhanced Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-primary/20 to-red-500/20 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-primary/20 to-orange-500/20 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-r from-red-500/20 to-primary/20 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Enhanced Header */}
        <div className="text-center mb-8">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onBackToSelection}
            className="absolute top-4 left-4 text-gray-400 hover:text-white hover:bg-gray-800 transition-all duration-300"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('back_to_selection')}
          </Button>
          
          {/* Logo */}
          <div className="mb-6 flex justify-center">
            <div className="relative group">
              <div className="absolute -inset-4 bg-gradient-to-r from-primary via-red-600 to-red-700 rounded-full blur-lg opacity-30 group-hover:opacity-50 transition-opacity duration-300 animate-glow"></div>
              <div className="relative bg-gradient-to-br from-gray-800 to-gray-900 p-4 rounded-full shadow-2xl border border-gray-700">
                <FawriLogo size="2xl" className="drop-shadow-2xl" />
              </div>
            </div>
          </div>
          
          <h1 className="text-3xl mb-3 bg-gradient-to-r from-primary via-purple-500 to-emerald-500 bg-clip-text text-transparent font-bold">
            🚗 {t('driver_account')}
          </h1>
          <p className="text-gray-400 text-lg mb-4">{t('driver_description')}</p>
          
          {/* Driver Stats */}
          <div className="flex justify-center space-x-6 mb-6">
            <div className="text-center">
              <div className="text-2xl bg-gradient-to-r from-primary to-red-500 bg-clip-text text-transparent font-black">25K+</div>
              <div className="text-xs text-gray-500">{t('driver_partners')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl bg-gradient-to-r from-primary to-red-500 bg-clip-text text-transparent font-black">4.9★</div>
              <div className="text-xs text-gray-500">{t('rating')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl bg-gradient-to-r from-primary to-red-500 bg-clip-text text-transparent font-black">24/7</div>
              <div className="text-xs text-gray-500">{t('support')}</div>
            </div>
          </div>

          {/* Features badges */}
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            <Badge className="bg-gradient-to-r from-primary to-red-600 text-white border-0 px-3 py-1">
              💰 {t('high_income')}
            </Badge>
            <Badge className="bg-gradient-to-r from-primary to-red-600 text-white border-0 px-3 py-1">
              ⚡ {t('instant_payment')}
            </Badge>
            <Badge className="bg-gradient-to-r from-primary to-red-600 text-white border-0 px-3 py-1">
              🛡️ {t('full_insurance')}
            </Badge>
          </div>
        </div>

        <Card className="glass-dark border border-gray-700 shadow-2xl">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-gray-800 border border-gray-700">
              <TabsTrigger value="login" className="text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-red-600 data-[state=active]:text-white">
                {t('login')}
              </TabsTrigger>
              <TabsTrigger value="register" className="text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-red-600 data-[state=active]:text-white">
                {t('register')}
              </TabsTrigger>
            </TabsList>

            {/* Error/Success Messages */}
            {error && (
              <Alert className="mb-4 border-red-500 bg-red-500/10">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <AlertDescription className="text-red-400">{error}</AlertDescription>
              </Alert>
            )}
            
            {success && (
              <Alert className="mb-4 border-green-500 bg-green-500/10">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <AlertDescription className="text-green-400">{success}</AlertDescription>
              </Alert>
            )}

            {/* Login Tab */}
            <TabsContent value="login">
              <CardHeader className="pb-4 text-center">
                <CardTitle className="text-xl text-white flex items-center justify-center">
                  <Sparkles className="w-5 h-5 mr-2 text-primary" />
                  {t('welcome_back')}
                </CardTitle>
                <CardDescription className="text-gray-400">
                  {t('login')} {t('driver_account')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="flex items-center text-gray-300">
                      <Mail className="w-4 h-4 mr-2 text-primary" />
                      {t('email')}
                    </Label>
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="driver@example.com"
                      value={loginData.email}
                      onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                      required 
                      className="h-11 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-primary"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="password" className="flex items-center text-gray-300">
                      <Shield className="w-4 h-4 mr-2 text-primary" />
                      {t('password')}
                    </Label>
                    <div className="relative">
                      <Input 
                        id="password" 
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={loginData.password}
                        onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                        required 
                        className="h-11 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-primary pr-10"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-11 w-11 px-3 text-gray-400 hover:text-white"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>

                  <div className="text-right">
                    <Button variant="link" size="sm" className="text-primary p-0 h-auto hover:text-red-400">
                      {t('forgot_password')}
                    </Button>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-11 bg-gradient-to-r from-primary to-red-600 hover:from-red-600 hover:to-red-700 text-white border-0 font-semibold" 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        {t('loading')}
                      </div>
                    ) : (
                      <>
                        <Car className="w-4 h-4 mr-2" />
                        {t('login')}
                      </>
                    )}
                  </Button>

                  {/* OAuth Divider */}
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-700"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-gray-900 text-gray-400">{t('or_continue_with')}</span>
                    </div>
                  </div>

                  {/* OAuth Buttons */}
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

            {/* Register Tab */}
            <TabsContent value="register">
              <CardHeader className="pb-4 text-center">
                <CardTitle className="text-xl text-white flex items-center justify-center">
                  <Award className="w-5 h-5 mr-2 text-primary" />
                  {t('create_account')}
                </CardTitle>
                <CardDescription className="text-gray-400">
                  انضم لأكبر شبكة سائقين في المنطقة
                </CardDescription>
              </CardHeader>
              <CardContent className="max-h-96 overflow-y-auto">
                <form onSubmit={handleRegister} className="space-y-4">
                  {/* Personal Information */}
                  <div className="bg-gradient-to-r from-primary/10 to-red-600/10 p-4 rounded-lg border border-primary/20">
                    <h3 className="text-sm mb-3 text-primary flex items-center font-semibold">
                      <User className="w-4 h-4 mr-2" />
                      {t('personal_information')}
                    </h3>
                    
                    <div className="grid gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullName" className="flex items-center text-gray-300">
                          <User className="w-4 h-4 mr-2 text-primary" />
                          {t('full_name')}
                        </Label>
                        <Input 
                          id="fullName" 
                          type="text" 
                          placeholder="الاسم الكامل"
                          value={registerData.fullName}
                          onChange={(e) => setRegisterData({...registerData, fullName: e.target.value})}
                          required 
                          className="h-11 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-primary"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="registerEmail" className="flex items-center text-gray-300">
                            <Mail className="w-4 h-4 mr-2 text-primary" />
                            {t('email')}
                          </Label>
                          <Input 
                            id="registerEmail" 
                            type="email" 
                            placeholder="driver@example.com"
                            value={registerData.email}
                            onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                            required 
                            className="h-11 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-primary"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="phone" className="flex items-center text-gray-300">
                            <Phone className="w-4 h-4 mr-2 text-primary" />
                            {t('phone_number')}
                          </Label>
                          <Input 
                            id="phone" 
                            type="tel" 
                            placeholder="+970-59-123-4567"
                            value={registerData.phone}
                            onChange={(e) => setRegisterData({...registerData, phone: e.target.value})}
                            required 
                            className="h-11 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-primary"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="nationalId" className="flex items-center text-gray-300">
                            <CreditCard className="w-4 h-4 mr-2 text-primary" />
                            {t('national_id')}
                          </Label>
                          <Input 
                            id="nationalId" 
                            type="text" 
                            placeholder="123456789"
                            value={registerData.nationalId}
                            onChange={(e) => setRegisterData({...registerData, nationalId: e.target.value})}
                            required 
                            className="h-11 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-primary"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="birthDate" className="flex items-center text-gray-300">
                            <Calendar className="w-4 h-4 mr-2 text-primary" />
                            {t('birth_date')}
                          </Label>
                          <Input 
                            id="birthDate" 
                            type="date" 
                            value={registerData.birthDate}
                            onChange={(e) => setRegisterData({...registerData, birthDate: e.target.value})}
                            required 
                            className="h-11 bg-gray-800 border-gray-700 text-white focus:border-primary"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="city" className="flex items-center text-gray-300">
                            <MapPin className="w-4 h-4 mr-2 text-primary" />
                            {t('address')}
                          </Label>
                          <Select value={registerData.city} onValueChange={(value) => setRegisterData({...registerData, city: value})} required>
                            <SelectTrigger className="h-11 bg-gray-800 border-gray-700 text-white focus:border-primary">
                              <SelectValue placeholder="اختر المدينة" />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-800 border-gray-700">
                              {cities.map((city) => (
                                <SelectItem key={city.value} value={city.value} className="text-white hover:bg-gray-700">
                                  {city.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="emergencyContact" className="flex items-center text-gray-300">
                            <Phone className="w-4 h-4 mr-2 text-primary" />
                            {t('emergency_contact')}
                          </Label>
                          <Input 
                            id="emergencyContact" 
                            type="tel" 
                            placeholder="+970-59-987-6543"
                            value={registerData.emergencyContact}
                            onChange={(e) => setRegisterData({...registerData, emergencyContact: e.target.value})}
                            required 
                            className="h-11 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-primary"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Vehicle Information */}
                  <div className="bg-gradient-to-r from-red-600/10 to-primary/10 p-4 rounded-lg border border-red-600/20">
                    <h3 className="text-sm mb-3 text-red-400 flex items-center font-semibold">
                      <Car className="w-4 h-4 mr-2" />
                      معلومات المركبة
                    </h3>
                    
                    <div className="grid gap-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="vehicleType" className="flex items-center text-gray-300">
                            <Car className="w-4 h-4 mr-2 text-primary" />
                            {t('vehicle_type')}
                          </Label>
                          <Select value={registerData.vehicleType} onValueChange={(value) => setRegisterData({...registerData, vehicleType: value})} required>
                            <SelectTrigger className="h-11 bg-gray-800 border-gray-700 text-white focus:border-primary">
                              <SelectValue placeholder="اختر نوع المركبة" />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-800 border-gray-700">
                              {vehicleTypes.map((vehicle) => (
                                <SelectItem key={vehicle.value} value={vehicle.value} className="text-white hover:bg-gray-700">
                                  {vehicle.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="vehicleModel" className="flex items-center text-gray-300">
                            <Car className="w-4 h-4 mr-2 text-primary" />
                            موديل المركبة
                          </Label>
                          <Input 
                            id="vehicleModel" 
                            type="text" 
                            placeholder="تويوتا كامري"
                            value={registerData.vehicleModel}
                            onChange={(e) => setRegisterData({...registerData, vehicleModel: e.target.value})}
                            required 
                            className="h-11 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-primary"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="vehicleYear" className="flex items-center text-gray-300">
                            <Calendar className="w-4 h-4 mr-2 text-primary" />
                            سنة الصنع
                          </Label>
                          <Input 
                            id="vehicleYear" 
                            type="number" 
                            placeholder="2020"
                            min="2000"
                            max="2025"
                            value={registerData.vehicleYear}
                            onChange={(e) => setRegisterData({...registerData, vehicleYear: e.target.value})}
                            required 
                            className="h-11 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-primary"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="vehiclePlate" className="flex items-center text-gray-300">
                            <CreditCard className="w-4 h-4 mr-2 text-primary" />
                            {t('license_plate')}
                          </Label>
                          <Input 
                            id="vehiclePlate" 
                            type="text" 
                            placeholder="12-345-67"
                            value={registerData.vehiclePlate}
                            onChange={(e) => setRegisterData({...registerData, vehiclePlate: e.target.value})}
                            required 
                            className="h-11 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-primary"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="driverLicense" className="flex items-center text-gray-300">
                            <FileText className="w-4 h-4 mr-2 text-primary" />
                            {t('driving_license')}
                          </Label>
                          <Input 
                            id="driverLicense" 
                            type="text" 
                            placeholder="رقم رخصة القيادة"
                            value={registerData.driverLicense}
                            onChange={(e) => setRegisterData({...registerData, driverLicense: e.target.value})}
                            required 
                            className="h-11 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-primary"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="experienceYears" className="flex items-center text-gray-300">
                            <Clock className="w-4 h-4 mr-2 text-primary" />
                            سنوات الخبرة
                          </Label>
                          <Select value={registerData.experienceYears} onValueChange={(value) => setRegisterData({...registerData, experienceYears: value})} required>
                            <SelectTrigger className="h-11 bg-gray-800 border-gray-700 text-white focus:border-primary">
                              <SelectValue placeholder="اختر سنوات الخبرة" />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-800 border-gray-700">
                              {experienceYears.map((exp) => (
                                <SelectItem key={exp.value} value={exp.value} className="text-white hover:bg-gray-700">
                                  {exp.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Password Section */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="registerPassword" className="flex items-center text-gray-300">
                        <Shield className="w-4 h-4 mr-2 text-primary" />
                        {t('password')}
                      </Label>
                      <div className="relative">
                        <Input 
                          id="registerPassword" 
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={registerData.password}
                          onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                          required 
                          className="h-11 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-primary pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-11 w-11 px-3 text-gray-400 hover:text-white"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword" className="flex items-center text-gray-300">
                        <Shield className="w-4 h-4 mr-2 text-primary" />
                        {t('confirm_password')}
                      </Label>
                      <div className="relative">
                        <Input 
                          id="confirmPassword" 
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={registerData.confirmPassword}
                          onChange={(e) => setRegisterData({...registerData, confirmPassword: e.target.value})}
                          required 
                          className="h-11 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-primary pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-11 w-11 px-3 text-gray-400 hover:text-white"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-11 bg-gradient-to-r from-primary to-red-600 hover:from-red-600 hover:to-red-700 text-white border-0 font-semibold" 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        {t('loading')}
                      </div>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        ابدأ القيادة مع فوري
                      </>
                    )}
                  </Button>

                  {/* OAuth Divider */}
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-700"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-gray-900 text-gray-400">{t('or_continue_with')}</span>
                    </div>
                  </div>

                  {/* OAuth Buttons */}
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

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-xs text-gray-500 mb-2">
            جميع الحقوق محفوظة © 2024 فوري | FAWRI TRANSPORT
          </p>
          <p className="text-xs text-gray-600">
            تطوير: <span className="text-primary font-semibold">©KAWAMLEH</span>
          </p>
        </div>
      </div>
    </div>
  );
}