/* MASARI Gestion — CRUD complet */
const admin = Auth.guard('staff');
const isDriver = !!(admin && admin.role === 'driver');
const dlg = $('#dlg');
let currentView = 'dashboard', pickMap = null, viewMap = null;

const lineName = id => { const l = Store.get('lines', id); return l ? `${l.code} – ${nm(l)}` : t('no_line_assigned'); };
const lineOptions = (sel, withAll) =>
  `<option value="">${esc(t(withAll ? 'all' : 'no_line_assigned'))}</option>` +
  Store.all('lines').map(l => `<option value="${l.id}" ${l.id === sel ? 'selected' : ''}>${esc(l.code)} – ${esc(nm(l))}</option>`).join('');
const statusOptions = sel => ['running', 'stopped', 'out'].map(s => `<option value="${s}" ${s === sel ? 'selected' : ''}>${esc(t('st_' + s))}</option>`).join('');
function table(heads, rows) {
  if (!rows.length) return `<p class="note">${esc(t('no_data'))}</p>`;
  return `<div class="tablewrap"><table><thead><tr>${heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const actions = (kind, id) => `<span style="display:flex;gap:6px">
  <button class="btn ghost sm" data-act="edit" data-kind="${kind}" data-id="${id}">${esc(t('edit'))}</button>
  <button class="btn danger sm" data-act="del" data-kind="${kind}" data-id="${id}">${esc(t('delete'))}</button></span>`;

function openDialog(title, body, onSubmit, setup) {
  dlg.innerHTML = `<form method="dialog" id="dform"><h3>${esc(title)}</h3>${body}
    <div class="dlg-actions"><button type="button" class="btn ghost" id="dcancel">${esc(t('cancel'))}</button><button class="btn" type="submit">${esc(t('save'))}</button></div></form>`;
  $('#dcancel').onclick = () => dlg.close();
  $('#dform').onsubmit = e => {
    e.preventDefault();
    Promise.resolve(onSubmit(new FormData(e.target))).then(result => { if (result !== false) { dlg.close(); toast(t('saved')); show(currentView); } }).catch(err => { console.error(err); toast(t('save_failed')); });
  };
  dlg.showModal();
  if (setup) setTimeout(setup, 60);
}
dlg.addEventListener('close', () => { if (pickMap) { pickMap.remove(); pickMap = null; } });

const views = { dashboard, buses, drivers, lines, stations, trips, tickets, reports, users, subscriptions: () => Subs.renderAdmin($('#view')), subscribers: () => Subs.renderDriver($('#view'), admin) };
function drivers(){const rows=Store.all('drivers').map(d=>{const bus=Store.get('buses',d.busId)||{};return [esc(d.name),esc(d.phone||'—'),esc(d.email||'—'),esc(d.license||'—'),esc(bus.plate||t('no_bus_assigned')),actions('driver',d.id)];});$('#view').innerHTML=`<h2><span class="grow">${esc(t('drivers_accounts'))}</span><button class="btn" data-act="add" data-kind="driver">+ ${esc(t('add_driver'))}</button></h2>`+table([t('driver_name'),t('phone'),t('email'),t('license'),t('assigned_bus'),t('actions')],rows);}
function driverForm(id) {
  const d = id ? Store.get('drivers', id) : {name:'', phone:'', email:'', license:'', busId:''};
  const busOptions = Store.all('buses').map(b => {
    const assigned = Store.all('drivers').find(x => x.busId === b.id && x.id !== id);
    return '<option value="' + esc(b.id) + '" ' + (d.busId === b.id ? 'selected' : '') + (assigned ? 'disabled' : '') + '>' + esc(b.plate) + (assigned ? ' (' + esc(t('assigned_other')) + ')' : '') + '</option>';
  }).join('');
  const passwordField = id ? '' : '<label>' + esc(t('initial_password')) + '</label><input type="password" name="password" minlength="6" required>';
  const body = '<label>' + esc(t('driver_name')) + '</label><input name="name" required value="' + esc(d.name) + '">' +
    '<label>' + esc(t('phone')) + '</label><input name="phone" value="' + esc(d.phone || '') + '">' +
    '<label>' + esc(t('login_email')) + '</label><input type="email" name="email" required value="' + esc(d.email || '') + '">' + passwordField +
    '<label>' + esc(t('license')) + '</label><input name="license" value="' + esc(d.license || '') + '">' +
    '<label>' + esc(t('driven_bus')) + '</label><select name="busId"><option value="">' + esc(t('no_bus')) + '</option>' + busOptions + '</select>';
  openDialog(t(id ? 'edit_driver' : 'add_driver'), body, async fd => {
    const o = {name:fd.get('name').trim(), phone:fd.get('phone').trim(), email:fd.get('email').trim().toLowerCase(), license:fd.get('license').trim(), busId:fd.get('busId')};
    let userId = d.userId;
    if (!id) { const a = await Auth.createDriver(o.name, o.email, fd.get('password')); if (!a.ok) { toast(t('email_exists')); return false; } userId = a.user.id; }
    const previous = d.busId;
    if (id) Store.update('drivers', id, {...o, userId}); else Store.add('drivers', {...o, userId});
    if (previous && previous !== o.busId) { const oldBus = Store.get('buses', previous); if (oldBus) Store.update('buses', previous, {driverId:'', driverName:''}); Store.all('trips').filter(x => x.busId === previous && x.driverId === userId).forEach(x => Store.update('trips', x.id, {driverId:'', driverName:''})); }
    if (o.busId) { const other = Store.all('drivers').find(x => x.busId === o.busId && x.userId !== userId); if (other) Store.update('drivers', other.id, {busId:''}); Store.update('buses', o.busId, {driverId:userId, driverName:o.name}); Store.all('trips').filter(x => x.busId === o.busId).forEach(x => Store.update('trips', x.id, {driverId:userId, driverName:o.name})); }
  });
}
function driverTrips(){const assignedBuses=Store.all('buses').filter(b=>b.driverId===admin.id).map(b=>b.id);const mine=Store.all('trips').filter(x=>x.driverId===admin.id||assignedBuses.includes(x.busId));const cards=mine.map(x=>{const bus=Store.get('buses',x.busId)||{},line=Store.get('lines',x.lineId)||{},people=Store.all('bookings').filter(b=>b.tripId===x.id);const body=people.map(b=>{const pay=Store.all('payments').find(p=>p.bookingId===b.id)||{};return `<tr><td>${esc(b.passengerName||'—')}</td><td>${esc(b.ticketCode||'—')}</td><td>${t(pay.status==='paid'?'paid_status':'unpaid_status')}</td><td>${t(b.boarded?'boarded_short':'not_boarded_short')}</td></tr>`}).join('');return `<section class="card"><h3>${esc(line.code||'—')} · ${esc(x.date||'—')} · ${esc(x.departure||'—')}</h3><p>${esc(t('bus_label_admin'))}: ${esc(bus.plate||'—')} · ${esc(t('arrival'))}: ${esc(x.arrival||'—')}</p><p>${esc(t('driver_count'))}: ${people.length} · ${esc(t('boarded_count'))}: ${people.filter(b=>b.boarded).length}</p>${people.length?`<div class="tablewrap"><table><thead><tr><th>${esc(t('passenger'))}</th><th>${esc(t('ticket'))}</th><th>${esc(t('payment'))}</th><th>${esc(t('boarding'))}</th></tr></thead><tbody>${body}</tbody></table></div>`:`<p class="note">${esc(t('no_passengers'))}</p>`}</section>`}).join('');$('#view').innerHTML=`<h2>${esc(t('trip_passengers'))}</h2><p class="note">${esc(t('driver_trip_note'))}</p>`+(cards||`<p class="note">${esc(t('no_assigned_trips'))}</p>`);}
function driverDashboard(){driverTrips();}
function show(v) {
  if (viewMap) { viewMap.remove(); viewMap = null; }
  currentView = v;
  document.querySelectorAll('#side [data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  if(isDriver){ if(v==='tickets') tickets(true); else if(v==='subscribers') views.subscribers(); else driverTrips(); } else views[v]();
}

function dashboard() {
  const buses = Store.all('buses'), reps = Store.all('reports');
  const avg = reps.length ? (reps.reduce((a, r) => a + r.rating, 0) / reps.length).toFixed(1) : '—';
  const types = ['delay', 'crowding', 'service', 'other'].map(k => [k, reps.filter(r => r.type === k).length]);
  const maxT = Math.max(1, ...types.map(x => x[1]));
  const stat = ['running', 'stopped', 'out'].map(k => [k, buses.filter(b => b.status === k).length]);
  const maxS = Math.max(1, ...stat.map(x => x[1]));
  $('#view').innerHTML = `<h2>${esc(t('m_dashboard'))}</h2>
    <div class="kpis">
      <div class="kpi"><b>${buses.length}</b><span>${esc(t('k_buses'))}</span></div>
      <div class="kpi"><b>${Store.all('lines').length}</b><span>${esc(t('k_lines'))}</span></div>
      <div class="kpi"><b>${Store.all('stations').length}</b><span>${esc(t('k_stations'))}</span></div>
      <div class="kpi"><b>${reps.length}</b><span>${esc(t('k_reports'))}</span></div>
      <div class="kpi"><b>${avg}</b><span>${esc(t('k_rating'))}</span></div>
      <div class="kpi"><b>${Auth.users().length}</b><span>${esc(t('k_users'))}</span></div>
    </div>
    <div class="grid2">
      <div class="card"><h3>${esc(t('bus_status'))}</h3>${stat.map(([k, n]) => `<div class="bar"><span>${esc(t('st_' + k))}</span><i style="width:${n / maxS * 60}%"></i><b>${n}</b></div>`).join('')}</div>
      <div class="card"><h3>${esc(t('report_types'))}</h3>${types.map(([k, n]) => `<div class="bar"><span>${esc(t('type_' + k))}</span><i style="width:${n / maxT * 60}%"></i><b>${n}</b></div>`).join('')}</div>
    </div>`;
}

/* --- Bus --- */
function buses() {
  const rows = Store.all('buses').map(b => {const driver=Store.all('drivers').find(d=>d.userId===b.driverId)||{};return [esc(b.plate), esc(lineName(b.lineId)), `<span class="badge ${b.status}">${esc(t('st_' + b.status))}</span>`, esc(driver.name||b.driverName||t('no_driver')), actions('bus', b.id)];});
  $('#view').innerHTML = `<h2><span class="grow">${esc(t('m_buses'))}</span><button class="btn" data-act="add" data-kind="bus">+ ${esc(t('add'))}</button></h2>` +
    table([t('plate'), t('line'), t('status'), t('responsible_driver'), t('actions')], rows);
}
function busForm(id) {
  const b = id ? Store.get('buses', id) : { plate: '', lineId: '', status: 'running', driverId: '' };
  openDialog(t(id ? 'edit' : 'add') + ' – ' + t('m_buses'), `
    <label>${esc(t('plate'))}</label><input type="text" name="plate" required value="${esc(b.plate)}">
    <label>${esc(t('line'))}</label><select name="lineId">${lineOptions(b.lineId)}</select>
    <label>${esc(t('status'))}</label><select name="status">${statusOptions(b.status)}</select>`,
    fd => { const o = { plate: fd.get('plate').trim(), lineId: fd.get('lineId'), status: fd.get('status') };  if (!o.plate) return false; id ? Store.update('buses', id, o) : Store.add('buses', o); });
}

/* --- Stations (avec carte : clic = nouvelle station) --- */
function stations() {
  const rows = Store.all('stations').map(s => [esc(nm(s)), `<span dir="ltr">${(+s.lat).toFixed(5)}, ${(+s.lng).toFixed(5)}</span>`, actions('station', s.id)]);
  $('#view').innerHTML = `<h2><span class="grow">${esc(t('m_stations'))}</span>
    <label class="btn ghost" style="margin:0;cursor:pointer">${esc(t('import_kml'))}<input type="file" id="kml" accept=".kml,.xml" hidden></label>
    <button class="btn" data-act="add" data-kind="station">+ ${esc(t('add'))}</button></h2>
    <p class="note" style="margin-top:-8px">${esc(t('click_add'))}</p><div id="adminMap"></div>` +
    table([t('station_name'), 'GPS', t('actions')], rows);
  $('#kml').onchange = e => e.target.files[0] && importKml(e.target.files[0]);
  viewMap = MapKit.create('adminMap', [36.385, 6.642], 13);
  const sts = Store.all('stations');
  sts.forEach(s => L.circleMarker([s.lat, s.lng], { radius: 8, color: '#0A2A66', weight: 3, fillColor: '#fff', fillOpacity: 1 }).bindTooltip(nm(s)).addTo(viewMap));
  if (sts.length) viewMap.fitBounds(L.latLngBounds(sts.map(s => [s.lat, s.lng])), { padding: [40, 40] });
  viewMap.on('click', e => stationForm(null, e.latlng));
}
function stationForm(id, preset) {
  const s = id ? Store.get('stations', id) : { nameAr: '', nameFr: '', lat: preset ? preset.lat : 36.385, lng: preset ? preset.lng : 6.642 };
  openDialog(t(id ? 'edit' : 'add') + ' – ' + t('m_stations'), `
    <label>${esc(t('name_ar'))}</label><input type="text" name="nameAr" required value="${esc(s.nameAr)}">
    <label>${esc(t('name_fr'))}</label><input type="text" name="nameFr" value="${esc(s.nameFr)}">
    <div class="row"><div><label>${esc(t('lat'))}</label><input type="number" step="any" name="lat" id="lat" required value="${(+s.lat).toFixed(6)}" dir="ltr"></div>
    <div><label>${esc(t('lng'))}</label><input type="number" step="any" name="lng" id="lng" required value="${(+s.lng).toFixed(6)}" dir="ltr"></div></div>
    <p class="note" style="margin:8px 0 0">${esc(t('pick_map'))}</p><div id="pickmap"></div>`,
    fd => {
      const lat = parseFloat(fd.get('lat')), lng = parseFloat(fd.get('lng')), n = fd.get('nameAr').trim();
      if (isNaN(lat) || isNaN(lng) || !n) return false;
      const o = { nameAr: n, nameFr: fd.get('nameFr').trim() || n, lat, lng };
      id ? Store.update('stations', id, o) : Store.add('stations', o);
    },
    () => {
      pickMap = MapKit.create('pickmap', [s.lat, s.lng], 16);
      const mk = L.marker([s.lat, s.lng], { draggable: true }).addTo(pickMap);
      const set = (la, ln) => { $('#lat').value = (+la).toFixed(6); $('#lng').value = (+ln).toFixed(6); };
      pickMap.on('click', e => { mk.setLatLng(e.latlng); set(e.latlng.lat, e.latlng.lng); });
      mk.on('dragend', () => { const p = mk.getLatLng(); set(p.lat, p.lng); });
      ['lat', 'lng'].forEach(i => $('#' + i).addEventListener('change', () => {
        const la = parseFloat($('#lat').value), ln = parseFloat($('#lng').value);
        if (!isNaN(la) && !isNaN(ln)) { mk.setLatLng([la, ln]); pickMap.panTo([la, ln]); }
      }));
    });
}
function importKml(file) {
  const r = new FileReader();
  r.onload = () => {
    const doc = new DOMParser().parseFromString(r.result, 'text/xml'); let n = 0;
    [...doc.getElementsByTagName('Placemark')].forEach(p => {
      if (!p.getElementsByTagName('Point').length) return;
      const c = p.getElementsByTagName('coordinates')[0]; if (!c) return;
      const [lng, lat] = c.textContent.trim().split(/\s+/)[0].split(',').map(parseFloat);
      if (isNaN(lat) || isNaN(lng)) return;
      const e = p.getElementsByTagName('name')[0], name = e ? e.textContent.trim() : t('name_not_translated');
      Store.add('stations', { nameAr: name, nameFr: name, lat, lng }); n++;
    });
    toast(`${n} ${t('imported')}`); stations();
  };
  r.readAsText(file);
}

/* --- Lignes --- */
function lines() {
  const rows = Store.all('lines').map(l => [`<span class="code">${esc(l.code)}</span>`, esc(nm(l)), `${l.stationIds.length} ${esc(t('stops'))}`, actions('line', l.id)]);
  $('#view').innerHTML = `<h2><span class="grow">${esc(t('m_lines'))}</span><button class="btn" data-act="add" data-kind="line">+ ${esc(t('add'))}</button></h2>` +
    table([t('code'), t('name_ar') + ' / ' + t('name_fr'), t('stations'), t('actions')], rows);
}
function lineForm(id) {
  const l = id ? Store.get('lines', id) : { code: '', nameAr: '', nameFr: '', stationIds: [] };
  const order = l.stationIds.slice(), sts = Store.all('stations');
  openDialog(t(id ? 'edit' : 'add') + ' – ' + t('m_lines'), `
    <div class="row"><div><label>${esc(t('code'))}</label><input type="text" name="code" required value="${esc(l.code)}"></div><div></div></div>
    <label>${esc(t('name_ar'))}</label><input type="text" name="nameAr" required value="${esc(l.nameAr)}">
    <label>${esc(t('name_fr'))}</label><input type="text" name="nameFr" value="${esc(l.nameFr)}">
    <label>${esc(t('line_stations'))}</label>
    <div class="row"><select id="addSel">${sts.map(s => `<option value="${s.id}">${esc(nm(s))}</option>`).join('')}</select>
    <button type="button" class="btn ghost" id="addSt" style="flex:none">${esc(t('add_station'))}</button></div>
    <ol class="ord" id="ord"></ol>`,
    fd => {
      if (order.length < 2) { toast(t('need_two')); return false; }
      const o = { code: fd.get('code').trim(), nameAr: fd.get('nameAr').trim(), nameFr: fd.get('nameFr').trim() || fd.get('nameAr').trim(), stationIds: order };
      id ? Store.update('lines', id, o) : Store.add('lines', o);
    },
    () => {
      const ol = $('#ord');
      const draw = () => { ol.innerHTML = order.map((sid, i) => `<li><span class="n">${i + 1}</span><em>${esc(nm(Store.get('stations', sid)))}</em>
        <button type="button" class="btn ghost sm" data-m="up" data-i="${i}">↑</button><button type="button" class="btn ghost sm" data-m="down" data-i="${i}">↓</button>
        <button type="button" class="btn danger sm" data-m="rm" data-i="${i}">✕</button></li>`).join(''); };
      draw();
      $('#addSt').onclick = () => { if ($('#addSel').value) { order.push($('#addSel').value); draw(); } };
      ol.onclick = e => {
        const b = e.target.closest('[data-m]'); if (!b) return;
        const i = +b.dataset.i;
        if (b.dataset.m === 'rm') order.splice(i, 1);
        if (b.dataset.m === 'up' && i > 0) [order[i - 1], order[i]] = [order[i], order[i - 1]];
        if (b.dataset.m === 'down' && i < order.length - 1) [order[i + 1], order[i]] = [order[i], order[i + 1]];
        draw();
      };
    });
}

/* --- Horaires --- */
let tripFilter = '';
function trips() {
  const list = Store.all('trips').filter(x => !tripFilter || x.lineId === tripFilter).sort((a, b) => (a.lineId + a.direction + a.departure).localeCompare(b.lineId + b.direction + b.departure));
  const rows = list.map(x => [esc(lineName(x.lineId)), esc(t(x.direction)), esc(x.date || '—'), esc(x.departure), esc(x.arrival), esc((Store.get('buses',x.busId)||{}).plate || '—'), esc(x.driverName || t('no_driver')), esc(String(x.price ?? 100) + ' '+t('currency_unit')), actions('trip', x.id)]);
  $('#view').innerHTML = `<h2><span class="grow">${esc(t('m_trips'))}</span><button class="btn" data-act="add" data-kind="trip">+ ${esc(t('add'))}</button></h2>
    <div class="filters"><div><label>${esc(t('filter_line'))}</label><select id="tf">${lineOptions(tripFilter, true)}</select></div></div>` +
    table([t('line'), t('direction'), t('date'), t('departure'), t('arrival'), t('bus_label_admin'), t('driver'), t('price'), t('actions')], rows);
  $('#tf').onchange = e => { tripFilter = e.target.value; trips(); };
}
function tripForm(id) {
  const x = id ? Store.get('trips', id) : { lineId: tripFilter || (Store.all('lines')[0] || {}).id || '', direction: 'outbound', departure: '07:00', arrival: '07:30', date: new Date().toISOString().slice(0,10), busId: (Store.all('buses')[0]||{}).id || '', driverName: '', price: 100, seats: 30 };
  openDialog(t(id ? 'edit' : 'add') + ' – ' + t('m_trips'), `
    <label>${esc(t('line'))}</label><select name="lineId" required>${Store.all('lines').map(l => `<option value="${l.id}" ${l.id === x.lineId ? 'selected' : ''}>${esc(l.code)} – ${esc(nm(l))}</option>`).join('')}</select>
    <label>${esc(t('direction'))}</label><select name="direction">
      <option value="outbound" ${x.direction === 'outbound' ? 'selected' : ''}>${esc(t('outbound'))}</option>
      <option value="inbound" ${x.direction === 'inbound' ? 'selected' : ''}>${esc(t('inbound'))}</option></select>
    <div class="row"><div><label>${esc(t('departure'))}</label><input type="time" name="departure" required value="${x.departure}"></div>
    <div><label>${esc(t('arrival'))}</label><input type="time" name="arrival" required value="${x.arrival}"></div></div>
    <label>${esc(t('trip_date'))}</label><input type="date" name="date" required value="${x.date || new Date().toISOString().slice(0,10)}">
    <label>${esc(t('bus_label_admin'))}</label><select name="busId">${Store.all('buses').map(b=>`<option value="${b.id}" ${b.id===x.busId?'selected':''}>${esc(b.plate)}</option>`).join('')}</select>
    <p class="note">${esc(t('auto_driver_note'))}</p>
    <div class="row"><div><label>${esc(t('price_dzd'))}</label><input type="number" min="0" name="price" value="${x.price ?? 100}"></div><div><label>${esc(t('seat_count'))}</label><input type="number" min="1" name="seats" value="${x.seats ?? 30}"></div></div>`,
    fd => {
      const o = { lineId: fd.get('lineId'), direction: fd.get('direction'), departure: fd.get('departure'), arrival: fd.get('arrival'), date: fd.get('date'), busId: fd.get('busId'), driverId: ((Store.get('buses',fd.get('busId'))||{}).driverId||''), driverName: ((Store.get('buses',fd.get('busId'))||{}).driverName||''), price: Number(fd.get('price')||0), seats: Number(fd.get('seats')||30) };
      if (!o.lineId || !o.departure || !o.arrival) { toast(t('required')); return false; }
      id ? Store.update('trips', id, o) : Store.add('trips', o);
    });
}

/* --- Registre des tickets et paiements : consultation seulement --- */
function tickets(readOnlyDriver=false) {
  const allowed=readOnlyDriver?Store.all('trips').filter(x=>x.driverId===admin.id).map(x=>x.id):null;
  const list = Store.all('bookings').filter(b=>!allowed||allowed.includes(b.tripId)).slice().sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''));
  const rows = list.map(b => {
    const trip = Store.get('trips', b.tripId) || {}, line = Store.get('lines', trip.lineId) || {}, bus = Store.get('buses', trip.busId) || {};
    const payment = Store.all('payments').find(p=>p.bookingId===b.id) || {};
    return [esc(b.passengerName||'—'), esc(b.ticketCode||'—'), esc(line.code||'—'), esc(trip.date||'—'), esc(trip.departure||'—'), esc(bus.plate||'—'), esc(payment.method ? (payment.method === 'BaridiMob' ? t('baridi_mob') : t('edahabia')) : '—'), esc(t(payment.status==='paid'?'paid_status':'unpaid_status')), `<span class="badge ${b.boarded?'running':'stopped'}">${t(b.boarded?'boarded_short':'not_boarded_short')}</span>`];
  });
  $('#view').innerHTML = `<h2>${esc(t('ticket_register'))}</h2><p class="note">${esc(t('view_only_note'))}</p>` + table([t('passenger'),t('ticket_number'),t('line'),t('date'),t('departure'),t('bus_label_admin'),t('payment_method'),t('payment_status'),t('boarding_state')],rows);
}

/* --- Réclamations --- */
let repFilter = { type: '', line: '' };
function reports() {
  const all = Store.all('reports').sort((a, b) => b.date.localeCompare(a.date));
  const list = all.filter(r => (!repFilter.type || r.type === repFilter.type) && (!repFilter.line || r.lineId === repFilter.line));
  const rows = list.map(r => [esc(new Date(r.date).toLocaleString(I18n.lang === 'ar' ? 'ar-DZ' : 'fr-FR')), esc(r.userName || '—'), esc(t('type_' + r.type)), esc(lineName(r.lineId)),
    '<span style="color:#F5A623">' + '★'.repeat(r.rating) + '</span><span style="color:#C9D6EC">' + '★'.repeat(5 - r.rating) + '</span>',
    esc(r.message || '—'), r.driverRating ? ('★'.repeat(r.driverRating)+'☆'.repeat(5-r.driverRating)) : '—', `<button class="btn danger sm" data-act="del" data-kind="report" data-id="${r.id}">${esc(t('delete'))}</button>`]);
  $('#view').innerHTML = `<h2>${esc(t('m_reports'))}</h2>
    <div class="filters">
      <div><label>${esc(t('filter_type'))}</label><select id="rt"><option value="">${esc(t('all'))}</option>${['delay', 'crowding', 'service', 'other'].map(k => `<option value="${k}" ${repFilter.type === k ? 'selected' : ''}>${esc(t('type_' + k))}</option>`).join('')}</select></div>
      <div><label>${esc(t('filter_line'))}</label><select id="rl">${lineOptions(repFilter.line, true)}</select></div>
    </div>` + table([t('date'), t('author'), t('type'), t('line'), t('trip_rating'), t('message'), t('driver_rating'), t('actions')], rows);
  $('#rt').onchange = e => { repFilter.type = e.target.value; reports(); };
  $('#rl').onchange = e => { repFilter.line = e.target.value; reports(); };
}

/* --- Utilisateurs --- */
function users() {
  const rows = Auth.users().map(u => [esc(u.name), `<span dir="ltr">${esc(u.email)}</span>`, esc(new Date(u.created).toLocaleDateString(I18n.lang === 'ar' ? 'ar-DZ' : 'fr-FR')),
    `<button class="btn danger sm" data-act="del" data-kind="user" data-id="${u.id}">${esc(t('delete'))}</button>`]);
  $('#view').innerHTML = `<h2>${esc(t('m_users'))}</h2>` + table([t('name'), t('email'), t('created'), t('actions')], rows);
}

/* ---------- Événements globaux ---------- */
const forms = { bus: busForm, driver: driverForm, station: stationForm, line: lineForm, trip: tripForm };
const colls = { bus: 'buses', driver: 'drivers', station: 'stations', line: 'lines', trip: 'trips', report: 'reports' };
document.addEventListener('click', e => {
  if (e.target.closest('[data-sub-action]')) { Subs.handleAdminAction(e.target.closest('[data-sub-action]'), () => show(currentView)); return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  const { act, kind, id } = b.dataset;
  if ((act === 'add' || act === 'edit') && !isDriver) forms[kind](id);
  if (act === 'del' && !isDriver && confirm(t('confirm_del'))) {
    kind === 'user' ? Auth.removeUser(id) : Store.remove(colls[kind], id);
    toast(t('deleted')); show(currentView);
  }
});
document.addEventListener('DOMContentLoaded', () => {
  if (!admin) return;
  I18n.apply();
  $('#uname').textContent = (admin.email === 'admin@masari.dz' && admin.name === 'Administrateur') ? t('role_admin') : admin.name; $('#av').textContent = (admin.name || '?').trim().charAt(0).toUpperCase();
  if(isDriver){document.querySelectorAll('#side [data-v]').forEach(b=>{if(!['trips','tickets','subscribers'].includes(b.dataset.v))b.remove();});document.querySelectorAll('#side [data-v=trips]').forEach(b=>b.textContent=t('trip_passengers'));document.querySelectorAll('#side [data-v=subscribers]').forEach(b=>b.hidden=false);document.querySelectorAll('#side #resetBtn').forEach(b=>b.remove());}
  $('#side').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) show(b.dataset.v); });
  $('#resetBtn').addEventListener('click', () => { if (confirm(t('reset_confirm'))) { Store.reset(); show(currentView); } });
  $('#logout').addEventListener('click', () => Auth.logout());
  show(isDriver?'trips':'dashboard'); I18n.onChange(() => show(currentView));
});
