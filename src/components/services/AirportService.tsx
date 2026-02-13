import { useState, useEffect } from 'react';
import { Plane, MapPin, Clock, Users, Car, ArrowLeft, Calendar, Phone, MessageCircle, Star, Shield, CreditCard, Navigation } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { useLanguage } from '../LanguageContext';
import { PaymentSystem } from '../PaymentSystem';
import { getLocationWithFallback, type LocationCoords } from '../../utils/locationHelpers';
import { logger } from '../../utils/debugHelpers';
import logoImage from 'figma:asset/831b7a28646f1c6cb445f4e6ca461cd334996377.png';

interface AirportServiceProps {
  onNavigateBack: () => void;
}

export function AirportService({ onNavigateBack }: AirportServiceProps) {
  const { language, t } = useLanguage();
  const [tripType, setTripType] = useState<'to-airport' | 'from-airport' | 'round-trip'>('to-airport');
  const [selectedAirport, setSelectedAirport] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');
  const [passengers, setPassengers] = useState('1');
  const [departureDate, setDepartureDate] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [returnTime, setReturnTime] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [currentLocation, setCurrentLocation] = useState<LocationCoords | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [bookingData, setBookingData] = useState<any>(null);
  const [estimatedPrice, setEstimatedPrice] = useState(0);

  const airports = [
    { id: 'ben-gurion', name: 'مطار بن غوريون (TLV)', nameEn: 'Ben Gurion Airport (TLV)', city: 'تل أبيب', distance: '65 كم من رام الله' },
    { id: 'queen-alia', name: 'مطار الملكة علياء (AMM)', nameEn: 'Queen Alia Airport (AMM)', city: 'عمان', distance: '85 كم من رام الله' },
    { id: 'damascus', name: 'مطار دمشق الدولي (DAM)', nameEn: 'Damascus Airport (DAM)', city: 'دمشق', distance: '245 كم من رام الله' },
    { id: 'cairo', name: 'مطار القاهرة الدولي (CAI)', nameEn: 'Cairo Airport (CAI)', city: 'القاهرة', distance: '420 كم من رام الله' }
  ];

  const vehicleTypes = [
    {
      id: 'economy',
      name: 'اقتصادي',
      nameEn: 'Economy',
      description: 'سيارة صالون مريحة - 3 ركاب',
      descriptionEn: 'Comfortable sedan - 3 passengers',
      basePrice: 120,
      icon: Car,
      image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=300'
    },
    {
      id: 'comfort',
      name: 'مريح',
      nameEn: 'Comfort',
      description: 'سيارة فاخرة - 4 ركاب',
      descriptionEn: 'Luxury car - 4 passengers',
      basePrice: 180,
      icon: Car,
      image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=300'
    },
    {
      id: 'van',
      name: 'فان كبير',
      nameEn: 'Large Van',
      description: 'فان واسع - 8 ركاب',
      descriptionEn: 'Spacious van - 8 passengers',
      basePrice: 250,
      icon: Car,
      image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=300'
    },
    {
      id: 'vip',
      name: 'VIP',
      nameEn: 'VIP',
      description: 'سيارة فاخرة جداً - 3 ركاب',
      descriptionEn: 'Ultra luxury car - 3 passengers',
      basePrice: 350,
      icon: Car,
      image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=300'
    }
  ];

  const locations = [
    'رام الله - وسط المدينة',
    'رام الله - الماصيون',
    'رام الله - عين مصباح',
    'القدس - وسط المدينة',
    'القدس - الشيخ جراح',
    'بيت لحم - وسط المدينة',
    'نابلس - وسط المدينة',
    'الخليل - وسط المدينة',
    'أريحا - وسط المدينة',
    'بيت جالا',
    'بيت ساحور'
  ];

  const features = [
    { icon: Shield, title: 'سائق محترف', description: 'سائقون مرخصون ومدربون' },
    { icon: Clock, title: 'في الوقت المحدد', description: 'ضمان الوصول في الوقت المناسب' },
    { icon: Car, title: 'سيارات حديثة', description: 'أسطول من السيارات الحديثة والنظيفة' },
    { icon: Phone, title: 'متابعة مباشرة', description: 'تتبع الرحلة في الوقت الفعلي' }
  ];

  // Get current location
  useEffect(() => {
    const initLocation = async () => {
      try {
        const coords = await getLocationWithFallback();
        setCurrentLocation(coords);
        logger.location('Airport service location acquired', coords);
      } catch (error) {
        logger.warn('Airport service location error', error);
      }
    };

    initLocation();
  }, []);

  // Calculate estimated price
  useEffect(() => {
    if (selectedVehicle && selectedAirport) {
      const vehicle = vehicleTypes.find(v => v.id === selectedVehicle);
      const airport = airports.find(a => a.id === selectedAirport);
      
      if (vehicle && airport) {
        let price = vehicle.basePrice;
        
        // Distance multiplier
        if (airport.id === 'queen-alia') price *= 1.3;
        if (airport.id === 'damascus') price *= 2.8;
        if (airport.id === 'cairo') price *= 4.5;
        
        // Round trip multiplier
        if (tripType === 'round-trip') price *= 1.8;
        
        // Passenger multiplier
        const passengerCount = parseInt(passengers) || 1;
        if (passengerCount > 4) price *= 1.2;
        
        setEstimatedPrice(Math.round(price));
      }
    }
  }, [selectedVehicle, selectedAirport, tripType, passengers]);

  const openInMaps = () => {
    if (selectedAirport && pickupLocation) {
      const airport = airports.find(a => a.id === selectedAirport);
      if (airport) {
        // Open in Google Maps or Waze
        const query = `directions from ${pickupLocation} to ${airport.name}`;
        const encodedQuery = encodeURIComponent(query);
        
        // Try Waze first, fallback to Google Maps
        const wazeUrl = `https://waze.com/ul?q=${encodedQuery}`;
        const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;
        
        // Check if user prefers Waze (you can make this a setting)
        window.open(wazeUrl, '_blank') || window.open(googleMapsUrl, '_blank');
      }
    }
  };

  const handleBooking = () => {
    const vehicle = vehicleTypes.find(v => v.id === selectedVehicle);
    const airport = airports.find(a => a.id === selectedAirport);
    
    if (!vehicle || !airport || !pickupLocation || !departureDate || !departureTime) {
      alert(language === 'ar' ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields');
      return;
    }

    const booking = {
      type: 'airport-transfer',
      tripType,
      airport: airport,
      vehicle: vehicle,
      pickupLocation,
      passengers: parseInt(passengers),
      departureDate,
      departureTime,
      returnDate: tripType === 'round-trip' ? returnDate : null,
      returnTime: tripType === 'round-trip' ? returnTime : null,
      estimatedPrice,
      bookingId: `AIRPORT_${Date.now()}`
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

    // Here you would typically send to backend
    console.log('Airport booking completed:', completeBooking);
    
    // Show success message and redirect
    alert(`تم تأكيد حجز المطار بنجاح!\\nرقم التأكيد: ${completeBooking.confirmationCode}`);
    onNavigateBack();
  };

  if (showPayment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 p-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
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
                  خدمة المطار
                </h1>
                <p className="text-gray-400 text-sm">نقل آمن ومريح للمطارات</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-gradient-to-r from-purple-600 to-indigo-700 rounded-full flex items-center justify-center mx-auto mb-6">
            <Plane className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl text-white mb-4 font-bold">
            ✈️ خدمة المطار المتميزة
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            احجز رحلتك إلى المطار مع فوري واستمتع بخدمة نقل احترافية وموثوقة مع ضمان الوصول في الوقت المحدد
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-2xl flex items-center">
                  <Calendar className="w-6 h-6 mr-3 text-orange-500" />
                  🚗 احجز رحلتك الآن
                </CardTitle>
                <CardDescription className="text-gray-400">
                  املأ النموذج أدناه لحجز خدمة النقل للمطار
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Trip Type */}
                <div>
                  <Label className="text-white mb-3 block font-medium">نوع الرحلة</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'to-airport', label: 'إلى المطار', icon: '✈️' },
                      { id: 'from-airport', label: 'من المطار', icon: '🛬' },
                      { id: 'round-trip', label: 'ذهاب وعودة', icon: '🔄' }
                    ].map((type) => (
                      <Button
                        key={type.id}
                        variant={tripType === type.id ? 'default' : 'outline'}
                        onClick={() => setTripType(type.id as any)}
                        className={`h-16 flex flex-col ${
                          tripType === type.id 
                            ? 'bg-gradient-to-r from-orange-500 to-red-600 border-0' 
                            : 'glass-dark border-gray-600 text-gray-300 hover:text-white'
                        }`}
                      >
                        <span className="text-lg mb-1">{type.icon}</span>
                        <span className="text-sm">{type.label}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Airport Selection */}
                <div>
                  <Label className="text-white mb-2 block font-medium">المطار المقصود</Label>
                  <Select value={selectedAirport} onValueChange={setSelectedAirport}>
                    <SelectTrigger className="glass-dark border-gray-600 text-white h-12">
                      <SelectValue placeholder="اختر المطار" />
                    </SelectTrigger>
                    <SelectContent className="glass-dark border-gray-700">
                      {airports.map((airport) => (
                        <SelectItem key={airport.id} value={airport.id} className="text-white hover:bg-gray-800">
                          <div className="flex flex-col">
                            <span>{airport.name}</span>
                            <span className="text-sm text-gray-400">{airport.distance}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Pickup Location */}
                <div>
                  <Label className="text-white mb-2 block font-medium">موقع الانطلاق</Label>
                  <Select value={pickupLocation} onValueChange={setPickupLocation}>
                    <SelectTrigger className="glass-dark border-gray-600 text-white h-12">
                      <SelectValue placeholder="اختر موقع الانطلاق" />
                    </SelectTrigger>
                    <SelectContent className="glass-dark border-gray-700">
                      {locations.map((location) => (
                        <SelectItem key={location} value={location} className="text-white hover:bg-gray-800">
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Passengers */}
                <div>
                  <Label className="text-white mb-2 block font-medium">عدد الركاب</Label>
                  <Select value={passengers} onValueChange={setPassengers}>
                    <SelectTrigger className="glass-dark border-gray-600 text-white h-12">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="glass-dark border-gray-700">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                        <SelectItem key={num} value={num.toString()} className="text-white hover:bg-gray-800">
                          {num} {num === 1 ? 'راكب' : 'ركاب'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Date and Time */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-white mb-2 block font-medium">تاريخ الرحلة</Label>
                    <Input
                      type="date"
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      className="glass-dark border-gray-600 text-white h-12"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <Label className="text-white mb-2 block font-medium">وقت الرحلة</Label>
                    <Input
                      type="time"
                      value={departureTime}
                      onChange={(e) => setDepartureTime(e.target.value)}
                      className="glass-dark border-gray-600 text-white h-12"
                    />
                  </div>
                </div>

                {/* Return Date and Time (for round trip) */}
                {tripType === 'round-trip' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-white mb-2 block font-medium">تاريخ العودة</Label>
                      <Input
                        type="date"
                        value={returnDate}
                        onChange={(e) => setReturnDate(e.target.value)}
                        className="glass-dark border-gray-600 text-white h-12"
                        min={departureDate || new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div>
                      <Label className="text-white mb-2 block font-medium">وقت العودة</Label>
                      <Input
                        type="time"
                        value={returnTime}
                        onChange={(e) => setReturnTime(e.target.value)}
                        className="glass-dark border-gray-600 text-white h-12"
                      />
                    </div>
                  </div>
                )}

                {/* Vehicle Selection */}
                <div>
                  <Label className="text-white mb-3 block font-medium">اختر نوع السيارة</Label>
                  <div className="grid gap-3">
                    {vehicleTypes.map((vehicle) => (
                      <Card
                        key={vehicle.id}
                        className={`border-0 glass cursor-pointer transition-all duration-300 ${
                          selectedVehicle === vehicle.id ? 'ring-2 ring-orange-500' : ''
                        }`}
                        onClick={() => setSelectedVehicle(vehicle.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4 space-x-reverse">
                              <img 
                                src={vehicle.image} 
                                alt={vehicle.name}
                                className="w-16 h-12 object-cover rounded-lg"
                              />
                              <div>
                                <h4 className="text-white font-semibold">{vehicle.name}</h4>
                                <p className="text-gray-400 text-sm">{vehicle.description}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-orange-400 font-bold text-lg">
                                {vehicle.basePrice}+ ₪
                              </div>
                              <div className="text-gray-500 text-sm">سعر أساسي</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Map Integration */}
                {selectedAirport && pickupLocation && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Label className="text-white font-medium">المسار</Label>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={openInMaps}
                        className="glass-dark border-gray-600 text-blue-400 hover:text-blue-300"
                      >
                        <Navigation className="w-4 h-4 mr-2" />
                        فتح في الخرائط
                      </Button>
                    </div>
                    <div className="glass rounded-lg p-4 border border-gray-700">
                      <div className="flex items-center space-x-3 space-x-reverse text-gray-300">
                        <MapPin className="w-5 h-5 text-green-500" />
                        <span className="flex-1">{pickupLocation}</span>
                        <div className="w-8 border-t border-dashed border-gray-600"></div>
                        <Plane className="w-5 h-5 text-orange-500" />
                        <span className="flex-1">{airports.find(a => a.id === selectedAirport)?.name}</span>
                      </div>
                      <div className="mt-3 text-sm text-gray-400">
                        المسافة التقديرية: {airports.find(a => a.id === selectedAirport)?.distance}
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
                          يشمل الضرائب والرسوم - السعر النهائي قد يختلف حسب الظروف
                        </p>
                      </div>
                      <CreditCard className="w-8 h-8 text-orange-500" />
                    </div>
                  </div>
                )}

                {/* Booking Button */}
                <Button
                  onClick={handleBooking}
                  className="w-full bg-gradient-to-r from-purple-600 to-indigo-700 hover:from-purple-700 hover:to-indigo-800 border-0 py-4 text-lg font-semibold"
                  disabled={!selectedVehicle || !selectedAirport || !pickupLocation || !departureDate || !departureTime}
                >
                  <Plane className="w-5 h-5 mr-3" />
                  احجز الآن - {estimatedPrice} ₪
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Features Sidebar */}
          <div className="space-y-6">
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
                  متاحون 24/7 لخدمتكم
                </div>
              </CardContent>
            </Card>

            {/* Testimonials */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-xl">⭐ آراء العملاء</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { name: 'أحمد محمد', rating: 5, comment: 'خدمة ممتازة، وصلت للمطار في الوقت المحدد بالضبط' },
                  { name: 'فاطمة أحمد', rating: 5, comment: 'سائق محترف وسيارة نظيفة ومريحة جداً' },
                  { name: 'محمد علي', rating: 5, comment: 'أفضل خدمة نقل للمطار في فلسطين' }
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