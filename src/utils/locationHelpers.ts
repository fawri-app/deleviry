// Location utilities and error handling for FAWRI app
import { logger } from './debugHelpers';

export interface LocationCoords {
  lat: number;
  lng: number;
}

export interface LocationError {
  code: number;
  message: string;
  arabicMessage: string;
}

// Default fallback location (Ramallah center)
export const DEFAULT_LOCATION: LocationCoords = {
  lat: 31.9073,
  lng: 35.2044
};

// Enhanced error handling for geolocation
export function getLocationErrorMessage(error: GeolocationPositionError): LocationError {
  let message = 'Unknown location error';
  let arabicMessage = 'خطأ غير معروف في تحديد الموقع';

  switch (error.code) {
    case error.PERMISSION_DENIED:
      message = 'Location access permission denied';
      arabicMessage = 'تم رفض إذن الوصول للموقع';
      break;
    case error.POSITION_UNAVAILABLE:
      message = 'Location information unavailable';
      arabicMessage = 'معلومات الموقع غير متوفرة';
      break;
    case error.TIMEOUT:
      message = 'Location request timeout';
      arabicMessage = 'انتهت مهلة طلب الموقع';
      break;
    default:
      message = error.message || 'Unknown location error';
      arabicMessage = error.message || 'خطأ غير معروف في تحديد الموقع';
      break;
  }

  return {
    code: error.code,
    message,
    arabicMessage
  };
}

// Enhanced geolocation options
export const GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 300000 // 5 minutes cache
};

// Get current location with proper error handling
export function getCurrentLocation(): Promise<LocationCoords> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      const error: LocationError = {
        code: -1,
        message: 'Geolocation is not supported by this browser',
        arabicMessage: 'تحديد الموقع غير مدعوم في هذا المتصفح'
      };
      logger.warn('Geolocation is not supported by this browser');
      reject(error);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: LocationCoords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        // Only log in development mode
        if (process.env.NODE_ENV === 'development') {
          logger.location('Location acquired successfully', coords);
        }
        resolve(coords);
      },
      (error) => {
        const locationError = getLocationErrorMessage(error);
        // Don't log location errors - they're expected and handled with fallback
        reject(locationError);
      },
      GEOLOCATION_OPTIONS
    );
  });
}

// Get location with fallback to default
export async function getLocationWithFallback(): Promise<LocationCoords> {
  try {
    return await getCurrentLocation();
  } catch (error) {
    // Silently use fallback location - this is expected behavior
    // Only log in development mode
    if (process.env.NODE_ENV === 'development') {
      logger.warn('Using fallback location (Ramallah) due to error', error);
    }
    return DEFAULT_LOCATION;
  }
}

// Calculate distance between two points (in kilometers)
export function calculateDistance(point1: LocationCoords, point2: LocationCoords): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (point2.lat - point1.lat) * Math.PI / 180;
  const dLng = (point2.lng - point1.lng) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(point1.lat * Math.PI / 180) * Math.cos(point2.lat * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Find closest city from a list of cities
export function findClosestCity<T extends { coords: LocationCoords; id: string }>(
  userLocation: LocationCoords, 
  cities: T[]
): T {
  if (cities.length === 0) {
    throw new Error('Cities list is empty');
  }

  let closestCity = cities[0];
  let minDistance = calculateDistance(userLocation, cities[0].coords);

  for (let i = 1; i < cities.length; i++) {
    const distance = calculateDistance(userLocation, cities[i].coords);
    if (distance < minDistance) {
      minDistance = distance;
      closestCity = cities[i];
    }
  }

  return closestCity;
}

// Check if location is within Palestine/Israel bounds
export function isWithinRegion(coords: LocationCoords): boolean {
  const bounds = {
    north: 33.5,
    south: 29.5,
    east: 36.0,
    west: 34.0
  };

  return (
    coords.lat >= bounds.south &&
    coords.lat <= bounds.north &&
    coords.lng >= bounds.west &&
    coords.lng <= bounds.east
  );
}

// Format coordinates for display
export function formatCoordinates(coords: LocationCoords): string {
  return `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`;
}

// Open location in external map apps
export function openInGoogleMaps(coords: LocationCoords, name?: string): void {
  const query = name ? encodeURIComponent(name) : `${coords.lat},${coords.lng}`;
  const url = `https://www.google.com/maps/search/?api=1&query=${query}`;
  window.open(url, '_blank');
}

export function openInWaze(coords: LocationCoords): void {
  const url = `https://waze.com/ul?ll=${coords.lat},${coords.lng}&navigate=yes&zoom=17`;
  window.open(url, '_blank');
}

export function openInAppleMaps(coords: LocationCoords): void {
  const url = `http://maps.apple.com/?q=${coords.lat},${coords.lng}&z=15`;
  window.open(url, '_blank');
}

// Get directions between two points
export function getDirections(
  from: LocationCoords, 
  to: LocationCoords, 
  provider: 'google' | 'waze' = 'google'
): void {
  if (provider === 'waze') {
    const url = `https://waze.com/ul?ll=${to.lat},${to.lng}&navigate=yes&zoom=17`;
    window.open(url, '_blank');
  } else {
    const url = `https://www.google.com/maps/dir/${from.lat},${from.lng}/${to.lat},${to.lng}`;
    window.open(url, '_blank');
  }
}