import { useState, useEffect } from 'react';
import { Car, Navigation, DollarSign, Clock, User, Star, Phone, MessageCircle, Bell, Map, Settings, HelpCircle, LogOut, MapPin, Route, AlertCircle, CheckCircle, Globe, Menu, X, Battery, Wifi, Signal, Sun, Moon } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { Progress } from './ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Separator } from './ui/separator';
import { useLanguage } from './LanguageContext';
import { useTheme } from './ThemeProvider';
import { FawriLogo } from './FawriLogo';
import { OnlineMap } from './OnlineMap';
import { ChatSystem } from './chat/ChatSystem';
import { authHelpers } from '../utils/supabase/client';

interface DriverDashboardProps {
  onLogout: () => void;
  onNavigateToSettings: () => void;
  onNavigateToHelp: () => void;
}

interface RideRequest {
  id: string;
  passengerName: string;
  pickupLocation: string;
  destination: string;
  distance: string;
  estimatedFare: number;
  passengerRating: number;
  requestTime: Date;
  urgency: 'normal' | 'express' | 'emergency';
}

interface TripStats {
  todayEarnings: number;
  totalTrips: number;
  rating: number;
  hoursOnline: number;
  completionRate: number;
}

export function DriverDashboard({ onLogout, onNavigateToSettings, onNavigateToHelp }: DriverDashboardProps) {
  const { language, t, toggleLanguage, dir } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [isOnline, setIsOnline] = useState(false);
  const [currentTrip, setCurrentTrip] = useState<any>(null);
  const [pendingRequests, setPendingRequests] = useState<RideRequest[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showMap, setShowMap] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [driverLocation, setDriverLocation] = useState<{lat: number, lng: number} | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(3);

  const [stats, setStats] = useState<TripStats>({
    todayEarnings: 245.50,
    totalTrips: 18,
    rating: 4.8,
    hoursOnline: 6.5,
    completionRate: 98
  });

  // Mock ride requests
  useEffect(() => {
    if (isOnline) {
      // Simulate incoming ride requests
      const interval = setInterval(() => {
        if (Math.random() > 0.7 && pendingRequests.length < 3) {
          const newRequest: RideRequest = {
            id: `req_${Date.now()}`,
            passengerName: ['أحمد محمد', 'فاطمة أحمد', 'سامر خالد', 'نور علي'][Math.floor(Math.random() * 4)],
            pickupLocation: ['رام الله - وسط المدينة', 'القدس - الشيخ جراح', 'بيت لحم - ساحة المهد'][Math.floor(Math.random() * 3)],
            destination: ['مطار بن غوريون', 'نابلس - وسط المدينة', 'الخليل - البلدة القديمة'][Math.floor(Math.random() * 3)],
            distance: `${(Math.random() * 50 + 5).toFixed(1)} كم`,
            estimatedFare: Math.round((Math.random() * 100 + 50) * 10) / 10,
            passengerRating: Number((Math.random() * 1.5 + 3.5).toFixed(1)),
            requestTime: new Date(),
            urgency: ['normal', 'express', 'emergency'][Math.floor(Math.random() * 3)] as any
          };
          
          setPendingRequests(prev => [...prev, newRequest]);
          
          // Add notification
          const notification = {
            id: `notif_${Date.now()}`,
            title: 'طلب رحلة جديد!',
            message: `${newRequest.passengerName} يطلب رحلة من ${newRequest.pickupLocation}`,
            type: 'ride_request',
            time: new Date(),
            read: false
          };
          setNotifications(prev => [notification, ...prev.slice(0, 9)]);
          setUnreadNotifications(prev => prev + 1);

          // Play notification sound (mock)
          if ('vibrate' in navigator) {
            navigator.vibrate([200, 100, 200]);
          }
        }
      }, 15000);

      return () => clearInterval(interval);
    }
  }, [isOnline, pendingRequests.length]);

  // Handle online status change
  const handleOnlineToggle = (online: boolean) => {
    setIsOnline(online);
    if (online) {
      // Start location tracking
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setDriverLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.warn('Location error:', {
            code: error.code,
            message: error.message
          });
        },
        { enableHighAccuracy: true }
      );
    } else {
      // Clear pending requests when going offline
      setPendingRequests([]);
    }
  };

  // Accept ride request
  const acceptRide = (request: RideRequest) => {
    setCurrentTrip({
      ...request,
      status: 'accepted',
      acceptedAt: new Date()
    });
    setPendingRequests(prev => prev.filter(r => r.id !== request.id));
    
    // Add notification
    const notification = {
      id: `notif_${Date.now()}`,
      title: 'تم قبول الرحلة',
      message: `توجه إلى ${request.pickupLocation} لاستلام ${request.passengerName}`,
      type: 'trip_accepted',
      time: new Date(),
      read: false
    };
    setNotifications(prev => [notification, ...prev.slice(0, 9)]);
  };

  // Reject ride request
  const rejectRide = (requestId: string) => {
    setPendingRequests(prev => prev.filter(r => r.id !== requestId));
  };

  // Complete trip
  const completeTrip = () => {
    if (currentTrip) {
      setStats(prev => ({
        ...prev,
        todayEarnings: prev.todayEarnings + currentTrip.estimatedFare,
        totalTrips: prev.totalTrips + 1
      }));
      
      setCurrentTrip(null);
      
      // Add completion notification
      const notification = {
        id: `notif_${Date.now()}`,
        title: 'تم إنهاء الرحلة بنجاح!',
        message: `تم إضافة ${currentTrip.estimatedFare} ₪ إلى أرباحك`,
        type: 'trip_completed',
        time: new Date(),
        read: false
      };
      setNotifications(prev => [notification, ...prev.slice(0, 9)]);
    }
  };

  // Mark notification as read
  const markNotificationRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
    setUnreadNotifications(prev => Math.max(0, prev - 1));
  };

  // Clear all notifications
  const clearAllNotifications = () => {
    setNotifications([]);
    setUnreadNotifications(0);
  };

  if (showMap) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <div className="glass-dark shadow-2xl border-b border-gray-700 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <Button 
                variant="ghost" 
                onClick={() => setShowMap(false)}
                className="text-gray-300 hover:text-white"
              >
                <X className="w-4 h-4 mr-2" />
                {t('back')}
              </Button>
              <div className="flex items-center space-x-3 space-x-reverse">
                <FawriLogo size="lg" />
                <span className="text-white font-semibold">فوري FAWRI</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-4">
          <OnlineMap 
            showSearch={true}
            height="calc(100vh - 200px)"
            onLocationSelect={(location) => {
              setDriverLocation({ lat: location.lat, lng: location.lng });
            }}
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
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4 space-x-reverse">
              <div className="relative">
                <FawriLogo size="xl" />
              </div>
              <div>
                <h1 className="text-xl bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent font-bold">
                  {t('dashboard')} - {language === 'ar' ? 'سائق' : language === 'he' ? 'נהג' : 'Driver'}
                </h1>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Badge variant={isOnline ? 'default' : 'secondary'} className="text-xs">
                    {isOnline ? '🟢 متصل' : '🔴 غير متصل'}
                  </Badge>
                  <Badge variant="outline" className="text-xs border-gray-600 text-gray-400">
                    <Star className="w-3 h-3 mr-1 text-yellow-500 fill-current" />
                    {stats.rating}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4 space-x-reverse">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                className="text-gray-300 hover:text-white"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleLanguage}
                className="text-gray-300 hover:text-white"
              >
                <Globe className="w-4 h-4 mr-2" />
                {language === 'ar' ? 'English' : language === 'en' ? 'עברית' : 'العربية'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowMap(true)}
                className="text-gray-300 hover:text-white"
              >
                <Map className="w-4 h-4 mr-2" />
                {language === 'ar' ? 'الخريطة' : language === 'he' ? 'מפה' : 'Map'}
              </Button>
              
              {/* Notifications */}
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-300 hover:text-white relative"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotifications > 0 && (
                    <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs min-w-[1.25rem] h-5 flex items-center justify-center rounded-full p-0">
                      {unreadNotifications}
                    </Badge>
                  )}
                </Button>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={onNavigateToSettings}
                className="text-gray-300 hover:text-white"
              >
                <Settings className="w-4 h-4 mr-2" />
                {t('settings')}
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={onNavigateToHelp}
                className="text-gray-300 hover:text-white"
              >
                <HelpCircle className="w-4 h-4 mr-2" />
                {t('help')}
              </Button>
              
              <Button
                variant="destructive"
                size="sm"
                onClick={onLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                {t('logout')}
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden text-gray-300 hover:text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-gray-700 py-4">
              <div className="space-y-3">
                <Button
                  variant="ghost"
                  onClick={toggleLanguage}
                  className="w-full justify-start text-gray-300 hover:text-white"
                >
                  <Globe className="w-4 h-4 mr-3" />
                  {language === 'ar' ? 'English / עברית' : language === 'en' ? 'עברית / العربية' : 'English / العربية'}
                </Button>
                {[
                  { icon: Map, label: language === 'ar' ? 'الخريطة' : 'Map', action: () => {setShowMap(true); setMobileMenuOpen(false);} },
                  { icon: Bell, label: t('notifications'), action: () => setMobileMenuOpen(false) },
                  { icon: Settings, label: t('settings'), action: () => {onNavigateToSettings(); setMobileMenuOpen(false);} },
                  { icon: HelpCircle, label: t('help'), action: () => {onNavigateToHelp(); setMobileMenuOpen(false);} },
                  { icon: LogOut, label: t('logout'), action: onLogout },
                ].map((item, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    className="w-full justify-start text-gray-300 hover:text-white"
                    onClick={item.action}
                  >
                    <item.icon className="w-4 h-4 mr-3" />
                    {item.label}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Control */}
        <Card className="border-0 glass-dark shadow-2xl mb-8">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4 space-x-reverse">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                  isOnline ? 'bg-gradient-to-r from-green-500 to-emerald-600' : 'bg-gray-600'
                }`}>
                  <Car className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl text-white font-bold">
                    {isOnline ? 
                      (language === 'ar' ? '🚗 أنت متصل الآن' : 
                       language === 'he' ? '🚗 אתה מחובר עכשיו' : 
                       '🚗 You\'re Online') : 
                      (language === 'ar' ? '⏸️ أنت غير متصل' : 
                       language === 'he' ? '⏸️ אתה לא מחובר' : 
                       '⏸️ You\'re Offline')
                    }
                  </h3>
                  <p className="text-gray-400">
                    {isOnline ? 
                      (language === 'ar' ? 'جاهز لاستقبال طلبات الرحلات' : 
                       language === 'he' ? 'מוכן לקבל בקשות נסיעה' : 
                       'Ready to receive ride requests') : 
                      (language === 'ar' ? 'اضغط للاتصال وبدء العمل' : 
                       language === 'he' ? 'לחץ להתחברות ולהתחיל לעבוד' : 
                       'Tap to go online and start earning')
                    }
                  </p>
                </div>
              </div>
              <Switch
                checked={isOnline}
                onCheckedChange={handleOnlineToggle}
                className="scale-125"
              />
            </div>

            {/* System Status Indicators */}
            <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-700">
              <div className="flex items-center justify-center space-x-2 space-x-reverse">
                <Wifi className="w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-400">إنترنت</span>
              </div>
              <div className="flex items-center justify-center space-x-2 space-x-reverse">
                <Signal className="w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-400">إشارة</span>
              </div>
              <div className="flex items-center justify-center space-x-2 space-x-reverse">
                <Battery className="w-4 h-4 text-yellow-500" />
                <span className="text-sm text-gray-400">75%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Current Trip */}
            {currentTrip && (
              <Card className="border-0 glass-dark shadow-2xl border-orange-500/30">
                <CardHeader>
                  <CardTitle className="text-orange-400 flex items-center">
                    <Route className="w-5 h-5 mr-3" />
                    🚗 رحلة نشطة
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-4 space-x-reverse">
                    <Avatar className="w-12 h-12">
                      <AvatarFallback className="bg-orange-500 text-white">
                        {currentTrip.passengerName.split(' ').map((n: string) => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h4 className="text-white font-bold">{currentTrip.passengerName}</h4>
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="text-gray-400 text-sm">{currentTrip.passengerRating}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <MapPin className="w-4 h-4 text-green-500" />
                      <span className="text-gray-300">{currentTrip.pickupLocation}</span>
                    </div>
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <MapPin className="w-4 h-4 text-red-500" />
                      <span className="text-gray-300">{currentTrip.destination}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 glass rounded-lg">
                      <div className="text-orange-400 font-bold text-lg">{currentTrip.estimatedFare} ₪</div>
                      <div className="text-gray-400 text-sm">الأجرة المتوقعة</div>
                    </div>
                    <div className="text-center p-3 glass rounded-lg">
                      <div className="text-blue-400 font-bold text-lg">{currentTrip.distance}</div>
                      <div className="text-gray-400 text-sm">المسافة</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-700 border-0">
                      <Phone className="w-4 h-4 mr-2" />
                      اتصال
                    </Button>
                    <Button 
                      onClick={completeTrip}
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 border-0"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      إنهاء الرحلة
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Ride Requests */}
            {pendingRequests.length > 0 && (
              <Card className="border-0 glass-dark shadow-2xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Bell className="w-5 h-5 mr-3 text-orange-500" />
                    🔔 طلبات الرحلات ({pendingRequests.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {pendingRequests.map((request) => (
                    <Card key={request.id} className="border-0 glass">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3 space-x-reverse">
                            <Avatar className="w-10 h-10">
                              <AvatarFallback className="bg-blue-500 text-white">
                                {request.passengerName.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h4 className="text-white font-medium">{request.passengerName}</h4>
                              <div className="flex items-center space-x-2 space-x-reverse">
                                <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                <span className="text-gray-400 text-xs">{request.passengerRating}</span>
                              </div>
                            </div>
                          </div>
                          <Badge 
                            variant={request.urgency === 'emergency' ? 'destructive' : request.urgency === 'express' ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {request.urgency === 'emergency' ? '🚨 طارئ' : 
                             request.urgency === 'express' ? '⚡ سريع' : '📍 عادي'}
                          </Badge>
                        </div>

                        <div className="space-y-2 mb-4">
                          <div className="flex items-center space-x-2 space-x-reverse text-sm">
                            <MapPin className="w-3 h-3 text-green-500" />
                            <span className="text-gray-300">{request.pickupLocation}</span>
                          </div>
                          <div className="flex items-center space-x-2 space-x-reverse text-sm">
                            <MapPin className="w-3 h-3 text-red-500" />
                            <span className="text-gray-300">{request.destination}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between mb-4">
                          <div className="text-orange-400 font-bold text-lg">
                            {request.estimatedFare} ₪
                          </div>
                          <div className="text-gray-400 text-sm">
                            {request.distance}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <Button
                            onClick={() => acceptRide(request)}
                            className="w-full bg-gradient-to-r from-green-600 to-emerald-700 border-0"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            قبول
                          </Button>
                          <Button
                            onClick={() => rejectRide(request.id)}
                            variant="outline"
                            className="w-full glass-dark border-gray-600 text-gray-300"
                          >
                            <X className="w-4 h-4 mr-2" />
                            رفض
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* No Requests Message */}
            {isOnline && pendingRequests.length === 0 && !currentTrip && (
              <Card className="border-0 glass-dark shadow-2xl">
                <CardContent className="p-12 text-center">
                  <Car className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <h3 className="text-xl text-white mb-2">🔍 جاري البحث عن الرحلات...</h3>
                  <p className="text-gray-400">
                    سنرسل لك إشعار فور وصول طلب رحلة جديد في منطقتك
                  </p>
                  <Button 
                    onClick={() => setShowMap(true)}
                    className="mt-4 bg-gradient-to-r from-blue-600 to-indigo-700 border-0"
                  >
                    <Map className="w-4 h-4 mr-2" />
                    عرض الخريطة
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Today's Stats */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-lg">📊 إحصائيات اليوم</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-4 glass rounded-lg">
                  <div className="text-2xl font-bold text-orange-400">{stats.todayEarnings} ₪</div>
                  <div className="text-gray-400 text-sm">{t('earnings_today')}</div>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-3 glass rounded-lg">
                    <div className="text-lg font-bold text-white">{stats.totalTrips}</div>
                    <div className="text-gray-400 text-xs">{t('total_trips')}</div>
                  </div>
                  <div className="text-center p-3 glass rounded-lg">
                    <div className="text-lg font-bold text-white">{stats.hoursOnline}h</div>
                    <div className="text-gray-400 text-xs">ساعات العمل</div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">معدل الإنجاز</span>
                    <span className="text-white text-sm">{stats.completionRate}%</span>
                  </div>
                  <Progress value={stats.completionRate} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white text-lg">⚡ إجراءات سريعة</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  onClick={() => setShowMap(true)}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 border-0"
                >
                  <Map className="w-4 h-4 mr-2" />
                  عرض الخريطة
                </Button>
                <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-700 border-0">
                  <DollarSign className="w-4 h-4 mr-2" />
                  عرض الأرباح
                </Button>
                <Button variant="outline" className="w-full glass-dark border-gray-600 text-gray-300">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  الرسائل
                </Button>
              </CardContent>
            </Card>

            {/* Notifications Panel */}
            <Card className="border-0 glass-dark shadow-2xl">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white text-lg">
                    🔔 {t('notifications')}
                  </CardTitle>
                  {notifications.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearAllNotifications}
                      className="text-gray-400 hover:text-white text-xs"
                    >
                      مسح الكل
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3 max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="text-center py-8">
                    <Bell className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                    <p className="text-gray-400 text-sm">لا توجد إشعارات جديدة</p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification.id}
                      onClick={() => markNotificationRead(notification.id)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        notification.read ? 'glass' : 'glass border border-orange-500/30'
                      }`}
                    >
                      <div className="flex items-start space-x-3 space-x-reverse">
                        <div className={`w-2 h-2 rounded-full mt-2 ${
                          notification.read ? 'bg-gray-500' : 'bg-orange-500'
                        }`} />
                        <div className="flex-1">
                          <h4 className={`text-sm font-medium ${
                            notification.read ? 'text-gray-400' : 'text-white'
                          }`}>
                            {notification.title}
                          </h4>
                          <p className={`text-xs mt-1 ${
                            notification.read ? 'text-gray-500' : 'text-gray-300'
                          }`}>
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {notification.time.toLocaleTimeString('ar-EG', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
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
      
      {/* Chat System */}
      {(() => {
        try {
          const session = authHelpers.getSession();
          if (session && session.user) {
            // Get user ID from session
            const userId = session.user.id || session.user.user_id;
            // Get user name from multiple sources
            const userName = 
              session.profile?.full_name || 
              session.profile?.name || 
              session.user.user_metadata?.full_name || 
              session.user.user_metadata?.name || 
              session.user.email?.split('@')[0] || 
              'Driver';
            
            if (userId) {
              return (
                <ChatSystem
                  currentUserId={userId}
                  currentUserName={userName}
                  currentUserType="driver"
                />
              );
            }
          }
        } catch (error) {
          console.error('Error loading chat system:', error);
        }
        return null;
      })()}
    </div>
  );
}