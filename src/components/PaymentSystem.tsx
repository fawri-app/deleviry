import { useState } from 'react';
import { CreditCard, Smartphone, DollarSign, Shield, CheckCircle, AlertCircle, Apple, Wallet, Building2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { useLanguage } from './LanguageContext';

interface PaymentSystemProps {
  amount: number;
  currency?: string;
  onPaymentSuccess: (paymentData: any) => void;
  onCancel: () => void;
  userType?: 'customer' | 'driver' | 'merchant';
}

export function PaymentSystem({ 
  amount, 
  currency = '₪', 
  onPaymentSuccess, 
  onCancel,
  userType = 'customer'
}: PaymentSystemProps) {
  const { language, t } = useLanguage();
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [cardData, setCardData] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'select' | 'details' | 'processing' | 'success'>('select');

  const paymentMethods = [
    {
      id: 'visa',
      name: 'بطاقة ائتمان (Visa/MasterCard)',
      nameEn: 'Credit Card (Visa/MasterCard)',
      icon: CreditCard,
      gradient: 'from-blue-600 to-indigo-700',
      description: 'دفع آمن بالبطاقة الائتمانية',
      descriptionEn: 'Secure credit card payment',
      popular: true
    },
    {
      id: 'apple-pay',
      name: 'Apple Pay',
      nameEn: 'Apple Pay',
      icon: Apple,
      gradient: 'from-gray-800 to-black',
      description: 'دفع سريع وآمن مع Apple Pay',
      descriptionEn: 'Quick and secure payment with Apple Pay',
      available: /iPad|iPhone|iPod/.test(navigator.userAgent)
    },
    {
      id: 'jawwal-pay',
      name: 'جوال باي (Jawwal Pay)',
      nameEn: 'Jawwal Pay',
      icon: Smartphone,
      gradient: 'from-green-600 to-emerald-700',
      description: 'محفظة جوال الرقمية الفلسطينية',
      descriptionEn: 'Palestinian Jawwal digital wallet',
      popular: true
    },
    {
      id: 'pal-card',
      name: 'بال كارد (Pal Card)',
      nameEn: 'Pal Card',
      icon: Building2,
      gradient: 'from-red-600 to-red-800',
      description: 'بطاقة البنك الفلسطيني',
      descriptionEn: 'Palestine Bank Card'
    },
    {
      id: 'cash',
      name: userType === 'driver' ? 'دفع كاش للشركة' : 'دفع عند التسليم',
      nameEn: userType === 'driver' ? 'Cash Payment to Company' : 'Cash on Delivery',
      icon: DollarSign,
      gradient: 'from-orange-600 to-red-600',
      description: userType === 'driver' 
        ? 'دفع نقدي مباشر لإدارة فوري' 
        : 'ادفع عند استلام الطلب',
      descriptionEn: userType === 'driver' 
        ? 'Direct cash payment to FAWRI management' 
        : 'Pay when you receive your order'
    },
    {
      id: 'bank-transfer',
      name: 'تحويل بنكي',
      nameEn: 'Bank Transfer',
      icon: Building2,
      gradient: 'from-purple-600 to-purple-800',
      description: 'تحويل مباشر من حسابك البنكي',
      descriptionEn: 'Direct transfer from your bank account'
    }
  ];

  const handleMethodSelect = (methodId: string) => {
    setSelectedMethod(methodId);
    if (methodId === 'apple-pay' || methodId === 'cash') {
      setPaymentStep('processing');
      processPayment(methodId);
    } else {
      setPaymentStep('details');
    }
  };

  const processPayment = async (method: string) => {
    setIsProcessing(true);
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const paymentData = {
      method,
      amount,
      currency,
      timestamp: new Date().toISOString(),
      transactionId: `FAWRI_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };

    if (method === 'visa') {
      paymentData.cardLast4 = cardData.number.slice(-4);
    } else if (method === 'jawwal-pay') {
      paymentData.phoneNumber = phoneNumber;
    }

    setPaymentStep('success');
    setIsProcessing(false);
    
    setTimeout(() => {
      onPaymentSuccess(paymentData);
    }, 1500);
  };

  const handleCardPayment = () => {
    if (cardData.number && cardData.name && cardData.expiry && cardData.cvv) {
      setPaymentStep('processing');
      processPayment('visa');
    }
  };

  const handleJawwalPayment = () => {
    if (phoneNumber) {
      setPaymentStep('processing');
      processPayment('jawwal-pay');
    }
  };

  if (paymentStep === 'success') {
    return (
      <Card className="border-0 glass-dark shadow-2xl max-w-md mx-auto">
        <CardContent className="text-center py-12">
          <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-2xl text-white mb-4">تم الدفع بنجاح! ✅</h3>
          <p className="text-gray-400 mb-6">
            تم معالجة دفعتك بمبلغ {amount} {currency} بنجاح
          </p>
          <div className="text-sm text-gray-500">
            معرف العملية: FAWRI_{Date.now()}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (paymentStep === 'processing') {
    return (
      <Card className="border-0 glass-dark shadow-2xl max-w-md mx-auto">
        <CardContent className="text-center py-12">
          <div className="w-20 h-20 bg-gradient-to-r from-orange-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-2xl text-white mb-4">جاري معالجة الدفع...</h3>
          <p className="text-gray-400 mb-6">
            يرجى الانتظار، لا تغلق هذه النافذة
          </p>
          <div className="loading-shimmer h-2 rounded-full mb-4"></div>
        </CardContent>
      </Card>
    );
  }

  if (paymentStep === 'details') {
    return (
      <div className="max-w-md mx-auto">
        <Card className="border-0 glass-dark shadow-2xl">
          <CardHeader>
            <CardTitle className="text-white text-xl">
              💳 تفاصيل الدفع
            </CardTitle>
            <CardDescription className="text-gray-400">
              المبلغ: {amount} {currency}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {selectedMethod === 'visa' && (
              <>
                <div>
                  <Label className="text-white mb-2 block">رقم البطاقة</Label>
                  <Input
                    placeholder="1234 5678 9012 3456"
                    value={cardData.number}
                    onChange={(e) => setCardData({...cardData, number: e.target.value})}
                    className="glass-dark border-gray-600 text-white"
                    maxLength={19}
                  />
                </div>
                <div>
                  <Label className="text-white mb-2 block">اسم حامل البطاقة</Label>
                  <Input
                    placeholder="الاسم كما هو مكتوب على البطاقة"
                    value={cardData.name}
                    onChange={(e) => setCardData({...cardData, name: e.target.value})}
                    className="glass-dark border-gray-600 text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-white mb-2 block">تاريخ الانتهاء</Label>
                    <Input
                      placeholder="MM/YY"
                      value={cardData.expiry}
                      onChange={(e) => setCardData({...cardData, expiry: e.target.value})}
                      className="glass-dark border-gray-600 text-white"
                      maxLength={5}
                    />
                  </div>
                  <div>
                    <Label className="text-white mb-2 block">CVV</Label>
                    <Input
                      placeholder="123"
                      value={cardData.cvv}
                      onChange={(e) => setCardData({...cardData, cvv: e.target.value})}
                      className="glass-dark border-gray-600 text-white"
                      maxLength={4}
                      type="password"
                    />
                  </div>
                </div>
                <Button 
                  onClick={handleCardPayment}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 border-0 py-3"
                  disabled={!cardData.number || !cardData.name || !cardData.expiry || !cardData.cvv}
                >
                  دفع {amount} {currency}
                </Button>
              </>
            )}

            {selectedMethod === 'jawwal-pay' && (
              <>
                <div>
                  <Label className="text-white mb-2 block">رقم الهاتف المسجل في جوال باي</Label>
                  <Input
                    placeholder="059-123-4567"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="glass-dark border-gray-600 text-white"
                  />
                </div>
                <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4">
                  <p className="text-green-400 text-sm">
                    📱 سيتم إرسال طلب دفع إلى تطبيق جوال باي الخاص بك
                  </p>
                </div>
                <Button 
                  onClick={handleJawwalPayment}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 border-0 py-3"
                  disabled={!phoneNumber}
                >
                  إرسال طلب الدفع
                </Button>
              </>
            )}

            {selectedMethod === 'pal-card' && (
              <>
                <div>
                  <Label className="text-white mb-2 block">رقم بال كارد</Label>
                  <Input
                    placeholder="1234 5678 9012 3456"
                    className="glass-dark border-gray-600 text-white"
                  />
                </div>
                <div>
                  <Label className="text-white mb-2 block">الرقم السري</Label>
                  <Input
                    placeholder="****"
                    type="password"
                    className="glass-dark border-gray-600 text-white"
                    maxLength={4}
                  />
                </div>
                <Button 
                  onClick={() => processPayment('pal-card')}
                  className="w-full bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 border-0 py-3"
                >
                  دفع {amount} {currency}
                </Button>
              </>
            )}

            {selectedMethod === 'bank-transfer' && (
              <>
                <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
                  <h4 className="text-blue-400 font-medium mb-3">معلومات التحويل البنكي:</h4>
                  <div className="space-y-2 text-sm text-gray-300">
                    <p><strong>اسم المستفيد:</strong> شركة فوري للنقل الذكي</p>
                    <p><strong>رقم الحساب:</strong> 123456789</p>
                    <p><strong>البنك:</strong> بنك فلسطين</p>
                    <p><strong>المبلغ:</strong> {amount} {currency}</p>
                  </div>
                </div>
                <Button 
                  onClick={() => processPayment('bank-transfer')}
                  className="w-full bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 border-0 py-3"
                >
                  تأكيد التحويل
                </Button>
              </>
            )}

            <Button 
              variant="outline"
              onClick={() => setPaymentStep('select')}
              className="w-full glass-dark border-gray-600 text-gray-300"
            >
              العودة لطرق الدفع
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="border-0 glass-dark shadow-2xl">
        <CardHeader>
          <CardTitle className="text-white text-2xl text-center">
            💳 اختر طريقة الدفع
          </CardTitle>
          <CardDescription className="text-gray-400 text-center">
            المبلغ المطلوب: <span className="text-orange-400 font-bold text-lg">{amount} {currency}</span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {paymentMethods.map((method) => {
              const IconComponent = method.icon;
              const isAvailable = method.available !== false;
              
              return (
                <Card 
                  key={method.id}
                  className={`border-0 glass cursor-pointer transition-all duration-300 hover:scale-[1.02] ${
                    !isAvailable ? 'opacity-50 cursor-not-allowed' : ''
                  } ${selectedMethod === method.id ? 'ring-2 ring-orange-500' : ''}`}
                  onClick={() => isAvailable && handleMethodSelect(method.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 space-x-reverse">
                        <div className={`w-12 h-12 bg-gradient-to-r ${method.gradient} rounded-xl flex items-center justify-center`}>
                          <IconComponent className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h4 className="text-white font-semibold">
                            {language === 'ar' ? method.name : method.nameEn}
                          </h4>
                          <p className="text-gray-400 text-sm">
                            {language === 'ar' ? method.description : method.descriptionEn}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        {method.popular && (
                          <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 text-xs">
                            الأكثر استخداماً
                          </Badge>
                        )}
                        {!isAvailable && (
                          <Badge variant="outline" className="border-gray-600 text-gray-500 text-xs">
                            غير متاح
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Separator className="my-6 bg-gray-700" />

          <div className="flex items-center justify-center space-x-4 space-x-reverse text-sm text-gray-400">
            <Shield className="w-4 h-4 text-green-500" />
            <span>جميع المدفوعات محمية بتشفير SSL 256-bit</span>
          </div>

          <div className="mt-6 text-center">
            <Button 
              variant="outline"
              onClick={onCancel}
              className="glass-dark border-gray-600 text-gray-300 hover:text-white"
            >
              إلغاء العملية
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}