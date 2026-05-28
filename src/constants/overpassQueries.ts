import { ServiceCategory } from '../types';

export const OVERPASS_TAGS: Record<ServiceCategory, string[]> = {
  hospital: [
    'amenity=hospital',
    'amenity=clinic',
    'healthcare=hospital',
    'healthcare=clinic',
  ],
  trauma_centre: [
    'amenity=hospital',
    'healthcare=trauma_centre',
    'emergency=yes',
  ],
  ambulance: [
    'emergency=ambulance_station',
    'amenity=ambulance_station',
    'healthcare=ambulance_station',
  ],
  police: [
    'amenity=police',
  ],
  fire_station: [
    'amenity=fire_station',
  ],
  vehicle_rescue: [
    'amenity=car_repair',
    'shop=car_repair',
    'emergency=vehicle_rescue',
  ],
  puncture_shop: [
    'shop=tyres',
    'amenity=car_repair',
    'shop=car_repair',
  ],
  tow_service: [
    'emergency=towing',
    'amenity=towing',
    'shop=car_repair',
  ],
  pharmacy: [
    'amenity=pharmacy',
    'healthcare=pharmacy',
  ],
  blood_bank: [
    'amenity=blood_bank',
    'healthcare=blood_bank',
    'healthcare=blood_donation',
  ],
};

export function buildOverpassQuery(
  lat: number,
  lon: number,
  radius: number,
  category: ServiceCategory
): string {
  const tags = OVERPASS_TAGS[category];
  const filters = tags.map((tag) => {
    const [k, v] = tag.split('=');
    return `node["${k}"="${v}"](around:${radius},${lat},${lon});
way["${k}"="${v}"](around:${radius},${lat},${lon});
relation["${k}"="${v}"](around:${radius},${lat},${lon});`;
  });

  return `[out:json][timeout:25];
(
  ${filters.join('\n  ')}
);
out center 40;`;
}

export const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

export const SEARCH_RADIUS_METERS = 10000; // 10km default
export const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
