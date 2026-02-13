import { useState } from 'react';
import { 
  Bell, Menu, Store, User, Settings, Globe, HelpCircle, 
  Lock, Sparkles, Sun, Moon, Car, Package, Plane, Navigation, 
  CreditCard, Heart, TrendingUp, Zap, History, Shield, ChevronRight
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { useLanguage } from './LanguageContext';
import { useTheme } from './ThemeProvider';
import { FawriLogo } from './FawriLogo';
import { ChatSystem } from './chat/ChatSystem';
import { authHelpers } from '../utils/supabase/client';

interface CustomerDashboardProps {
  onNavigateToMarketplace: () => void;
  onNavigateToAirportService: () => void;
  onNavigateToSmartTransport: () => void;
  onNavigateToDeliveryService: () => void;
  onNavigateToBorderCrossing: () => void;
  onNavigateToSpecialMerchant: () => void;
  onNavigateToSettings: () => void;
  onNavigateToHelp: () => void;
  onLogout: () => void;
}

export function CustomerDashboard({ 
  onNavigateToMarketplace, 
  onNavigateToAirportService,
  onNavigateToSmartTransport,
  onNavigateToDeliveryService,
  onNavigateToBorderCrossing,
  onNavigateToSpecialMerchant,
  onNavigateToSettings,
  onNavigateToHelp,
  onLogout 
}: CustomerDashboardProps) {
  const { language, toggleLanguage, t, dir } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  
  // State management
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications] = useState(3);
  const [loyaltyPoints] = useState(2450);
  const [loyaltyTier] = useState<'bronze' | 'silver' | 'gold' | 'platinum'>('gold');

  // User data
  const [userData] = useState({
    name: language === 'ar' ? 'محمد أحمد' : language === 'he' ? 'מוחמד אחמד' : 'Mohammed Ahmed',
    totalTrips: 42,
    totalSaved: 1250,
    favoriteDrivers: 5,
    weeklyRides: 8
  });

  // Services data
  const services = [
    {
      id: 'transport',
      title: language === 'ar' ? 'النقل الذكي' : language === 'he' ? 'תחבורה חכמה' : 'Smart Transport',
      subtitle: language === 'ar' ? 'رحلات سريعة وآمنة' : language === 'he' ? 'נסיעות מהירות ובטוחות' : 'Fast & Safe Rides',
      icon: Car,
      color: 'from-blue-500 to-cyan-500',
      action: onNavigateToSmartTransport
    },
    {
      id: 'delivery',
      title: language === 'ar' ? 'خدمة التوصيل' : language === 'he' ? 'שירות משלוחים' : 'Delivery Service',
      subtitle: language === 'ar' ? 'توصيل سريع للطلبات' : language === 'he' ? 'משלוח מהיר של הזמנות' : 'Fast Order Delivery',
      icon: Package,
      color: 'from-green-500 to-emerald-500',
      action: onNavigateToDeliveryService
    },
    {
      id: 'airport',
      title: language === 'ar' ? 'خدمة المطار' : language === 'he' ? 'שירות נמל תעופה' : 'Airport Service',
      subtitle: language === 'ar' ? 'نقل من وإلى المطار' : language === 'he' ? 'הסעה לנמל התעופה וממנו' : 'Airport Transfers',
      icon: Plane,
      color: 'from-purple-500 to-pink-500',
      action: onNavigateToAirportService
    },
    {
      id: 'marketplace',
      title: language === 'ar' ? 'السوق الإلكتروني' : language === 'he' ? 'שוק אלקטרוני' : 'Marketplace',
      subtitle: language === 'ar' ? 'تسوق من متاجر متنوعة' : language === 'he' ? 'קנייה מחנויות מגוונות' : 'Shop from Various Stores',
      icon: Store,
      color: 'from-orange-500 to-red-500',
      action: onNavigateToMarketplace
    },
    {
      id: 'border',
      title: language === 'ar' ? 'عبور الحدود' : language === 'he' ? 'חציית גבולות' : 'Border Crossing',
      subtitle: language === 'ar' ? 'خدمات الحدود والجسور' : language === 'he' ? 'שירותי גבול וגשרים' : 'Border & Bridge Services',
      icon: Navigation,
      color: 'from-red-500 to-pink-500',
      action: onNavigateToBorderCrossing
    },
    {
      id: 'special',
      title: language === 'ar' ? 'الوصول الخاص' : language === 'he' ? 'גישה מיוחדת' : 'Special Access',
      subtitle: language === 'ar' ? 'خدمات حصرية ومميزة' : language === 'he' ? 'שירותים בלעדיים ומיוחדים' : 'Exclusive Premium Services',
      icon: Lock,
      color: 'from-yellow-500 to-orange-500',
      action: onNavigateToSpecialMerchant,
      special: true
    }
  ];

  // Notification handler
  const handleNotifications = () => {
    const message = language === 'ar' ? 
      `لديك ${notifications} إشعارات جديدة:\\n• رحلة تم حجزها بنجاح\\n• عرض خاص جديد - خصم 25%\\n• تحديث في طلبك من السوق` : 
      language === 'he' ? 
      `יש לך ${notifications} התרעות חדשות:\\n• הנסיעה הוזמנה בהצלחה\\n• הצעה מיוחדת חדשה - הנחה 25%\\n• עדכון בהזמנה שלך מהשוק` : 
      `You have ${notifications} new notifications:\\n• Trip booked successfully\\n• New special offer - 25% off\\n• Order update from marketplace`;
    alert(message);
  };

  console.log('[FAWRI INFO]: Customer Dashboard rendered successfully');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/10 to-black">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-orange-500/20 via-red-500/15 to-yellow-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-blue-500/15 via-purple-500/20 to-indigo-500/10 rounded-full blur-3xl animate-float animation-delay-2000"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 glass-dark border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          
          {/* Mobile Header */}
          <div className="flex lg:hidden items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="absolute -inset-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-full blur opacity-40"></div>
                <div className="relative bg-gray-900/50 p-2 rounded-full">
                  <FawriLogo size="md" />
                </div>
              </div>
              <div>
                <h1 className="text-lg font-bold bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
                  فوري FAWRI
                </h1>
                <p className="text-xs text-gray-400">
                  {language === 'ar' ? 'أهلاً بك' : language === 'he' ? 'ברוכים הבאים' : 'Welcome'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleNotifications}
                className="relative glass-dark border-gray-600 hover:border-orange-500 p-2"
              >
                <Bell className="w-4 h-4" />
                {notifications > 0 && (
                  <Badge className="absolute -top-1 -right-1 w-4 h-4 rounded-full p-0 flex items-center justify-center text-xs bg-red-500">
                    {notifications}
                  </Badge>
                )}
              </Button>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={toggleTheme}
                className="glass-dark border-gray-600 hover:border-blue-500 p-2"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={toggleLanguage}
                className="glass-dark border-gray-600 hover:border-green-500 px-2 py-1 text-xs"
              >
                <Globe className="w-4 h-4 mr-1" />
                {language === 'ar' ? 'EN' : language === 'en' ? 'עב' : 'عر'}
              </Button>
              
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="glass-dark border-gray-600 hover:border-orange-500 p-2">
                    <Menu className="w-4 h-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side={language === 'ar' || language === 'he' ? 'right' : 'left'} className="glass-dark border-gray-700 w-80">
                  <SheetHeader className="mb-6">
                    <SheetTitle className="text-white flex items-center justify-center">
                      <FawriLogo size="md" />
                      <span className="mr-2">فوري FAWRI</span>
                    </SheetTitle>
                    <SheetDescription className="text-gray-400 text-center">
                      {language === 'ar' ? 'منصة النقل الذكي المتطورة' : 
                       language === 'he' ? 'פלטפורמת תחבורה חכמה מתקדמת' : 
                       'Advanced Smart Transport Platform'}
                    </SheetDescription>
                  </SheetHeader>
                  
                  {/* User Card */}
                  <Card className="glass-dark border-orange-500/30 mb-6">
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h4 className="text-white font-semibold">{userData.name}</h4>
                          <p className="text-gray-400 text-sm">
                            {loyaltyTier.charAt(0).toUpperCase() + loyaltyTier.slice(1)} Member
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  {/* Menu Items */}
                  <div className="space-y-2">
                    {[
                      { icon: User, label: language === 'ar' ? 'الملف الشخصي' : language === 'he' ? 'פרופיל' : 'Profile' },
                      { icon: History, label: language === 'ar' ? 'حجوزاتي' : language === 'he' ? 'הזמנות' : 'My Bookings' },
                      { icon: Settings, label: language === 'ar' ? 'الإعدادات' : language === 'he' ? 'הגדרות' : 'Settings', action: onNavigateToSettings },
                      { icon: HelpCircle, label: language === 'ar' ? 'المساعدة' : language === 'he' ? 'עזרה' : 'Help', action: onNavigateToHelp }
                    ].map((item, index) => (
                      <Button 
                        key={index}
                        variant="ghost" 
                        className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-800/50 rounded-xl py-3"
                        onClick={() => {
                          item.action?.();
                          setMobileMenuOpen(false);
                        }}
                      >
                        <item.icon className="w-5 h-5 mr-3" />
                        {item.label}
                      </Button>
                    ))}
                    
                    <hr className="border-gray-600 my-4" />
                    
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-xl py-3"
                      onClick={() => {
                        onLogout();
                        setMobileMenuOpen(false);
                      }}
                    >
                      <Sparkles className="w-5 h-5 mr-3" />
                      {language === 'ar' ? 'تسجيل الخروج' : language === 'he' ? 'יציאה' : 'Logout'}
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {/* Desktop Header */}
          <div className="hidden lg:flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-orange-500 via-red-500 to-purple-500 rounded-full blur-lg opacity-50"></div>
                <div className="relative bg-gray-900/60 p-4 rounded-full backdrop-blur-sm border border-orange-500/20">
                  <FawriLogo size="2xl" />
                </div>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-400 via-red-500 to-purple-500 bg-clip-text text-transparent">
                  🚀 فوري FAWRI
                </h1>
                <p className="text-gray-400 text-lg font-medium">
                  {language === 'ar' ? 'منصة النقل الذكي المتطورة' : 
                   language === 'he' ? 'פלטפורמת תחבורה חכמה מתקדמת' : 
                   'Advanced Smart Transport Platform'}
                </p>
                <div className="flex items-center space-x-4 mt-2">
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm text-gray-300">{loyaltyTier.charAt(0).toUpperCase() + loyaltyTier.slice(1)} Member</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Car className="w-4 h-4 text-blue-400" />
                    <span className="text-sm text-gray-300">{userData.totalTrips} trips</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <CreditCard className="w-4 h-4 text-green-400" />
                    <span className="text-sm text-gray-300">${userData.totalSaved} saved</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleNotifications}
                className="relative glass-dark border-gray-600 hover:border-orange-500 px-4 py-2"
              >
                <Bell className="w-5 h-5 mr-2" />
                {language === 'ar' ? 'الإشعارات' : language === 'he' ? 'התרעות' : 'Notifications'}
                {notifications > 0 && (
                  <Badge className="ml-2 bg-red-500 text-white">
                    {notifications}
                  </Badge>
                )}
              </Button>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={toggleTheme}
                className="glass-dark border-gray-600 hover:border-blue-500 px-4 py-2"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5 mr-2" /> : <Moon className="w-5 h-5 mr-2" />}
                {theme === 'dark' ? (language === 'ar' ? 'النمط الفاتح' : language === 'he' ? 'מצב בהיר' : 'Light Mode') : (language === 'ar' ? 'النمط الداكن' : language === 'he' ? 'מצב כהה' : 'Dark Mode')}
              </Button>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={toggleLanguage}
                className="glass-dark border-gray-600 hover:border-green-500 px-4 py-2"
              >
                <Globe className="w-5 h-5 mr-2" />
                {language === 'ar' ? 'English / עברית' : language === 'en' ? 'العربية / עברית' : 'العربية / English'}
              </Button>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={onLogout}
                className="glass-dark border-gray-600 hover:border-red-500 hover:text-red-400 px-4 py-2"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                {language === 'ar' ? 'تسجيل الخروج' : language === 'he' ? 'יציאה' : 'Logout'}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`relative z-10 max-w-7xl mx-auto px-4 py-8 space-y-8 ${dir === 'rtl' ? 'direction-rtl' : ''}`}>
        
        {/* Welcome Section */}
        <Card className="glass-dark border-orange-500/30 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 via-red-500/5 to-purple-500/10"></div>
          <CardContent className="relative p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  {language === 'ar' ? `مرحباً، ${userData.name}!` : 
                   language === 'he' ? `שלום, ${userData.name}!` : 
                   `Welcome, ${userData.name}!`}
                </h2>
                <p className="text-gray-400">
                  {language === 'ar' ? 'اكتشف خدماتنا المتنوعة واستمتع برحلة آمنة' : 
                   language === 'he' ? 'גלה את השירותים המגוונים שלנו ותיהנה מנסיעה בטוחה' : 
                   'Discover our diverse services and enjoy a safe journey'}
                </p>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-yellow-400" />
                  <span className="text-white font-semibold">{loyaltyPoints} {language === 'ar' ? 'نقطة' : language === 'he' ? 'נקודות' : 'points'}</span>
                </div>
                <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
                  {loyaltyTier.charAt(0).toUpperCase() + loyaltyTier.slice(1)} Member
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Services Grid */}
        <div>
          <h3 className="text-xl font-bold text-white mb-6 flex items-center">
            <Zap className="w-6 h-6 mr-2 text-orange-400" />
            {language === 'ar' ? 'خدماتنا المتميزة' : language === 'he' ? 'השירותים המובילים שלנו' : 'Our Premium Services'}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <Card 
                key={service.id}
                className="glass-dark border-gray-600 hover:border-orange-500/50 transition-all duration-300 cursor-pointer group hover:scale-105"
                onClick={service.action}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${service.color} bg-opacity-20 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <service.icon className="w-6 h-6 text-white" />
                    </div>
                    {service.special && (
                      <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-bold">
                        VIP
                      </Badge>
                    )}
                  </div>
                  <h4 className="text-white font-semibold text-lg mb-2">{service.title}</h4>
                  <p className="text-gray-400 text-sm mb-4">{service.subtitle}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-orange-400 text-sm font-medium">
                      {language === 'ar' ? 'اكتشف الآن' : language === 'he' ? 'גלה עכשיו' : 'Discover Now'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-orange-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div>
          <h3 className="text-xl font-bold text-white mb-6 flex items-center">
            <TrendingUp className="w-6 h-6 mr-2 text-green-400" />
            {language === 'ar' ? 'إحصائياتك الشخصية' : language === 'he' ? 'הסטטיסטיקות שלך' : 'Your Statistics'}
          </h3>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { 
                title: language === 'ar' ? 'إجمالي الرحلات' : language === 'he' ? 'סך הנסיעות' : 'Total Trips',
                value: userData.totalTrips,
                icon: Car,
                color: 'text-blue-400'
              },
              { 
                title: language === 'ar' ? 'المبلغ المدخر' : language === 'he' ? 'כסף שנחסך' : 'Money Saved',
                value: `$${userData.totalSaved}`,
                icon: CreditCard,
                color: 'text-green-400'
              },
              { 
                title: language === 'ar' ? 'السائقون المفضلون' : language === 'he' ? 'נהגים מועדפים' : 'Favorite Drivers',
                value: userData.favoriteDrivers,
                icon: Heart,
                color: 'text-pink-400'
              },
              { 
                title: language === 'ar' ? 'رحلات هذا الأسبوع' : language === 'he' ? 'נסיעות השבוע' : 'This Week',
                value: userData.weeklyRides,
                icon: TrendingUp,
                color: 'text-purple-400'
              }
            ].map((stat, index) => (
              <Card key={index} className="glass-dark border-gray-600 hover:border-orange-500/50 transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm mb-1">{stat.title}</p>
                      <p className="text-2xl font-bold text-white">{stat.value}</p>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center">
                      <stat.icon className={`w-5 h-5 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <Card className="glass-dark border-gray-600">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Zap className="w-5 h-5 mr-2 text-blue-400" />
              {language === 'ar' ? 'إجراءات سريعة' : language === 'he' ? 'פעולות מהירות' : 'Quick Actions'}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { 
                label: language === 'ar' ? 'احجز رحلة الآن' : language === 'he' ? 'הזמן נסיעה עכשיו' : 'Book a Ride Now',
                action: onNavigateToSmartTransport,
                icon: Car,
                color: 'border-blue-500/30 hover:bg-blue-900/20'
              },
              { 
                label: language === 'ar' ? 'تصفح السوق' : language === 'he' ? 'עיון בשוק' : 'Browse Market',
                action: onNavigateToMarketplace,
                icon: Store,
                color: 'border-orange-500/30 hover:bg-orange-900/20'
              },
              { 
                label: language === 'ar' ? 'اطلب توصيل' : language === 'he' ? 'הזמן משלוח' : 'Order Delivery',
                action: onNavigateToDeliveryService,
                icon: Package,
                color: 'border-green-500/30 hover:bg-green-900/20'
              },
              { 
                label: language === 'ar' ? 'الوصول الخاص' : language === 'he' ? 'גישה מיוחדת' : 'Special Access',
                action: onNavigateToSpecialMerchant,
                icon: Lock,
                color: 'border-purple-500/30 hover:bg-purple-900/20'
              }
            ].map((item, index) => (
              <Button
                key={index}
                variant="ghost"
                className={`w-full justify-center text-gray-300 hover:text-white border rounded-xl py-6 h-auto flex-col space-y-2 ${item.color} transition-all duration-300`}
                onClick={item.action}
              >
                <item.icon className="w-6 h-6" />
                <span className="text-sm">{item.label}</span>
              </Button>
            ))}
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-gray-900/50 border-t border-gray-700 py-6 mt-12 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex justify-center mb-4">
            <FawriLogo size="lg" />
          </div>
          <p className="text-gray-400 text-sm mb-2">
            © 2025 فوري FAWRI | {language === 'ar' ? 'تطوير' : language === 'he' ? 'פותח על ידי' : 'Developed by'} 
            <span className="text-orange-400 font-bold"> ©KAWAMLEH</span>
          </p>
          <p className="text-gray-500 text-xs flex items-center justify-center">
            <Shield className="w-4 h-4 mr-1" />
            {language === 'ar' ? 'محمي بتشفير 256-بت' : language === 'he' ? 'מוגן בהצפנה 256-ביט' : 'Protected with 256-bit encryption'}
          </p>
        </div>
      </footer>
      
      {/* Chat System */}
      {(() => {
        try {
          const session = authHelpers.getSession();
          if (session && session.user) {
            const userId = session.user.id || session.user.user_id;
            const userName = 
              session.profile?.full_name || 
              session.profile?.name || 
              session.user.user_metadata?.full_name || 
              session.user.user_metadata?.name || 
              session.user.email?.split('@')[0] || 
              'Customer';
            
            if (userId) {
              return (
                <ChatSystem
                  currentUserId={userId}
                  currentUserName={userName}
                  currentUserType="customer"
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
