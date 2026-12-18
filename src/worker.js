// Cloudflare Worker: статика + /api/aq (гибрид OpenAQ v3 + Open-Meteo CAMS).
const TTL = 1800;                          // кэш на сервере, 30 мин
const MAX_AGE_MS = 30 * 24 * 3600 * 1000;  // OpenAQ: не старше 30 дней (нужен год -> замени 30 на 365)
const PAGES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

// Города для Open-Meteo (закрывают пробелы OpenAQ: Бишкек, КР, ЦА и ключевые мегаполисы)
const OM_CITIES = [
  { id: 1,  name: 'Бишкек',      cc: 'KG', country: 'Kyrgyzstan',     lat: 42.8746, lon: 74.5698 },
  { id: 2,  name: 'Ош',          cc: 'KG', country: 'Kyrgyzstan',     lat: 40.5140, lon: 72.8161 },
  { id: 3,  name: 'Джалал-Абад', cc: 'KG', country: 'Kyrgyzstan',     lat: 40.9333, lon: 73.0000 },
  { id: 4,  name: 'Каракол',     cc: 'KG', country: 'Kyrgyzstan',     lat: 42.4907, lon: 78.3936 },
  { id: 5,  name: 'Нарын',       cc: 'KG', country: 'Kyrgyzstan',     lat: 41.4287, lon: 75.9911 },
  { id: 6,  name: 'Талас',       cc: 'KG', country: 'Kyrgyzstan',     lat: 42.5228, lon: 72.2427 },
  { id: 7,  name: 'Баткен',      cc: 'KG', country: 'Kyrgyzstan',     lat: 40.0626, lon: 70.8194 },
  { id: 8,  name: 'Алматы',      cc: 'KZ', country: 'Kazakhstan',     lat: 43.2389, lon: 76.8897 },
  { id: 9,  name: 'Астана',      cc: 'KZ', country: 'Kazakhstan',     lat: 51.1694, lon: 71.4491 },
  { id: 10, name: 'Шымкент',     cc: 'KZ', country: 'Kazakhstan',     lat: 42.3417, lon: 69.5901 },
  { id: 11, name: 'Ташкент',     cc: 'UZ', country: 'Uzbekistan',     lat: 41.2995, lon: 69.2401 },
  { id: 12, name: 'Самарканд',   cc: 'UZ', country: 'Uzbekistan',     lat: 39.6542, lon: 66.9597 },
  { id: 13, name: 'Душанбе',     cc: 'TJ', country: 'Tajikistan',     lat: 38.5598, lon: 68.7870 },
  { id: 14, name: 'Худжанд',     cc: 'TJ', country: 'Tajikistan',     lat: 40.2826, lon: 69.6222 },
  { id: 15, name: 'Ашхабад',     cc: 'TM', country: 'Turkmenistan',   lat: 37.9601, lon: 58.3261 },
  { id: 16, name: 'Кабул',       cc: 'AF', country: 'Afghanistan',    lat: 34.5553, lon: 69.2075 },
  { id: 17, name: 'Дели',        cc: 'IN', country: 'India',          lat: 28.6139, lon: 77.2090 },
  { id: 18, name: 'Лахор',       cc: 'PK', country: 'Pakistan',       lat: 31.5204, lon: 74.3587 },
  { id: 19, name: 'Дакка',       cc: 'BD', country: 'Bangladesh',     lat: 23.8103, lon: 90.4125 },
  { id: 20, name: 'Улан-Батор',  cc: 'MN', country: 'Mongolia',       lat: 47.8864, lon: 106.9057 },
  { id: 21, name: 'Пекин',       cc: 'CN', country: 'China',          lat: 39.9042, lon: 116.4074 },
  { id: 22, name: 'Урумчи',      cc: 'CN', country: 'China',          lat: 43.8256, lon: 87.6168 },
  { id: 23, name: 'Каир',        cc: 'EG', country: 'Egypt',          lat: 30.0444, lon: 31.2357 },
  { id: 24, name: 'Стамбул',     cc: 'TR', country: 'Turkey',         lat: 41.0082, lon: 28.9784 },
];

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname === '/api/me') {
      const cf = req.cf || {};
      return Response.json(
        { city: cf.city || '', cc: cf.country || '', lat: parseFloat(cf.latitude), lon: parseFloat(cf.longitude) },
        { headers: { 'cache-control': 'private, no-store' } }
      );
    }
    if (url.pathname !== '/api/aq') return env.ASSETS.fetch(req);

    const cache = caches.default;
    const key = new Request(url.origin + '/api/aq?v=3');
    const hit = await cache.match(key);
    if (hit) return hit;

    try {
      const data = await build(env);
      const res = new Response(JSON.stringify(data), {
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': `public, max-age=300, s-maxage=${TTL}`,
        },
      });
      ctx.waitUntil(cache.put(key, res.clone()));
      return res;
    } catch (e) {
      return new Response(JSON.stringify({ error: String(e.message || e) }), {
        status: 502,
        headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
      });
    }
  },
};

async function oaq(path, env) {
  const r = await fetch('https://api.openaq.org/v3/' + path, { headers: { 'X-API-Key': env.OPENAQ_KEY } });
  if (!r.ok) throw new Error('OpenAQ ' + r.status);
  return (await r.json()).results || [];
}

async function fetchOpenMeteo(env) {
  const lats = OM_CITIES.map((c) => c.lat).join(',');
  const lons = OM_CITIES.map((c) => c.lon).join(',');
  // Если позже добавишь OPEN_METEO_KEY (Standard API) — автоматически перейдёт на коммерческий хост
  const host = env.OPEN_METEO_KEY ? 'customer-api.open-meteo.com' : 'air-quality-api.open-meteo.com';
  const auth = env.OPEN_METEO_KEY ? `&apikey=${encodeURIComponent(env.OPEN_METEO_KEY)}` : '';
  const api = `https://${host}/v1/air-quality?latitude=${lats}&longitude=${lons}&current=pm2_5,us_aqi&timezone=auto${auth}`;

  const r = await fetch(api);
  if (!r.ok) return [];
  const raw = await r.json();
  const list = Array.isArray(raw) ? raw : [raw];

  const out = [];
  OM_CITIES.forEach((city, i) => {
    const cur = list[i]?.current;
    const pm = cur?.pm2_5;
    if (typeof pm !== 'number' || !Number.isFinite(pm) || pm < 0) return;
    out.push({
      id: 900000000 + city.id, // не пересекается с ID OpenAQ
      name: city.name,
      cc: city.cc,
      country: city.country,
      lat: city.lat,
      lon: city.lon,
      pm: Math.round(pm * 10) / 10,
      prov: 'Open-Meteo (CAMS)',
      t: (cur.time || '').slice(0, 16).replace('T', ' '),
    });
  });
  return out;
}

const isInvalidText = (s) => {
  const t = String(s ?? '').trim().toLowerCase();
  return !t || t === 'unknown' || t === 'неизвестно' || t === 'n/a' || t === 'null' || t === '-';
};
const isBadVal = (v) =>
  v == null || !Number.isFinite(v) || v <= 0 || v > 500 || v === 999 || v === 999.9 || v === 9999;

async function build(env) {
  const safe = (p) => (env.OPENAQ_KEY ? oaq(p, env).catch(() => []) : Promise.resolve([]));
  async function build(env) {
  if (!env.OPENAQ_KEY) throw new Error('OPENAQ_KEY is not set');
  const safe = (p) => oaq(p, env).catch(() => []);
    
  const [locs, latest, omStations] = await Promise.all([
    Promise.all(PAGES.map((p) => safe(`locations?parameters_id=2&limit=1000&page=${p}`))),
    Promise.all(PAGES.map((p) => safe(`parameters/2/latest?limit=1000&page=${p}`))),
    fetchOpenMeteo(env).catch(() => []),
  ]);

  const value = new Map();
  for (const r of latest.flat()) {
    if (typeof r.value === 'number') value.set(r.locationsId, r.value);
  }

  const now = Date.now();
  const seen = new Set();
  const stations = [...omStations];

  for (const loc of locs.flat()) {
    if (seen.has(loc.id)) continue;
    seen.add(loc.id);

    const v = value.get(loc.id);
    const lat = loc.coordinates?.latitude, lon = loc.coordinates?.longitude;
    if (lat == null || lon == null || isBadVal(v)) continue;            // без 0/0000, >500, 999, 9999
    if (isInvalidText(loc.name) && isInvalidText(loc.locality)) continue;
    if (isInvalidText(loc.country?.name) && isInvalidText(loc.country?.code)) continue;

    const last = loc.datetimeLast?.utc;
    if (last && !Number.isNaN(Date.parse(last)) && now - Date.parse(last) > MAX_AGE_MS) continue;

    stations.push({
      id: loc.id,
      name: (loc.locality || loc.name || `#${loc.id}`).trim(),
      cc: loc.country?.code || null,
      country: loc.country?.name || loc.country?.code || '',
      lat, lon,
      pm: Math.round(v * 10) / 10,
      prov: loc.provider?.name || 'OpenAQ',
      t: (loc.datetimeLast?.local || last || '').slice(0, 16).replace('T', ' '),
    });
  }
  if (!stations.length) throw new Error('No stations');
  return { updated: new Date().toISOString(), stations };
}
