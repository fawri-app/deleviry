import { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Search, Layers, User, Car, Store, Plane, Package, Zap, Phone, Navigation2, Shield, AlertTriangle } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { useLanguage } from './LanguageContext';
import { getLocationWithFallback } from '../utils/locationHelpers';

interface InteractiveMapProps {
  showSearch?: boolean;
  showServices?: boolean;
  defaultCenter?: { lat: number; lng: number };
  onLocationSelect?: (location: { lat: number; lng: number; name: string }) => void;
}

interface MapLocation {
  id: string;
  name: string;
  nameEn: string;
  lat: number;
  lng: number;
  type: 'city' | 'store' | 'service' | 'airport' | 'landmark' | 'checkpoint';
  category?: string;
  description?: string;
  rating?: number;
  phone?: string;
  isOpen?: boolean;
  region?: 'west_bank' | 'gaza' | 'israel' | 'jerusalem';
  accessibility?: 'full' | 'restricted' | 'permit_required';
}

export function InteractiveMap({ 
  showSearch = true, 
  showServices = true, 
  defaultCenter = { lat: 31.9522, lng: 35.2332 }, // Jerusalem center
  onLocationSelect 
}: InteractiveMapProps) {
  const { language, t } = useLanguage();
  const mapRef = useRef<HTMLDivElement>(null);
  const [selectedLocation, setSelectedLocation] = useState<MapLocation | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mapType, setMapType] = useState<'roadmap' | 'satellite' | 'hybrid'>('roadmap');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [mapProvider, setMapProvider] = useState<'google' | 'waze'>('google');

  // Enhanced locations data with more accurate coverage for Palestine/Israel
  const locations: MapLocation[] = [
    // West Bank Major Cities
    { 
      id: 'ramallah', 
      name: 'رام الله', 
      nameEn: 'Ramallah', 
      lat: 31.9073, 
      lng: 35.2044, 
      type: 'city',
      description: 'العاصمة الإدارية الفلسطينية',
      region: 'west_bank',
      accessibility: 'full'
    },
    { 
      id: 'al_bireh', 
      name: 'البيرة', 
      nameEn: 'Al-Bireh', 
      lat: 31.9154, 
      lng: 35.2154, 
      type: 'city',
      description: 'المدينة التوأم لرام الله',
      region: 'west_bank',
      accessibility: 'full'
    },
    { 
      id: 'bethlehem', 
      name: 'بيت لحم', 
      nameEn: 'Bethlehem', 
      lat: 31.7054, 
      lng: 35.2024, 
      type: 'city',
      description: 'مدينة المهد',
      region: 'west_bank',
      accessibility: 'full'
    },
    { 
      id: 'nablus', 
      name: 'نابلس', 
      nameEn: 'Nablus', 
      lat: 32.2211, 
      lng: 35.2544, 
      type: 'city',
      description: 'جبل النار - العاصمة الاقتصادية',
      region: 'west_bank',
      accessibility: 'full'
    },
    { 
      id: 'hebron', 
      name: 'الخليل', 
      nameEn: 'Hebron', 
      lat: 31.5326, 
      lng: 35.0998, 
      type: 'city',
      description: 'أكبر مدن الضفة الغربية',
      region: 'west_bank',
      accessibility: 'restricted'
    },
    { 
      id: 'jenin', 
      name: 'جنين', 
      nameEn: 'Jenin', 
      lat: 32.4637, 
      lng: 35.2969, 
      type: 'city',
      description: 'مدينة شمال الضفة',
      region: 'west_bank',
      accessibility: 'full'
    },
    { 
      id: 'tulkarm', 
      name: 'طولكرم', 
      nameEn: 'Tulkarm', 
      lat: 32.3078, 
      lng: 35.0275, 
      type: 'city',
      description: 'بوابة الضفة الغربية',
      region: 'west_bank',
      accessibility: 'full'
    },
    { 
      id: 'qalqilya', 
      name: 'قلقيلية', 
      nameEn: 'Qalqilya', 
      lat: 32.1896, 
      lng: 34.9706, 
      type: 'city',
      description: 'سلة فلسطين',
      region: 'west_bank',
      accessibility: 'restricted'
    },
    { 
      id: 'salfit', 
      name: 'سلفيت', 
      nameEn: 'Salfit', 
      lat: 32.0839, 
      lng: 35.1833, 
      type: 'city',
      description: 'مدينة الزيتون',
      region: 'west_bank',
      accessibility: 'full'
    },
    { 
      id: 'jericho', 
      name: 'أريحا', 
      nameEn: 'Jericho', 
      lat: 31.8667, 
      lng: 35.4500, 
      type: 'city',
      description: 'أقدم مدن العالم',
      region: 'west_bank',
      accessibility: 'full'
    },

    // Jerusalem - Special Status
    { 
      id: 'jerusalem_old_city', 
      name: 'البلدة القديمة - القدس', 
      nameEn: 'Jerusalem Old City', 
      lat: 31.7767, 
      lng: 35.2345, 
      type: 'landmark',
      description: 'المدينة المقدسة - البلدة القديمة',
      region: 'jerusalem',
      accessibility: 'permit_required'
    },
    { 
      id: 'west_jerusalem', 
      name: '��لقدس الغربية', 
      nameEn: 'West Jerusalem', 
      lat: 31.7683, 
      lng: 35.2137, 
      type: 'city',
      description: 'القدس الغربية',
      region: 'jerusalem',
      accessibility: 'permit_required'
    },
    { 
      id: 'east_jerusalem', 
      name: 'القدس الشرقية', 
      nameEn: 'East Jerusalem', 
      lat: 31.7857, 
      lng: 35.2007, 
      type: 'city',
      description: 'القدس الشرقية',
      region: 'jerusalem',
      accessibility: 'permit_required'
    },

    // Gaza Strip
    { 
      id: 'gaza_city', 
      name: 'مدينة غزة', 
      nameEn: 'Gaza City', 
      lat: 31.3547, 
      lng: 34.3088, 
      type: 'city',
      description: 'أكبر مدن قطاع غزة',
      region: 'gaza',
      accessibility: 'restricted'
    },
    { 
      id: 'khan_younis', 
      name: 'خان يونس', 
      nameEn: 'Khan Younis', 
      lat: 31.3469, 
      lng: 34.3063, 
      type: 'city',
      description: 'جنوب قطاع غزة',
      region: 'gaza',
      accessibility: 'restricted'
    },
    { 
      id: 'rafah', 
      name: 'رفح', 
      nameEn: 'Rafah', 
      lat: 31.2982, 
      lng: 34.2455, 
      type: 'city',
      description: 'المعبر الحدودي',
      region: 'gaza',
      accessibility: 'restricted'
    },

    // Israeli Cities (for comprehensive coverage)
    { 
      id: 'tel_aviv', 
      name: 'تل أبيب', 
      nameEn: 'Tel Aviv', 
      lat: 32.0853, 
      lng: 34.7818, 
      type: 'city',
      description: 'المدينة الاقتصادية',
      region: 'israel',
      accessibility: 'full'
    },
    { 
      id: 'haifa', 
      name: 'حيفا', 
      nameEn: 'Haifa', 
      lat: 32.7940, 
      lng: 34.9896, 
      type: 'city',
      description: 'عروس البحر',
      region: 'israel',
      accessibility: 'full'
    },
    { 
      id: 'nazareth', 
      name: 'الناصرة', 
      nameEn: 'Nazareth', 
      lat: 32.7022, 
      lng: 35.2975, 
      type: 'city',
      description: 'مدينة البشارة',
      region: 'israel',
      accessibility: 'full'
    },
    { 
      id: 'beersheba', 
      name: 'بئر السبع', 
      nameEn: 'Beersheba', 
      lat: 31.2518, 
      lng: 34.7915, 
      type: 'city',
      description: 'عاصمة النقب',
      region: 'israel',
      accessibility: 'full'
    },

    // Major Stores and Services
    { 
      id: 'tech-store-ramallah', 
      name: 'فوري تك - رام الله', 
      nameEn: 'FAWRI Tech - Ramallah', 
      lat: 31.9030, 
      lng: 35.2010, 
      type: 'store',
      category: 'إلكترونيات',
      rating: 4.8,
      phone: '+970-59-123-4567',
      isOpen: true,
      region: 'west_bank'
    },
    { 
      id: 'fashion-store-bethlehem', 
      name: 'أزياء بيت لحم', 
      nameEn: 'Bethlehem Fashion', 
      lat: 31.7080, 
      lng: 35.2000, 
      type: 'store',
      category: 'موضة',
      rating: 4.6,
      phone: '+970-59-987-6543',
      isOpen: true,
      region: 'west_bank'
    },

    // Transportation Hubs
    { 
      id: 'ben-gurion', 
      name: 'مطار بن غوريون', 
      nameEn: 'Ben Gurion Airport', 
      lat: 32.0114, 
      lng: 34.8867, 
      type: 'airport',
      description: 'المطار الدولي الرئيسي',
      region: 'israel',
      accessibility: 'permit_required'
    },

    // Checkpoints (Important for Navigation)
    { 
      id: 'qalandia', 
      name: 'حاجز قلنديا', 
      nameEn: 'Qalandia Checkpoint', 
      lat: 31.8621, 
      lng: 35.2019, 
      type: 'checkpoint',
      description: 'معبر رئيسي بين رام الله والقدس',
      region: 'west_bank',
      accessibility: 'permit_required'
    },
    { 
      id: 'container', 
      name: 'حاجز الكونتينر', 
      nameEn: 'Container Checkpoint', 
      lat: 31.6167, 
      lng: 35.0833, 
      type: 'checkpoint',
      description: 'معبر بين بيت لحم والخليل',
      region: 'west_bank',
      accessibility: 'permit_required'
    }
  ];

  // Get user's current location with enhanced accuracy
  const getCurrentLocation = async () => {
    setIsLoading(true);
    try {
      const coords = await getLocationWithFallback();
      setUserLocation(coords);
      console.log('تم تحديد الموقع بنجاح:', coords);
    } catch (error) {
      console.warn('خطأ في تحديد الموقع:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Enhanced filtering with region support
  const filteredLocations = locations.filter(location => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'stores') return location.type === 'store';
    if (activeFilter === 'cities') return location.type === 'city';
    if (activeFilter === 'services') return location.type === 'service' || location.type === 'airport';
    if (activeFilter === 'checkpoints') return location.type === 'checkpoint';
    if (activeFilter === 'west_bank') return location.region === 'west_bank';
    if (activeFilter === 'gaza') return location.region === 'gaza';
    if (activeFilter === 'israel') return location.region === 'israel';
    if (activeFilter === 'jerusalem') return location.region === 'jerusalem';
    return location.category === activeFilter;
  });

  // Enhanced search with Arabic and English support
  const searchResults = filteredLocations.filter(location =>
    location.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    location.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (location.description && location.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleLocationClick = (location: MapLocation) => {
    setSelectedLocation(location);
    if (onLocationSelect) {
      onLocationSelect({
        lat: location.lat,
        lng: location.lng,
        name: location.name
      });
    }
  };

  const getLocationIcon = (type: string, accessibility?: string) => {
    if (accessibility === 'restricted' || accessibility === 'permit_required') {
      return <AlertTriangle className="w-4 h-4" />;
    }
    
    switch (type) {
      case 'store':
        return <Store className="w-4 h-4" />;
      case 'city':
        return <MapPin className="w-4 h-4" />;
      case 'airport':
        return <Plane className="w-4 h-4" />;
      case 'service':
        return <Package className="w-4 h-4" />;
      case 'checkpoint':
        return <Shield className="w-4 h-4" />;
      default:
        return <MapPin className="w-4 h-4" />;
    }
  };

  const getLocationColor = (type: string, accessibility?: string, isOpen?: boolean) => {
    if (accessibility === 'restricted') return 'text-red-500';
    if (accessibility === 'permit_required') return 'text-orange-500';
    if (type === 'store' && isOpen === false) return 'text-red-500';
    
    switch (type) {
      case 'store': return 'text-green-500';
      case 'city': return 'text-blue-500';
      case 'airport': return 'text-purple-500';
      case 'service': return 'text-teal-500';
      case 'checkpoint': return 'text-yellow-600';
      default: return 'text-gray-500';
    }
  };

  // Enhanced map integration with multiple providers
  const openInGoogleMaps = (location: MapLocation) => {
    const query = encodeURIComponent(`${location.name}, ${location.nameEn}`);
    const url = `https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}&query_place_id=${query}`;
    window.open(url, '_blank');
  };

  const openInWaze = (location: MapLocation) => {
    const url = `https://waze.com/ul?ll=${location.lat},${location.lng}&navigate=yes&zoom=17`;
    window.open(url, '_blank');
  };

  const openInAppleMaps = (location: MapLocation) => {
    const url = `http://maps.apple.com/?q=${location.lat},${location.lng}&z=15`;
    window.open(url, '_blank');
  };

  const getDirections = (location: MapLocation) => {
    if (userLocation) {
      if (mapProvider === 'waze') {
        const url = `https://waze.com/ul?ll=${location.lat},${location.lng}&navigate=yes&zoom=17`;
        window.open(url, '_blank');
      } else {
        const url = `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${location.lat},${location.lng}`;
        window.open(url, '_blank');
      }
    } else {
      if (mapProvider === 'waze') {
        openInWaze(location);
      } else {
        openInGoogleMaps(location);
      }
    }
  };

  const getAccessibilityInfo = (location: MapLocation) => {
    switch (location.accessibility) {
      case 'restricted':
        return { text: 'وصول مقيد', color: 'bg-red-100 text-red-800' };
      case 'permit_required':
        return { text: 'يتطلب تصريح', color: 'bg-orange-100 text-orange-800' };
      default:
        return { text: 'وصول حر', color: 'bg-green-100 text-green-800' };
    }
  };

  useEffect(() => {
    getCurrentLocation();
  }, []);

  return (
    <div className="w-full h-full flex flex-col">
      {/* Enhanced Map Controls */}
      {showSearch && (
        <div className="p-4 bg-white border-b border-gray-200">
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="البحث عن موقع، مدينة، أو خدمة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={getCurrentLocation}
                disabled={isLoading}
              >
                <Navigation className="w-4 h-4 mr-2" />
                {isLoading ? 'جاري التحديد...' : 'موقعي'}
              </Button>
              <Select value={mapProvider} onValueChange={(value: 'google' | 'waze') => setMapProvider(value)}>
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="google">Google</SelectItem>
                  <SelectItem value="waze">Waze</SelectItem>
                </SelectContent>
              </Select>
              <Select value={mapType} onValueChange={(value: any) => setMapType(value)}>
                <SelectTrigger className="w-32">
                  <Layers className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="roadmap">خريطة</SelectItem>
                  <SelectItem value="satellite">قمر صناعي</SelectItem>
                  <SelectItem value="hybrid">مختلط</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Enhanced Filter Buttons with Regional Support */}
          {showServices && (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'all', label: 'الكل', icon: MapPin },
                  { key: 'cities', label: 'المدن', icon: MapPin },
                  { key: 'stores', label: 'المتاجر', icon: Store },
                  { key: 'services', label: 'الخدمات', icon: Package },
                  { key: 'checkpoints', label: 'المعابر', icon: Shield }
                ].map((filter) => {
                  const IconComponent = filter.icon;
                  return (
                    <Button
                      key={filter.key}
                      variant={activeFilter === filter.key ? "default" : "outline"}
                      size="sm"
                      onClick={() => setActiveFilter(filter.key)}
                      className="text-xs"
                    >
                      <IconComponent className="w-3 h-3 mr-1" />
                      {filter.label}
                    </Button>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs text-gray-500 flex items-center">المناطق:</span>
                {[
                  { key: 'west_bank', label: 'الضفة الغربية', color: 'border-green-300 text-green-700' },
                  { key: 'gaza', label: 'قطاع غزة', color: 'border-red-300 text-red-700' },
                  { key: 'jerusalem', label: 'القدس', color: 'border-yellow-300 text-yellow-700' },
                  { key: 'israel', label: 'إسرائيل', color: 'border-blue-300 text-blue-700' }
                ].map((region) => (
                  <Button
                    key={region.key}
                    variant={activeFilter === region.key ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveFilter(region.key)}
                    className={`text-xs ${activeFilter !== region.key ? region.color : ''}`}
                  >
                    {region.label}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex-1 flex">
        {/* Enhanced Map Container */}
        <div className="flex-1 relative bg-gradient-to-br from-blue-100 to-green-100">
          <div ref={mapRef} className="w-full h-full relative overflow-hidden">
            {/* Enhanced Map Background with Regional Colors */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-200 via-green-100 to-yellow-100">
              <div className="absolute inset-0 opacity-20">
                {[...Array(25)].map((_, i) => (
                  <div key={i} className="absolute w-full border-b border-gray-300" style={{ top: `${i * 4}%` }} />
                ))}
                {[...Array(25)].map((_, i) => (
                  <div key={i} className="absolute h-full border-r border-gray-300" style={{ left: `${i * 4}%` }} />
                ))}
              </div>
            </div>

            {/* Enhanced Location Markers */}
            {searchResults.map((location) => (
              <div
                key={location.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                style={{
                  left: `${((location.lng - 34) / 2) * 100}%`,
                  top: `${(1 - (location.lat - 31) / 2) * 100}%`
                }}
                onClick={() => handleLocationClick(location)}
              >
                <div className={`p-2 rounded-full bg-white shadow-lg border-2 ${
                  selectedLocation?.id === location.id ? 'border-blue-500 scale-125' : 'border-gray-300'
                } transition-all duration-200 hover:scale-110 group-hover:shadow-xl`}>
                  <div className={getLocationColor(location.type, location.accessibility, location.isOpen)}>
                    {getLocationIcon(location.type, location.accessibility)}
                  </div>
                </div>
              </div>
            ))}

            {/* Enhanced User Location */}
            {userLocation && (
              <div
                className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10"
                style={{
                  left: `${((userLocation.lng - 34) / 2) * 100}%`,
                  top: `${(1 - (userLocation.lat - 31) / 2) * 100}%`
                }}
              >
                <div className="relative">
                  <div className="absolute -inset-4 bg-blue-400 rounded-full opacity-20 animate-ping"></div>
                  <div className="p-2 rounded-full bg-blue-500 shadow-lg">
                    <User className="w-4 h-4 text-white" />
                  </div>
                </div>
              </div>
            )}

            {/* Map Controls */}
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              <Button size="sm" variant="outline" className="bg-white shadow-lg">+</Button>
              <Button size="sm" variant="outline" className="bg-white shadow-lg">-</Button>
            </div>

            {/* Enhanced Compass */}
            <div className="absolute top-4 right-4">
              <div className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center">
                <Navigation className="w-6 h-6 text-gray-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Location Details Sidebar */}
        {selectedLocation && (
          <div className="w-80 bg-white border-l border-gray-200 p-4 overflow-y-auto">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 space-x-reverse">
                    <div className={`p-2 rounded-lg ${getLocationColor(selectedLocation.type, selectedLocation.accessibility, selectedLocation.isOpen).replace('text-', 'bg-').replace('500', '100')}`}>
                      <div className={getLocationColor(selectedLocation.type, selectedLocation.accessibility, selectedLocation.isOpen)}>
                        {getLocationIcon(selectedLocation.type, selectedLocation.accessibility)}
                      </div>
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg">
                        {language === 'ar' ? selectedLocation.name : selectedLocation.nameEn}
                      </CardTitle>
                      {selectedLocation.category && (
                        <Badge variant="outline" className="mt-1">
                          {selectedLocation.category}
                        </Badge>
                      )}
                      {selectedLocation.region && (
                        <Badge className={`mt-1 mr-2 ${
                          selectedLocation.region === 'west_bank' ? 'bg-green-500' :
                          selectedLocation.region === 'gaza' ? 'bg-red-500' :
                          selectedLocation.region === 'jerusalem' ? 'bg-yellow-500' :
                          'bg-blue-500'
                        }`}>
                          {selectedLocation.region === 'west_bank' ? 'الضفة الغربية' :
                           selectedLocation.region === 'gaza' ? 'قطاع غزة' :
                           selectedLocation.region === 'jerusalem' ? 'القدس' : 'إسرائيل'}
                        </Badge>
                      )}
                      {selectedLocation.type === 'store' && (
                        <Badge className={`mt-1 mr-2 ${selectedLocation.isOpen ? 'bg-green-500' : 'bg-red-500'}`}>
                          {selectedLocation.isOpen ? 'مفتوح' : 'مغلق'}
                        </Badge>
                      )}
                      {selectedLocation.accessibility && (
                        <Badge className={`mt-1 ${getAccessibilityInfo(selectedLocation).color}`}>
                          {getAccessibilityInfo(selectedLocation).text}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedLocation.description && (
                  <p className="text-sm text-gray-600">{selectedLocation.description}</p>
                )}

                {selectedLocation.accessibility === 'permit_required' && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      هذا الموقع يتطلب تصريح دخول. تأكد من حمل الوثائق المطلوبة.
                    </AlertDescription>
                  </Alert>
                )}

                {selectedLocation.accessibility === 'restricted' && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      الوصول إلى هذا الموقع مقيد حالياً. تحقق من الظروف الأمنية.
                    </AlertDescription>
                  </Alert>
                )}
                
                {selectedLocation.rating && (
                  <div className="flex items-center">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className={`w-4 h-4 ${i < Math.floor(selectedLocation.rating!) ? 'text-yellow-500' : 'text-gray-300'}`}>
                          ⭐
                        </div>
                      ))}
                    </div>
                    <span className="mr-2 text-sm">{selectedLocation.rating}/5</span>
                  </div>
                )}

                {selectedLocation.phone && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Phone className="w-4 h-4 mr-2" />
                    {selectedLocation.phone}
                  </div>
                )}

                <div className="text-xs text-gray-500">
                  <div>خط العرض: {selectedLocation.lat.toFixed(4)}</div>
                  <div>خط الطول: {selectedLocation.lng.toFixed(4)}</div>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  <Button 
                    onClick={() => getDirections(selectedLocation)}
                    className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                  >
                    <Navigation2 className="w-4 h-4 mr-2" />
                    اتجاهات - {mapProvider === 'waze' ? 'Waze' : 'Google Maps'}
                  </Button>
                  
                  <div className="grid grid-cols-3 gap-2">
                    <Button 
                      variant="outline"
                      onClick={() => openInGoogleMaps(selectedLocation)}
                      className="text-xs"
                    >
                      Google
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => openInWaze(selectedLocation)}
                      className="text-xs"
                    >
                      Waze
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => openInAppleMaps(selectedLocation)}
                      className="text-xs"
                    >
                      Apple
                    </Button>
                  </div>

                  {selectedLocation.type === 'store' && (
                    <Button variant="outline">
                      <Store className="w-4 h-4 mr-2" />
                      زيارة المتجر
                    </Button>
                  )}

                  {selectedLocation.phone && (
                    <Button variant="outline" onClick={() => window.open(`tel:${selectedLocation.phone}`, '_self')}>
                      <Phone className="w-4 h-4 mr-2" />
                      اتصال
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Enhanced Quick Access Bar */}
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex justify-center space-x-4 space-x-reverse text-sm flex-wrap gap-2">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
            <span>وصول حر</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-orange-500 rounded-full mr-2"></div>
            <span>يتطلب تصريح</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
            <span>وصول مقيد</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
            <span>مدن</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-yellow-600 rounded-full mr-2"></div>
            <span>معابر</span>
          </div>
        </div>
      </div>
    </div>
  );
}