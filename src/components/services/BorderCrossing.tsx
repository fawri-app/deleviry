import { useState, useEffect } from 'react';
import { ArrowRightLeft, MapPin, Clock, Users, Car, ArrowLeft, Calendar, Phone, MessageCircle, Star, Shield, CreditCard, Navigation, AlertTriangle, FileText, BookOpen } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { Checkbox } from '../ui/checkbox';
import { Alert, AlertDescription } from '../ui/alert';
import { useLanguage } from '../LanguageContext';
import { PaymentSystem } from '../PaymentSystem';
import logoImage from 'figma:asset/831b7a28646f1c6cb445f4e6ca461cd334996377.png';

interface BorderCrossingProps {
  onNavigateBack: () => void;
}

export function BorderCrossing({ onNavigateBack }: BorderCrossingProps) {
  const { language, t } = useLanguage();
  const [crossingType, setCrossingType] = useState('');
  const [fromLocation, setFromLocation] = useState('');
  const [toLocation, setToLocation] = useState('');
  const [passengers, setPassengers] = useState('1');
  const [crossingDate, setCrossingDate] = useState('');
  const [crossingTime, setCrossingTime] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [hasDocuments, setHasDocuments] = useState(false);
  const [needsAssistance, setNeedsAssistance] = useState(false);
  const [specialRequests, setSpecialRequests] = useState('');
  const [estimatedPrice, setEstimatedPrice] = useState(0);
  const [showPayment, setShowPayment] = useState(false);
  const [bookingData, setBookingData] = useState<any>(null);

  const crossingPoints = [
    {
      id: 'allenby',
      name: 'جسر الملك حسين (اللنبي)',
      nameEn: 'King Hussein Bridge (Allenby)',
      nameHe: 'גשר המלך חוסיין (אלנבי)',
      from: 'الضفة الغربية',
      to: 'الأردن',
      operatingHours: '24/7',
      processingTime: '2-4 ساعات',
      basePrice: 150,
      features: ['فحص أمني', 'جمارك', 'مرافقة مختصة']
    },
    {
      id: 'beit-shean',
      name: 'جسر الشيخ حسين',
      nameEn: 'Sheikh Hussein Bridge',
      nameHe: 'גשר השייח\' חוסיין',
      from: 'شمال فلسطين',
      to: 'الأردن',
      operatingHours: '6:30-22:00',
      processingTime: '1-3 ساعات',
      basePrice: 120,
      features: ['معبر سريع', 'خدمات VIP', 'موقف آمن']
    },
    {
      id: 'taba',
      name: 'معبر طابا',
      nameEn: 'Taba Crossing',
      nameHe: 'מעבר טאבה',
      from: 'إيلات',
      to: 'مصر',
      operatingHours: '24/7',
      processingTime: '30 دقيقة - 2 ساعة',
      basePrice: 80,
      features: ['معبر سياحي', 'إجراءات مبسطة', 'مرشد سياحي']
    },
    {
      id: 'rafah',
      name: 'معبر رفح',
      nameEn: 'Rafah Crossing',
      nameHe: 'מעבר רפיח',
      from: 'غزة',
      to: 'مصر',
      operatingHours: 'متغير',
      processingTime: '3-8 ساعات',
      basePrice: 200,
      features: ['معبر حكومي', 'تنسيق مسبق', 'مرافقة إجبارية'],
      warning: 'يتطلب تنسيق مسبق مع السلطات'
    },
    {
      id: 'erez',
      name: 'معبر إيريز',
      nameEn: 'Erez Crossing',
      nameHe: 'מעבר אירז',
      from: 'غزة',
      to: 'إسرائيل',
      operatingHours: '5:00-16:00',
      processingTime: '2-6 ساعات',
      basePrice: 180,
      features: ['معبر مشاة', 'فحص أمني مكثف', 'تصاريح مطلوبة'],
      warning: 'للحالات الإنسانية والطبية فقط'
    }
  ];

  const vehicleTypes = [
    {
      id: 'private-car',
      name: 'سيارة خاصة',
      nameEn: 'Private Car',
      nameHe: 'רכב פרטי',
      description: 'سيارة خاصة مع سائق مرخص',
      multiplier: 1.0,
      icon: Car,
      features: ['سائق مرخص', 'تأمين شامل', 'راحة كاملة']
    },
    {
      id: 'minibus',
      name: 'باص صغير',
      nameEn: 'Minibus',
      nameHe: 'מיניבוס',
      description: 'باص صغير للمجموعات',
      multiplier: 1.5,
      icon: Users,
      features: ['حتى 15 راكب', 'مكيف', 'مساحة للأمتعة']
    },
    {
      id: 'vip-transfer',
      name: 'نقل VIP',
      nameEn: 'VIP Transfer',
      nameHe: 'העברה VIP',
      description: 'خدمة نقل فاخرة مع مساعد شخصي',
      multiplier: 2.5,
      icon: Star,
      features: ['مساعد شخصي', 'إجراءات مسرعة', 'صالة انتظار VIP']
    }
  ];

  const locations = {
    westbank: ['رام الله', 'القدس', 'بيت لحم', 'نابلس', 'الخليل', 'جنين', 'طولكرم', 'قلقيلية'],
    gaza: ['غزة', 'خان يونس', 'رفح', 'دير البلح', 'جباليا'],
    israel: ['تل أبيب', 'حيفا', 'إيلات', 'القدس الغربية', 'بئر السبع'],
    jordan: ['عمان', 'إربد', 'العقبة', 'الزرقاء'],
    egypt: ['القاهرة', 'الإسكندرية', 'شرم الشيخ', 'الغردقة', 'العريش']
  };

  // Calculate estimated price
  useEffect(() => {
    if (crossingType && vehicleType && passengers) {
      const crossing = crossingPoints.find(c => c.id === crossingType);
      const vehicle = vehicleTypes.find(v => v.id === vehicleType);
      
      if (crossing && vehicle) {
        let price = crossing.basePrice * vehicle.multiplier;
        
        // Additional passengers
        const passengerCount = parseInt(passengers) || 1;
        if (passengerCount > 1) {
          price += (passengerCount - 1) * 30;
        }
        
        // VIP assistance
        if (needsAssistance) {
          price += 100;
        }
        
        setEstimatedPrice(Math.round(price));
      }
    }
  }, [crossingType, vehicleType, passengers, needsAssistance]);

  const handleBooking = () => {
    const crossing = crossingPoints.find(c => c.id === crossingType);
    const vehicle = vehicleTypes.find(v => v.id === vehicleType);
    
    if (!crossing || !vehicle || !fromLocation || !toLocation || !crossingDate || !crossingTime) {
      alert(language === 'ar' ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields');
      return;
    }

    if (!hasDocuments) {
      alert(language === 'ar' ? 'يرجى تأكيد وجود الوثائق المطلوبة' : 'Please confirm you have required documents');
      return;
    }

    const booking = {
      type: 'border-crossing',
      crossing: crossing,
      vehicle: vehicle,
      fromLocation,
      toLocation,
      passengers: parseInt(passengers),
      crossingDate,
      crossingTime,
      needsAssistance,
      specialRequests,
      estimatedPrice,
      bookingId: `BORDER_${Date.now()}`
    };

    setBookingData(booking);
    setShowPayment(true);
  };

  const handlePaymentSuccess = (paymentData: any) => {
    const completeBooking = {
      ...bookingData,
      payment: paymentData,
      status: 'confirmed',
      confirmationCode: `FAWRI-${Date.now()}`
    };

    console.log('Border crossing booking completed:', completeBooking);
    
    alert(`تم تأكيد حجز عبور الحدود بنجاح!\nرقم التأكيد: ${completeBooking.confirmationCode}`);
    onNavigateBack();
  };

  if (showPayment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <Button 
              variant="ghost" 
              onClick={() => setShowPayment(false)}
              className="text-gray-300 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              العودة للحجز
            </Button>
            <div className="flex items-center space-x-3 space-x-reverse">
              <img src={logoImage} alt="فوري | FAWRI" className="h-8 w-8" />
              <span className="text-white font-semibold">فوري FAWRI</span>
            </div>
          </div>

          <PaymentSystem
            amount={estimatedPrice}
            currency="₪"
            onPaymentSuccess={handlePaymentSuccess}
            onCancel={() => setShowPayment(false)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Header */}
      <div className="glass-dark shadow-2xl border-b border-gray-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4 space-x-reverse">
              <Button 
                variant="ghost" 
                onClick={onNavigateBack}
                className="text-gray-300 hover:text-white"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                العودة
              </Button>
              <div className="relative">
                <div className="absolute -inset-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-full blur-md opacity-30"></div>
                <img src={logoImage} alt="فوري | FAWRI" className="relative h-10 w-10 object-contain" />
              </div>
              <div>
                <h1 className="text-xl bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent font-bold">
                  خدمة الجسور والحدود
                </h1>
                <p className="text-gray-400 text-sm">عبور آمن ومريح للحدود</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-gradient-to-r from-indigo-600 to-purple-700 rounded-full flex items-center justify-center mx-auto mb-6">
            <ArrowRightLeft className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl text-white mb-4 font-bold">
            🌉 خدمة عبور الحدود والجسور
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            احجز رحلتك لعبور الحدود مع فوري واستمتع بخدمة مرافقة مهنية وإجراءات مبسطة
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-2xl flex items-center">
                  <FileText className="w-6 h-6 mr-3 text-orange-500" />
                  📋 احجز رحلة عبور الحدود
                </CardTitle>
                <CardDescription className="text-gray-400">
                  املأ النموذج أدناه لحجز خدمة عبور الحدود مع المرافقة المهنية
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Warning Alert */}
                <Alert className="border-yellow-500/30 bg-yellow-900/20">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription className="text-yellow-400">
                    ⚠️ تأكد من حمل جميع الوثائق المطلوبة قبل السفر. قد تختلف الإجراءات حسب الجنسية والوجهة.
                  </AlertDescription>
                </Alert>

                {/* Crossing Point Selection */}
                <div>
                  <Label className="text-white mb-3 block font-medium">نقطة العبور</Label>
                  <div className="grid gap-3">
                    {crossingPoints.map((crossing) => (
                      <Card
                        key={crossing.id}
                        className={`border-0 glass cursor-pointer transition-all duration-300 ${
                          crossingType === crossing.id ? 'ring-2 ring-orange-500' : ''
                        } ${crossing.warning ? 'border border-red-500/30' : ''}`}
                        onClick={() => setCrossingType(crossing.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <h4 className="text-white font-semibold mb-1">
                                {language === 'ar' ? crossing.name : 
                                 language === 'he' ? crossing.nameHe : 
                                 crossing.nameEn}
                              </h4>
                              <p className="text-gray-400 text-sm mb-2">
                                {crossing.from} ← {crossing.to}
                              </p>
                              
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <div>
                                  <span className="text-gray-500">ساعات العمل:</span>
                                  <span className="text-gray-300 mr-2">{crossing.operatingHours}</span>
                                </div>
                                <div>
                                  <span className="text-gray-500">وقت المعالجة:</span>
                                  <span className="text-gray-300 mr-2">{crossing.processingTime}</span>
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-1 mt-2">
                                {crossing.features.map((feature, i) => (
                                  <Badge key={i} variant="outline" className="border-gray-600 text-gray-400 text-xs">
                                    {feature}
                                  </Badge>
                                ))}
                              </div>

                              {crossing.warning && (
                                <div className="mt-2 p-2 bg-red-900/20 border border-red-500/30 rounded text-red-400 text-xs">
                                  ⚠️ {crossing.warning}
                                </div>
                              )}
                            </div>
                            <div className="text-right ml-4">
                              <div className="text-orange-400 font-bold text-lg">
                                {crossing.basePrice}+ ₪
                              </div>
                              <div className="text-gray-500 text-sm">سعر أساسي</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Locations */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-white mb-2 block font-medium">من (موقع الانطلاق)</Label>
                    <Select value={fromLocation} onValueChange={setFromLocation}>
                      <SelectTrigger className="glass-dark border-gray-600 text-white h-12">
                        <SelectValue placeholder="اختر المدينة" />
                      </SelectTrigger>
                      <SelectContent className="glass-dark border-gray-700">
                        {Object.entries(locations).map(([region, cities]) => (
                          cities.map((city) => (
                            <SelectItem key={city} value={city} className="text-white hover:bg-gray-800">
                              {city}
                            </SelectItem>
                          ))
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-white mb-2 block font-medium">إلى (الوجهة)</Label>
                    <Select value={toLocation} onValueChange={setToLocation}>
                      <SelectTrigger className="glass-dark border-gray-600 text-white h-12">
                        <SelectValue placeholder="اختر الوجهة" />
                      </SelectTrigger>
                      <SelectContent className="glass-dark border-gray-700">
                        {Object.entries(locations).map(([region, cities]) => (
                          cities.map((city) => (
                            <SelectItem key={city} value={city} className="text-white hover:bg-gray-800">
                              {city}
                            </SelectItem>
                          ))
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Date, Time, Passengers */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-white mb-2 block font-medium">تاريخ العبور</Label>
                    <Input
                      type="date"
                      value={crossingDate}
                      onChange={(e) => setCrossingDate(e.target.value)}
                      className="glass-dark border-gray-600 text-white h-12"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <Label className="text-white mb-2 block font-medium">وقت العبور المفضل</Label>
                    <Input
                      type="time"
                      value={crossingTime}
                      onChange={(e) => setCrossingTime(e.target.value)}
                      className="glass-dark border-gray-600 text-white h-12"
                    />
                  </div>
                  <div>
                    <Label className="text-white mb-2 block font-medium">عدد المسافرين</Label>
                    <Select value={passengers} onValueChange={setPassengers}>
                      <SelectTrigger className="glass-dark border-gray-600 text-white h-12">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="glass-dark border-gray-700">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                          <SelectItem key={num} value={num.toString()} className="text-white hover:bg-gray-800">
                            {num} {num === 1 ? 'مسافر' : 'مسافرين'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Vehicle Type */}
                <div>
                  <Label className="text-white mb-3 block font-medium">نوع المركبة والخدمة</Label>
                  <div className="grid gap-3">
                    {vehicleTypes.map((vehicle) => (
                      <Card
                        key={vehicle.id}
                        className={`border-0 glass cursor-pointer transition-all duration-300 ${
                          vehicleType === vehicle.id ? 'ring-2 ring-orange-500' : ''
                        }`}
                        onClick={() => setVehicleType(vehicle.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4 space-x-reverse">
                              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center">
                                <vehicle.icon className="w-6 h-6 text-white" />
                              </div>
                              <div>
                                <h4 className="text-white font-semibold">
                                  {language === 'ar' ? vehicle.name : 
                                   language === 'he' ? vehicle.nameHe : 
                                   vehicle.nameEn}
                                </h4>
                                <p className="text-gray-400 text-sm mb-2">{vehicle.description}</p>
                                <div className="flex flex-wrap gap-1">
                                  {vehicle.features.map((feature, i) => (
                                    <Badge key={i} variant="outline" className="border-gray-600 text-gray-400 text-xs">
                                      {feature}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Additional Services */}
                <div>
                  <Label className="text-white mb-3 block font-medium">خدمات إضافية</Label>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <Checkbox
                        id="documents"
                        checked={hasDocuments}
                        onCheckedChange={setHasDocuments}
                      />
                      <Label htmlFor="documents" className="text-white">
                        🆔 أؤكد أن لدي جميع الوثائق المطلوبة (جواز سفر، تأشيرة، تصاريح)
                      </Label>
                    </div>
                    
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <Checkbox
                        id="assistance"
                        checked={needsAssistance}
                        onCheckedChange={setNeedsAssistance}
                      />
                      <Label htmlFor="assistance" className="text-white">
                        🤝 أحتاج مساعدة VIP في الإجراءات (+100 ₪)
                      </Label>
                    </div>
                  </div>
                </div>

                {/* Special Requests */}
                <div>
                  <Label className="text-white mb-2 block font-medium">طلبات خاصة (اختياري)</Label>
                  <textarea
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="أي طلبات خاصة أو احتياجات خاصة..."
                    className="w-full px-4 py-3 glass-dark border border-gray-600 text-white rounded-lg min-h-[80px]"
                  />
                </div>

                {/* Price Estimate */}
                {estimatedPrice > 0 && (
                  <div className="glass rounded-xl p-6 border border-orange-500/30">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-orange-400 font-bold text-xl">
                          السعر التقديري: {estimatedPrice} ₪
                        </h4>
                        <p className="text-gray-400 text-sm mt-1">
                          شامل جميع الرسوم والخدمات المختارة
                        </p>
                        <div className="mt-2 text-xs text-gray-500">
                          <p>• لا يشمل رسوم المعبر الحكومية</p>
                          <p>• قد تطبق رسوم إضافية حسب نوع الوثائق</p>
                        </div>
                      </div>
                      <CreditCard className="w-8 h-8 text-orange-500" />
                    </div>
                  </div>
                )}

                {/* Booking Button */}
                <Button
                  onClick={handleBooking}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-700 hover:from-indigo-700 hover:to-purple-800 border-0 py-4 text-lg font-semibold"
                  disabled={!crossingType || !vehicleType || !fromLocation || !toLocation || !crossingDate || !crossingTime || !hasDocuments}
                >
                  <ArrowRightLeft className="w-5 h-5 mr-3" />
                  احجز عبور الحدود - {estimatedPrice} ₪
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Important Info */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-xl">📋 معلومات مهمة</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3 text-sm">
                  <div className="flex items-start space-x-2 space-x-reverse">
                    <BookOpen className="w-4 h-4 text-blue-500 mt-0.5" />
                    <div>
                      <div className="text-white font-medium">الوثائق المطلوبة:</div>
                      <div className="text-gray-400">جواز سفر ساري، تأشيرة (عند الحاجة)، تصاريح خاصة</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-2 space-x-reverse">
                    <Clock className="w-4 h-4 text-green-500 mt-0.5" />
                    <div>
                      <div className="text-white font-medium">أوقات العمل:</div>
                      <div className="text-gray-400">تختلف حسب المعبر، تحقق قبل السفر</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-2 space-x-reverse">
                    <Shield className="w-4 h-4 text-orange-500 mt-0.5" />
                    <div>
                      <div className="text-white font-medium">الأمان:</div>
                      <div className="text-gray-400">مرافقة مهنية وإجراءات آمنة</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-xl">📞 تحتاج مساعدة؟</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full bg-gradient-to-r from-green-500 to-emerald-600 border-0">
                  <Phone className="w-4 h-4 mr-2" />
                  خط المساعدة 24/7
                </Button>
                <Button variant="outline" className="w-full glass-dark border-gray-600 text-gray-300">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  دردشة مباشرة
                </Button>
                <div className="text-center text-sm text-gray-400">
                  فريق متخصص في الإجراءات الحدودية
                </div>
              </CardContent>
            </Card>

            {/* Tips */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-xl">💡 نصائح مهمة</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="p-3 glass rounded-lg">
                  <div className="text-white font-medium mb-1">⏰ احجز مبكراً</div>
                  <div className="text-gray-400">احجز قبل 48 ساعة على الأقل</div>
                </div>
                <div className="p-3 glass rounded-lg">
                  <div className="text-white font-medium mb-1">📄 تحقق من الوثائق</div>
                  <div className="text-gray-400">تأكد من صلاحية جميع الوثائق</div>
                </div>
                <div className="p-3 glass rounded-lg">
                  <div className="text-white font-medium mb-1">🧳 تحضير الأمتعة</div>
                  <div className="text-gray-400">تجنب الأشياء الممنوعة</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-900/50 border-t border-gray-700 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm">
            جميع الحقوق محفوظة © 2024 فوري FAWRI | تطوير 
            <span className="text-orange-400 font-medium"> ©KAWAMLEH</span>
          </p>
        </div>
      </div>
    </div>
  );
}