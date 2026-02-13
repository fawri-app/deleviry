import { ArrowRight, Sparkles, Star, Zap } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useLanguage } from '../LanguageContext';
import { createServices } from './customerConstants';

interface ServicesGridProps {
  activeService: string;
  onServiceClick: (serviceId: string) => void;
}

export function ServicesGrid({ activeService, onServiceClick }: ServicesGridProps) {
  const { language, t } = useLanguage();
  const services = createServices(language, t);

  return (
    <div className="mb-8 sm:mb-12">
      <div className="text-center mb-6 sm:mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="bg-gradient-to-r from-primary to-red-500 p-3 rounded-2xl">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl sm:text-3xl bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent font-bold">
            {language === 'ar' ? 'خدمات فوري المتطورة' : 
             language === 'he' ? 'שירותי פוארי המתקדמים' : 
             'Advanced FAWRI Services'}
          </h2>
          <div className="bg-gradient-to-r from-red-500 to-purple-500 p-3 rounded-2xl">
            <Star className="w-6 h-6 text-white" />
          </div>
        </div>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          {language === 'ar' ? 'اختر من بين خدماتنا المتنوعة واستمتع بتجربة نقل استثنائية' : 
           language === 'he' ? 'בחרו מבין השירותים המגוונים שלנו ותיהנו מחוויית תחבורה יוצאת דופן' : 
           'Choose from our diverse services and enjoy an exceptional transport experience'}
        </p>
      </div>
      <div className="grid gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {services.map((service, index) => {
          const IconComponent = service.icon;
          return (
            <Card 
              key={service.id} 
              className={`group cursor-pointer transition-all duration-500 hover:scale-105 border-0 glass-dark relative overflow-hidden animate-fade-in-up ${
                activeService === service.id ? 'ring-2 ring-orange-500 shadow-2xl' : ''
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
              onClick={() => onServiceClick(service.id)}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${service.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>
              
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className={`w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br ${service.gradient} rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-500`}>
                    <IconComponent className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
                  </div>
                  <Badge className={`bg-gradient-to-r ${service.gradient} text-white border-0 text-xs font-medium`}>
                    {service.badge}
                  </Badge>
                </div>
                <CardTitle className="text-white group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-orange-400 group-hover:to-red-500 group-hover:bg-clip-text transition-all duration-500 text-lg sm:text-xl font-semibold">
                  {service.title}
                </CardTitle>
                <CardDescription className="text-gray-400 text-sm sm:text-base">
                  {service.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  {/* Quick Features */}
                  <div className="flex justify-between text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      {language === 'ar' ? 'فوري' : 'Fast'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Star className="w-3 h-3" />
                      {language === 'ar' ? 'موثوق' : 'Reliable'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      {language === 'ar' ? 'آمن' : 'Safe'}
                    </span>
                  </div>
                  
                  <Button className={`w-full bg-gradient-to-r ${service.gradient} hover:shadow-xl transition-all duration-500 border-0 text-sm sm:text-base h-10 sm:h-11 font-semibold group-hover:scale-105 relative overflow-hidden`}>
                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="relative flex items-center justify-center gap-2">
                      {service.id === 'marketplace' ? 
                        (language === 'ar' ? 'تسوق الآن' : language === 'he' ? 'קנה עכשיו' : 'Shop Now') : 
                        t('book_now')}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}