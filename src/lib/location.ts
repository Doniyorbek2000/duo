import * as Location from 'expo-location';
import { Platform } from 'react-native';
import { CITIES, findCity, type City } from '@/lib/prayer';
import { useAppStore, type GpsLocation, type Settings } from '@/store/useAppStore';

const NEAR_CITY_KM = 35;

export class LocationError extends Error {
  constructor(
    message: string,
    readonly reason: 'denied' | 'unavailable',
  ) {
    super(message);
    this.name = 'LocationError';
  }
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** Great-circle distance in kilometres. */
export function distanceKm(latA: number, lngA: number, latB: number, lngB: number): number {
  const dLat = toRadians(latB - latA);
  const dLng = toRadians(lngB - lngA);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(latA)) * Math.cos(toRadians(latB)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function nearestCity(latitude: number, longitude: number): { city: City; km: number } {
  let best: { city: City; km: number } = { city: CITIES[0] as City, km: Number.POSITIVE_INFINITY };
  for (const city of CITIES) {
    const km = distanceKm(latitude, longitude, city.latitude, city.longitude);
    if (km < best.km) best = { city, km };
  }
  return best;
}

/** The city used for prayer times: a saved GPS fix or one of the built-in cities. */
export function resolveActiveCity(settings: Pick<Settings, 'locationMode' | 'gpsLocation' | 'cityId'>): City {
  if (settings.locationMode === 'gps' && settings.gpsLocation) {
    const gps = settings.gpsLocation;
    return { id: 'gps', name: gps.label, latitude: gps.latitude, longitude: gps.longitude, utcOffset: gps.utcOffset };
  }
  return findCity(settings.cityId);
}

export function useActiveCity(): City {
  const locationMode = useAppStore((state) => state.settings.locationMode);
  const gpsLocation = useAppStore((state) => state.settings.gpsLocation);
  const cityId = useAppStore((state) => state.settings.cityId);
  return resolveActiveCity({ locationMode, gpsLocation, cityId });
}

export async function ensureLocationPermission(): Promise<boolean> {
  const current = await Location.getForegroundPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain && Platform.OS !== 'web') return false;
  const requested = await Location.requestForegroundPermissionsAsync();
  return requested.granted;
}

async function describePlace(latitude: number, longitude: number): Promise<string> {
  const near = nearestCity(latitude, longitude);
  if (near.km <= NEAR_CITY_KM) return near.city.name;
  try {
    const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
    const label = place?.city ?? place?.subregion ?? place?.district ?? place?.region;
    if (label) return label;
  } catch (error) {
    console.warn('[duo] reverse geocoding failed', error);
  }
  return 'Mening joylashuvim';
}

/** Reads the device position once and returns a location suitable for prayer times. */
export async function locateDevice(): Promise<GpsLocation> {
  const granted = await ensureLocationPermission();
  if (!granted) throw new LocationError("Joylashuvga ruxsat berilmadi. Sozlamalardan ruxsat bering yoki shaharni tanlang.", 'denied');
  let position: Location.LocationObject | null = null;
  try {
    position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  } catch (error) {
    console.warn('[duo] current position unavailable, trying last known', error);
    position = await Location.getLastKnownPositionAsync();
  }
  if (!position) throw new LocationError("Joylashuvni aniqlab bo'lmadi. GPS yoqilganini tekshiring.", 'unavailable');
  const { latitude, longitude } = position.coords;
  return {
    latitude,
    longitude,
    label: await describePlace(latitude, longitude),
    utcOffset: -new Date().getTimezoneOffset(),
    updatedAt: Date.now(),
  };
}
