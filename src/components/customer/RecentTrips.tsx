import { Clock, ArrowRight, Star, Navigation2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { useLanguage } from '../LanguageContext';
import { createRecentTrips } from './customerConstants';
import { openRouteInExternalMap } from './customerHelpers';

export function RecentTrips() {
  const { language } = useLanguage();
  const recentTrips = createRecentTrips(language);

  return (
    <Card className="border-0 glass-dark shadow-2xl">
      <CardHeader>
        <CardTitle className="flex items-center text-white text-xl sm:text-2xl font-bold">
          <Clock className="w-6 h-6 sm:w-7 sm:h-7 ml-3 text-purple-500" />
          📋 {language === 'ar' ? 'رحلاتي الأخيرة' : 
               language === 'he' ? 'הנסיעות האחרונות שלי' : 
               'My Recent Trips'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentTrips.map((trip) => (
            <div key={trip.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 glass rounded-xl border border-gray-700 hover:border-orange-500/50 transition-all duration-300">
              <div className="flex-1 mb-3 sm:mb-0">
                <div className="flex items-center space-x-3 space-x-reverse mb-2">
                  <span className="text-white font-semibold">{trip.from}</span>
                  <ArrowRight className="w-4 h-4 text-orange-500" />
                  <span className="text-white font-semibold">{trip.to}</span>
                </div>
                <div className="flex items-center space-x-4 space-x-reverse text-sm text-gray-400">
                  <span>📅 {trip.date}</span>
                  <span>💰 {trip.cost}</span>
                </div>
              </div>
              <div className="flex items-center justify-between sm:justify-end space-x-3 space-x-reverse">
                <Badge 
                  variant={trip.status.includes('مكتمل') || trip.status.includes('הושלם') || trip.status.includes('Completed') ? 'default' : 'destructive'} 
                  className={`border-0 text-xs ${trip.status.includes('مكتمل') || trip.status.includes('הושלם') || trip.status.includes('Completed') ? 'bg-green-500' : 'bg-red-500'}`}
                >
                  {trip.status}
                </Badge>
                {trip.rating && (
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="mr-1 text-white text-sm font-medium">{trip.rating}</span>
                  </div>
                )}
                {trip.mapRoute && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => openRouteInExternalMap(trip.from, trip.to)}
                    className="glass-dark border-gray-600 hover:border-blue-500 text-blue-400 text-xs"
                  >
                    <Navigation2 className="w-3 h-3 mr-1" />
                    {language === 'ar' ? 'المسار' : language === 'he' ? 'מסלול' : 'Route'}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}