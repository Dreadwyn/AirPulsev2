    const LANGS = { ru: 'Русский', en: 'English', ky: 'Кыргызча', kk: 'Қазақша', uz: "O'zbekcha", tr: 'Türkçe', es: 'Español', zh: '中文' };

    const EPA_BREAKPOINTS = [
      { cLow: 0.0,   cHigh: 9.0,   iLow: 0,   iHigh: 50,  key: 'good',          label: 'Хорошее',            bg: '#16a34a', badge: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25' },
      { cLow: 9.1,   cHigh: 35.4,  iLow: 51,  iHigh: 100, key: 'moderate',      label: 'Умеренное',          bg: '#ca8a04', badge: 'bg-yellow-500/15 text-yellow-300 border border-yellow-500/25' },
      { cLow: 35.5,  cHigh: 55.4,  iLow: 101, iHigh: 150, key: 'sensitive',     label: 'Для чувствительных', bg: '#ea580c', badge: 'bg-orange-500/15 text-orange-300 border border-orange-500/25' },
      { cLow: 55.5,  cHigh: 125.4, iLow: 151, iHigh: 200, key: 'unhealthy',     label: 'Вредно',             bg: '#dc2626', badge: 'bg-red-500/15 text-red-300 border border-red-500/25' },
      { cLow: 125.5, cHigh: 225.4, iLow: 201, iHigh: 300, key: 'very_unhealthy',label: 'Очень вредно',       bg: '#9333ea', badge: 'bg-purple-500/15 text-purple-300 border border-purple-500/25' },
      { cLow: 225.5, cHigh: 325.4, iLow: 301, iHigh: 500, key: 'hazardous',     label: 'Опасно',             bg: '#9f1239', badge: 'bg-rose-500/20 text-rose-300 border border-rose-500/30' }
    ];

    function calcAQI(pm25) {
      const c = Math.max(0, Math.round(Number(pm25) * 10) / 10);
      if (Number.isNaN(c)) return 0;
      for (const b of EPA_BREAKPOINTS) {
        if (c >= b.cLow && c <= b.cHigh) {
          return Math.round(((b.iHigh - b.iLow) / (b.cHigh - b.cLow)) * (c - b.cLow) + b.iLow);
        }
      }
      return Math.min(500, Math.round(301 + (c - 225.5) * 1.99));
    }

    function getCategoryByAQI(aqi) {
      if (aqi <= 50) return EPA_BREAKPOINTS[0];
      if (aqi <= 100) return EPA_BREAKPOINTS[1];
      if (aqi <= 150) return EPA_BREAKPOINTS[2];
      if (aqi <= 200) return EPA_BREAKPOINTS[3];
      if (aqi <= 300) return EPA_BREAKPOINTS[4];
      return EPA_BREAKPOINTS[5];
    }

    function getAdvice(aqi) {
      const tier = aqi <= 50 ? 0 : aqi <= 100 ? 1 : aqi <= 150 ? 2 : aqi <= 200 ? 3 : 4;
      return [0, 1, 2, 3].map(k => ({ title: t('adv_t' + k), text: t(`adv_${tier}_${k}`) }));
    }

    const CC = { 'Кыргызстан':'KG','Индия':'IN','Пакистан':'PK','Бангладеш':'BD','Монголия':'MN','Афганистан':'AF','Узбекистан':'UZ','Таджикистан':'TJ','Непал':'NP','Иран':'IR','Египет':'EG','Индонезия':'ID','Китай':'CN','Казахстан':'KZ','Таиланд':'TH','Турция':'TR','Южная Корея':'KR','Кения':'KE','Мексика':'MX','США':'US','Россия':'RU','Бразилия':'BR','Германия':'DE','Франция':'FR','Великобритания':'GB','Япония':'JP','Австралия':'AU' };

    const DEMO_CITIES = [
      { id: 'bishkek',     name: 'Бишкек',      country: 'Кыргызстан', region: 'Центральная Азия',        lat: 42.87,  lon: 74.59,   pm25: 138.0, source: 'demo' },
      { id: 'new-delhi',   name: 'Нью-Дели',    country: 'Индия',      region: 'Южная Азия',              lat: 28.64,  lon: 77.22,   pm25: 196.0, source: 'demo' },
      { id: 'lahore',      name: 'Лахор',       country: 'Пакистан',   region: 'Южная Азия',              lat: 31.55,  lon: 74.34,   pm25: 182.0, source: 'demo' },
      { id: 'dhaka',       name: 'Дакка',       country: 'Бангладеш',  region: 'Южная Азия',              lat: 23.71,  lon: 90.41,   pm25: 149.0, source: 'demo' },
      { id: 'ulaanbaatar', name: 'Улан-Батор',  country: 'Монголия',   region: 'Восточная Азия',          lat: 47.91,  lon: 106.88,  pm25: 131.0, source: 'demo' },
      { id: 'kabul',       name: 'Кабул',       country: 'Афганистан', region: 'Южная Азия',              lat: 34.53,  lon: 69.17,   pm25: 118.0, source: 'demo' },
      { id: 'tashkent',    name: 'Ташкент',     country: 'Узбекистан', region: 'Центральная Азия',        lat: 41.26,  lon: 69.22,   pm25: 88.0,  source: 'demo' },
      { id: 'dushanbe',    name: 'Душанбе',     country: 'Таджикистан',region: 'Центральная Азия',        lat: 38.54,  lon: 68.78,   pm25: 94.0,  source: 'demo' },
      { id: 'kathmandu',   name: 'Катманду',    country: 'Непал',      region: 'Южная Азия',              lat: 27.70,  lon: 85.32,   pm25: 106.0, source: 'demo' },
      { id: 'tehran',      name: 'Тегеран',     country: 'Иран',       region: 'Ближний Восток и Африка', lat: 35.69,  lon: 51.42,   pm25: 76.0,  source: 'demo' },
      { id: 'cairo',       name: 'Каир',        country: 'Египет',     region: 'Ближний Восток и Африка', lat: 30.06,  lon: 31.25,   pm25: 81.0,  source: 'demo' },
      { id: 'jakarta',     name: 'Джакарта',    country: 'Индонезия',  region: 'Юго-Восточная Азия',      lat: -6.21,  lon: 106.85,  pm25: 68.0,  source: 'demo' },
      { id: 'beijing',     name: 'Пекин',       country: 'Китай',      region: 'Восточная Азия',          lat: 39.91,  lon: 116.40,  pm25: 62.0,  source: 'demo' },
      { id: 'astana',      name: 'Астана',      country: 'Казахстан',  region: 'Центральная Азия',        lat: 51.18,  lon: 71.45,   pm25: 44.0,  source: 'demo' },
      { id: 'bangkok',     name: 'Бангкок',     country: 'Таиланд',    region: 'Юго-Восточная Азия',      lat: 13.75,  lon: 100.50,  pm25: 49.0,  source: 'demo' },
      { id: 'istanbul',    name: 'Стамбул',     country: 'Турция',     region: 'Европа',                  lat: 41.01,  lon: 28.95,   pm25: 38.0,  source: 'demo' },
      { id: 'seoul',       name: 'Сеул',        country: 'Южная Корея',region: 'Восточная Азия',          lat: 37.57,  lon: 126.98,  pm25: 34.0,  source: 'demo' },
      { id: 'nairobi',     name: 'Найроби',     country: 'Кения',      region: 'Ближний Восток и Африка', lat: -1.28,  lon: 36.82,   pm25: 31.0,  source: 'demo' },
      { id: 'mexico-city', name: 'Мехико',      country: 'Мексика',    region: 'Америка',                 lat: 19.43,  lon: -99.13,  pm25: 29.0,  source: 'demo' },
      { id: 'los-angeles', name: 'Лос-Анджелес',country: 'США',        region: 'Америка',                 lat: 34.05,  lon: -118.24, pm25: 24.0,  source: 'demo' },
      { id: 'moscow',      name: 'Москва',      country: 'Россия',     region: 'Европа',                  lat: 55.75,  lon: 37.62,   pm25: 21.0,  source: 'demo' },
      { id: 'sao-paulo',   name: 'Сан-Паулу',   country: 'Бразилия',   region: 'Америка',                 lat: -23.55, lon: -46.64,  pm25: 19.0,  source: 'demo' },
      { id: 'berlin',      name: 'Берлин',      country: 'Германия',   region: 'Европа',                  lat: 52.52,  lon: 13.41,   pm25: 14.0,  source: 'demo' },
      { id: 'paris',       name: 'Париж',       country: 'Франция',    region: 'Европа',                  lat: 48.86,  lon: 2.35,    pm25: 13.0,  source: 'demo' },
      { id: 'london',      name: 'Лондон',      country: 'Великобритания', region: 'Европа',              lat: 51.51,  lon: -0.13,   pm25: 11.0,  source: 'demo' },
      { id: 'new-york',    name: 'Нью-Йорк',    country: 'США',        region: 'Америка',                 lat: 40.71,  lon: -74.01,  pm25: 8.5,   source: 'demo' },
      { id: 'tokyo',       name: 'Токио',       country: 'Япония',     region: 'Восточная Азия',          lat: 35.69,  lon: 139.69,  pm25: 7.4,   source: 'demo' },
      { id: 'sydney',      name: 'Сидней',      country: 'Австралия',  region: 'Океания',                 lat: -33.87, lon: 151.21,  pm25: 5.2,   source: 'demo' }
    ].map(c => ({ ...c, cc: CC[c.country], aqi: calcAQI(c.pm25) }));

    let state = {
      cities: [...DEMO_CITIES],
      mode: 'demo',
      lang: detectLang(),
      page: 1,
      pageSize: 50,
      activeTab: 'overview',
      selectedCity: null,
      compareIds: ['bishkek', 'new-delhi', 'tokyo'],
      me: null,
      nearestId: null,
      liveError: ''
    };


    const DICTS = {};
    function detectLang() {
      try { const sv = localStorage.getItem('airpulse_lang'); if (sv && LANGS[sv]) return sv; } catch (_) {}
      const n = (navigator.language || 'en').slice(0, 2).toLowerCase();
      return LANGS[n] ? n : 'en';
    }
    async function loadDict(l) {
      if (DICTS[l]) return;
      try { const r = await fetch(`i18n/${l}.json`); DICTS[l] = r.ok ? await r.json() : {}; } catch (_) { DICTS[l] = {}; }
    }
    function t(key, vars) {
      const fb = ['ky', 'kk', 'uz'].includes(state.lang) ? 'ru' : 'en';
      let str = DICTS[state.lang]?.[key] ?? DICTS[fb]?.[key] ?? DICTS.ru?.[key] ?? key;
      if (vars) for (const k in vars) str = str.replaceAll('{' + k + '}', vars[k]);
      return str;
    }
    function catLabel(cat) { return t('cat_' + cat.key); }
    function cityName(c) {
      if (c.source === 'demo' && state.lang !== 'ru') return c.id.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
      return c.name;
    }
    function countryName(c) {
      if (!c.cc || (c.source === 'demo' && state.lang === 'ru')) return c.country || '—';
      try { return new Intl.DisplayNames([state.lang], { type: 'region' }).of(c.cc) || c.country; } catch (_) { return c.country || '—'; }
    }
    async function setLang(l) {
      await Promise.all([loadDict('ru'), loadDict('en'), loadDict(l)]);
      state.lang = l;
      try { localStorage.setItem('airpulse_lang', l); } catch (_) {}
      document.documentElement.lang = l;
      applyLanguage();
    }

    let worldGeoJson = null, mapZoom = null, mapSvg = null, mapGroup = null, mapProjection = null, compareChart = null;

    function showToast(msg) {
      const el = document.getElementById('toast');
      document.getElementById('toast-msg').textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(window.__toastTimer);
      window.__toastTimer = setTimeout(() => el.classList.add('hidden'), 3500);
    }

    function copyText(text) {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => showToast(t('copied'))).catch(() => fallbackCopy(text));
      } else { fallbackCopy(text); }
    }

    function fallbackCopy(text) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showToast(t('copied')); } catch (_) { showToast(t('copy_fail')); }
      document.body.removeChild(ta);
    }

    function escapeHtml(s) {
      return String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    }

    function getFilteredCities() {
      const q = document.getElementById('search-input').value.trim().toLowerCase();
      const region = document.getElementById('region-filter').value;
      const level = document.getElementById('level-filter').value;
      const sort = document.getElementById('sort-select').value;
      const list = state.cities.filter(c => {
        if (q && !(cityName(c) + ' ' + c.name + ' ' + c.id + ' ' + countryName(c)).toLowerCase().includes(q)) return false;
        if (region !== 'all' && c.region !== region) return false;
        if (level !== 'all' && getCategoryByAQI(c.aqi).key !== level) return false;
        return true;
      });
      list.sort((a, b) => {
        if (sort === 'aqi_desc') return (b.aqi - a.aqi) || (b.pm25 - a.pm25);
        if (sort === 'aqi_asc') return (a.aqi - b.aqi) || (a.pm25 - b.pm25);
        if (sort === 'pm_desc') return b.pm25 - a.pm25;
        if (sort === 'name_asc') return cityName(a).localeCompare(cityName(b), state.lang);
        return 0;
      });
      return list;
    }

    function applyLanguage() {
      document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
      document.querySelectorAll('[data-i18n-ph]').forEach(e => { e.placeholder = t(e.dataset.i18nPh); });
      document.querySelectorAll('[data-i18n-aria]').forEach(e => e.setAttribute('aria-label', t(e.dataset.i18nAria)));
      document.title = t('doc_title');
      const sel = document.getElementById('lang-select');
      if (!sel.options.length) sel.innerHTML = Object.entries(LANGS).map(([k, v]) => `<option value="${k}" class="bg-slate-900">${v}</option>`).join('');
      sel.value = state.lang;
      updateLiveStatusUI();
      refreshAllViews();
      if (state.selectedCity && !document.getElementById('city-modal').classList.contains('hidden')) openCityModal(state.selectedCity);
    }

    function distKm(a, b, c, d) {
      const r = Math.PI / 180, dLat = (c - a) * r, dLon = (d - b) * r;
      const h = Math.sin(dLat / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dLon / 2) ** 2;
      return 12742 * Math.asin(Math.sqrt(h));
    }
    function nearestStation() {
      const me = state.me && Number.isFinite(state.me.lat) && Number.isFinite(state.me.lon) ? state.me : { lat: 42.87, lon: 74.59 };
      let best = null, bd = Infinity;
      for (const c of state.cities) {
        if (!Number.isFinite(c.lat) || !Number.isFinite(c.lon)) continue;
        const d = distKm(me.lat, me.lon, c.lat, c.lon);
        if (d < bd) { bd = d; best = c; }
      }
      return best ? { ...best, __dist: bd } : null;
    }
    async function loadMe() {
      try {
        const r = await fetch('/api/me');
        if (!r.ok) return;
        const m = await r.json();
        if (Number.isFinite(m.lat) && Number.isFinite(m.lon)) state.me = { lat: m.lat, lon: m.lon, city: m.city, cc: m.cc };
      } catch (_) {}
    }
    async function locateMe() {
      if (navigator.geolocation) {
        await new Promise(res => navigator.geolocation.getCurrentPosition(
          pos => { state.me = { lat: pos.coords.latitude, lon: pos.coords.longitude, precise: true }; res(); },
          () => res(), { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }));
      }
      renderKPIs(); renderTable();
    }

    function renderKPIs() {
      const sorted = [...state.cities].sort((a, b) => (b.aqi - a.aqi) || (b.pm25 - a.pm25));
      const worst = sorted[0], best = sorted[sorted.length - 1];
      const near = nearestStation(); state.nearestId = near ? near.id : null;
      if (worst) {
        document.getElementById('kpi-worst-city').textContent = cityName(worst);
        document.getElementById('kpi-worst-val').textContent = `AQI ${worst.aqi} · ${worst.pm25.toFixed(1)} µg/m³`;
      }
      if (best) {
        document.getElementById('kpi-best-city').textContent = cityName(best);
        document.getElementById('kpi-best-val').textContent = `AQI ${best.aqi} · ${best.pm25.toFixed(1)} µg/m³`;
      }
      if (near) {
        const rank = sorted.findIndex(c => c.id === near.id) + 1;
        document.getElementById('kpi-bishkek-aqi').textContent = `AQI ${near.aqi}`;
        document.getElementById('kpi-bishkek-sub').textContent = `${cityName(near)} · ${Math.round(near.__dist)} ${t('km')} · #${rank}`;
      } else {
        document.getElementById('kpi-bishkek-aqi').textContent = t('no_bishkek');
        document.getElementById('kpi-bishkek-sub').textContent = t('no_bishkek_sub');
      }
      document.getElementById('kpi-count').textContent = state.cities.length.toLocaleString(state.lang);
      document.getElementById('kpi-source').textContent = state.mode === 'live' ? t('src_live') : t('src_demo');
    }

    function renderTable() {
      const list = getFilteredCities();
      const tbody = document.getElementById('ranking-tbody');
      const empty = document.getElementById('empty-state');
      const totalPages = Math.max(1, Math.ceil(list.length / state.pageSize));
      if (state.page > totalPages) state.page = totalPages;
      const startIdx = (state.page - 1) * state.pageSize;
      const pageItems = list.slice(startIdx, startIdx + state.pageSize);

      document.getElementById('table-subtitle').textContent = `${pageItems.length} / ${list.length} (${state.cities.length})`;
      document.getElementById('pager-info').textContent = list.length ? `${startIdx + 1}–${startIdx + pageItems.length} ${t('of')} ${list.length}` : '0';
      document.getElementById('page-num-label').textContent = `${state.page} / ${totalPages}`;
      document.getElementById('page-prev-btn').disabled = state.page <= 1;
      document.getElementById('page-next-btn').disabled = state.page >= totalPages;

      if (!list.length) {
        tbody.innerHTML = '';
        empty.classList.remove('hidden');
        return;
      }
      empty.classList.add('hidden');

      tbody.innerHTML = pageItems.map((c, idx) => {
        const cat = getCategoryByAQI(c.aqi);
        const isBishkek = c.id === state.nearestId;
        return `
          <tr class="hover:bg-white/[0.04] transition cursor-pointer ${isBishkek ? 'bg-sky-400/[0.07]' : ''}" data-city-id="${escapeHtml(c.id)}">
            <td class="py-3.5 px-4 text-center font-semibold text-slate-500 tabular-nums">${startIdx + idx + 1}</td>
            <td class="py-3.5 px-4">
              <div class="flex items-center gap-2 font-semibold text-white">
                <span>${escapeHtml(cityName(c))}</span>
                ${isBishkek ? '<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-400/20 text-sky-300 border border-sky-400/30">📍</span>' : ''}
              </div>
              <div class="text-xs text-slate-400 sm:hidden">${escapeHtml(countryName(c))}</div>
            </td>
            <td class="py-3.5 px-4 text-slate-400 hidden sm:table-cell">${escapeHtml(countryName(c))}</td>
            <td class="py-3.5 px-4 text-right">
              <span class="inline-flex items-center justify-center min-w-[46px] px-2.5 py-0.5 rounded-full text-white text-xs font-bold tabular-nums" style="background:${cat.bg}">${c.aqi}</span>
            </td>
            <td class="py-3.5 px-4 text-right font-medium text-slate-200 tabular-nums">${c.pm25.toFixed(1)}</td>
            <td class="py-3.5 px-4 hidden md:table-cell">
              <span class="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${cat.badge}">${escapeHtml(catLabel(cat))}</span>
            </td>
            <td class="py-3.5 px-4 text-right">
              <button type="button" class="open-city-btn px-3 py-1 rounded-full border hairline bg-white/[0.04] hover:bg-white hover:text-[#07090d] text-slate-200 text-xs font-medium transition">${escapeHtml(t('btn_details'))}</button>
            </td>
          </tr>
        `;
      }).join('');

      tbody.querySelectorAll('tr[data-city-id]').forEach(tr => {
        tr.addEventListener('click', () => {
          const city = state.cities.find(x => String(x.id) === String(tr.dataset.cityId));
          if (city) openCityModal(city);
        });
      });
    }

    async function initWorldMap() {
      const wrap = document.getElementById('world-map-wrap');
      const loading = document.getElementById('map-loading');
      const w = Math.max(320, wrap.clientWidth);
      const h = Math.max(280, wrap.clientHeight);
      mapSvg = d3.select('#world-map-svg').attr('viewBox', `0 0 ${w} ${h}`);
      mapSvg.selectAll('*').remove();
      mapGroup = mapSvg.append('g');
      mapProjection = d3.geoNaturalEarth1().scale(w / 5.7).translate([w / 2, h / 1.92]);
      const pathGen = d3.geoPath().projection(mapProjection);
      mapZoom = d3.zoom().scaleExtent([1, 8]).on('zoom', (event) => {
        mapGroup.attr('transform', event.transform);
        mapGroup.selectAll('.city-dot').attr('r', d => Math.max(3, dotRadius(d.aqi) / Math.sqrt(event.transform.k)));
      });
      mapSvg.call(mapZoom);

      try {
        if (!worldGeoJson) {
          const res = await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json');
          if (!res.ok) throw new Error('Map atlas error');
          const topo = await res.json();
          worldGeoJson = topojson.feature(topo, topo.objects.countries);
        }
        loading.classList.add('hidden');
        mapGroup.append('g').selectAll('path').data(worldGeoJson.features).join('path').attr('class', 'country-path').attr('d', pathGen);
        renderMapDots();
      } catch (_) {
        loading.classList.add('hidden');
        mapGroup.append('path').datum({ type: 'Sphere' }).attr('d', pathGen).attr('fill', '#0d131f').attr('stroke', 'rgba(255,255,255,0.12)').attr('stroke-width', 1);
        mapGroup.append('path').datum(d3.geoGraticule10()).attr('d', pathGen).attr('fill', 'none').attr('stroke', 'rgba(255,255,255,0.06)').attr('stroke-width', 0.6);
        renderMapDots();
      }
    }

    function dotRadius(aqi) {
      if (aqi >= 200) return 9;
      if (aqi >= 150) return 7.5;
      if (aqi >= 100) return 6.5;
      return 5.5;
    }

    function renderMapDots() {
      if (!mapGroup || !mapProjection) return;
      const tooltip = document.getElementById('map-tooltip');
      let visibleCities = getFilteredCities().filter(c => Number.isFinite(c.lat) && Number.isFinite(c.lon));
if (visibleCities.length > 1500) {
  const cells = new Map();
  for (const c of visibleCities) {
    const k = Math.round(c.lat / 1.5) + ',' + Math.round(c.lon / 1.5);
    const o = cells.get(k);
    if (!o || c.aqi > o.aqi) cells.set(k, c);
  }
  visibleCities = [...cells.values()];
}
      const dotsLayer = mapGroup.selectAll('g.dots-layer').data([null]).join('g').attr('class', 'dots-layer');
      dotsLayer.selectAll('circle.city-dot')
        .data(visibleCities, d => d.id)
        .join('circle')
        .attr('class', 'city-dot')
        .attr('cx', d => mapProjection([d.lon, d.lat])?.[0] ?? -999)
        .attr('cy', d => mapProjection([d.lon, d.lat])?.[1] ?? -999)
        .attr('r', d => dotRadius(d.aqi))
        .attr('fill', d => getCategoryByAQI(d.aqi).bg)
        .attr('fill-opacity', 0.85)
        .attr('stroke', '#07090d')
        .attr('stroke-width', 1.1)
        .on('mouseenter', (event, d) => {
          const cat = getCategoryByAQI(d.aqi);
          document.getElementById('tt-title').textContent = cityName(d);
          document.getElementById('tt-sub').textContent = `${countryName(d)} · ${catLabel(cat)}`;
          document.getElementById('tt-aqi').textContent = `AQI ${d.aqi}`;
          document.getElementById('tt-pm').textContent = `${d.pm25.toFixed(1)} µg/m³`;
          tooltip.style.left = `${event.clientX}px`;
          tooltip.style.top = `${event.clientY}px`;
          tooltip.style.opacity = '1';
        })
        .on('mousemove', (event) => {
          tooltip.style.left = `${event.clientX}px`;
          tooltip.style.top = `${event.clientY}px`;
        })
        .on('mouseleave', () => { tooltip.style.opacity = '0'; })
        .on('click', (event, d) => { tooltip.style.opacity = '0'; openCityModal(d); });
    }

    function openCityModal(city) {
      state.selectedCity = city;
      const cat = getCategoryByAQI(city.aqi);
      const cigs = (city.pm25 / 22).toFixed(1).replace('.', ',');
      document.getElementById('cm-source-badge').textContent = city.source === 'live' ? t('badge_live') : t('badge_demo');
      document.getElementById('cm-name').textContent = cityName(city);
      document.getElementById('cm-meta').textContent = `${countryName(city)} · ${city.lat.toFixed(2)}°, ${city.lon.toFixed(2)}°`;
      document.getElementById('cm-hero').style.background = `linear-gradient(135deg, ${cat.bg} 0%, #0f172a 140%)`;
      document.getElementById('cm-aqi').textContent = city.aqi;
      document.getElementById('cm-level').textContent = catLabel(cat);
      document.getElementById('cm-pm25').textContent = `${city.pm25.toFixed(1)} µg/m³`;
      document.getElementById('cm-cigs').textContent = `≈ ${cigs} ${t('cigs_unit')}`;

      const whoMult = city.pm25 / 15.0;
      document.getElementById('cm-who-label').textContent = t('who_label');
      document.getElementById('cm-who-mult').textContent = whoMult > 1 ? `×${whoMult.toFixed(1)} ${t('who_exceed')}` : t('who_within');
      const bar = document.getElementById('cm-who-bar');
      bar.style.width = `${Math.min(100, Math.round(whoMult * 12))}%`;
      bar.style.background = cat.bg;

      const parts = [`ID: ${escapeHtml(city.id)}`];
      if (city.provider) parts.push(`${t('lbl_provider')}: ${escapeHtml(city.provider)}`);
      if (city.updatedAt) parts.push(`${t('lbl_updated')}: ${escapeHtml(city.updatedAt)}`);
      document.getElementById('cm-station-extra').textContent = parts.join(' · ');

      document.getElementById('cm-advice').innerHTML = getAdvice(city.aqi).map(a => `
        <div class="p-3.5 rounded-2xl bg-white/[0.03] border hairline">
          <div class="font-semibold text-white">${escapeHtml(a.title)}</div>
          <div class="text-slate-400 mt-1 leading-snug">${escapeHtml(a.text)}</div>
        </div>
      `).join('');

      document.getElementById('city-modal').classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
    }

    function closeCityModal() { document.getElementById('city-modal').classList.add('hidden'); }

    function populateCompareSelects() {
      const selects = ['cmp-1', 'cmp-2', 'cmp-3'].map(id => document.getElementById(id));
      const opts = state.cities.slice(0, 300).map(c => `<option value="${escapeHtml(c.id)}" class="bg-slate-900">${escapeHtml(cityName(c))} (AQI ${c.aqi})</option>`).join('');
      selects.forEach((sel, i) => {
        sel.innerHTML = opts;
        const wanted = state.compareIds[i];
        if (state.cities.slice(0, 300).some(c => String(c.id) === String(wanted))) sel.value = String(wanted);
        else if (state.cities[i]) { sel.value = String(state.cities[i].id); state.compareIds[i] = state.cities[i].id; }
      });
    }

    function renderCompare() {
      const chosen = ['cmp-1', 'cmp-2', 'cmp-3'].map(id => document.getElementById(id).value).map(v => state.cities.find(c => String(c.id) === String(v))).filter(Boolean);
      document.getElementById('compare-cards').innerHTML = chosen.map(c => {
        const cat = getCategoryByAQI(c.aqi);
        const cigs = (c.pm25 / 22).toFixed(1).replace('.', ',');
        return `
          <div class="rounded-2xl border hairline p-4 bg-white/[0.03]">
            <div class="flex items-center justify-between gap-2">
              <div class="font-display font-bold text-white truncate">${escapeHtml(cityName(c))}</div>
              <span class="px-2.5 py-0.5 rounded-full text-white text-xs font-bold tabular-nums" style="background:${cat.bg}">AQI ${c.aqi}</span>
            </div>
            <div class="text-xs text-slate-400 mt-0.5">${escapeHtml(countryName(c))} · ${escapeHtml(catLabel(cat))}</div>
            <div class="grid grid-cols-2 gap-2 mt-4 pt-3 border-t hairline text-xs">
              <div><span class="text-slate-500 block">PM2.5</span><span class="font-bold text-white tabular-nums">${c.pm25.toFixed(1)} µg/m³</span></div>
              <div><span class="text-slate-500 block">${t('equiv')}</span><span class="font-bold text-white tabular-nums">≈ ${cigs}</span></div>
            </div>
          </div>
        `;
      }).join('');

      const maxA = Math.max(...chosen.map(c => c.aqi), 1);
      document.getElementById('compare-bars').innerHTML = chosen.map(c => {
        const cat = getCategoryByAQI(c.aqi);
        return `<div><div class="flex justify-between text-xs text-slate-300 mb-1.5"><span class="font-semibold text-white">${escapeHtml(cityName(c))}</span><span class="tabular-nums">AQI ${c.aqi} · ${c.pm25.toFixed(1)} µg/m³</span></div><div class="h-2.5 rounded-full bg-white/10 overflow-hidden"><div class="h-full rounded-full" style="width:${Math.max(2, c.aqi / maxA * 100)}%;background:${cat.bg}"></div></div></div>`;
      }).join('');
    }

    async function loadLive(silent = false) {
      try {
        const res = await fetch('/api/aq');
        if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error || 'HTTP ' + res.status); }
        const d = await res.json().catch(() => { throw new Error('API not deployed'); });
        const list = (d.stations || []).map(x => ({
          id: 'oaq-' + x.id, name: x.name, country: x.country, cc: x.cc, region: guessRegion(x.lat, x.lon),
          lat: x.lat, lon: x.lon, pm25: x.pm, aqi: calcAQI(x.pm), provider: x.prov, updatedAt: x.t, source: 'live'
        }));
        if (!list.length) throw new Error('empty');
        state.mode = 'live'; state.liveError = ''; state.cities = list; state.page = 1;
        updateLiveStatusUI(); refreshAllViews();
      } catch (e) {
        state.liveError = String(e && e.message || e).slice(0, 60);
        updateLiveStatusUI();
        if (!silent) showToast(t('live_failed'));
      }
    }

    function guessRegion(lat, lon) {
      if (lon < -30) return 'Америка';
      if (lon >= 110 && lat < -10) return 'Океания';
      if (lat >= 35 && lat <= 55 && lon >= 48 && lon <= 87) return 'Центральная Азия';
      if (lat >= 5 && lat < 37 && lon >= 60 && lon <= 95) return 'Южная Азия';
      if (lat >= 20 && lon >= 95) return 'Восточная Азия';
      if (lat >= -10 && lat < 22 && lon >= 95) return 'Юго-Восточная Азия';
      if (lat >= 36 && lon >= -15 && lon <= 50) return 'Европа';
      return 'Ближний Восток и Африка';
    }

    function updateLiveStatusUI() {
      const live = state.mode === 'live';
      document.getElementById('status-dot').className = 'w-2 h-2 rounded-full ' + (live ? 'bg-emerald-500' : 'bg-amber-500');
      document.querySelector('#hero-status-pill span:first-child').className = 'w-1.5 h-1.5 rounded-full ' + (live ? 'bg-emerald-400' : 'bg-amber-400');
      document.getElementById('api-btn-label').textContent = live ? t('status_live') : t('status_demo');
      document.getElementById('data-banner-text').textContent = live ? t('banner_live', { n: state.cities.length.toLocaleString(state.lang) }) : t('banner_demo') + (state.liveError ? ' · ' + state.liveError : '');
      document.getElementById('refresh-live-btn').classList.toggle('hidden', !live);
    }

    function refreshAllViews() {
      renderKPIs(); renderTable(); renderMapDots(); populateCompareSelects();
      if (state.activeTab === 'compare') renderCompare();
    }

    function switchTab(tab) {
      state.activeTab = tab;
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
      document.getElementById(`tab-${tab}`).classList.remove('hidden');
      document.querySelectorAll('.nav-tab').forEach(b => {
        b.classList.toggle('nav-tab-active', b.dataset.tab === tab);
        b.classList.toggle('text-slate-300', b.dataset.tab !== tab);
      });
      document.querySelectorAll('.mobile-nav-tab').forEach(b => {
        if (b.dataset.tab === tab) { b.classList.add('bg-white', 'text-[#07090d]'); b.classList.remove('text-slate-300'); }
        else { b.classList.remove('bg-white', 'text-[#07090d]'); b.classList.add('text-slate-300'); }
      });
      document.getElementById('mobile-nav').classList.add('hidden');
      if (tab === 'compare') renderCompare();
      if (tab === 'overview') initWorldMap();
    }

    document.querySelectorAll('.nav-tab, .mobile-nav-tab, .footer-link').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
    document.getElementById('brand-btn').addEventListener('click', () => switchTab('overview'));
    document.getElementById('mobile-menu-btn').addEventListener('click', () => document.getElementById('mobile-nav').classList.toggle('hidden'));
    document.getElementById('scroll-to-map-btn').addEventListener('click', () => document.getElementById('map-section').scrollIntoView({ behavior: 'smooth' }));

    ['search-input', 'region-filter', 'level-filter', 'sort-select'].forEach(id => {
      document.getElementById(id).addEventListener('input', () => { state.page = 1; renderTable(); renderMapDots(); });
    });
    document.getElementById('lang-select').addEventListener('change', (e) => setLang(e.target.value));
    document.getElementById('page-size-select').addEventListener('change', (e) => { state.pageSize = parseInt(e.target.value, 10) || 50; state.page = 1; renderTable(); });
    document.getElementById('page-prev-btn').addEventListener('click', () => { if (state.page > 1) { state.page--; renderTable(); } });
    document.getElementById('page-next-btn').addEventListener('click', () => { state.page++; renderTable(); });

    document.getElementById('focus-bishkek-btn').addEventListener('click', async () => {
      await locateMe();
      const n = nearestStation();
      if (n) openCityModal(n);
    });
    document.getElementById('refresh-live-btn').addEventListener('click', () => loadLive());

    document.getElementById('map-zoom-in').addEventListener('click', () => { if (mapSvg && mapZoom) mapSvg.transition().duration(250).call(mapZoom.scaleBy, 1.5); });
    document.getElementById('map-zoom-out').addEventListener('click', () => { if (mapSvg && mapZoom) mapSvg.transition().duration(250).call(mapZoom.scaleBy, 0.67); });
    document.getElementById('map-reset').addEventListener('click', () => { if (mapSvg && mapZoom) mapSvg.transition().duration(250).call(mapZoom.transform, d3.zoomIdentity); });

    document.getElementById('close-city-modal').addEventListener('click', closeCityModal);
    document.getElementById('city-modal').addEventListener('click', (e) => { if (e.target.id === 'city-modal') closeCityModal(); });
    document.getElementById('cm-share-btn').addEventListener('click', () => {
      const c = state.selectedCity; if (!c) return;
      copyText(t('share_tpl', { city: cityName(c), aqi: c.aqi, level: catLabel(getCategoryByAQI(c.aqi)), pm: c.pm25.toFixed(1) }));
    });
    document.getElementById('cm-compare-btn').addEventListener('click', () => {
      if (state.selectedCity) state.compareIds[0] = state.selectedCity.id;
      closeCityModal(); switchTab('compare');
    });

    document.querySelectorAll('.cmp-select').forEach(sel => {
      sel.addEventListener('change', () => {
        state.compareIds = ['cmp-1', 'cmp-2', 'cmp-3'].map(id => document.getElementById(id).value);
        renderCompare();
      });
    });
    window.addEventListener('resize', () => {
      clearTimeout(window.__resizeTimer);
      window.__resizeTimer = setTimeout(() => { if (state.activeTab === 'overview') initWorldMap(); }, 200);
    });
    window.addEventListener('DOMContentLoaded', async () => {
      await setLang(state.lang);
      initWorldMap();
      loadLive(true);
      loadMe().then(() => { renderKPIs(); renderTable(); });
    });
