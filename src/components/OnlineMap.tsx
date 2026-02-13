import { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Locate, AlertCircle, Settings, Zap, Route, RefreshCw, ExternalLink } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { useLanguage } from './LanguageContext';

interface OnlineMapProps {
  onLocationSelect?: (location: { lat: number; lng: number; address: string }) => void;
  showSearch?: boolean;
  height?: string;
  className?: string;
}

interface LocationState {
  lat: number;
  lng: number;
  address: string;
  accuracy?: number;
}

export function OnlineMap({ 
  onLocationSelect, 
  showSearch = true, 
  height = "400px",
  className = "" 
}: OnlineMapProps) {
  const { language, t } = useLanguage();
  const [currentLocation, setCurrentLocation] = useState<LocationState | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<LocationState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<'granted' | 'denied' | 'prompt' | 'unknown'>('unknown');
  const [searchQuery, setSearchQuery] = useState('');
  const [mapProvider, setMapProvider] = useState<'google' | 'osm'>('osm');
  const [showPermissionDialog, setShowPermissionDialog] = useState(false);
  const [locationHistory, setLocationHistory] = useState<LocationState[]>([]);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Palestinian cities and landmarks for fallback
  const palestinianLocations = [
    { lat: 31.9073, lng: 35.2044, address: 'رام الله - وسط المدينة', city: 'رام الله' },
    { lat: 31.7683, lng: 35.2137, address: 'القدس - البلدة القديمة', city: 'القدس' },
    { lat: 31.7054, lng: 35.2024, address: 'بيت لحم - ساحة المهد', city: 'بيت لحم' },
    { lat: 32.2211, lng: 35.2544, address: 'نابلس - وسط المدينة', city: 'نابلس' },
    { lat: 31.5326, lng: 35.0998, address: 'الخليل - البلدة القديمة', city: 'الخليل' },
    { lat: 32.4603, lng: 35.3007, address: 'جنين - وسط المدينة', city: 'جنين' },
    { lat: 32.3102, lng: 35.0285, address: 'طولكرم - وسط المدينة', city: 'طولكرم' },
    { lat: 32.1895, lng: 34.9700, address: 'قلقيلية - وسط المدينة', city: 'قلقيلية' }
  ];

  // Enhanced permission checking
  useEffect(() => {
    checkLocationPermission();
  }, []);

  const checkLocationPermission = async () => {
    if (!navigator.geolocation) {
      setPermissionStatus('denied');
      setError(t('location_unavailable'));
      return;
    }

    try {
      if ('permissions' in navigator) {
        const permission = await navigator.permissions.query({ name: 'geolocation' });
        setPermissionStatus(permission.state);
        
        permission.addEventListener('change', () => {
          setPermissionStatus(permission.state);
          if (permission.state === 'granted') {
            getCurrentLocation();
          }
        });
      } else {
        // Fallback for browsers that don't support permissions API
        setPermissionStatus('unknown');
      }
    } catch (error) {
      console.warn('Permission API not supported:', error);
      setPermissionStatus('unknown');
    }
  };

  // Enhanced location getting with better error handling
  const getCurrentLocation = async (showDialog = false) => {
    if (!navigator.geolocation) {
      setError(t('location_unavailable'));
      return;
    }

    setIsLoading(true);
    setError(null);

    // Show permission dialog if requested
    if (showDialog && permissionStatus !== 'granted') {
      setShowPermissionDialog(true);
    }

    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 20000, // Increased timeout
      maximumAge: 300000 // 5 minutes cache
    };

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        const timeoutId = setTimeout(() => {
          reject(new Error('TIMEOUT'));
        }, options.timeout);

        navigator.geolocation.getCurrentPosition(
          (pos) => {
            clearTimeout(timeoutId);
            resolve(pos);
          },
          (err) => {
            clearTimeout(timeoutId);
            reject(err);
          },
          options
        );
      });

      const { latitude, longitude, accuracy } = position.coords;
      
      // Enhanced reverse geocoding with fallback
      const address = await reverseGeocode(latitude, longitude);
      
      const location: LocationState = {
        lat: latitude,
        lng: longitude,
        address: address || `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
        accuracy
      };

      setCurrentLocation(location);
      setSelectedLocation(location);
      
      // Add to history
      setLocationHistory(prev => [location, ...prev.slice(0, 4)]);
      
      if (onLocationSelect) {
        onLocationSelect(location);
      }

      // Update permission status
      setPermissionStatus('granted');
      setShowPermissionDialog(false);

    } catch (error: any) {
      console.error('Location error:', error);
      
      let errorMessage = t('error_occurred');
      
      if (error.code === 1 || error.message === 'User denied Geolocation') {
        errorMessage = t('location_denied_message');
        setPermissionStatus('denied');
      } else if (error.code === 2) {
        errorMessage = t('location_unavailable');
      } else if (error.code === 3 || error.message === 'TIMEOUT') {
        errorMessage = t('timeout_error');
      }
      
      setError(errorMessage);
      
      // Fallback to default location (Ramallah)
      const fallbackLocation = palestinianLocations[0];
      setCurrentLocation(fallbackLocation);
      setSelectedLocation(fallbackLocation);
      
      if (onLocationSelect) {
        onLocationSelect(fallbackLocation);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Enhanced reverse geocoding with multiple providers
  const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
    const providers = [
      {
        name: 'Nominatim',
        url: `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=${language}&zoom=16`
      }
    ];

    for (const provider of providers) {
      try {
        const response = await fetch(provider.url, {
          headers: {
            'User-Agent': 'FAWRI-App/1.0'
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.display_name) {
            return data.display_name;
          }
        }
      } catch (error) {
        console.warn(`Reverse geocoding failed for ${provider.name}:`, error);
        continue;
      }
    }
    
    // Fallback to coordinates
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  };

  // Enhanced search with multiple providers
  const searchLocation = async (query: string) => {
    if (!query.trim()) return;
    
    setIsLoading(true);
    setError(null);

    try {
      // First, check local Palestinian locations
      const localResults = palestinianLocations.filter(location => 
        location.address.includes(query) || 
        location.city.includes(query) ||
        location.address.toLowerCase().includes(query.toLowerCase()) ||
        location.city.toLowerCase().includes(query.toLowerCase())
      );

      if (localResults.length > 0) {
        const result = localResults[0];
        setSelectedLocation(result);
        if (onLocationSelect) {
          onLocationSelect(result);
        }
        setIsLoading(false);
        return;
      }

      // Use Nominatim for broader search with better parameters
      const searchUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&accept-language=${language}&countrycodes=ps,il,jo,eg&bounded=1&viewbox=34.5,33.5,36.5,31.5`;
      
      const response = await fetch(searchUrl, {
        headers: {
          'User-Agent': 'FAWRI-App/1.0'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.length > 0) {
          const result = data[0];
          const location: LocationState = {
            lat: parseFloat(result.lat),
            lng: parseFloat(result.lon),
            address: result.display_name
          };
          
          setSelectedLocation(location);
          if (onLocationSelect) {
            onLocationSelect(location);
          }
        } else {
          setError('لم يتم العثور على الموقع المطلوب');
        }
      }
    } catch (error) {
      console.error('Search error:', error);
      setError(t('network_error'));
    } finally {
      setIsLoading(false);
    }
  };

  // Open in external map apps with better fallback
  const openInExternalMap = (location: LocationState) => {
    const { lat, lng } = location;
    
    // Create different map URLs
    const mapUrls = [
      {
        name: 'Waze',
        url: `https://waze.com/ul?ll=${lat},${lng}&navigate=yes&zoom=17`,
        mobile: `waze://?ll=${lat},${lng}&navigate=yes`
      },
      {
        name: 'Google Maps',
        url: `https://maps.google.com/maps?q=${lat},${lng}&t=m&z=17`,
        mobile: `comgooglemaps://?q=${lat},${lng}&zoom=17`
      },
      {
        name: 'Apple Maps',
        url: `https://maps.apple.com/?q=${lat},${lng}&z=17`,
        mobile: `maps://?q=${lat},${lng}&z=17`
      }
    ];

    // Try mobile apps first, then web
    let opened = false;
    
    for (const map of mapUrls) {
      if (!opened && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
        try {
          window.location.href = map.mobile;
          opened = true;
          break;
        } catch (e) {
          // Continue to web version
        }
      }
    }

    if (!opened) {
      // Fallback to web version
      const googleMapsUrl = `https://maps.google.com/maps?q=${lat},${lng}&t=m&z=17`;
      window.open(googleMapsUrl, '_blank');
    }
  };

  // Manual permission request
  const requestLocationPermission = () => {
    setShowPermissionDialog(true);
  };

  // Handle permission dialog action
  const handlePermissionRequest = () => {
    setShowPermissionDialog(false);
    getCurrentLocation();
  };

  // Open browser location settings
  const openLocationSettings = () => {
    const isChrome = /Chrome/.test(navigator.userAgent);
    const isFirefox = /Firefox/.test(navigator.userAgent);
    const isSafari = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);
    
    if (isChrome) {
      window.open('chrome://settings/content/location', '_blank');
    } else if (isFirefox) {
      alert('في Firefox: انقر على الإعدادات > الخصوصية والأمان > الأذونات > الموقع');
    } else if (isSafari) {
      alert('في Safari: انقر على Safari > التفضيلات > مواقع الويب > خدمات الموقع');
    } else {
      alert('يرجى البحث عن إعدادات الموقع في إعدادات المتصفح');
    }
  };

  // Auto-load location if permission granted
  useEffect(() => {
    if (permissionStatus === 'granted') {
      getCurrentLocation();
    } else {
      // Set default location
      const defaultLocation = palestinianLocations[0];
      setCurrentLocation(defaultLocation);
      setSelectedLocation(defaultLocation);
    }
  }, [permissionStatus]);

  return (
    <div className={`w-full ${className}`}>
      <Card className="border-0 glass-dark shadow-2xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center">
              <MapPin className="w-5 h-5 mr-3 text-orange-500" />
              {t('interactive_map')} 🗺️
            </CardTitle>
            <div className="flex items-center space-x-2 space-x-reverse">
              <Badge variant={permissionStatus === 'granted' ? 'default' : 'destructive'} className="text-xs">
                {permissionStatus === 'granted' ? '✅ مفعل' : '❌ غير مفعل'}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => getCurrentLocation(true)}
                disabled={isLoading}
                className="glass-dark border-gray-600 text-gray-300"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Locate className="w-4 h-4 mr-2" />
                )}
                {isLoading ? t('loading') : t('current_location')}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Bar */}
          {showSearch && (
            <div className="flex space-x-2 space-x-reverse">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && searchLocation(searchQuery)}
                placeholder={t('search') + '...'}
                className="flex-1 px-4 py-2 glass-dark border-gray-600 text-white rounded-lg focus:border-orange-500 outline-none"
              />
              <Button
                onClick={() => searchLocation(searchQuery)}
                disabled={isLoading || !searchQuery.trim()}
                className="bg-gradient-to-r from-blue-600 to-indigo-700 border-0"
              >
                {t('search')}
              </Button>
            </div>
          )}

          {/* Error Display with Actions */}
          {error && (
            <Alert className="border-red-500/30 bg-red-900/20">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-red-400">
                {error}
                {permissionStatus === 'denied' && (
                  <div className="mt-3 flex space-x-2 space-x-reverse">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={openLocationSettings}
                      className="text-red-400 border-red-500/30"
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      {t('open_browser_settings')}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={requestLocationPermission}
                      className="text-red-400 border-red-500/30"
                    >
                      <Locate className="w-4 h-4 mr-2" />
                      المحاولة مرة أخرى
                    </Button>
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* Map Container */}
          <div 
            ref={mapContainerRef}
            className="relative glass rounded-lg border border-gray-700 overflow-hidden"
            style={{ height }}
          >
            {selectedLocation ? (
              <div className="w-full h-full relative">
                {/* Map iframe with better parameters */}
                <iframe
                  src={mapProvider === 'osm' 
                    ? `https://www.openstreetmap.org/export/embed.html?bbox=${selectedLocation.lng-0.01},${selectedLocation.lat-0.01},${selectedLocation.lng+0.01},${selectedLocation.lat+0.01}&layer=mapnik&marker=${selectedLocation.lat},${selectedLocation.lng}`
                    : `https://maps.google.com/maps?q=${selectedLocation.lat},${selectedLocation.lng}&t=m&z=16&output=embed`
                  }
                  className="w-full h-full border-0"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={t('interactive_map')}
                />
                
                {/* Enhanced Map Controls */}
                <div className="absolute top-4 right-4 space-y-2">
                  <Button
                    onClick={() => openInExternalMap(selectedLocation)}
                    className="bg-gradient-to-r from-green-600 to-emerald-700 border-0 shadow-lg"
                    size="sm"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    فتح خارجياً
                  </Button>
                  
                  <Button
                    onClick={() => getCurrentLocation()}
                    disabled={isLoading}
                    className="bg-gradient-to-r from-blue-600 to-indigo-700 border-0 shadow-lg"
                    size="sm"
                  >
                    <Locate className="w-4 h-4 mr-2" />
                    {isLoading ? '...' : t('current_location')}
                  </Button>
                </div>

                {/* Enhanced Location Info */}
                <div className="absolute bottom-4 left-4 right-4 glass-dark rounded-lg p-4 border border-gray-600">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-white font-medium text-sm mb-1">
                        📍 {selectedLocation.address}
                      </p>
                      <p className="text-gray-400 text-xs">
                        {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
                        {selectedLocation.accuracy && (
                          <span className="mr-2">• دقة: ±{Math.round(selectedLocation.accuracy)}م</span>
                        )}
                      </p>
                    </div>
                    <Button
                      onClick={() => {
                        navigator.clipboard.writeText(`${selectedLocation.lat}, ${selectedLocation.lng}`);
                        alert('تم نسخ الإحداثيات');
                      }}
                      variant="ghost"
                      size="sm"
                      className="text-gray-400 hover:text-white"
                    >
                      نسخ
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center glass-dark">
                <div className="text-center">
                  <MapPin className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400 mb-4">
                    {isLoading ? t('loading') : 'لم يتم تحديد موقع'}
                  </p>
                  {!isLoading && (
                    <Button
                      onClick={() => getCurrentLocation(true)}
                      className="bg-gradient-to-r from-orange-500 to-red-600 border-0"
                    >
                      <Locate className="w-4 h-4 mr-2" />
                      {t('current_location')}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Quick Location Buttons */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {palestinianLocations.slice(0, 4).map((location, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedLocation(location);
                  if (onLocationSelect) {
                    onLocationSelect(location);
                  }
                }}
                className="glass-dark border-gray-600 text-gray-300 text-xs hover:border-orange-500"
              >
                {location.city}
              </Button>
            ))}
          </div>

          {/* Location History */}
          {locationHistory.length > 0 && (
            <div className="border-t border-gray-700 pt-4">
              <h4 className="text-gray-400 text-sm mb-2">المواقع الأخيرة:</h4>
              <div className="space-y-1">
                {locationHistory.slice(0, 3).map((location, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setSelectedLocation(location);
                      if (onLocationSelect) {
                        onLocationSelect(location);
                      }
                    }}
                    className="w-full text-left p-2 glass rounded text-xs text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
                  >
                    📍 {location.address.length > 50 ? location.address.substring(0, 50) + '...' : location.address}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Map Provider Toggle */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-700">
            <span className="text-gray-400 text-sm">مزود الخريطة:</span>
            <div className="flex space-x-2 space-x-reverse">
              <button
                onClick={() => setMapProvider('osm')}
                className={`px-3 py-1 rounded text-xs transition-colors ${
                  mapProvider === 'osm' 
                    ? 'bg-orange-500 text-white' 
                    : 'glass-dark text-gray-400 hover:text-white'
                }`}
              >
                OpenStreetMap
              </button>
              <button
                onClick={() => setMapProvider('google')}
                className={`px-3 py-1 rounded text-xs transition-colors ${
                  mapProvider === 'google' 
                    ? 'bg-orange-500 text-white' 
                    : 'glass-dark text-gray-400 hover:text-white'
                }`}
              >
                Google Maps
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Location Permission Dialog */}
      <Dialog open={showPermissionDialog} onOpenChange={setShowPermissionDialog}>
        <DialogContent className="glass-dark border-gray-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <Locate className="w-5 h-5 mr-3 text-orange-500" />
              {t('location_permission_title')}
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              {t('location_permission_message')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="flex space-x-3 space-x-reverse">
              <Button
                onClick={handlePermissionRequest}
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-700 border-0"
              >
                {t('allow_location')}
              </Button>
              <Button
                onClick={() => setShowPermissionDialog(false)}
                variant="outline"
                className="flex-1 glass-dark border-gray-600 text-gray-300"
              >
                {t('cancel')}
              </Button>
            </div>
            <Button
              onClick={openLocationSettings}
              variant="ghost"
              className="w-full text-orange-400 hover:text-orange-300"
              size="sm"
            >
              <Settings className="w-4 h-4 mr-2" />
              {t('open_browser_settings')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Enhanced hook for location permission management
export function useLocationPermission() {
  const [permissionStatus, setPermissionStatus] = useState<'granted' | 'denied' | 'prompt' | 'unknown'>('unknown');
  const [isSupported, setIsSupported] = useState(true);
  
  useEffect(() => {
    if (!navigator.geolocation) {
      setIsSupported(false);
      return;
    }

    if ('permissions' in navigator) {
      navigator.permissions.query({ name: 'geolocation' }).then(result => {
        setPermissionStatus(result.state);
        result.addEventListener('change', () => {
          setPermissionStatus(result.state);
        });
      }).catch(() => {
        setPermissionStatus('unknown');
      });
    }
  }, []);

  const requestPermission = async (): Promise<GeolocationPosition> => {
    if (!navigator.geolocation) {
      throw new Error('Geolocation not supported');
    }

    return new Promise<GeolocationPosition>((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error('Geolocation timeout'));
      }, 15000);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          clearTimeout(timeoutId);
          resolve(position);
        },
        (error) => {
          clearTimeout(timeoutId);
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        }
      );
    });
  };

  return { permissionStatus, requestPermission, isSupported };
}