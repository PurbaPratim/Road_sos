import * as Location from 'expo-location';
import { Coordinates } from '../types';

let cachedLocation: Location.LocationObject | null = null;
let locationWatcher: Location.LocationSubscription | null = null;

export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

export async function getCurrentLocation(): Promise<Coordinates> {
  console.log('[locationService] getCurrentLocation called');
  try {
    const hasPermission = await requestLocationPermission();
    console.log('[locationService] Permission status:', hasPermission);
    if (!hasPermission) {
      throw new Error('Location permission denied');
    }

    console.log('[locationService] Starting GPS fetch...');
    // Promise.race for timeout protection
    const fetchPromise = Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => {
        reject(new Error('GPS fetch timeout after 8s'));
      }, 8000)
    );
    let location: Location.LocationObject | null = null;
    try {
      location = await Promise.race([fetchPromise, timeoutPromise]);
      console.log('[locationService] GPS coordinates returned:', location.coords);
      cachedLocation = location;
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    } catch (err) {
      console.log('[locationService] GPS fetch failed:', err);
      // Try last known position
      try {
        const lastKnown = await Location.getLastKnownPositionAsync({
          requiredAccuracy: Location.Accuracy.Balanced,
        });
        if (lastKnown) {
          console.log('[locationService] Using last known position:', lastKnown.coords);
          cachedLocation = lastKnown;
          return {
            latitude: lastKnown.coords.latitude,
            longitude: lastKnown.coords.longitude,
          };
        }
      } catch (err2) {
        console.log('[locationService] getLastKnownPositionAsync failed:', err2);
      }
      // Fallback to cached
      if (cachedLocation) {
        console.log('[locationService] Using cached location:', cachedLocation.coords);
        return {
          latitude: cachedLocation.coords.latitude,
          longitude: cachedLocation.coords.longitude,
        };
      }
      throw new Error('Could not get location (GPS, last known, and cache all failed)');
    }
  } catch (err) {
    console.log('[locationService] getCurrentLocation error:', err);
    throw err instanceof Error ? err : new Error('Unknown location error');
  }
}

export async function getCachedLocation(): Promise<Coordinates | null> {
  if (cachedLocation) {
    return {
      latitude: cachedLocation.coords.latitude,
      longitude: cachedLocation.coords.longitude,
    };
  }
  return null;
}

export async function startLocationWatcher(
  onUpdate: (coords: Coordinates) => void
): Promise<void> {
  if (locationWatcher) return;
  const hasPermission = await requestLocationPermission();
  if (!hasPermission) return;

  locationWatcher = await Location.watchPositionAsync(
    { accuracy: Location.Accuracy.Balanced, timeInterval: 10000, distanceInterval: 50 },
    (location) => {
      cachedLocation = location;
      onUpdate({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    }
  );
}

export function stopLocationWatcher(): void {
  if (locationWatcher) {
    locationWatcher.remove();
    locationWatcher = null;
  }
}

export async function reverseGeocode(coords: Coordinates): Promise<string> {
  try {
    const results = await Location.reverseGeocodeAsync({
      latitude: coords.latitude,
      longitude: coords.longitude,
    });
    if (results.length > 0) {
      const r = results[0];
      const parts = [r.name, r.street, r.city, r.region, r.country].filter(Boolean);
      return parts.join(', ');
    }
    return `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`;
  } catch {
    return `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`;
  }
}

export async function getCountryCode(): Promise<string> {
  try {
    const coords = await getCurrentLocation();
    const results = await Location.reverseGeocodeAsync(coords);
    return results[0]?.isoCountryCode || 'IN';
  } catch {
    return 'IN';
  }
}

export function calculateDistance(a: Coordinates, b: Coordinates): number {
  const R = 6371000; // meters
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const lat1 = (a.latitude * Math.PI) / 180;
  const lat2 = (b.latitude * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  return R * c;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}
