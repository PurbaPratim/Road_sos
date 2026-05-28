import AsyncStorage from '@react-native-async-storage/async-storage';
import { NearbyService, ServiceCategory, Coordinates } from '../types';
import {
  buildOverpassQuery,
  OVERPASS_ENDPOINTS,
  SEARCH_RADIUS_METERS,
  CACHE_TTL_MS,
} from '../constants/overpassQueries';
import { calculateDistance } from './locationService';

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface CacheEntry {
  data: NearbyService[];
  timestamp: number;
}

async function fetchWithRetry(url: string, body: string, retries = 3, timeoutMs = 7000): Promise<Response> {
  let lastError: Error = new Error('Unknown error');
  for (let i = 0; i < retries; i++) {
    const delay = i > 0 ? 1000 * Math.pow(2, i - 1) : 0;
    if (delay > 0) await new Promise((r) => setTimeout(r, delay));
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort();
    }, timeoutMs);
    try {
      console.log(`[overpassService] Fetch attempt ${i + 1} to ${url}`);
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(body)}`,
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (res.ok) return res;
      lastError = new Error(`HTTP ${res.status}`);
      console.log(`[overpassService] HTTP error: ${res.status}`);
    } catch (e) {
      clearTimeout(timeout);
      lastError = e as Error;
      console.log(`[overpassService] Fetch error:`, e);
    }
  }
  throw lastError;
}

function parseOverpassResponse(
  elements: OverpassElement[],
  category: ServiceCategory,
  userCoords: Coordinates
): NearbyService[] {
  const seen = new Set<string>();
  return elements
    .map((el): NearbyService | null => {
      const lat = el.lat ?? el.center?.lat;
      const lon = el.lon ?? el.center?.lon;
      if (!lat || !lon) return null;
      const tags = el.tags || {};
      const name =
        tags['name'] || tags['name:en'] || tags['operator'] || 'Unknown';

      // Deduplicate by proximity (within 50m = same place)
      const key = `${Math.round(lat * 1000)},${Math.round(lon * 1000)}`;
      if (seen.has(key)) return null;
      seen.add(key);

      const coords: Coordinates = { latitude: lat, longitude: lon };
      const distance = calculateDistance(userCoords, coords);

      const phone =
        tags['phone'] ||
        tags['contact:phone'] ||
        tags['telephone'] ||
        undefined;
      const address = [
        tags['addr:housenumber'],
        tags['addr:street'],
        tags['addr:city'],
      ]
        .filter(Boolean)
        .join(', ');

      return {
        id: `osm_${el.type}_${el.id}`,
        name,
        category,
        address: address || tags['addr:full'] || '',
        phone,
        distance,
        coordinates: coords,
        source: 'overpass',
      };
    })
    .filter((s): s is NearbyService => s !== null)
    .sort((a, b) => a.distance - b.distance);
}

async function getCached(key: string): Promise<NearbyService[] | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    const entry: CacheEntry = JSON.parse(raw);
    if (Date.now() - entry.timestamp > CACHE_TTL_MS) return null;
    return entry.data;
  } catch {
    return null;
  }
}

async function setCache(key: string, data: NearbyService[]): Promise<void> {
  try {
    const entry: CacheEntry = { data, timestamp: Date.now() };
    await AsyncStorage.setItem(key, JSON.stringify(entry));
  } catch {}
}

export async function fetchNearbyServices(
  coords: Coordinates,
  category: ServiceCategory,
  radiusMeters = SEARCH_RADIUS_METERS
): Promise<NearbyService[]> {
  const cacheKey = `overpass_${category}_${coords.latitude.toFixed(3)}_${coords.longitude.toFixed(3)}`;
  const staleKey = `${cacheKey}_stale`;

  // Try cache first
  const cached = await getCached(cacheKey);
  if (cached && cached.length > 0) {
    console.log('[overpassService] Returning fresh cache:', cacheKey, cached.length);
    return cached;
  }

  const query = buildOverpassQuery(coords.latitude, coords.longitude, radiusMeters, category);
  let lastError: Error = new Error('All endpoints failed');
  let lastServices: NearbyService[] = [];
  let retryCount = 0;

  for (let i = 0; i < OVERPASS_ENDPOINTS.length; i++) {
    const endpoint = OVERPASS_ENDPOINTS[i];
    try {
      console.log(`[overpassService] Query started: ${endpoint}`);
      const res = await fetchWithRetry(endpoint, query, 3, 7000);
      const json = await res.json();
      const services = parseOverpassResponse(json.elements || [], category, coords);
      console.log(`[overpassService] Response size: ${services.length}`);
      if (services.length === 0) {
        throw new Error('Overpass returned empty array');
      }
      await setCache(cacheKey, services);
      await setCache(staleKey, services); // Save as stale too
      return services;
    } catch (e) {
      retryCount++;
      lastError = e as Error;
      console.log(`[overpassService] Endpoint failed: ${endpoint}, error:`, e);
    }
  }

  // Return stale cache if exists
  const stale = await getCached(staleKey);
  if (stale && stale.length > 0) {
    console.log('[overpassService] Returning stale cache:', staleKey, stale.length);
    return stale;
  }

  // Prevent infinite loading
  throw lastError;
}

export async function warmNearbyCache(coords: Coordinates): Promise<void> {
  const { ALL_CATEGORIES } = require('../constants/categories') as { ALL_CATEGORIES: ServiceCategory[] };
  await Promise.allSettled(
    ALL_CATEGORIES.map((cat) => fetchNearbyServices(coords, cat))
  );
}

export async function clearCache(): Promise<void> {
  const keys = await AsyncStorage.getAllKeys();
  const overpassKeys = keys.filter((k) => k.startsWith('overpass_'));
  await AsyncStorage.multiRemove(overpassKeys);
}
