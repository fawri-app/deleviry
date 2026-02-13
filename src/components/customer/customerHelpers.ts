import { locations } from './customerConstants';

export interface LocationCoords {
  lat: number;
  lng: number;
}

export interface LocationError {
  code?: number;
  message?: string;
  PERMISSION_DENIED?: number;
  POSITION_UNAVAILABLE?: number;
  TIMEOUT?: number;
}

export const openRouteInExternalMap = (from: string, to: string) => {
  const fromCoords = locations.find(loc => loc.label === from)?.coords;
  const toCoords = locations.find(loc => loc.label === to)?.coords;
  
  if (fromCoords && toCoords) {
    const googleMapsUrl = `https://www.google.com/maps/dir/${fromCoords.lat},${fromCoords.lng}/${toCoords.lat},${toCoords.lng}`;
    window.open(googleMapsUrl, '_blank');
  }
};

export const getCurrentLocationName = async (
  setLocationError: (error: string) => void,
  setFromLocation: (location: string) => void,
  t: (key: string) => string
): Promise<void> => {
  setLocationError('');
  
  if (!navigator.geolocation) {
    setLocationError(t('location_unavailable'));
    return;
  }

  try {
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      });
    });

    const { latitude, longitude } = position.coords;
    let closestCity = locations[0];
    let minDistance = Infinity;
    
    locations.forEach(location => {
      const distance = Math.sqrt(
        Math.pow(location.coords.lat - latitude, 2) + 
        Math.pow(location.coords.lng - longitude, 2)
      );
      if (distance < minDistance) {
        minDistance = distance;
        closestCity = location;
      }
    });
    
    setFromLocation(closestCity.value);
  } catch (error: any) {
    let errorMessage = t('error_occurred');
    
    if (error.code === error.PERMISSION_DENIED) {
      errorMessage = t('permission_denied');
    } else if (error.code === error.POSITION_UNAVAILABLE) {
      errorMessage = t('location_unavailable');
    } else if (error.code === error.TIMEOUT) {
      errorMessage = t('timeout_error');
    }
    
    setLocationError(errorMessage);
    console.warn('خطأ في تحديد الموقع:', errorMessage);
  }
};

export const handleMapLocationSelect = (
  location: {lat: number, lng: number, name: string},
  setSelectedMapLocation: (location: {lat: number, lng: number, name: string}) => void,
  setToLocation: (location: string) => void
) => {
  setSelectedMapLocation(location);
  setToLocation(location.name);
};

export const handleServiceClick = (
  serviceId: string,
  setActiveService: (service: string) => void,
  handlers: {
    onNavigateToMarketplace: () => void;
    onNavigateToAirportService: () => void;
    onNavigateToSmartTransport: () => void;
    onNavigateToDeliveryService: () => void;
    onNavigateToBorderCrossing: () => void;
  }
) => {
  setActiveService(serviceId);
  switch (serviceId) {
    case 'marketplace':
      handlers.onNavigateToMarketplace();
      break;
    case 'airport':
      handlers.onNavigateToAirportService();
      break;
    case 'public-transport':
      handlers.onNavigateToSmartTransport();
      break;
    case 'delivery':
      handlers.onNavigateToDeliveryService();
      break;
    case 'border-crossing':
      handlers.onNavigateToBorderCrossing();
      break;
  }
};