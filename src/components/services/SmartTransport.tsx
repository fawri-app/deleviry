import { useState, useEffect } from 'react';
import { Bus, MapPin, Clock, Users, ArrowLeft, Calendar, Phone, MessageCircle, Star, Shield, CreditCard, Navigation, Route, Zap } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { useLanguage } from '../LanguageContext';
import { PaymentSystem } from '../PaymentSystem';
import { getLocationWithFallback, findClosestCity, type LocationCoords } from '../../utils/locationHelpers';
import { logger } from '../../utils/debugHelpers';
import logoImage from 'figma:asset/831b7a28646f1c6cb445f4e6ca461cd334996377.png';

interface SmartTransportProps {
  onNavigateBack: () => void;
}

export function SmartTransport({ onNavigateBack }: SmartTransportProps) {
  const { language, t } = useLanguage();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [travelTime, setTravelTime] = useState('');
  const [passengers, setPassengers] = useState('1');
  const [serviceType, setServiceType] = useState('');
  const [selectedRoute, setSelectedRoute] = useState<any>(null);
  const [availableRoutes, setAvailableRoutes] = useState<any[]>([]);
  const [showPayment, setShowPayment] = useState(false);
  const [bookingData, setBookingData] = useState<any>(null);
  const [currentLocation, setCurrentLocation] = useState<LocationCoords | null>(null);

  const cities = [
    { id: 'ramallah', name: 'رام الله', nameEn: 'Ramallah', coords: { lat: 31.9073, lng: 35.2044 } },
    { id: 'jerusalem', name: 'القدس', nameEn: 'Jerusalem', coords: { lat: 31.7683, lng: 35.2137 } },
    { id: 'bethlehem', name: 'بيت لحم', nameEn: 'Bethlehem', coords: { lat: 31.7054, lng: 35.2024 } },
    { id: 'nablus', name: 'نابلس', nameEn: 'Nablus', coords: { lat: 32.2211, lng: 35.2544 } },
    { id: 'hebron', name: 'الخليل', nameEn: 'Hebron', coords: { lat: 31.5326, lng: 35.0998 } },
    { id: 'jenin', name: 'جنين', nameEn: 'Jenin', coords: { lat: 32.4603, lng: 35.3007 } },
    { id: 'tulkarm', name: 'طولكرم', nameEn: 'Tulkarm', coords: { lat: 32.3102, lng: 35.0285 } },
    { id: 'qalqilya', name: 'قلقيلية', nameEn: 'Qalqilya', coords: { lat: 32.1895, lng: 34.9700 } },
    { id: 'salfit', name: 'سلفيت', nameEn: 'Salfit', coords: { lat: 32.0839, lng: 35.1742 } },
    { id: 'jericho', name: 'أريحا', nameEn: 'Jericho', coords: { lat: 31.8606, lng: 35.4445 } }
  ];

  const serviceTypes = [
    {
      id: 'shared-bus',
      name: 'الحافلة المشتركة',
      nameEn: 'Shared Bus',
      description: 'رحلة اقتصادية مع ركاب آخرين',
      descriptionEn: 'Economical trip with other passengers',
      basePrice: 25,
      icon: Bus,
      features: ['مقاعد مريحة', 'تكييف', 'واي فاي مجاني'],
      image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=300'
    },
    {
      id: 'express-bus',
      name: 'الحافلة السريعة',
      nameEn: 'Express Bus',
      description: 'رحلة مباشرة بدون توقفات',
      descriptionEn: 'Direct trip without stops',
      basePrice: 40,
      icon: Zap,
      features: ['رحلة مباشرة', 'مقاعد فاخرة', 'وجبة خفيفة'],
      image: 'https://images.unsplash.com/photo-1570125909232-eb31c83b9531?w=300'
    },
    {
      id: 'private-transport',
      name: 'النقل الخاص',
      nameEn: 'Private Transport',
      description: 'سيارة خاصة مع سائق',
      descriptionEn: 'Private car with driver',
      basePrice: 80,
      icon: Users,
      features: ['خصوصية تامة', 'مرونة في الوقت', 'خدمة VIP'],
      image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=300'
    }
  ];

  // Mock routes data - in real app this would come from API
  const generateRoutes = (fromCity: string, toCity: string, date: string, time: string, serviceType: string) => {
    if (!fromCity || !toCity || !date || !time || !serviceType) return [];

    const service = serviceTypes.find(s => s.id === serviceType);
    if (!service) return [];

    const fromCityData = cities.find(c => c.id === fromCity);
    const toCityData = cities.find(c => c.id === toCity);
    if (!fromCityData || !toCityData) return [];

    // Calculate distance (simplified)
    const distance = Math.sqrt(
      Math.pow(fromCityData.coords.lat - toCityData.coords.lat, 2) + 
      Math.pow(fromCityData.coords.lng - toCityData.coords.lng, 2)
    ) * 100; // Rough distance in km

    const routes = [];
    const basePrice = service.basePrice + (distance * 0.5);

    // Generate 3-5 different route options
    for (let i = 0; i < Math.min(5, Math.max(3, Math.floor(Math.random() * 3) + 3)); i++) {
      const departureTime = new Date(`${date}T${time}`);
      departureTime.setMinutes(departureTime.getMinutes() + (i * 30)); // 30 minutes apart

      const duration = Math.round(distance * (serviceType === 'express-bus' ? 0.8 : serviceType === 'shared-bus' ? 1.2 : 1.0));
      const arrivalTime = new Date(departureTime.getTime() + duration * 60000);

      routes.push({
        id: `route_${i + 1}`,
        from: fromCityData,
        to: toCityData,
        service: service,
        departureTime: departureTime.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        arrivalTime: arrivalTime.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        duration: `${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, '0')}`,
        price: Math.round(basePrice * (0.9 + Math.random() * 0.2)), // Price variation
        availableSeats: Math.floor(Math.random() * 15) + 5,
        driverRating: (4.2 + Math.random() * 0.8).toFixed(1),
        vehicleInfo: {
          model: ['Mercedes Vito', 'Toyota Hiace', 'Ford Transit', 'Hyundai H350'][i % 4],
          year: 2020 + (i % 4),
          plateNumber: `${Math.floor(Math.random() * 9) + 1}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 90) + 10}`
        }
      });
    }

    return routes.sort((a, b) => a.price - b.price);
  };

  // Get current location
  useEffect(() => {
    const initLocation = async () => {
      try {
        const coords = await getLocationWithFallback();
        setCurrentLocation(coords);
        logger.location('Smart transport location acquired', coords);
        
        // Find closest city using the new helper function
        const closestCity = findClosestCity(coords, cities);
        setFrom(closestCity.id);
      } catch (error) {
        console.warn('Smart transport location error:', error);
      }
    };

    initLocation();
  }, []);

  // Generate routes when search parameters change
  useEffect(() => {
    if (from && to && travelDate && travelTime && serviceType) {
      const routes = generateRoutes(from, to, travelDate, travelTime, serviceType);
      setAvailableRoutes(routes);
    } else {
      setAvailableRoutes([]);
    }
  }, [from, to, travelDate, travelTime, serviceType]);

  const openInMaps = (route: any) => {
    const query = `directions from ${route.from.name} to ${route.to.name}`;
    const encodedQuery = encodeURIComponent(query);
    
    // Try Waze first, fallback to Google Maps
    const wazeUrl = `https://waze.com/ul?q=${encodedQuery}`;
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;
    
    window.open(wazeUrl, '_blank') || window.open(googleMapsUrl, '_blank');
  };

  const handleRouteSelect = (route: any) => {
    setSelectedRoute(route);
  };

  const handleBooking = () => {
    if (!selectedRoute) {
      alert(language === 'ar' ? 'يرجى اختيار رحلة' : 'Please select a route');
      return;
    }

    const booking = {
      type: 'smart-transport',
      route: selectedRoute,
      passengers: parseInt(passengers),
      date: travelDate,
      totalPrice: selectedRoute.price * parseInt(passengers),
      bookingId: `TRANSPORT_${Date.now()}`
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

    console.log('Smart transport booking completed:', completeBooking);
    
    alert(`تم تأكيد حجز النقل الذكي بنجاح!\\nرقم التأكيد: ${completeBooking.confirmationCode}`);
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
            amount={bookingData?.totalPrice || 0}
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
                  النقل الذكي
                </h1>
                <p className="text-gray-400 text-sm">رحلات مريحة وآمنة بين المدن</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-full flex items-center justify-center mx-auto mb-6">
            <Bus className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl text-white mb-4 font-bold">
            🚌 النقل الذكي المتطور
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            احجز رحلتك بين المدن الفلسطينية مع خدمة النقل الذكي المريحة والآمنة والموثوقة
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Search Form */}
          <div className="lg:col-span-2">
            <Card className="border-0 glass-dark shadow-2xl mb-8">
              <CardHeader>
                <CardTitle className="text-white text-2xl flex items-center">
                  <Calendar className="w-6 h-6 mr-3 text-orange-500" />
                  🔍 ابحث عن رحلتك
                </CardTitle>
                <CardDescription className="text-gray-400">
                  ابحث عن أفضل الرحلات المتاحة بين المدن الفلسطينية
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* From and To */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-white mb-2 block font-medium">من</Label>
                    <Select value={from} onValueChange={setFrom}>
                      <SelectTrigger className="glass-dark border-gray-600 text-white h-12">
                        <SelectValue placeholder="اختر المدينة" />
                      </SelectTrigger>
                      <SelectContent className="glass-dark border-gray-700">
                        {cities.map((city) => (
                          <SelectItem key={city.id} value={city.id} className="text-white hover:bg-gray-800">
                            {city.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-white mb-2 block font-medium">إلى</Label>
                    <Select value={to} onValueChange={setTo}>
                      <SelectTrigger className="glass-dark border-gray-600 text-white h-12">
                        <SelectValue placeholder="اختر الوجهة" />
                      </SelectTrigger>
                      <SelectContent className="glass-dark border-gray-700">
                        {cities.filter(city => city.id !== from).map((city) => (
                          <SelectItem key={city.id} value={city.id} className="text-white hover:bg-gray-800">
                            {city.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Date, Time, Passengers */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-white mb-2 block font-medium">تاريخ السفر</Label>
                    <Input
                      type="date"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="glass-dark border-gray-600 text-white h-12"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <Label className="text-white mb-2 block font-medium">وقت السفر</Label>
                    <Input
                      type="time"
                      value={travelTime}
                      onChange={(e) => setTravelTime(e.target.value)}
                      className="glass-dark border-gray-600 text-white h-12"
                    />
                  </div>
                  <div>
                    <Label className="text-white mb-2 block font-medium">عدد الركاب</Label>
                    <Select value={passengers} onValueChange={setPassengers}>
                      <SelectTrigger className="glass-dark border-gray-600 text-white h-12">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="glass-dark border-gray-700">
                        {[1, 2, 3, 4, 5, 6].map((num) => (
                          <SelectItem key={num} value={num.toString()} className="text-white hover:bg-gray-800">
                            {num} {num === 1 ? 'راكب' : 'ركاب'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Service Type */}
                <div>
                  <Label className="text-white mb-3 block font-medium">نوع الخدمة</Label>
                  <div className="grid gap-3">
                    {serviceTypes.map((service) => (
                      <Card
                        key={service.id}
                        className={`border-0 glass cursor-pointer transition-all duration-300 ${
                          serviceType === service.id ? 'ring-2 ring-orange-500' : ''
                        }`}
                        onClick={() => setServiceType(service.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4 space-x-reverse">
                              <img 
                                src={service.image} 
                                alt={service.name}
                                className="w-16 h-12 object-cover rounded-lg"
                              />
                              <div>
                                <h4 className="text-white font-semibold">{service.name}</h4>
                                <p className="text-gray-400 text-sm mb-2">{service.description}</p>
                                <div className="flex flex-wrap gap-2">
                                  {service.features.map((feature, i) => (
                                    <Badge key={i} variant="outline" className="border-gray-600 text-gray-400 text-xs">
                                      {feature}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-orange-400 font-bold text-lg">
                                {service.basePrice}+ ₪
                              </div>
                              <div className="text-gray-500 text-sm">سعر أساسي</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Available Routes */}
            {availableRoutes.length > 0 && (
              <Card className="border-0 glass-dark shadow-2xl">
                <CardHeader>
                  <CardTitle className="text-white text-2xl flex items-center">
                    <Route className="w-6 h-6 mr-3 text-green-500" />
                    📋 الرحلات المتاحة ({availableRoutes.length})
                  </CardTitle>
                  <CardDescription className="text-gray-400">
                    اختر الرحلة المناسبة لك من الخيارات المتاحة
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {availableRoutes.map((route) => (
                    <Card
                      key={route.id}
                      className={`border-0 glass cursor-pointer transition-all duration-300 hover:scale-[1.02] ${
                        selectedRoute?.id === route.id ? 'ring-2 ring-orange-500' : ''
                      }`}
                      onClick={() => handleRouteSelect(route)}
                    >
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                          <div className="flex-1 mb-4 md:mb-0">
                            <div className="flex items-center space-x-4 space-x-reverse mb-3">
                              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center">
                                <route.service.icon className="w-6 h-6 text-white" />
                              </div>
                              <div>
                                <h4 className="text-white font-bold text-lg">{route.service.name}</h4>
                                <p className="text-gray-400 text-sm">{route.vehicleInfo.model} - {route.vehicleInfo.year}</p>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                              <div className="flex items-center space-x-3 space-x-reverse">
                                <MapPin className="w-4 h-4 text-green-500" />
                                <div>
                                  <div className="text-white font-medium">{route.from.name}</div>
                                  <div className="text-gray-400 text-sm">{route.departureTime}</div>
                                </div>
                              </div>
                              
                              <div className="flex items-center justify-center">
                                <div className="flex items-center space-x-2 space-x-reverse">
                                  <div className="w-8 border-t border-dashed border-gray-600"></div>
                                  <Clock className="w-4 h-4 text-orange-500" />
                                  <div className="text-gray-400 text-sm">{route.duration}</div>
                                  <div className="w-8 border-t border-dashed border-gray-600"></div>
                                </div>
                              </div>
                              
                              <div className="flex items-center space-x-3 space-x-reverse">
                                <MapPin className="w-4 h-4 text-red-500" />
                                <div>
                                  <div className="text-white font-medium">{route.to.name}</div>
                                  <div className="text-gray-400 text-sm">{route.arrivalTime}</div>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center space-x-6 space-x-reverse text-sm">
                              <div className="flex items-center space-x-2 space-x-reverse">
                                <Users className="w-4 h-4 text-blue-500" />
                                <span className="text-gray-400">{route.availableSeats} مقعد متاح</span>
                              </div>
                              <div className="flex items-center space-x-2 space-x-reverse">
                                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                <span className="text-gray-400">تقييم السائق {route.driverRating}</span>
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openInMaps(route);
                                }}
                                className="glass-dark border-gray-600 text-blue-400 hover:text-blue-300"
                              >
                                <Navigation className="w-3 h-3 mr-1" />
                                الخريطة
                              </Button>
                            </div>
                          </div>

                          <div className="text-center md:text-right">
                            <div className="text-orange-400 font-bold text-2xl mb-1">
                              {route.price} ₪
                            </div>
                            <div className="text-gray-500 text-sm">للراكب الواحد</div>
                            {parseInt(passengers) > 1 && (
                              <div className="text-white font-medium mt-2">
                                المجموع: {route.price * parseInt(passengers)} ₪
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Booking Button */}
            {selectedRoute && (
              <div className="mt-8">
                <Button
                  onClick={handleBooking}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 border-0 py-4 text-lg font-semibold"
                >
                  <Bus className="w-5 h-5 mr-3" />
                  احجز الآن - {selectedRoute.price * parseInt(passengers)} ₪
                </Button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Features */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-xl">✨ مميزات النقل الذكي</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { icon: Shield, title: 'أمان مضمون', description: 'سائقون مرخصون ومؤمنون' },
                  { icon: Clock, title: 'مواعيد دقيقة', description: 'التزام بالمواعيد المحددة' },
                  { icon: Bus, title: 'مركبات حديثة', description: 'أسطول متجدد ونظيف' },
                  { icon: Phone, title: 'متابعة فورية', description: 'خدمة عملاء 24/7' }
                ].map((feature, index) => (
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

            {/* Contact */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-xl">📞 تحتاج مساعدة؟</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full bg-gradient-to-r from-green-500 to-emerald-600 border-0">
                  <Phone className="w-4 h-4 mr-2" />
                  اتصل بنا
                </Button>
                <Button variant="outline" className="w-full glass-dark border-gray-600 text-gray-300">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  دردشة مباشرة
                </Button>
              </CardContent>
            </Card>

            {/* Reviews */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-xl">⭐ تقييمات العملاء</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { name: 'سارة أحمد', rating: 5, comment: 'خدمة ممتازة ومواعيد دقيقة' },
                  { name: 'محمد علي', rating: 5, comment: 'أفضل وسيلة نقل بين المدن' },
                  { name: 'فاطمة محمد', rating: 4, comment: 'مريحة وآمنة جداً' }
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