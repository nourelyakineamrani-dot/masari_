/* Outils cartographiques partagés : fonds de carte réels + tracé sur route (OSRM) */
const MapKit = (() => {
  const mapInstances = new Set();
  I18n.onChange(() => mapInstances.forEach(item => item.refreshLayerNames()));
  function create(el, view = [36.38, 6.64], zoom = 13) {
    /* Fond de carte sans clé API : Esri World Street Map.
       CARTO exige désormais une clé API et affiche un filigrane si elle manque.
       OpenStreetMap reste disponible comme couche de secours/alternative. */
    const streets = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri'
    });
    const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    });
    const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri'
    });
    const map = L.map(el, { zoomControl: false, attributionControl: true }).setView(view, zoom);
    let layersControl = null;
    const refreshLayerNames = () => {
      if (layersControl) map.removeControl(layersControl);
      layersControl = L.control.layers({ [t('map_plan')]: streets, [t('map_osm')]: osm, [t('map_sat')]: sat }, null, { position: 'topright' }).addTo(map);
    };
    streets.addTo(map);
    let errs = 0;
    streets.on('tileerror', () => {
      if (++errs >= 4 && map.hasLayer(streets)) {
        map.removeLayer(streets);
        osm.addTo(map);
      }
    });
    L.control.zoom({ position: 'topright' }).addTo(map);
    refreshLayerNames();
    const mapRecord = { refreshLayerNames };
    mapInstances.add(mapRecord);
    L.control.scale({ metric: true, imperial: false, position: 'bottomright' }).addTo(map);
    let dead = false, ro = null;
    const fix = () => { if (!dead) { try { map.invalidateSize(); } catch (e) {} } };
    const node = typeof el === 'string' ? document.getElementById(el) : el;
    setTimeout(fix, 150); window.addEventListener('resize', fix); window.addEventListener('load', fix);
    if (window.ResizeObserver && node) { ro = new ResizeObserver(fix); ro.observe(node); }
    map.on('unload', () => { mapInstances.delete(mapRecord); dead = true; window.removeEventListener('resize', fix); window.removeEventListener('load', fix); if (ro) ro.disconnect(); });
    return map;
  }

  const CK = 'masari_route_cache_v1';
  const cache = (() => { try { return JSON.parse(localStorage.getItem(CK)) || {}; } catch (e) { return {}; } })();
  const save = () => { try { localStorage.setItem(CK, JSON.stringify(cache)); } catch (e) {} };

  /* Tracé réel sur routes via OSRM. Renvoie {coords:[[lat,lng],…], km, min, road:boolean} */
  async function road(points) {
    const straight = { coords: points.map(p => [p.lat, p.lng]), km: null, min: null, road: false };
    if (points.length < 2) return straight;
    const key = points.map(p => p.lat.toFixed(5) + ',' + p.lng.toFixed(5)).join(';');
    if (cache[key]) return cache[key];
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 9000);
      const url = 'https://router.project-osrm.org/route/v1/driving/' + points.map(p => p.lng + ',' + p.lat).join(';') + '?overview=full&geometries=geojson';
      const r = await fetch(url, { signal: ctl.signal }); clearTimeout(to);
      const j = await r.json();
      if (j.code !== 'Ok' || !j.routes || !j.routes[0]) return straight;
      const rt = j.routes[0];
      const res = { coords: rt.geometry.coordinates.map(c => [c[1], c[0]]), km: rt.distance / 1000, min: rt.duration / 60, road: true };
      cache[key] = res; save(); return res;
    } catch (e) { return straight; }
  }
  return { create, road };
})();
