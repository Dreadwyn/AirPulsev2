// Cloudflare Worker: отдаёт статику и /api/aq (прокси OpenAQ v3 с кэшем и очисткой данных).
const TTL = 1800;           // кэш ответа на сервере, сек
const MAX_AGE_MS = 365 * 24 * 3600 * 1000; // 1 год
const PAGES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; // 12 000 станций (в лимите 50 запросов Cloudflare)
const FOCUS_COUNTRIES = ['KG', 'KZ', 'UZ', 'TJ'];       // КР и соседние страны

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
    const key = new Request(url.origin + '/api/aq?v=2');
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

async function oaq(path, env, retry = true) {
  const r = await fetch('https://api.openaq.org/v3/' + path, { headers: { 'X-API-Key': env.OPENAQ_KEY } });
  if (r.status === 429 && retry) {
    await new Promise((s) => setTimeout(s, 1500));
    return oaq(path, env, false);
  }
  if (!r.ok) throw new Error('OpenAQ ' + r.status);
  return (await r.json()).results || [];
}

async function paged(path, env, max = 20) {
  const sep = path.includes('?') ? '&' : '?';
  const out = [];
  for (let p = 1; p <= max; p += 5) {
    const batch = await Promise.all([0, 1, 2, 3, 4].map((i) =>
      oaq(`${path}${sep}limit=1000&page=${p + i}`, env).catch(() => [])));
    batch.forEach((b) => out.push(...b));
    if (batch.some((b) => b.length < 1000)) break;
  }
  return out;
}

async function build(env) {
    const [locs, latest, focusLocs] = await Promise.all([
    Promise.all(PAGES.map((p) => safe(`locations?parameters_id=2&limit=1000&page=${p}`))),
    Promise.all(PAGES.map((p) => safe(`parameters/2/latest?limit=1000&page=${p}`))),
    Promise.all(FOCUS_COUNTRIES.map((iso) => safe(`locations?parameters_id=2&iso=${iso}&limit=200`))),
  ]);

  const value = new Map();
  for (const r of latest.flat()) {
    if (typeof r.value === 'number') value.set(r.locationsId, r.value);
  }

  // Для станций КР и соседей, если их не было в топ-12 стр. latest, добираем замер отдельно (до 15 запросов)
  const focusList = focusLocs.flat();
  const missingFocus = focusList.filter((loc) => !value.has(loc.id)).slice(0, 15);
  const focusLatest = await Promise.all(missingFocus.map((loc) => safe(`locations/${loc.id}/latest`)));
  missingFocus.forEach((loc, i) => {
    const pm = focusLatest[i].find((m) => m.parametersId === 2 || typeof m.value === 'number');
    if (pm && typeof pm.value === 'number') value.set(loc.id, pm.value);
  });

  const isInvalidText = (s) => {
    const t = String(s ?? '').trim().toLowerCase();
    return !t || t === 'unknown' || t === 'неизвестно' || t === 'n/a' || t === 'null' || t === '-';
  };
  const isBadVal = (v) =>
    v == null || !Number.isFinite(v) || v <= 0 || v > 800 || v === 999 || v === 999.9 || v === 9999;

  const now = Date.now();
  const seen = new Set();
  const stations = [];
  for (const loc of [...focusList, ...locs.flat()]) {
    if (seen.has(loc.id)) continue;
    seen.add(loc.id);

    const v = value.get(loc.id);
    const lat = loc.coordinates?.latitude, lon = loc.coordinates?.longitude;
    if (lat == null || lon == null || isBadVal(v)) continue;            // без 0/0000, >800, 999, 9999
    if (isInvalidText(loc.name) && isInvalidText(loc.locality)) continue; // без пустых / unknown / неизвестно
    if (isInvalidText(loc.country?.name) && isInvalidText(loc.country?.code)) continue;

    const last = loc.datetimeLast?.utc;
    if (last && !Number.isNaN(Date.parse(last)) && now - Date.parse(last) > MAX_AGE_MS) continue; // не старше 1 года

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
