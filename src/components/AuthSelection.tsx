import { useState, useEffect } from 'react';
import { useLanguage } from './LanguageContext';
import { useTheme } from './ThemeProvider';
import { FawriLogo } from './FawriLogo';
import { OAuthSetupGuide } from './OAuthSetupGuide';
import { 
  Sparkles, Globe, Star, Shield, CheckCircle, User, Car, Store, 
  Sun, Moon, MapPin, Zap, Clock, Award, TrendingUp, CreditCard,
  Truck, Smartphone, Heart, Users, Settings, ShoppingBag
} from 'lucide-react';

interface AuthSelectionProps {
  onSelectUserType: (type: 'customer' | 'driver' | 'merchant' | 'developer') => void;
}

export function AuthSelection({ onSelectUserType }: AuthSelectionProps) {
  const { t, language, toggleLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [showUserSelection, setShowUserSelection] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [devClickCount, setDevClickCount] = useState(0);
  const [showOAuthGuide, setShowOAuthGuide] = useState(false);

  // Welcome slides content
  const welcomeSlides = [
    {
      title: t('welcome_fawri'),
      subtitle: t('complete_solution'),
      description: t('app_description'),
      features: [t('instant_transport'), t('safe_delivery'), t('ecommerce_platform'), t('cross_border')]
    },
    {
      title: t('smart_technology'),
      subtitle: t('advanced_ai_system'),
      description: t('ai_description'),
      features: [t('smart_routing'), t('price_prediction'), t('safety_monitoring'), t('real_time_tracking')]
    },
    {
      title: t('comprehensive_coverage'),
      subtitle: t('all_palestine_israel'),
      description: t('coverage_description'),
      features: [t('ramallah_jerusalem'), t('border_crossing'), t('airport_service'), t('delivery_everywhere')]
    }
  ];

  // Auto-slide effect
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % welcomeSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [welcomeSlides.length]);

  const handleGetStarted = () => {
    setShowUserSelection(true);
  };

  const handleLogoClick = () => {
    setDevClickCount(prev => prev + 1);
    if (devClickCount >= 6) {
      // Secret access to developer dashboard
      onSelectUserType('developer');
    }
  };

  if (showUserSelection) {
    return (
      <div className={`min-h-screen transition-all duration-500 ${
        language === 'ar' || language === 'he' ? 'direction-rtl' : ''
      } bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center p-4`}>
        <div className="w-full max-w-5xl mx-auto">
          {/* Header with Theme Toggle */}
          <div className="text-center mb-12 relative">
            {/* Theme Toggle Button - Enhanced */}
            <button
              onClick={toggleTheme}
              className="absolute top-0 right-0 p-3 rounded-full glass-dark border border-white/10 hover:border-[#ffd93d]/50 text-white hover:text-[#ffd93d] transition-all duration-300 group hover:scale-110 hover:shadow-lg hover:shadow-[#ffd93d]/20"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-[#ffd93d] group-hover:rotate-180 transition-transform duration-500" />
              ) : (
                <Moon className="w-5 h-5 text-[#a855f7] group-hover:rotate-180 transition-transform duration-500" />
              )}
            </button>

            <div className="flex justify-center mb-8 animate-fade-in-up">
              <div className="relative" onClick={handleLogoClick}>
                <FawriLogo size="3xl" />
                <div className="absolute -inset-6 bg-gradient-to-r from-primary/20 to-purple-500/20 blur-2xl rounded-full animate-pulse"></div>
                {devClickCount > 3 && (
                  <div className="absolute -top-2 -right-2 w-4 h-4 bg-purple-500 rounded-full animate-pulse"></div>
                )}
              </div>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent mb-6 animate-slide-in-right">
              {t('choose_account_type')}
            </h1>
            <p className="text-gray-300 text-xl max-w-3xl mx-auto leading-relaxed animate-fade-in-up animation-delay-1000">
              {t('join_largest_platform')}
            </p>
          </div>

          {/* User Type Cards */}
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {/* Customer Card */}
            <div 
              onClick={() => onSelectUserType('customer')}
              className="relative group cursor-pointer animate-fade-in-up animation-delay-1000"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-primary via-purple-500 to-pink-500 rounded-3xl blur-lg opacity-40 group-hover:opacity-70 transition-all duration-500 group-hover:blur-xl"></div>
              <div className="relative glass-dark rounded-3xl p-8 text-center hover:border-primary/60 transition-all duration-500 hover:transform hover:scale-105 hover:shadow-2xl hover:shadow-primary/30">
                <div className="bg-gradient-to-br from-primary/25 to-purple-500/25 rounded-2xl w-24 h-24 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-primary/20">
                  <User className="w-12 h-12 text-primary" />
                </div>
                <div className="mb-4">
                  <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-primary/20 to-purple-500/20 text-primary border border-primary/30 mb-3">
                    <Heart className="w-3 h-3 mr-1.5" />
                    {t('most_popular')}
                  </span>
                </div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent mb-3">{t('customer')}</h3>
                <p className="text-gray-300 text-base mb-6 leading-relaxed">{t('customer_desc')}</p>
                <div className="space-y-3 text-sm text-gray-300">
                  <div className="flex items-center justify-center hover:text-primary transition-colors">
                    <MapPin className="w-4 h-4 mr-2 text-primary" />
                    {t('book_rides')}
                  </div>
                  <div className="flex items-center justify-center hover:text-[#10b981] transition-colors">
                    <ShoppingBag className="w-4 h-4 mr-2 text-[#10b981]" />
                    {t('order_food')}
                  </div>
                  <div className="flex items-center justify-center hover:text-primary transition-colors">
                    <Award className="w-4 h-4 mr-2 text-primary" />
                    {t('shop_online')}
                  </div>
                </div>
              </div>
            </div>

            {/* Driver Card - Enhanced Design */}
            <div 
              onClick={() => onSelectUserType('driver')}
              className="relative group cursor-pointer animate-fade-in-up animation-delay-2000"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-[#10d99e] via-[#10d99e] to-[#059669] rounded-3xl blur-lg opacity-40 group-hover:opacity-70 transition-all duration-500 group-hover:blur-xl"></div>
              <div className="relative glass-dark rounded-3xl p-8 text-center hover:border-[#10d99e]/60 transition-all duration-500 hover:transform hover:scale-105 hover:shadow-2xl hover:shadow-[#10d99e]/30">
                <div className="bg-gradient-to-br from-[#10d99e]/25 to-[#059669]/25 rounded-2xl w-24 h-24 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-[#10d99e]/20">
                  <Car className="w-12 h-12 text-[#10d99e]" />
                </div>
                <div className="mb-4">
                  <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-[#10d99e]/20 to-[#059669]/20 text-[#10d99e] border border-[#10d99e]/30 mb-3">
                    <TrendingUp className="w-3 h-3 mr-1.5" />
                    {t('high_income')}
                  </span>
                </div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-[#10d99e] to-[#059669] bg-clip-text text-transparent mb-3">{t('driver')}</h3>
                <p className="text-gray-300 text-base mb-6 leading-relaxed">{t('driver_desc')}</p>
                <div className="space-y-3 text-sm text-gray-300">
                  <div className="flex items-center justify-center hover:text-[#10d99e] transition-colors">
                    <CreditCard className="w-4 h-4 mr-2 text-[#10d99e]" />
                    {t('earn_money')}
                  </div>
                  <div className="flex items-center justify-center hover:text-primary transition-colors">
                    <Clock className="w-4 h-4 mr-2 text-primary" />
                    {t('flexible_hours')}
                  </div>
                  <div className="flex items-center justify-center hover:text-[#ffd93d] transition-colors">
                    <Zap className="w-4 h-4 mr-2 text-[#ffd93d]" />
                    {t('weekly_payments')}
                  </div>
                </div>
              </div>
            </div>

            {/* Merchant Card - Enhanced Design */}
            <div 
              onClick={() => onSelectUserType('merchant')}
              className="relative group cursor-pointer animate-fade-in-up animation-delay-3000"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-[#ff6b35] via-[#ff4757] to-[#ec4899] rounded-3xl blur-lg opacity-40 group-hover:opacity-70 transition-all duration-500 group-hover:blur-xl"></div>
              <div className="relative glass-dark rounded-3xl p-8 text-center hover:border-[#ff6b35]/60 transition-all duration-500 hover:transform hover:scale-105 hover:shadow-2xl hover:shadow-[#ff6b35]/30">
                <div className="bg-gradient-to-br from-[#ff6b35]/25 to-[#ec4899]/25 rounded-2xl w-24 h-24 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-[#ff6b35]/20">
                  <Store className="w-12 h-12 text-[#ff6b35]" />
                </div>
                <div className="mb-4">
                  <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-[#ff6b35]/20 to-[#ec4899]/20 text-[#ff6b35] border border-[#ff6b35]/30 mb-3">
                    <Truck className="w-3 h-3 mr-1.5" />
                    {t('guaranteed_growth')}
                  </span>
                </div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-[#ff6b35] to-[#ec4899] bg-clip-text text-transparent mb-3">{t('merchant')}</h3>
                <p className="text-gray-300 text-base mb-6 leading-relaxed">{t('merchant_desc')}</p>
                <div className="space-y-3 text-sm text-gray-300">
                  <div className="flex items-center justify-center hover:text-[#ff6b35] transition-colors">
                    <Store className="w-4 h-4 mr-2 text-[#ff6b35]" />
                    {t('sell_products')}
                  </div>
                  <div className="flex items-center justify-center hover:text-primary transition-colors">
                    <Users className="w-4 h-4 mr-2 text-primary" />
                    {t('manage_orders')}
                  </div>
                  <div className="flex items-center justify-center hover:text-[#10d99e] transition-colors">
                    <TrendingUp className="w-4 h-4 mr-2 text-[#10d99e]" />
                    {t('track_sales')}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Trust Indicators - Enhanced Design */}
          <div className="flex justify-center items-center flex-wrap gap-6 mb-12 animate-fade-in-up animation-delay-4000">
            <div className="flex items-center glass-dark px-6 py-3 rounded-2xl border border-[#10d99e]/30 hover:border-[#10d99e]/60 transition-all duration-300 group hover:scale-105 hover:shadow-lg hover:shadow-[#10d99e]/20">
              <Shield className="w-5 h-5 text-[#10d99e] mr-3 group-hover:rotate-12 transition-transform" />
              <span className="text-sm font-semibold text-gray-200 group-hover:text-white transition-colors">{t('protected_completely')}</span>
            </div>
            <div className="flex items-center glass-dark px-6 py-3 rounded-2xl border border-primary/30 hover:border-primary/60 transition-all duration-300 group hover:scale-105 hover:shadow-lg hover:shadow-primary/20">
              <CheckCircle className="w-5 h-5 text-primary mr-3 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-semibold text-gray-200 group-hover:text-white transition-colors">{t('verified_licensed')}</span>
            </div>
            <div className="flex items-center glass-dark px-6 py-3 rounded-2xl border border-[#ffd93d]/30 hover:border-[#ffd93d]/60 transition-all duration-300 group hover:scale-105 hover:shadow-lg hover:shadow-[#ffd93d]/20">
              <Star className="w-5 h-5 text-[#ffd93d] mr-3 group-hover:rotate-12 transition-transform" />
              <span className="text-sm font-semibold text-gray-200 group-hover:text-white transition-colors">{t('rating')} 4.9/5</span>
            </div>
          </div>

          {/* Bottom Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-6 pt-8 border-t border-white/10">
            <button
              onClick={() => setShowUserSelection(false)}
              className="flex items-center text-gray-400 hover:text-white transition-all duration-300 hover:scale-105 group glass-dark px-4 py-2 rounded-xl border border-white/10 hover:border-[#ff6b35]/40"
            >
              <span className="text-lg mr-2 group-hover:-translate-x-1 transition-transform text-[#ff6b35]">←</span>
              <span className="font-medium">{t('back')}</span>
            </button>
            
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowOAuthGuide(true)}
                className="glass-dark hover:bg-primary/10 text-white border border-primary/30 hover:border-primary/60 px-4 py-2 rounded-xl transition-all duration-300 flex items-center gap-2 animate-pulse-custom hover:scale-105 hover:shadow-lg hover:shadow-primary/20"
              >
                <Settings className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">{language === 'ar' ? 'إعداد OAuth' : 'OAuth Setup'}</span>
              </button>
              
              <button
                onClick={toggleTheme}
                className="glass-dark hover:bg-white/5 text-gray-300 hover:text-white border border-white/20 hover:border-[#ffd93d]/50 px-4 py-2 rounded-xl transition-all duration-300 flex items-center gap-2 hover:scale-105"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-[#ffd93d]" /> : <Moon className="w-4 h-4 text-[#a855f7]" />}
                <span className="text-sm font-medium">{t(theme === 'dark' ? 'light_mode' : 'dark_mode')}</span>
              </button>
              
              <button
                onClick={toggleLanguage}
                className="glass-dark hover:bg-[#ff6b35]/10 text-gray-300 hover:text-white border border-[#ff6b35]/30 hover:border-[#ff6b35]/60 px-6 py-2 rounded-xl transition-all duration-300 flex items-center gap-2 hover:scale-105 hover:shadow-lg hover:shadow-[#ff6b35]/20"
              >
                <Globe className="w-4 h-4 text-[#ff6b35]" />
                <span className="text-sm font-semibold">
                  {language === 'ar' ? 'English / עברית' : language === 'en' ? 'العربية / עברית' : 'العربية / English'}
                </span>
              </button>
            </div>
          </div>
        </div>
        
        {/* OAuth Setup Guide Modal */}
        {showOAuthGuide && (
          <OAuthSetupGuide onClose={() => setShowOAuthGuide(false)} />
        )}
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-all duration-500 ${
      language === 'ar' || language === 'he' ? 'direction-rtl' : ''
    } bg-gradient-to-br from-gray-900 via-purple-900/20 to-black flex items-center justify-center p-4 relative overflow-hidden`}>
      <div className="w-full max-w-7xl mx-auto relative z-10">
        {/* Enhanced Background Effects - Ultra Modern */}
        <div className="absolute inset-0 overflow-hidden -z-20">
          <div className="absolute top-0 right-0 w-[45rem] h-[45rem] bg-gradient-to-br from-[#ff6b35]/22 via-[#ff4757]/12 to-transparent rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-[45rem] h-[45rem] bg-gradient-to-tr from-primary/18 via-blue-500/12 to-transparent rounded-full blur-3xl animate-pulse animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[35rem] h-[35rem] bg-gradient-to-r from-purple-500/15 to-pink-500/12 rounded-full blur-3xl animate-pulse animation-delay-4000"></div>
          <div className="absolute top-1/4 left-1/4 w-[25rem] h-[25rem] bg-gradient-to-br from-[#10b981]/12 to-transparent rounded-full blur-3xl animate-pulse animation-delay-1000"></div>
        </div>

        {/* Theme Toggle - Top Right - Enhanced */}
        <button
          onClick={toggleTheme}
          className="absolute top-8 right-8 p-4 rounded-2xl glass-dark border border-white/10 hover:border-[#ffd93d]/50 text-white hover:text-[#ffd93d] transition-all duration-300 group z-20 hover:scale-110 hover:shadow-xl hover:shadow-[#ffd93d]/20"
        >
          {theme === 'dark' ? (
            <Sun className="w-6 h-6 text-[#ffd93d] group-hover:rotate-180 transition-transform duration-500" />
          ) : (
            <Moon className="w-6 h-6 text-[#a855f7] group-hover:rotate-180 transition-transform duration-500" />
          )}
        </button>

        <div className="relative z-10 text-center space-y-12">
          {/* Logo Section - Enhanced Glow */}
          <div className="flex justify-center animate-fade-in-up">
            <div className="relative">
              <FawriLogo size="3xl" />
              <div className="absolute -inset-12 bg-gradient-to-r from-[#ff6b35]/35 via-[#ff4757]/25 to-[#ffd93d]/30 blur-3xl rounded-full animate-glow"></div>
              <div className="absolute -inset-16 bg-gradient-to-br from-primary/15 via-purple-500/10 to-transparent blur-3xl rounded-full animate-pulse"></div>
            </div>
          </div>

          {/* Title Section - Enhanced Gradients */}
          <div className="space-y-6 animate-slide-in-right animation-delay-1000">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black bg-gradient-to-r from-[#ff6b35] via-[#ff4757] to-[#ffd93d] bg-clip-text text-transparent leading-tight drop-shadow-2xl">
              {welcomeSlides[currentSlide].title}
            </h1>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl text-gray-100 font-bold leading-relaxed drop-shadow-lg">
              {welcomeSlides[currentSlide].subtitle}
            </h2>
            <p className="text-lg sm:text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed font-medium">
              {welcomeSlides[currentSlide].description}
            </p>
          </div>

          {/* Enhanced Features Grid - Modern Colors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto animate-fade-in-up animation-delay-2000">
            {welcomeSlides[currentSlide].features.map((feature, index) => (
              <div key={index} className="group">
                <div className="relative">
                  <div className={`absolute -inset-0.5 rounded-2xl blur opacity-40 group-hover:opacity-70 transition-all duration-300 ${
                    index === 0 ? 'bg-gradient-to-r from-[#ffd93d] to-[#ffb84d]' :
                    index === 1 ? 'bg-gradient-to-r from-[#10d99e] to-[#059669]' :
                    index === 2 ? 'bg-gradient-to-r from-[#a855f7] to-[#ec4899]' :
                    'bg-gradient-to-r from-primary to-blue-500'
                  }`}></div>
                  <div className="relative glass-dark rounded-2xl p-6 border border-white/10 hover:border-white/30 transition-all duration-300 hover:transform hover:scale-105 hover:shadow-xl">
                    <div className="flex items-center justify-center mb-3">
                      {index === 0 && <Zap className="w-7 h-7 text-[#ffd93d]" />}
                      {index === 1 && <Shield className="w-7 h-7 text-[#10d99e]" />}
                      {index === 2 && <Store className="w-7 h-7 text-[#a855f7]" />}
                      {index === 3 && <Globe className="w-7 h-7 text-primary" />}
                    </div>
                    <p className="text-base font-semibold text-white leading-relaxed">{feature}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons - Enhanced Design */}
          <div className="flex flex-col sm:flex-row justify-center gap-6 max-w-2xl mx-auto animate-fade-in-up animation-delay-3000">
            <button
              onClick={handleGetStarted}
              className="relative group overflow-hidden"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-[#ff6b35] via-[#ff4757] to-[#ec4899] rounded-2xl blur-lg opacity-75 group-hover:opacity-100 transition-all duration-300 group-hover:blur-xl"></div>
              <div className="relative bg-gradient-to-r from-[#ff6b35] via-[#ff4757] to-[#ff4757] hover:from-[#ff8f4f] hover:via-[#ff6b7a] hover:to-[#f472b6] text-white px-10 py-4 rounded-2xl font-bold transition-all duration-300 hover:scale-105 shadow-2xl flex items-center justify-center gap-3 text-lg">
                <Sparkles className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                {t('start_journey_now')}
              </div>
            </button>
            
            <button
              onClick={toggleLanguage}
              className="glass-dark hover:bg-white/5 text-gray-200 hover:text-white border border-white/20 hover:border-primary/50 px-8 py-4 rounded-2xl font-semibold transition-all duration-300 hover:scale-105 flex items-center justify-center gap-3 text-lg backdrop-blur-sm group"
            >
              <Globe className="w-6 h-6 text-primary group-hover:rotate-12 transition-transform" />
              <span>
                {language === 'ar' ? 'English / עברית' : language === 'en' ? 'العربية / עברית' : 'العربية / English'}
              </span>
            </button>
          </div>

          {/* Enhanced Slide Indicators - Modern Design */}
          <div className="flex justify-center gap-3 animate-fade-in-up animation-delay-4000">
            {welcomeSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`transition-all duration-300 rounded-full ${
                  currentSlide === index 
                    ? 'bg-gradient-to-r from-[#ff6b35] to-[#ff4757] w-12 h-3 shadow-lg shadow-[#ff6b35]/50' 
                    : 'bg-gray-600/50 hover:bg-gray-500 w-3 h-3 hover:shadow-md'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Enhanced Footer - Modern Colors */}
        <div className="text-center mt-16 space-y-4 animate-fade-in-up animation-delay-4000">
          <div className="w-full h-px bg-gradient-to-r from-transparent via-[#ff6b35]/30 to-transparent"></div>
          <p className="text-base text-gray-300 font-semibold">
            {t('copyright')} © 2024 فوري | FAWRI TRANSPORT
          </p>
          <p className="text-base text-gray-400">
            {t('developed_by')}: <span className="bg-gradient-to-r from-[#ff6b35] to-[#ff4757] bg-clip-text text-transparent font-bold">©KAWAMLEH</span>
          </p>
        </div>
      </div>
    </div>
  );
}