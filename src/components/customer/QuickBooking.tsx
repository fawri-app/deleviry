import { useState } from 'react';
import { MapPin, Map, Navigation, Bus, Navigation2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { useLanguage } from '../LanguageContext';
import { InteractiveMap } from '../InteractiveMap';
import { locations } from './customerConstants';
import { getCurrentLocationName, openRouteInExternalMap } from './customerHelpers';

interface QuickBookingProps {
  fromLocation: string;
  toLocation: string;
  setFromLocation: (location: string) => void;
  setToLocation: (location: string) => void;
  selectedMapLocation: {lat: number, lng: number, name: string} | null;
  locationError: string;
  onMapLocationSelect: (location: {lat: number, lng: number, name: string}) => void;
}

export function QuickBooking({
  fromLocation,
  toLocation,
  setFromLocation,
  setToLocation,
  selectedMapLocation,
  locationError,
  onMapLocationSelect
}: QuickBookingProps) {
  const { language, t } = useLanguage();
  const [showMap, setShowMap] = useState(false);
  const [localLocationError, setLocalLocationError] = useState('');

  const handleGetCurrentLocation = () => {
    getCurrentLocationName(setLocalLocationError, setFromLocation, t);
  };

  return (
    <Card className="mb-8 sm:mb-12 border-0 glass-dark shadow-2xl">
      <CardHeader className="pb-4 sm:pb-6">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center text-white text-xl sm:text-2xl font-bold">
            <MapPin className="w-6 h-6 sm:w-7 sm:h-7 ml-3 text-orange-500" />
            🚀 {language === 'ar' ? 'حجز سريع ذكي' : language === 'he' ? 'הזמנה מהירה חכמה' : 'Smart Quick Booking'}
          </CardTitle>
          <div className="flex space-x-3 space-x-reverse">
            <Dialog open={showMap} onOpenChange={setShowMap}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="glass-dark border-gray-600 hover:border-orange-500 text-orange-400 text-xs sm:text-sm">
                  <Map className="w-4 h-4 mr-2" />
                  {t('interactive_map')}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-[95vw] w-full sm:max-w-6xl max-h-[90vh] glass-dark border-gray-700">
                <DialogHeader>
                  <DialogTitle className="text-white">🗺️ {t('interactive_map')}</DialogTitle>
                  <DialogDescription className="text-gray-400">
                    {language === 'ar' ? 'استخدم الخريطة التفاعلية لاستكشاف المواقع والخدمات المتاحة في منطقتك' : 
                     language === 'he' ? 'השתמש במפה האינטראקטיבית כדי לחקור מיקומים ושירותים זמינים באזור שלך' : 
                     'Use the interactive map to explore locations and available services in your area'}
                  </DialogDescription>
                </DialogHeader>
                <div className="h-[70vh]">
                  <InteractiveMap 
                    showSearch={true}
                    showServices={true}
                    onLocationSelect={onMapLocationSelect}
                  />
                </div>
              </DialogContent>
            </Dialog>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleGetCurrentLocation}
              className="glass-dark border-gray-600 hover:border-green-500 text-green-400 text-xs sm:text-sm"
            >
              <Navigation className="w-4 h-4 mr-2" />
              {t('current_location')}
            </Button>
          </div>
        </div>
        {(locationError || localLocationError) && (
          <div className="mt-4 p-3 bg-red-900/20 border border-red-500/30 rounded-lg">
            <p className="text-red-400 text-sm">⚠️ {locationError || localLocationError}</p>
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:gap-6 md:grid-cols-4 mb-6">
          {[
            { label: language === 'ar' ? 'من' : language === 'he' ? 'מאיפה' : 'From', value: fromLocation, onChange: setFromLocation, placeholder: t('current_location') },
            { label: language === 'ar' ? 'إلى' : language === 'he' ? 'לאיפה' : 'To', value: toLocation, onChange: setToLocation, placeholder: t('destination') },
            { label: t('date'), type: 'date' },
            { label: t('time'), type: 'time' }
          ].map((field, index) => (
            <div key={index}>
              <label className="block mb-2 text-gray-300 font-medium">{field.label}</label>
              {field.type ? (
                <Input 
                  type={field.type} 
                  className="glass-dark border-gray-600 focus:border-orange-500 text-white h-11" 
                />
              ) : (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="glass-dark border-gray-600 focus:border-orange-500 text-white h-11">
                    <SelectValue placeholder={field.placeholder} />
                  </SelectTrigger>
                  <SelectContent className="glass-dark border-gray-700">
                    {locations.map((location) => (
                      <SelectItem key={location.value} value={location.value} className="text-white hover:bg-gray-800">
                        {location.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Button className="bg-gradient-to-r from-orange-500 via-red-600 to-red-700 hover:from-orange-600 hover:via-red-700 hover:to-red-800 border-0 shadow-xl text-base h-12 font-semibold">
            <Bus className="w-5 h-5 mr-3" />
            {t('find_trips')}
          </Button>
          <Button 
            variant="outline" 
            className="glass-dark border-gray-600 hover:border-blue-500 text-blue-400 text-base h-12 font-medium"
            onClick={() => {
              if (fromLocation && toLocation) {
                const fromName = locations.find(loc => loc.value === fromLocation)?.label || fromLocation;
                const toName = locations.find(loc => loc.value === toLocation)?.label || toLocation;
                openRouteInExternalMap(fromName, toName);
              }
            }}
            disabled={!fromLocation || !toLocation}
          >
            <Navigation2 className="w-5 h-5 mr-3" />
            {t('get_directions')}
          </Button>
        </div>
        {selectedMapLocation && (
          <div className="mt-4 p-4 glass rounded-xl border border-orange-500/30">
            <p className="text-orange-400 font-medium">
              📍 {language === 'ar' ? 'تم اختيار الموقع:' : language === 'he' ? 'מיקום נבחר:' : 'Selected location:'} {selectedMapLocation.name}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}