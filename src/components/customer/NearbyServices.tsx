import { Zap, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { useLanguage } from '../LanguageContext';
import { createNearbyServices } from './customerConstants';

export function NearbyServices() {
  const { language } = useLanguage();
  const nearbyServices = createNearbyServices(language);

  return (
    <Card className="mb-8 sm:mb-12 border-0 glass-dark shadow-2xl">
      <CardHeader>
        <CardTitle className="flex items-center text-white text-xl sm:text-2xl font-bold">
          <Zap className="w-6 h-6 sm:w-7 sm:h-7 ml-3 text-green-500" />
          🏪 {language === 'ar' ? 'الخدمات القريبة منك' : 
               language === 'he' ? 'שירותים קרובים אליך' : 
               'Nearby Services'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {nearbyServices.map((service, index) => (
            <div key={index} className="glass rounded-xl p-4 border border-gray-700 hover:border-orange-500/50 transition-all duration-300 hover:scale-105">
              <div className="flex items-start justify-between mb-3">
                <h4 className="text-white font-medium text-sm">{service.name}</h4>
                <div className="flex flex-col items-end space-y-1">
                  <Badge variant="outline" className={`text-xs ${service.isOpen ? 'border-green-500 text-green-400' : 'border-red-500 text-red-400'}`}>
                    {service.distance}
                  </Badge>
                  <Badge className={`text-xs ${service.isOpen ? 'bg-green-500' : 'bg-red-500'}`}>
                    {service.isOpen ? 
                      (language === 'ar' ? 'مفتوح' : language === 'he' ? 'פתוח' : 'Open') : 
                      (language === 'ar' ? 'مغلق' : language === 'he' ? 'סגור' : 'Closed')}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="mr-1 text-white text-sm font-medium">{service.rating}</span>
                </div>
                <span className="text-gray-400 text-xs">{service.type}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}