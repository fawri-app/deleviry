import { useState, useEffect } from 'react';
import { Package, MapPin, Clock, Truck, ArrowLeft, Calendar, Phone, MessageCircle, Star, Shield, CreditCard, Navigation, Zap, Scale, Camera } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { Checkbox } from '../ui/checkbox';
import { useLanguage } from '../LanguageContext';
import { PaymentSystem } from '../PaymentSystem';
import logoImage from 'figma:asset/831b7a28646f1c6cb445f4e6ca461cd334996377.png';

interface DeliveryServiceProps {
  onNavigateBack: () => void;
}

export function DeliveryService({ onNavigateBack }: DeliveryServiceProps) {
  const { language, t } = useLanguage();
  const [deliveryType, setDeliveryType] = useState('');
  const [fromAddress, setFromAddress] = useState('');
  const [toAddress, setToAddress] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [packageDescription, setPackageDescription] = useState('');
  const [packageWeight, setPackageWeight] = useState('');
  const [packageValue, setPackageValue] = useState('');
  const [isFragile, setIsFragile] = useState(false);
  const [needsPhoto, setNeedsPhoto] = useState(false);
  const [selectedTime, setSelectedTime] = useState('');
  const [estimatedPrice, setEstimatedPrice] = useState(0);
  const [showPayment, setShowPayment] = useState(false);
  const [bookingData, setBookingData] = useState<any>(null);

  const deliveryTypes = [
    {
      id: 'express',
      name: 'توصيل فوري',
      nameEn: 'Express Delivery',
      description: 'توصيل خلال ساعة واحدة',
      descriptionEn: 'Delivery within 1 hour',
      basePrice: 25,
      icon: Zap,
      timeRange: '15-60 دقيقة',
      image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300'
    },
    {
      id: 'same-day',
      name: 'توصيل نفس اليوم',
      nameEn: 'Same Day Delivery',
      description: 'توصيل خلال نفس اليوم',
      descriptionEn: 'Delivery within the same day',
      basePrice: 15,
      icon: Clock,
      timeRange: '2-8 ساعات',
      image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=300'
    },
    {
      id: 'scheduled',
      name: 'توصيل مجدول',
      nameEn: 'Scheduled Delivery',
      description: 'توصيل في وقت محدد',
      descriptionEn: 'Delivery at a specific time',
      basePrice: 20,
      icon: Calendar,
      timeRange: 'حسب الطلب',
      image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=300'
    },
    {
      id: 'bulk',
      name: 'توصيل بكميات',
      nameEn: 'Bulk Delivery',
      description: 'توصيل طرود متعددة',
      descriptionEn: 'Multiple packages delivery',
      basePrice: 35,
      icon: Package,
      timeRange: '1-3 أيام',
      image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=300'
    }
  ];

  const cities = [
    'رام الله - وسط المدينة', 'رام الله - الماصيون', 'رام الله - عين مصباح',
    'القدس - وسط المدينة', 'القدس - الشيخ جراح', 'القدس - سلوان',
    'بيت لحم - وسط المدينة', 'بيت لحم - بيت جالا', 'بيت لحم - بيت ساحور',
    'نابلس - وسط المدينة', 'نابلس - رفيديا', 'نابلس - جبل النار',
    'الخليل - وسط المدينة', 'الخليل - هداب', 'الخليل - الظاهرية',
    'أريحا - وسط المدينة', 'طولكرم - وسط المدينة', 'قلقيلية - وسط المدينة',
    'جنين - وسط المدينة', 'سلفيت - وسط المدينة'
  ];

  const timeSlots = [
    '8:00 - 10:00 صباحاً',
    '10:00 - 12:00 ظهراً',
    '12:00 - 2:00 بعد الظهر',
    '2:00 - 4:00 بعد الظهر',
    '4:00 - 6:00 مساءً',
    '6:00 - 8:00 مساءً'
  ];

  const features = [
    { icon: Shield, title: 'أمان الطرود', description: 'ضمان وصول الطرود بأمان' },
    { icon: Clock, title: 'توصيل سريع', description: 'خدمة توصيل في الوقت المحدد' },
    { icon: Camera, title: 'تأكيد التسليم', description: 'إرسال صورة عند التسليم' },
    { icon: Phone, title: 'متابعة مباشرة', description: 'تتبع الطرد في الوقت الفعلي' }
  ];

  // Calculate estimated price
  useEffect(() => {
    if (deliveryType && fromAddress && toAddress && packageWeight) {
      const type = deliveryTypes.find(t => t.id === deliveryType);
      if (type) {
        let price = type.basePrice;
        
        // Weight factor
        const weight = parseFloat(packageWeight) || 1;
        if (weight > 5) price += (weight - 5) * 5;
        if (weight > 20) price += (weight - 20) * 3;
        
        // Distance factor (simplified calculation)
        const fromCity = fromAddress.split(' - ')[0];
        const toCity = toAddress.split(' - ')[0];
        if (fromCity !== toCity) {
          price += 20; // Intercity delivery
        }
        
        // Fragile handling
        if (isFragile) price += 10;
        
        // Photo confirmation
        if (needsPhoto) price += 5;
        
        // Value insurance (1% of declared value)
        if (packageValue) {
          const value = parseFloat(packageValue) || 0;
          price += Math.max(5, value * 0.01);
        }
        
        setEstimatedPrice(Math.round(price));
      }
    }
  }, [deliveryType, fromAddress, toAddress, packageWeight, isFragile, needsPhoto, packageValue]);

  const openInMaps = () => {
    if (fromAddress && toAddress) {
      const query = `directions from ${fromAddress} to ${toAddress}`;
      const encodedQuery = encodeURIComponent(query);
      
      const wazeUrl = `https://waze.com/ul?q=${encodedQuery}`;
      const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;
      
      window.open(wazeUrl, '_blank') || window.open(googleMapsUrl, '_blank');
    }
  };

  const handleBooking = () => {
    // Validate required fields
    const requiredFields = [
      deliveryType, fromAddress, toAddress, senderName, senderPhone,
      receiverName, receiverPhone, packageDescription, packageWeight
    ];
    
    if (requiredFields.some(field => !field)) {
      alert(language === 'ar' ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields');
      return;
    }

    const type = deliveryTypes.find(t => t.id === deliveryType);
    const booking = {
      type: 'delivery',
      deliveryType: type,
      fromAddress,
      toAddress,
      sender: { name: senderName, phone: senderPhone },
      receiver: { name: receiverName, phone: receiverPhone },
      package: {
        description: packageDescription,
        weight: parseFloat(packageWeight),
        value: packageValue ? parseFloat(packageValue) : null,
        isFragile,
        needsPhoto
      },
      selectedTime,
      estimatedPrice,
      bookingId: `DELIVERY_${Date.now()}`
    };

    setBookingData(booking);
    setShowPayment(true);
  };

  const handlePaymentSuccess = (paymentData: any) => {
    const completeBooking = {
      ...bookingData,
      payment: paymentData,
      status: 'confirmed',
      trackingNumber: `FAWRI-DEL-${Date.now()}`,
      confirmationCode: `FAWRI-${Date.now()}`
    };

    console.log('Delivery booking completed:', completeBooking);
    
    alert(`تم تأكيد طلب التوصيل بنجاح!\nرقم التتبع: ${completeBooking.trackingNumber}`);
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
                  التوصيل السريع
                </h1>
                <p className="text-gray-400 text-sm">خدمة توصيل الطرود الموثوقة</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-gradient-to-r from-emerald-600 to-teal-700 rounded-full flex items-center justify-center mx-auto mb-6">
            <Package className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl text-white mb-4 font-bold">
            📦 خدمة التوصيل السريع
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            أرسل واستقبل طرودك بأمان وسرعة مع خدمة التوصيل الموثوقة في جميع أنحاء فلسطين
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-2xl flex items-center">
                  <Truck className="w-6 h-6 mr-3 text-orange-500" />
                  📋 طلب توصيل جديد
                </CardTitle>
                <CardDescription className="text-gray-400">
                  املأ جميع البيانات المطلوبة لإرسال طردك بأمان
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Delivery Type */}
                <div>
                  <Label className="text-white mb-3 block font-medium">نوع التوصيل</Label>
                  <div className="grid gap-3">
                    {deliveryTypes.map((type) => (
                      <Card
                        key={type.id}
                        className={`border-0 glass cursor-pointer transition-all duration-300 ${
                          deliveryType === type.id ? 'ring-2 ring-orange-500' : ''
                        }`}
                        onClick={() => setDeliveryType(type.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4 space-x-reverse">
                              <img 
                                src={type.image} 
                                alt={type.name}
                                className="w-16 h-12 object-cover rounded-lg"
                              />
                              <div>
                                <h4 className="text-white font-semibold">{type.name}</h4>
                                <p className="text-gray-400 text-sm mb-1">{type.description}</p>
                                <Badge variant="outline" className="border-gray-600 text-gray-400 text-xs">
                                  {type.timeRange}
                                </Badge>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-orange-400 font-bold text-lg">
                                {type.basePrice}+ ₪
                              </div>
                              <div className="text-gray-500 text-sm">سعر أساسي</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Addresses */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-white mb-2 block font-medium">من (عنوان الاستلام)</Label>
                    <Select value={fromAddress} onValueChange={setFromAddress}>
                      <SelectTrigger className="glass-dark border-gray-600 text-white h-12">
                        <SelectValue placeholder="اختر المنطقة" />
                      </SelectTrigger>
                      <SelectContent className="glass-dark border-gray-700">
                        {cities.map((city) => (
                          <SelectItem key={city} value={city} className="text-white hover:bg-gray-800">
                            {city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-white mb-2 block font-medium">إلى (عنوان التسليم)</Label>
                    <Select value={toAddress} onValueChange={setToAddress}>
                      <SelectTrigger className="glass-dark border-gray-600 text-white h-12">
                        <SelectValue placeholder="اختر المنطقة" />
                      </SelectTrigger>
                      <SelectContent className="glass-dark border-gray-700">
                        {cities.filter(city => city !== fromAddress).map((city) => (
                          <SelectItem key={city} value={city} className="text-white hover:bg-gray-800">
                            {city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Sender Information */}
                <div>
                  <Label className="text-white mb-3 block font-medium text-lg">🙋‍♂️ معلومات المرسل</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-white mb-2 block">الاسم الكامل</Label>
                      <Input
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder="اسم المرسل"
                        className="glass-dark border-gray-600 text-white h-12"
                      />
                    </div>
                    <div>
                      <Label className="text-white mb-2 block">رقم الهاتف</Label>
                      <Input
                        value={senderPhone}
                        onChange={(e) => setSenderPhone(e.target.value)}
                        placeholder="059-123-4567"
                        className="glass-dark border-gray-600 text-white h-12"
                      />
                    </div>
                  </div>
                </div>

                {/* Receiver Information */}
                <div>
                  <Label className="text-white mb-3 block font-medium text-lg">🙋‍♀️ معلومات المستقبل</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-white mb-2 block">الاسم الكامل</Label>
                      <Input
                        value={receiverName}
                        onChange={(e) => setReceiverName(e.target.value)}
                        placeholder="اسم المستقبل"
                        className="glass-dark border-gray-600 text-white h-12"
                      />
                    </div>
                    <div>
                      <Label className="text-white mb-2 block">رقم الهاتف</Label>
                      <Input
                        value={receiverPhone}
                        onChange={(e) => setReceiverPhone(e.target.value)}
                        placeholder="059-123-4567"
                        className="glass-dark border-gray-600 text-white h-12"
                      />
                    </div>
                  </div>
                </div>

                {/* Package Information */}
                <div>
                  <Label className="text-white mb-3 block font-medium text-lg">📦 معلومات الطرد</Label>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-white mb-2 block">وصف الطرد</Label>
                      <Textarea
                        value={packageDescription}
                        onChange={(e) => setPackageDescription(e.target.value)}
                        placeholder="صف محتويات الطرد (مطلوب للأمان)"
                        className="glass-dark border-gray-600 text-white min-h-[80px]"
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-white mb-2 block">الوزن (كغم)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={packageWeight}
                          onChange={(e) => setPackageWeight(e.target.value)}
                          placeholder="1.5"
                          className="glass-dark border-gray-600 text-white h-12"
                        />
                      </div>
                      <div>
                        <Label className="text-white mb-2 block">القيمة المعلنة (₪) - اختياري</Label>
                        <Input
                          type="number"
                          value={packageValue}
                          onChange={(e) => setPackageValue(e.target.value)}
                          placeholder="100"
                          className="glass-dark border-gray-600 text-white h-12"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center space-x-3 space-x-reverse">
                        <Checkbox
                          id="fragile"
                          checked={isFragile}
                          onCheckedChange={setIsFragile}
                        />
                        <Label htmlFor="fragile" className="text-white">
                          📌 طرد قابل للكسر (يتطلب عناية خاصة) - +10 ₪
                        </Label>
                      </div>
                      
                      <div className="flex items-center space-x-3 space-x-reverse">
                        <Checkbox
                          id="photo"
                          checked={needsPhoto}
                          onCheckedChange={setNeedsPhoto}
                        />
                        <Label htmlFor="photo" className="text-white">
                          📷 تأكيد التسليم بالصورة - +5 ₪
                        </Label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Time Selection */}
                {(deliveryType === 'scheduled' || deliveryType === 'same-day') && (
                  <div>
                    <Label className="text-white mb-2 block font-medium">الوقت المفضل للتسليم</Label>
                    <Select value={selectedTime} onValueChange={setSelectedTime}>
                      <SelectTrigger className="glass-dark border-gray-600 text-white h-12">
                        <SelectValue placeholder="اختر الوقت المناسب" />
                      </SelectTrigger>
                      <SelectContent className="glass-dark border-gray-700">
                        {timeSlots.map((slot) => (
                          <SelectItem key={slot} value={slot} className="text-white hover:bg-gray-800">
                            {slot}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Route Display */}
                {fromAddress && toAddress && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Label className="text-white font-medium">مسار التوصيل</Label>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={openInMaps}
                        className="glass-dark border-gray-600 text-blue-400 hover:text-blue-300"
                      >
                        <Navigation className="w-4 h-4 mr-2" />
                        عرض في الخرائط
                      </Button>
                    </div>
                    <div className="glass rounded-lg p-4 border border-gray-700">
                      <div className="flex items-center space-x-3 space-x-reverse text-gray-300">
                        <MapPin className="w-5 h-5 text-green-500" />
                        <span className="flex-1">{fromAddress}</span>
                        <div className="w-8 border-t border-dashed border-gray-600"></div>
                        <Package className="w-5 h-5 text-orange-500" />
                        <div className="w-8 border-t border-dashed border-gray-600"></div>
                        <MapPin className="w-5 h-5 text-red-500" />
                        <span className="flex-1">{toAddress}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Price Estimate */}
                {estimatedPrice > 0 && (
                  <div className="glass rounded-xl p-6 border border-orange-500/30">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-orange-400 font-bold text-xl">
                          السعر التقديري: {estimatedPrice} ₪
                        </h4>
                        <p className="text-gray-400 text-sm mt-1">
                          يشمل جميع الرسوم والضرائب
                        </p>
                        {packageValue && (
                          <p className="text-gray-500 text-xs mt-1">
                            تأمين الطرد: {Math.max(5, parseFloat(packageValue) * 0.01).toFixed(2)} ₪
                          </p>
                        )}
                      </div>
                      <CreditCard className="w-8 h-8 text-orange-500" />
                    </div>
                  </div>
                )}

                {/* Booking Button */}
                <Button
                  onClick={handleBooking}
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 border-0 py-4 text-lg font-semibold"
                  disabled={!deliveryType || !fromAddress || !toAddress || !senderName || !senderPhone || !receiverName || !receiverPhone || !packageDescription || !packageWeight}
                >
                  <Package className="w-5 h-5 mr-3" />
                  احجز التوصيل الآن - {estimatedPrice} ₪
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Features */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-xl">✨ مميزات الخدمة</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-3 space-x-reverse">
                    <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <feature.icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="text-white font-medium">{feature.title}</h4>
                      <p className="text-gray-400 text-sm">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Pricing Guide */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-xl">💰 دليل الأسعار</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400">الوزن الأساسي (حتى 5 كغم)</span>
                  <span className="text-white">مجاناً</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400">الوزن الإضافي (لكل كغم)</span>
                  <span className="text-white">+5 ₪</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400">الطرود القابلة للكسر</span>
                  <span className="text-white">+10 ₪</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400">تأكيد بالصورة</span>
                  <span className="text-white">+5 ₪</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400">التأمين</span>
                  <span className="text-white">1% من القيمة</span>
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
                  اتصل بنا الآن
                </Button>
                <Button variant="outline" className="w-full glass-dark border-gray-600 text-gray-300">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  دردشة مباشرة
                </Button>
                <div className="text-center text-sm text-gray-400">
                  خدمة عملاء 24/7
                </div>
              </CardContent>
            </Card>

            {/* Reviews */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-xl">⭐ آراء العملاء</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { name: 'علي أحمد', rating: 5, comment: 'خدمة سريعة وموثوقة جداً' },
                  { name: 'نور محمد', rating: 5, comment: 'وصل الطرد في الوقت المحدد بالضبط' },
                  { name: 'سامر خالد', rating: 4, comment: 'أسعار معقولة وخدمة ممتازة' }
                ].map((review, index) => (
                  <div key={index} className="glass rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      <div className="flex space-x-1 space-x-reverse">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 text-yellow-500 fill-current" />
                        ))}
                      </div>
                      <span className="mr-3 text-white font-medium text-sm">{review.name}</span>
                    </div>
                    <p className="text-gray-400 text-sm">{review.comment}</p>
                  </div>
                ))}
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