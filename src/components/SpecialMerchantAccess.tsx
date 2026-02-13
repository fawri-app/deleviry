import { useState, useEffect } from 'react';
import { Lock, Shield, Eye, EyeOff, ArrowLeft, MessageCircle, Phone, Star, Package, ShoppingCart, Send, CheckCircle, UserCheck, Zap, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { useLanguage } from './LanguageContext';
import logoImage from 'figma:asset/831b7a28646f1c6cb445f4e6ca461cd334996377.png';
import backgroundImage from 'figma:asset/c6477fe6860bac4aef217f1dc5b2d9cddc9aab43.png';

interface SpecialMerchantAccessProps {
  onNavigateBack: () => void;
}

interface SpecialMerchant {
  id: string;
  name: string;
  speciality: string;
  description: string;
  rating: number;
  responseTime: string;
  minOrder: number;
  deliveryTime: string;
  tags: string[];
  contactMethods: string[];
}

interface CustomOrder {
  id: string;
  description: string;
  budget: string;
  deadline: string;
  category: string;
  status: 'pending' | 'quoted' | 'accepted' | 'in_progress' | 'completed';
  merchantId?: string;
  createdAt: Date;
}

export function SpecialMerchantAccess({ onNavigateBack }: SpecialMerchantAccessProps) {
  const { language, t } = useLanguage();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [selectedMerchant, setSelectedMerchant] = useState<SpecialMerchant | null>(null);
  const [showOrderDialog, setShowOrderDialog] = useState(false);
  const [showContactDialog, setShowContactDialog] = useState(false);
  const [customOrder, setCustomOrder] = useState({
    description: '',
    budget: '',
    deadline: '',
    category: ''
  });
  const [orders, setOrders] = useState<CustomOrder[]>([]);
  const [countdown, setCountdown] = useState(0);

  // Valid access codes (in real app, this would be server-side)
  const validCodes = {
    'FAWRI2024': 'premium',
    'VIP888': 'vip',
    'SPECIAL123': 'exclusive',
    'MERCHANT001': 'trusted'
  };

  // Special merchants data (normally from API)
  const specialMerchants: SpecialMerchant[] = [
    {
      id: 'sm001',
      name: 'الحرفي المتخصص',
      speciality: 'منتجات يدوية مخصصة',
      description: 'نصنع لك أي منتج يدوي حسب طلبك بجودة عالية ولمسة احترافية',
      rating: 4.9,
      responseTime: '2-4 ساعات',
      minOrder: 100,
      deliveryTime: '3-7 أيام',
      tags: ['يدوي', 'مخصص', 'جودة عالية', 'تصميم فريد'],
      contactMethods: ['whatsapp', 'phone', 'chat']
    },
    {
      id: 'sm002',
      name: 'متخصص الإلكترونيات',
      speciality: 'قطع غيار نادرة وإصلاحات متقدمة',
      description: 'نوفر قطع الغيار النادرة ونقوم بالإصلاحات المتخصصة للأجهزة الإلكترونية',
      rating: 4.8,
      responseTime: '1-3 ساعات',
      minOrder: 200,
      deliveryTime: '1-5 أيام',
      tags: ['قطع غيار', 'إصلاح', 'إلكترونيات', 'نادر'],
      contactMethods: ['phone', 'email', 'chat']
    },
    {
      id: 'sm003',
      name: 'الطباعة المتخصصة',
      speciality: 'طباعة ثلاثية الأبعاد ومواد خاصة',
      description: 'نطبع لك أي تصميم بطباعة ثلاثية الأبعاد ومواد متخصصة حسب الطلب',
      rating: 4.7,
      responseTime: '4-6 ساعات',
      minOrder: 150,
      deliveryTime: '2-10 أيام',
      tags: ['طباعة 3D', 'تصميم', 'نماذج أولية', 'مواد خاصة'],
      contactMethods: ['whatsapp', 'email', 'chat']
    },
    {
      id: 'sm004',
      name: 'المستورد الخاص',
      speciality: 'استيراد منتجات حصرية من الخارج',
      description: 'نستورد لك أي منتج من أي مكان في العالم بأفضل الأسعار وأسرع وقت',
      rating: 4.9,
      responseTime: '6-12 ساعات',
      minOrder: 500,
      deliveryTime: '7-21 يوماً',
      tags: ['استيراد', 'حصري', 'عالمي', 'نادر'],
      contactMethods: ['whatsapp', 'phone', 'email']
    }
  ];

  const categories = [
    'إلكترونيات',
    'منتجات يدوية',
    'ملابس وإكسسوارات',
    'قطع غيار',
    'طباعة وتصميم',
    'استيراد خاص',
    'خدمات تقنية',
    'أخرى'
  ];

  // Handle phone number verification and OTP sending
  const handleSendOTP = () => {
    setError('');
    
    if (!phoneNumber.trim()) {
      setError('يرجى إدخال رقم الهاتف');
      return;
    }

    if (!phoneNumber.match(/^(\+970|0970|970|0)5[0-9]{8}$/)) {
      setError('يرجى إدخال رقم هاتف فلسطيني صحيح');
      return;
    }

    // Simulate OTP sending
    setOtpSent(true);
    setCountdown(60);
    setError('');
    
    // In real app, this would call an API to send OTP
    console.log('OTP sent to:', phoneNumber);
    alert(`تم إرسال رمز التحقق إلى ${phoneNumber}`);
  };

  // Handle OTP verification
  const handleVerifyOTP = () => {
    setError('');
    
    if (!otpCode.trim()) {
      setError('يرجى إدخال رمز التحقق');
      return;
    }

    if (otpCode.length !== 6) {
      setError('رمز التحقق يجب أن يكون 6 أرقام');
      return;
    }

    // Simulate OTP verification (in real app, verify with backend)
    if (otpCode === '123456' || otpCode === '000000') {
      setOtpVerified(true);
      setIsAuthenticated(true);
      setError('');
      localStorage.setItem('fawri-special-access', 'verified-merchant');
      localStorage.setItem('fawri-special-phone', phoneNumber);
    } else {
      setError('رمز التحقق غير صحيح');
    }
  };

  // Handle custom order submission
  const handleOrderSubmission = () => {
    if (!customOrder.description || !customOrder.budget || !customOrder.deadline || !customOrder.category) {
      setError('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    const newOrder: CustomOrder = {
      id: `CO_${Date.now()}`,
      description: customOrder.description,
      budget: customOrder.budget,
      deadline: customOrder.deadline,
      category: customOrder.category,
      status: 'pending',
      merchantId: selectedMerchant?.id,
      createdAt: new Date()
    };

    setOrders(prev => [newOrder, ...prev]);
    setCustomOrder({ description: '', budget: '', deadline: '', category: '' });
    setShowOrderDialog(false);
    setError('');
    
    alert('تم إرسال طلبك بنجاح! سيتم التواصل معك قريباً.');
  };

  // Contact merchant
  const contactMerchant = (merchant: SpecialMerchant, method: string) => {
    const message = `مرحباً، أريد طلب منتج مخصص من ${merchant.name}`;
    
    switch (method) {
      case 'whatsapp':
        window.open(`https://wa.me/970599123456?text=${encodeURIComponent(message)}`);
        break;
      case 'phone':
        window.open('tel:+970599123456');
        break;
      case 'email':
        window.open(`mailto:info@fawri.com?subject=طلب خاص&body=${encodeURIComponent(message)}`);
        break;
      default:
        setSelectedMerchant(merchant);
        setShowOrderDialog(true);
        break;
    }
  };

  // Load saved orders
  useEffect(() => {
    const savedOrders = localStorage.getItem('fawri-custom-orders');
    if (savedOrders) {
      try {
        setOrders(JSON.parse(savedOrders));
      } catch (error) {
        console.warn('Error loading saved orders:', error);
      }
    }
  }, []);

  // Save orders
  useEffect(() => {
    if (orders.length > 0) {
      localStorage.setItem('fawri-custom-orders', JSON.stringify(orders));
    }
  }, [orders]);

  // Countdown timer for OTP resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Check if already authenticated
  useEffect(() => {
    const savedAccess = localStorage.getItem('fawri-special-access');
    const savedPhone = localStorage.getItem('fawri-special-phone');
    if (savedAccess && savedPhone) {
      setIsAuthenticated(true);
      setPhoneNumber(savedPhone);
      setOtpVerified(true);
    }
  }, []);

  if (!isAuthenticated) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center p-4 relative"
        style={{
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-purple-900/50 to-black/90 backdrop-blur-sm"></div>
        
        <div className="max-w-lg w-full relative z-10">
          <Card className="border-0 glass-dark shadow-2xl backdrop-blur-2xl border border-orange-500/20">
            <CardHeader className="text-center pb-4">
              <div className="flex items-center justify-center mb-6 relative">
                <Button 
                  variant="ghost" 
                  onClick={onNavigateBack}
                  className="absolute left-0 text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-300"
                >
                  <ArrowLeft className={`w-4 h-4 ${language === 'ar' ? 'ml-2' : 'mr-2'}`} />
                  {t('back')}
                </Button>
                
                {/* Large FAWRI Logo with glow effects */}
                <div className="relative">
                  <div className="absolute -inset-4 bg-gradient-to-r from-orange-500/30 via-purple-500/30 to-orange-500/30 rounded-full blur-xl animate-pulse"></div>
                  <div className="absolute -inset-2 bg-gradient-to-r from-orange-500/50 to-purple-500/50 rounded-full blur-lg animate-glow"></div>
                  <div className="relative w-20 h-20 bg-gradient-to-br from-orange-500 to-purple-600 rounded-full flex items-center justify-center shadow-2xl">
                    <img src={logoImage} alt="فوري | FAWRI" className="h-12 w-12 object-contain" />
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <CardTitle className="text-white text-3xl font-bold">
                  <span className="bg-gradient-to-r from-orange-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
                    🔐 وصول التاجر الخاص
                  </span>
                </CardTitle>
                <CardDescription className="text-gray-300 text-lg">
                  خدمة حصرية للتجار المميزين • تفعيل فوري
                </CardDescription>
                <div className="flex items-center justify-center space-x-2 space-x-reverse">
                  <Sparkles className="w-4 h-4 text-orange-400 animate-pulse" />
                  <span className="text-orange-400 text-sm font-medium">محمي بتقنية متقدمة</span>
                  <Sparkles className="w-4 h-4 text-orange-400 animate-pulse" />
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {!otpSent ? (
                // Phone Number Input
                <div className="space-y-4">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <Phone className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-white text-xl font-semibold mb-2">تفعيل الخدمة للتاجر</h3>
                    <p className="text-gray-400 text-sm">
                      أدخل رقم هاتفك للحصول على رمز التحقق وتفعيل الوصول الخاص
                    </p>
                  </div>

                  <div>
                    <Label className="text-white font-medium flex items-center">
                      <Phone className="w-4 h-4 mr-2" />
                      رقم الهاتف الفلسطيني *
                    </Label>
                    <div className="relative mt-2">
                      <Input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="مثال: 0599123456"
                        className="glass-dark border-gray-600 text-white pl-12 py-3 text-lg"
                        dir="ltr"
                      />
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
                        +970
                      </div>
                    </div>
                  </div>

                  {error && (
                    <Alert className="border-red-500/30 bg-red-900/20 backdrop-blur-sm">
                      <AlertDescription className="text-red-400">
                        ⚠️ {error}
                      </AlertDescription>
                    </Alert>
                  )}

                  <Button
                    onClick={handleSendOTP}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 border-0 py-4 text-lg font-semibold transition-all duration-300 hover:scale-105"
                    disabled={!phoneNumber.trim()}
                  >
                    <Send className="w-5 h-5 mr-2" />
                    إرسال رمز التحقق
                  </Button>
                </div>
              ) : (
                // OTP Verification
                <div className="space-y-4">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <Shield className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-white text-xl font-semibold mb-2">تأكيد رمز التحقق</h3>
                    <p className="text-gray-400 text-sm">
                      تم إرسال رمز التحقق إلى: <span className="text-orange-400 font-medium">{phoneNumber}</span>
                    </p>
                  </div>

                  <div>
                    <Label className="text-white font-medium flex items-center">
                      <Lock className="w-4 h-4 mr-2" />
                      رمز التحقق (6 أرقام) *
                    </Label>
                    <div className="relative mt-2">
                      <Input
                        type="text"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="123456"
                        className="glass-dark border-gray-600 text-white text-center py-4 text-2xl tracking-widest"
                        maxLength={6}
                        dir="ltr"
                      />
                    </div>
                  </div>

                  {error && (
                    <Alert className="border-red-500/30 bg-red-900/20 backdrop-blur-sm">
                      <AlertDescription className="text-red-400">
                        ⚠️ {error}
                      </AlertDescription>
                    </Alert>
                  )}

                  <Button
                    onClick={handleVerifyOTP}
                    className="w-full bg-gradient-to-r from-purple-600 to-indigo-700 border-0 py-4 text-lg font-semibold transition-all duration-300 hover:scale-105"
                    disabled={otpCode.length !== 6}
                  >
                    <CheckCircle className="w-5 h-5 mr-2" />
                    تأكيد الرمز
                  </Button>

                  <div className="flex justify-between items-center pt-2">
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpCode('');
                        setError('');
                      }}
                      className="text-gray-400 hover:text-white"
                    >
                      تغيير رقم الهاتف
                    </Button>
                    
                    {countdown > 0 ? (
                      <span className="text-gray-400 text-sm">
                        إعادة الإرسال بعد {countdown} ثانية
                      </span>
                    ) : (
                      <Button
                        variant="ghost"
                        onClick={handleSendOTP}
                        className="text-orange-400 hover:text-orange-300"
                      >
                        إعادة إرسال الرمز
                      </Button>
                    )}
                  </div>
                </div>
              )}

              <div className="text-center pt-4 border-t border-gray-700/50">
                <Button
                  onClick={() => setShowContactDialog(true)}
                  variant="ghost"
                  className="text-orange-400 hover:text-orange-300 hover:bg-orange-500/10"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  تواصل معنا لتفعيل الخدمة
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen relative"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Enhanced Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-black/85 via-purple-900/40 to-black/90 backdrop-blur-[2px]"></div>
      
      {/* Header */}
      <div className="glass-dark shadow-2xl border-b border-orange-500/20 sticky top-0 z-40 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4 space-x-reverse">
              <Button 
                variant="ghost" 
                onClick={onNavigateBack}
                className="text-gray-300 hover:text-white hover:bg-white/10"
              >
                <ArrowLeft className={`w-4 h-4 ${language === 'ar' ? 'ml-2' : 'mr-2'}`} />
                {t('back')}
              </Button>
              
              {/* Enhanced Large Logo */}
              <div className="relative">
                <div className="absolute -inset-3 bg-gradient-to-r from-orange-500/40 via-purple-500/40 to-orange-500/40 rounded-full blur-xl animate-pulse"></div>
                <div className="absolute -inset-1 bg-gradient-to-r from-orange-500/60 to-purple-500/60 rounded-full blur-lg"></div>
                <div className="relative w-16 h-16 bg-gradient-to-br from-orange-500 to-purple-600 rounded-full flex items-center justify-center shadow-2xl">
                  <img src={logoImage} alt="فوري | FAWRI" className="h-10 w-10 object-contain" />
                </div>
              </div>
              
              <div>
                <h1 className="text-2xl bg-gradient-to-r from-orange-400 via-purple-400 to-orange-400 bg-clip-text text-transparent font-bold">
                  السوق الخاص • فوري
                </h1>
                <p className="text-gray-300 text-sm flex items-center">
                  <Sparkles className="w-3 h-3 mr-1 text-orange-400" />
                  {t('exclusive_products')} - {t('by_request_only')}
                  <Sparkles className="w-3 h-3 ml-1 text-orange-400" />
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 space-x-reverse">
              <Button
                onClick={() => setShowContactDialog(true)}
                className="bg-gradient-to-r from-green-500 to-emerald-600 border-0 hover:scale-105 transition-all duration-300"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                تفعيل للجمهور
              </Button>
              
              <Button
                onClick={() => {
                  localStorage.removeItem('fawri-special-access');
                  localStorage.removeItem('fawri-special-phone');
                  setIsAuthenticated(false);
                  setOtpVerified(false);
                }}
                variant="outline"
                size="sm"
                className="glass-dark border-orange-500/30 text-gray-300 hover:bg-red-500/20 hover:border-red-500/50"
              >
                <Lock className="w-4 h-4 mr-2" />
                تسجيل خروج
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-orange-500/30 via-purple-500/30 to-orange-500/30 rounded-full blur-2xl animate-pulse"></div>
            <div className="relative w-24 h-24 bg-gradient-to-br from-orange-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl">
              <Shield className="w-12 h-12 text-white" />
            </div>
          </div>
          
          <h2 className="text-5xl text-white mb-4 font-bold">
            <span className="bg-gradient-to-r from-orange-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
              🏪 السوق الخاص
            </span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-6">
            منتجات حصرية وخدمات مخصصة من تجار متخصصين - حسب الطلب فقط
          </p>
          
          <div className="flex flex-wrap justify-center gap-4 mb-6">
            <Badge className="bg-gradient-to-r from-green-500/80 to-emerald-600/80 text-white backdrop-blur-sm px-4 py-2 text-sm">
              <CheckCircle className="w-4 h-4 mr-2" />
              ✨ وصول حصري مؤكد
            </Badge>
            <Badge className="bg-gradient-to-r from-orange-500/80 to-purple-600/80 text-white backdrop-blur-sm px-4 py-2 text-sm">
              <UserCheck className="w-4 h-4 mr-2" />
              تاجر معتمد: {phoneNumber}
            </Badge>
          </div>
          
          <div className="text-center">
            <Button
              onClick={() => setShowContactDialog(true)}
              className="bg-gradient-to-r from-orange-500 to-purple-600 border-0 px-8 py-3 text-lg font-semibold hover:scale-105 transition-all duration-300 shadow-2xl"
            >
              <Zap className="w-5 h-5 mr-2" />
              تفعيل الخدمة للجمهور الآن
            </Button>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Special Merchants */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl text-white font-bold">التجار المختصون</h3>
              <Button
                onClick={() => setShowOrderDialog(true)}
                className="bg-gradient-to-r from-green-600 to-emerald-700 border-0"
              >
                <Package className="w-4 h-4 mr-2" />
                {t('custom_order')}
              </Button>
            </div>

            <div className="grid gap-6">
              {specialMerchants.map((merchant) => (
                <Card key={merchant.id} className="border-0 glass-dark shadow-2xl backdrop-blur-2xl border border-orange-500/20 hover:border-orange-500/40 transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h4 className="text-white font-bold text-xl mb-2">{merchant.name}</h4>
                        <p className="text-orange-400 font-medium mb-2">{merchant.speciality}</p>
                        <p className="text-gray-400 text-sm mb-4">{merchant.description}</p>
                      </div>
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-500 fill-current mr-1" />
                        <span className="text-white font-medium">{merchant.rating}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                      <div className="text-center p-3 glass rounded-lg">
                        <div className="text-green-400 font-bold">{merchant.responseTime}</div>
                        <div className="text-gray-400 text-xs">وقت الرد</div>
                      </div>
                      <div className="text-center p-3 glass rounded-lg">
                        <div className="text-blue-400 font-bold">{merchant.minOrder} ₪</div>
                        <div className="text-gray-400 text-xs">أقل طلب</div>
                      </div>
                      <div className="text-center p-3 glass rounded-lg">
                        <div className="text-purple-400 font-bold">{merchant.deliveryTime}</div>
                        <div className="text-gray-400 text-xs">التسليم</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {merchant.tags.map((tag, index) => (
                        <Badge key={index} variant="outline" className="border-gray-600 text-gray-400 text-xs">
                          #{tag}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex space-x-2 space-x-reverse">
                      {merchant.contactMethods.includes('whatsapp') && (
                        <Button
                          onClick={() => contactMerchant(merchant, 'whatsapp')}
                          className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 border-0"
                        >
                          💬 واتساب
                        </Button>
                      )}
                      {merchant.contactMethods.includes('phone') && (
                        <Button
                          onClick={() => contactMerchant(merchant, 'phone')}
                          className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 border-0"
                        >
                          <Phone className="w-4 h-4 mr-2" />
                          اتصال
                        </Button>
                      )}
                      <Button
                        onClick={() => contactMerchant(merchant, 'chat')}
                        variant="outline"
                        className="flex-1 glass-dark border-gray-600 text-gray-300"
                      >
                        <MessageCircle className="w-4 h-4 mr-2" />
                        دردشة
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* My Orders */}
            <Card className="border-0 glass-dark shadow-2xl backdrop-blur-2xl border border-orange-500/20">
              <CardHeader>
                <CardTitle className="text-white text-xl">📦 طلباتي المخصصة</CardTitle>
              </CardHeader>
              <CardContent>
                {orders.length === 0 ? (
                  <div className="text-center py-8">
                    <ShoppingCart className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400">لا توجد طلبات مخصصة حتى الآن</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.slice(0, 3).map((order) => (
                      <div key={order.id} className="glass rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-white font-medium text-sm">طلب #{order.id.slice(-6)}</span>
                          <Badge variant={
                            order.status === 'completed' ? 'default' :
                            order.status === 'pending' ? 'destructive' :
                            'secondary'
                          } className="text-xs">
                            {order.status === 'completed' ? 'مكتمل' :
                             order.status === 'pending' ? 'في الانتظار' :
                             order.status}
                          </Badge>
                        </div>
                        <p className="text-gray-400 text-xs line-clamp-2">{order.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* How it Works */}
            <Card className="border-0 glass-dark shadow-2xl backdrop-blur-2xl border border-orange-500/20">
              <CardHeader>
                <CardTitle className="text-white text-xl">❓ كيف يعمل؟</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex items-start space-x-3 space-x-reverse">
                  <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold">1</div>
                  <div>
                    <div className="text-white font-medium">اختر التاجر المناسب</div>
                    <div className="text-gray-400">حسب التخصص والتقييمات</div>
                  </div>
                </div>
                <div className="flex items-start space-x-3 space-x-reverse">
                  <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold">2</div>
                  <div>
                    <div className="text-white font-medium">اطلب منتجك المخصص</div>
                    <div className="text-gray-400">وصف مفصل لما تريد</div>
                  </div>
                </div>
                <div className="flex items-start space-x-3 space-x-reverse">
                  <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold">3</div>
                  <div>
                    <div className="text-white font-medium">احصل على عرض سعر</div>
                    <div className="text-gray-400">خلال ساعات قليلة</div>
                  </div>
                </div>
                <div className="flex items-start space-x-3 space-x-reverse">
                  <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold">4</div>
                  <div>
                    <div className="text-white font-medium">استلم منتجك</div>
                    <div className="text-gray-400">حسب الموعد المتفق عليه</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Support */}
            <Card className="border-0 glass-dark shadow-2xl backdrop-blur-2xl border border-orange-500/20">
              <CardHeader>
                <CardTitle className="text-white text-xl">📞 دعم خاص</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full bg-gradient-to-r from-green-500 to-emerald-600 border-0">
                  <Phone className="w-4 h-4 mr-2" />
                  خط الدعم المخصص
                </Button>
                <Button variant="outline" className="w-full glass-dark border-gray-600 text-gray-300">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  دردشة فورية
                </Button>
                <div className="text-center text-sm text-gray-400">
                  دعم 24/7 للعملاء المميزين
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Contact Dialog */}
      <Dialog open={showContactDialog} onOpenChange={setShowContactDialog}>
        <DialogContent className="glass-dark border-orange-500/30 text-white max-w-lg backdrop-blur-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl bg-gradient-to-r from-orange-400 to-purple-400 bg-clip-text text-transparent">
              🚀 تفعيل الخدمة للجمهور
            </DialogTitle>
            <DialogDescription className="text-gray-300">
              تواصل معنا لتفعيل خدمة الوصول الخاص وجعلها متاحة للجمهور
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="text-center p-6 glass rounded-lg border border-orange-500/30">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-white text-lg font-semibold mb-2">تواصل فوري</h3>
              <p className="text-gray-400 text-sm mb-4">
                تحدث معنا مباشرة لتفعيل خدمتك الخاصة
              </p>
              <div className="space-y-3">
                <Button
                  onClick={() => window.open('https://wa.me/970599123456?text=أريد تفعيل خدمة الوصول الخاص للجمهور')}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 border-0"
                >
                  💬 واتساب فوري
                </Button>
                <Button
                  onClick={() => window.open('tel:+970599123456')}
                  className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 border-0"
                >
                  <Phone className="w-4 h-4 mr-2" />
                  اتصال مباشر
                </Button>
                <Button
                  onClick={() => window.open('mailto:merchants@fawri.com?subject=تفعيل الخدمة الخاصة&body=أريد تفعيل خدمة الوصول الخاص للجمهور')}
                  variant="outline"
                  className="w-full glass-dark border-orange-500/30 text-gray-300"
                >
                  📧 بريد إلكتروني
                </Button>
              </div>
            </div>
            
            <div className="text-center text-sm text-gray-400 border-t border-gray-700 pt-4">
              <p>سيتم الرد عليك خلال 24 ساعة • دعم مميز للتجار الخاصين</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Custom Order Dialog */}
      <Dialog open={showOrderDialog} onOpenChange={setShowOrderDialog}>
        <DialogContent className="glass-dark border-orange-500/30 text-white max-w-lg max-h-[90vh] overflow-y-auto backdrop-blur-2xl">
          <DialogHeader>
            <DialogTitle>{t('custom_order')}</DialogTitle>
            <DialogDescription className="text-gray-400">
              اطلب منتجاً مخصصاً حسب احتياجاتك الخاصة
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-white">وصف المنتج المطلوب *</Label>
              <Textarea
                value={customOrder.description}
                onChange={(e) => setCustomOrder(prev => ({ ...prev, description: e.target.value }))}
                placeholder="اكتب وصفاً مفصلاً للمنتج الذي تريده..."
                className="glass-dark border-gray-600 text-white min-h-[100px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-white">الميزانية المتوقعة *</Label>
                <Input
                  value={customOrder.budget}
                  onChange={(e) => setCustomOrder(prev => ({ ...prev, budget: e.target.value }))}
                  placeholder="مثال: 500 ₪"
                  className="glass-dark border-gray-600 text-white"
                />
              </div>
              <div>
                <Label className="text-white">الموعد النهائي *</Label>
                <Input
                  type="date"
                  value={customOrder.deadline}
                  onChange={(e) => setCustomOrder(prev => ({ ...prev, deadline: e.target.value }))}
                  className="glass-dark border-gray-600 text-white"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>

            <div>
              <Label className="text-white">الفئة *</Label>
              <select
                value={customOrder.category}
                onChange={(e) => setCustomOrder(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-4 py-2 glass-dark border border-gray-600 text-white rounded-lg"
              >
                <option value="">اختر الفئة</option>
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            {selectedMerchant && (
              <div className="p-4 glass rounded-lg border border-orange-500/30">
                <p className="text-orange-400 font-medium">
                  🎯 سيتم إرسال الطلب إلى: {selectedMerchant.name}
                </p>
              </div>
            )}

            {error && (
              <Alert className="border-red-500/30 bg-red-900/20">
                <AlertDescription className="text-red-400">
                  ⚠️ {error}
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-2 gap-4 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setShowOrderDialog(false);
                  setError('');
                  setSelectedMerchant(null);
                }}
                className="glass-dark border-gray-600 text-gray-300"
              >
                {t('cancel')}
              </Button>
              <Button
                onClick={handleOrderSubmission}
                className="bg-gradient-to-r from-purple-600 to-indigo-700 border-0"
              >
                إرسال الطلب
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <div className="bg-black/60 border-t border-orange-500/20 py-6 mt-12 backdrop-blur-xl relative z-10">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm">
            {t('copyright')} © 2024 فوري FAWRI | {t('developed_by')} 
            <span className="text-orange-400 font-medium"> ©KAWAMLEH</span>
          </p>
        </div>
      </div>
    </div>
  );
}