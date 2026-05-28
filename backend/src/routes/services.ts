import { Router, Request, Response } from 'express';
import axios from 'axios';

const router = Router();

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const OVERPASS_TAGS: Record<string, string[]> = {
  hospital: ['amenity=hospital', 'amenity=clinic', 'healthcare=hospital'],
  trauma_centre: ['amenity=hospital', 'healthcare=trauma_centre'],
  ambulance: ['emergency=ambulance_station', 'amenity=ambulance_station'],
  police: ['amenity=police'],
  fire_station: ['amenity=fire_station'],
  vehicle_rescue: ['amenity=car_repair', 'shop=car_repair'],
  puncture_shop: ['shop=tyres', 'amenity=car_repair'],
  tow_service: ['emergency=towing', 'amenity=towing'],
  pharmacy: ['amenity=pharmacy', 'healthcare=pharmacy'],
  blood_bank: ['amenity=blood_bank', 'healthcare=blood_bank'],
};

function buildQuery(lat: number, lon: number, radius: number, category: string): string {
  const tags = OVERPASS_TAGS[category] || ['amenity=hospital'];
  const filters = tags.map((tag) => {
    const [k, v] = tag.split('=');
    return `node["${k}"="${v}"](around:${radius},${lat},${lon});
way["${k}"="${v}"](around:${radius},${lat},${lon});`;
  });
  return `[out:json][timeout:30];\n(\n  ${filters.join('\n  ')}\n);\nout center 50;`;
}

async function fetchOverpass(query: string): Promise<unknown> {
  let lastErr: Error = new Error('All endpoints failed');
  for (const endpoint of OVERPASS_ENDPOINTS) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const delay = attempt > 0 ? 1000 * Math.pow(2, attempt - 1) : 0;
        if (delay) await new Promise((r) => setTimeout(r, delay));
        const res = await axios.post(
          endpoint,
          `data=${encodeURIComponent(query)}`,
          {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            timeout: 15000,
          }
        );
        return res.data;
      } catch (e) {
        lastErr = e as Error;
      }
    }
  }
  throw lastErr;
}

// GET /api/services/nearby?lat=...&lon=...&category=...&radius=...
router.get('/nearby', async (req: Request, res: Response) => {
  const { lat, lon, category, radius = '10000' } = req.query as Record<string, string>;

  if (!lat || !lon || !category) {
    return res.status(400).json({ error: 'lat, lon, and category are required' });
  }

  const numLat = parseFloat(lat);
  const numLon = parseFloat(lon);
  const numRadius = Math.min(parseInt(radius, 10), 50000);

  if (isNaN(numLat) || isNaN(numLon)) {
    return res.status(400).json({ error: 'Invalid coordinates' });
  }

  try {
    const query = buildQuery(numLat, numLon, numRadius, category);
    const data = await fetchOverpass(query) as { elements: Record<string, unknown>[] };

    const services = (data.elements || [])
      .map((el: Record<string, unknown>) => {
        const tags = (el.tags as Record<string, string>) || {};
        const lat_ = (el.lat as number) ?? ((el.center as Record<string, number>)?.lat);
        const lon_ = (el.lon as number) ?? ((el.center as Record<string, number>)?.lon);
        if (!lat_ || !lon_) return null;
        return {
          id: `osm_${el.type}_${el.id}`,
          name: tags.name || tags['name:en'] || tags.operator || 'Unknown',
          category,
          address: [tags['addr:housenumber'], tags['addr:street'], tags['addr:city']].filter(Boolean).join(', '),
          phone: tags.phone || tags['contact:phone'] || tags.telephone || null,
          coordinates: { latitude: lat_, longitude: lon_ },
          source: 'overpass',
        };
      })
      .filter(Boolean);

    return res.json({ services, count: services.length, cached: false });
  } catch (e) {
    return res.status(503).json({ error: 'Service data unavailable', message: (e as Error).message });
  }
});

// GET /api/services/categories
router.get('/categories', (_req: Request, res: Response) => {
  res.json({ categories: Object.keys(OVERPASS_TAGS) });
});

export default router;
