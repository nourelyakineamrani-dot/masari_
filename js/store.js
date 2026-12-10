/* Couche de données (localStorage). Pour un vrai serveur, remplacez ces fonctions
   par des appels fetch() vers votre API : le reste de l'application ne change pas. */
const Store = (() => {
  const KEY = 'masari_db_v2';

  function seed() {
    /* Coordonnées réelles (sources dans le README) :
       - Parc Djebel El Ouahch : Plus Code CM28+4F3 (Google Maps) décodé → 36.40026, 6.66617
       - Station urbaine Zaâmouche (avenue Ali Zaâmouche, Bab El Kantara), à côté de la gare SNTF
         de Constantine → ≈ 36.3672, 6.6190 (précision ~50-100 m : à affiner dans l'espace Gestion).
       Ajoutez ensuite les arrêts intermédiaires réels (clic sur la carte dans Gestion > Stations). */
    const stations = [
      { id: 's1', nameAr: 'جبل الوحش', nameFr: 'Djebel El Ouahch', lat: 36.40026, lng: 6.66617 },
      { id: 's2', nameAr: 'محطة زعموش', nameFr: 'Station Zaâmouche', lat: 36.3672, lng: 6.6190 }
    ];
    const lines = [{ id: 'l1', code: 'L1', nameAr: 'جبل الوحش ↔ زعموش', nameFr: 'Djebel El Ouahch ↔ Zaâmouche', stationIds: ['s1', 's2'] }];
    const buses = [
      { id: 'b1', plate: '00123-116-25', lineId: 'l1', status: 'running', qrCode: 'MASARI:BUS:b1' },
      { id: 'b2', plate: '00456-116-25', lineId: 'l1', status: 'running', qrCode: 'MASARI:BUS:b2' },
      { id: 'b3', plate: '00789-116-25', lineId: 'l1', status: 'stopped', qrCode: 'MASARI:BUS:b3' }
    ];
    const pad = n => String(n).padStart(2, '0');
    const fmt = m => pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60);
    const trips = [];
    for (let m = 5 * 60 + 30; m <= 20 * 60; m += 30) {
      trips.push({ id: 'to' + m, lineId: 'l1', direction: 'outbound', departure: fmt(m), arrival: fmt(m + 30) });
      trips.push({ id: 'ti' + m, lineId: 'l1', direction: 'inbound', departure: fmt(m + 15), arrival: fmt(m + 45) });
    }
    return { stations, lines, buses, trips: trips.map((x, i) => ({ ...x, date: new Date().toISOString().slice(0,10), busId: i % 3 === 0 ? 'b1' : i % 3 === 1 ? 'b2' : 'b3', driverName: '', price: 100, seats: 30 })), reports: [], bookings: [], payments: [], drivers: [], subscriptionOffers: [], subscriptions: [], subscriptionPayments: [] };
  }

  let db = load();
  ['bookings','payments','drivers','subscriptionOffers','subscriptions','subscriptionPayments'].forEach(k => { if (!Array.isArray(db[k])) db[k] = []; });
  if (Array.isArray(db.trips)) db.trips.forEach((x,i) => { if (!x.date) x.date = new Date().toISOString().slice(0,10); if (x.price == null) x.price = 100; if (x.seats == null) x.seats = 30; if (x.busId == null) x.busId = ''; if (x.driverName == null || x.driverName === 'سائق مساري') x.driverName = ''; if (x.driverId == null) x.driverId = '';  });
  db.buses.forEach(b => { if (!b.qrCode) b.qrCode = 'MASARI:BUS:' + b.id; });
  persist();
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    const s = seed(); persist(s); return s;
  }
  function persist(d = db) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { console.warn('Stockage indisponible', e); } }
  const uid = p => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  return {
    all: c => db[c].map(x => ({ ...x })),
    get: (c, id) => db[c].find(x => x.id === id),
    add(c, obj) { obj.id = obj.id || uid(c[0]); if(c==='buses') obj.qrCode='MASARI:BUS:'+obj.id; db[c].push(obj); persist(); return obj; },
    update(c, id, patch) { const o = db[c].find(x => x.id === id); if (o) { Object.assign(o, patch); persist(); } return o; },
    remove(c, id) {
      db[c] = db[c].filter(x => x.id !== id);
      if (c === 'stations') db.lines.forEach(l => { l.stationIds = l.stationIds.filter(s => s !== id); });
      if (c === 'lines') { db.trips = db.trips.filter(x => x.lineId !== id); db.buses.forEach(b => { if (b.lineId === id) b.lineId = ''; }); }
      persist();
    },
    reset() { db = seed(); persist(); }
  };
})();
