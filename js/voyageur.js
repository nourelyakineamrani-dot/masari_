/* MASARI Voyageur */
const me = Auth.guard('any');
let map, stationLayer, routeLayer, meMarker, current = null, routeToken = 0;

/* ---------- Carte ---------- */
const fitOpts = () => innerWidth > 860
  ? { paddingTopLeft: [470, 80], paddingBottomRight: [80, 80] }
  : { paddingTopLeft: [40, 80], paddingBottomRight: [40, Math.round(innerHeight * 0.55)] };
function stationPopup(s) {
  const lines = Store.all('lines').filter(l => l.stationIds.includes(s.id)).map(l => esc(l.code)).join(' · ');
  return `<b>${esc(nm(s))}</b><br><small>${esc(t('line'))}: ${lines || '—'}</small><br><small dir="ltr">${s.lat.toFixed(5)}, ${s.lng.toFixed(5)}</small>`;
}
function drawStations(highlightIds) {
  stationLayer.clearLayers();
  const hl = highlightIds ? new Set(highlightIds) : null;
  Store.all('stations').forEach(s => {
    const on = !hl || hl.has(s.id);
    L.circleMarker([s.lat, s.lng], { radius: on ? 8 : 5, color: '#0A2A66', weight: 3, fillColor: on ? '#fff' : '#9DB6E0', fillOpacity: 1 })
      .bindPopup(stationPopup(s)).bindTooltip(nm(s)).addTo(stationLayer);
  });
}
/* Dessine le trajet : d'abord une ligne directe, puis le vrai tracé routier (OSRM). */
async function showRoute(ids, onInfo) {
  const token = ++routeToken;
  routeLayer.clearLayers();
  const pts = ids.map(id => Store.get('stations', id)).filter(Boolean);
  if (pts.length < 2) return;
  const ll = pts.map(s => [s.lat, s.lng]);
  const icon = c => L.divIcon({ className: '', html: `<div class="pin ${c}"></div>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28] });
  L.marker(ll[0], { icon: icon('start') }).bindPopup(`<b>${esc(t('start'))}</b><br>${esc(nm(pts[0]))}`).addTo(routeLayer);
  L.marker(ll[ll.length - 1], { icon: icon('end') }).bindPopup(`<b>${esc(t('end'))}</b><br>${esc(nm(pts[pts.length - 1]))}`).addTo(routeLayer);
  const temp = L.polyline(ll, { color: '#1F6BF0', weight: 4, opacity: .6, dashArray: '2 9' }).addTo(routeLayer);
  map.fitBounds(L.latLngBounds(ll), fitOpts());
  const r = await MapKit.road(pts);
  if (token !== routeToken) return;
  routeLayer.removeLayer(temp);
  L.polyline(r.coords, { color: '#fff', weight: 9, opacity: .95 }).addTo(routeLayer).bringToBack();
  L.polyline(r.coords, { color: '#1F6BF0', weight: 5, opacity: 1, lineCap: 'round' }).addTo(routeLayer);
  map.fitBounds(L.latLngBounds(r.coords), fitOpts());
  if (onInfo) onInfo(r);
}

/* ---------- Recherche ---------- */
function fillSelects() {
  const keep = { from: $('#from').value, to: $('#to').value };
  const opts = `<option value="">${esc(t('choose'))}</option>` + Store.all('stations').map(s => `<option value="${s.id}">${esc(nm(s))}</option>`).join('');
  $('#from').innerHTML = opts; $('#to').innerHTML = opts;
  $('#from').value = keep.from; $('#to').value = keep.to;
  $('#fbLine').innerHTML = Store.all('lines').map(l => `<option value="${l.id}">${esc(l.code)} – ${esc(nm(l))}</option>`).join('');
}
function dirLabel(line, dir) {
  const first = Store.get('stations', line.stationIds[0]), last = Store.get('stations', line.stationIds[line.stationIds.length - 1]);
  const [a, b] = dir === 'outbound' ? [first, last] : [last, first];
  return `${nm(a)} ${I18n.lang === 'ar' ? '←' : '→'} ${nm(b)}`;
}
function tripChips(lineId, dir) {
  const list = Store.all('trips').filter(x => x.lineId === lineId && x.direction === dir).sort((a, b) => ((a.date||'')+(a.departure||'')).localeCompare((b.date||'')+(b.departure||'')));
  if (!list.length) return `<p class="note">${esc(t('no_trips'))}</p>`;
  return `<div class="chips">` + list.map(x => `<span class="chip">${esc(x.date||'—')} · ${esc(x.departure)}</span>`).join('') + `</div>`;
}

function search() {
  const from = $('#from').value, to = $('#to').value, msg = $('#msg'), box = $('#results');
  msg.innerHTML = ''; box.innerHTML = '';
  if (!from || !to || from === to) { msg.innerHTML = `<div class="msg">${esc(t('pick_two'))}</div>`; return; }
  const today = new Date().toISOString().slice(0,10), found = [];
  Store.all('lines').forEach(l => {
    const a = l.stationIds.indexOf(from), b = l.stationIds.indexOf(to);
    if (a > -1 && b > -1) found.push({ line:l, dir:a < b ? 'outbound':'inbound', stops:a < b ? l.stationIds.slice(a,b+1) : l.stationIds.slice(b,a+1).reverse() });
  });
  current = {from,to};
  if (!found.length) { msg.innerHTML=`<div class="msg">${esc(t('no_line'))}</div>`;routeToken++;routeLayer.clearLayers();drawStations();return; }
  const routeTrips = [];
  box.innerHTML = found.map((r,i)=>{
    const options = Store.all('trips').filter(x=>{const bus=Store.get('buses',x.busId)||{};return x.lineId===r.line.id&&x.direction===r.dir&&(x.date||today)>=today&&bus.status!=='stopped'&&bus.status!=='out';})
      .sort((a,b)=>((a.date||'')+(a.departure||'')).localeCompare((b.date||'')+(b.departure||'')));
    const tripsHtml = options.length ? options.map(x=>{
      const bus=Store.get('buses',x.busId)||{}, taken=Store.all('bookings').filter(b=>b.tripId===x.id).length;
      const [dh,dm]=(x.departure||'00:00').split(':').map(Number),[ah,am]=(x.arrival||'00:00').split(':').map(Number);
      let duration=((ah*60+am)-(dh*60+dm)+1440)%1440;
      const available=Math.max(0,(x.seats||30)-taken);
      routeTrips.push(x.id);
      return `<div class="result" style="margin-top:10px"><div class="head"><b>${esc(x.date||'—')} · ${esc(x.departure||'—')} ← ${esc(x.arrival||'—')}</b><span class="code">${esc(String(x.price??100))} ${esc(t('currency_unit'))}</span></div><div class="body"><div class="facts"><div class="fact"><b>${esc(x.departure||'—')}</b><span>${esc(t('departure_label'))}</span></div><div class="fact"><b>${esc(x.arrival||'—')}</b><span>${esc(t('arrival_label'))}</span></div><div class="fact"><b>${duration} ${esc(t('minute'))}</b><span>${esc(t('scheduled_duration'))}</span></div></div><p class="meta">🚌 ${esc(t('bus_label'))}: ${esc(bus.plate||(t('undefined_bus')))} · ${esc(t('available_seats'))}: ${available}/${x.seats||30}</p><button class="btn block" data-buy="${x.id}" ${available===0?'disabled':''}>${available===0?t('full_seats'):t('pay_trip')}</button></div></div>`;
    }).join('') : `<p class="note">${esc(t('no_scheduled_trips'))}</p>`;
    return `<div class="result"><div class="head"><span class="code">${esc(r.line.code)}</span><b>${esc(nm(r.line))}</b></div><div class="body"><p class="meta">${esc(dirLabel(r.line,r.dir))}</p><div class="facts"><div class="fact"><b>${r.stops.length}</b><span>${esc(t('stations'))}</span></div><div class="fact"><b id="km${i}">—</b><span>${esc(t('route_distance'))}</span></div><div class="fact"><b id="mn${i}">—</b><span>${esc(t('route_duration'))}</span></div></div><div class="note" id="rt${i}">${esc(t('calculating_route'))}</div><b>${esc(t('stations_on_route'))}</b><ol class="stops">${r.stops.map((id,k)=>`<li class="${k===0?'start':k===r.stops.length-1?'end':''}">${esc(nm(Store.get('stations',id)))}</li>`).join('')}</ol><h4>${esc(t('available_trips'))}</h4>${tripsHtml}</div></div>`;
  }).join('');
  drawStations(found[0].stops);
  showRoute(found[0].stops, r=>{if($('#km0')){$('#km0').textContent=r.road?r.km.toFixed(1)+' '+t('km'):'—';$('#mn0').textContent=r.road?Math.max(1,Math.round(r.min))+' '+t('min'):'—';$('#rt0').textContent=r.road?'':t('route_fallback');}});
  found.slice(1).forEach((r,j)=>MapKit.road(r.stops.map(id=>Store.get('stations',id)).filter(Boolean)).then(routing=>{const i=j+1;if($('#km'+i)){$('#km'+i).textContent=routing.road?routing.km.toFixed(1)+' '+t('km'):'—';$('#mn'+i).textContent=routing.road?Math.max(1,Math.round(routing.min))+' '+t('min'):'—';$('#rt'+i).textContent=routing.road?'':t('route_fallback');}}));
}

/* ---------- Lignes et horaires ---------- */
let activePaymentContext = null;
function buyTrip(tripId) {
  const trip=Store.get('trips',tripId); if(!trip)return;
  const existing=Store.all('bookings').find(b=>b.tripId===tripId&&b.userId===me.id);
  if(existing){toast(t('no_existing_ticket'));showPassengerTab('tickets');renderTickets();return;}
  const count=Store.all('bookings').filter(b=>b.tripId===tripId).length;
  if(count>=(trip.seats||30))return toast(t('seats_full'));
  const booking=Store.add('bookings',{userId:me.id,passengerName:me.name,tripId,ticketCode:'MAS-'+Date.now().toString(36).toUpperCase(),createdAt:new Date().toISOString(),boarded:false,status:'awaiting_payment'});
  const payment=Store.add('payments',{bookingId:booking.id,userId:me.id,amount:Number(trip.price||100),method:'',status:'pending',createdAt:new Date().toISOString()});
  showPaymentForm(payment.id,booking.id);
}
function showPaymentForm(paymentId,bookingId){
 activePaymentContext = { paymentId, bookingId };
 const p=Store.all('payments').find(x=>x.id===paymentId);if(!p)return;
 $('#results').innerHTML=`<div class="card"><h3>${esc(t('pay_trip'))}</h3><p>${esc(t('amount_due'))}: <b>${p.amount} ${esc(t('currency_unit'))}</b></p><label>${esc(t('payment_method'))}</label><select id="payMethod"><option value="BaridiMob">${esc(t('baridi_mob'))}</option><option value="Edahabia">${esc(t('edahabia'))}</option></select><div id="payFields"></div><p class="note">${esc(t('demo_warning'))}</p><button class="btn block" id="confirmPay">${esc(t('confirm_demo'))}</button><button class="btn ghost block" id="cancelPay">${esc(t('back_trips'))}</button></div>`;
 const renderPayFields=()=>{$('#payFields').innerHTML=$('#payMethod').value==='Edahabia'?`<label>${esc(t('demo_card'))}</label><input id="cardNumber" inputmode="numeric" maxlength="19" autocomplete="off" placeholder="0000 0000 0000 0000"><label>${esc(t('expiry'))}</label><input id="cardExpiry" inputmode="numeric" maxlength="5" placeholder="MM/YY"><label>${esc(t('demo_cvv'))}</label><input id="cardCvv" type="password" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="***">`:`<p class="note">${esc(t('baridi_instruction'))}</p><label>${esc(t('baridi_reference'))}</label><input id="baridiReference" dir="ltr" autocomplete="off" placeholder="REF-000000"><label>${esc(t('baridi_code'))}</label><input id="baridiCode" type="password" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="••••••">`;};
 renderPayFields();$('#payMethod').onchange=renderPayFields;
 $('#confirmPay').onclick=()=>{let details={};if($('#payMethod').value==='Edahabia'){const number=$('#cardNumber').value.replace(/\s/g,'');if(number.length<16||!/^\d{2}\/\d{2}$/.test($('#cardExpiry').value.trim())||$('#cardCvv').value.length!==3){toast(t('fill_demo'));return;}details={method:'Edahabia'};}else{const ref=$('#baridiReference').value.trim(),code=$('#baridiCode').value.trim();if(ref.length<5||code.length<4){toast(t('fill_demo'));return;}details={method:'BaridiMob',transactionReference:ref};}Store.update('payments',paymentId,{...details,status:'paid',paidAt:new Date().toISOString(),demo:true});activePaymentContext=null;toast(t('demo_paid'));showPassengerTab('tickets');renderTickets();};
 $('#cancelPay').onclick=()=>{activePaymentContext=null;Store.remove('payments',paymentId);Store.remove('bookings',bookingId);if(current){$('#from').value=current.from;$('#to').value=current.to;search();}};
}

function showPassengerTab(name){
  document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.tab===name));
  document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.id==='pane-'+name));
}
function renderTickets(){
 const v=$('#ticketsView');if(!v)return;
 const mine=Store.all('bookings').filter(b=>b.userId===me.id).sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''));
 v.innerHTML=`<h3>${esc(t('tickets_title'))}</h3><p class="note">${esc(t('ticket_scan_note'))}</p><div class="card"><h3>${esc(t('scan_bus_qr'))}</h3><video id="qrVideo" playsinline style="width:100%;max-height:220px;background:#101828;border-radius:12px;display:none"></video><div class="row"><button class="btn" id="startScan">${esc(t('open_camera'))}</button><button class="btn ghost" id="stopScan">${esc(t('stop_scan'))}</button></div><label>${esc(t('or_enter_code'))}</label><input id="busQrInput" placeholder="${esc(t('bus_code_ph'))}" dir="ltr"><button class="btn block" id="useBusCode">${esc(t('confirm_boarding'))}</button><div id="scanMsg" class="note"></div></div>
 ${mine.length?mine.map(b=>{const tr=Store.get('trips',b.tripId)||{},ln=Store.get('lines',tr.lineId)||{},bus=Store.get('buses',tr.busId)||{},pay=Store.all('payments').find(p=>p.bookingId===b.id)||{};return `<div class="card"><div class="head"><b>${esc(t('ticket'))} ${esc(b.ticketCode)}</b><span class="badge ${pay.status==='paid'?'running':'stopped'}">${esc(pay.status==='paid'?t('paid'):t('awaiting_payment'))}</span></div><p>${esc(ln.code||'—')} · ${esc(tr.date||'—')} · ${esc(tr.departure||'—')}</p><p>${esc(t('bus'))}: ${esc(bus.plate||'—')} · ${esc(t('driver'))}: ${esc(tr.driverName||t('no_driver'))} · ${esc(t('price'))}: ${esc(String(pay.amount??tr.price??0))} ${esc(t('currency_unit'))}</p><p class="note">${esc(t('boarding_status'))}: ${esc(b.boarded?t('boarded'):t('not_boarded'))}</p></div>`}).join(''):`<p class="note">${esc(t('no_tickets'))}</p>`}`;
 $('#useBusCode').onclick=()=>processBusQR($('#busQrInput').value.trim());$('#startScan').onclick=startQRScanner;$('#stopScan').onclick=stopQRScanner;
}
let qrStream=null, qrTimer=null;
function processBusQR(value){
 const busId=value.replace(/^MASARI:BUS:/i,'').trim();const bus=Store.get('buses',busId);if(!bus){$('#scanMsg').textContent=t('unknown_bus_qr');return;}
 const today=new Date().toISOString().slice(0,10),time=new Date().toTimeString().slice(0,5);
 const nowMin=Number(time.slice(0,2))*60+Number(time.slice(3,5));const toMin=v=>Number((v||'00:00').slice(0,2))*60+Number((v||'00:00').slice(3,5));
 const trips=Store.all('trips').filter(t=>t.busId===busId&&t.date===today).sort((a,b)=>Math.abs(toMin(a.departure)-nowMin)-Math.abs(toMin(b.departure)-nowMin));
 const active=trips.find(t=>toMin(t.departure)<=nowMin&&toMin(t.arrival)>=nowMin)||trips.find(t=>toMin(t.departure)>=nowMin&&toMin(t.departure)-nowMin<=120); 
 if(!active){$('#scanMsg').textContent=t('no_today_trip');return;}
 const booking=Store.all('bookings').find(b=>b.tripId===active.id&&b.userId===me.id);if(!booking){$('#scanMsg').textContent=t('no_ticket_trip');return;}
 const payment=Store.all('payments').find(p=>p.bookingId===booking.id);if(!payment||payment.status!=='paid'){$('#scanMsg').textContent=t('pay_before_board');return;}
 Store.update('bookings',booking.id,{boarded:true,boardedAt:new Date().toISOString(),boardedBusId:busId});toast(t('boarded_ok'));renderTickets();
}
async function startQRScanner(){
  const video=$('#qrVideo');
  if(!('BarcodeDetector' in window)){ $('#scanMsg').textContent=t('browser_qr_unsupported');return; }
  try{qrStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});video.srcObject=qrStream;video.style.display='block';await video.play();const detector=new BarcodeDetector({formats:['qr_code']});
    const scan=async()=>{if(!qrStream)return;try{const codes=await detector.detect(video);if(codes.length){stopQRScanner();processBusQR(codes[0].rawValue);return;}}catch(e){}qrTimer=requestAnimationFrame(scan);};scan();
  }catch(e){$('#scanMsg').textContent=t('camera_failed');}
}
function stopQRScanner(){if(qrTimer)cancelAnimationFrame(qrTimer);qrTimer=null;if(qrStream){qrStream.getTracks().forEach(t=>t.stop());qrStream=null;}const v=$('#qrVideo');if(v){v.pause();v.srcObject=null;v.style.display='none';}}

/* ---------- Avis ---------- */
function bindFeedback() {
  $('#fbForm').addEventListener('submit', e => {
    e.preventDefault();
    const rate = document.querySelector('input[name=rate]:checked');
    const driverRate = document.querySelector('input[name=driverRate]:checked');
    if (!rate || !driverRate) return toast(t('feedback_rate_both'));
    Store.add('reports', { type: $('#fbType').value, lineId: $('#fbLine').value, rating: +rate.value, tripRating: +rate.value, driverRating: +driverRate.value, message: $('#fbMsg').value.trim(), date: new Date().toISOString(), userId: me.id, userName: me.name });
    e.target.reset(); toast(t('fb_thanks'));
  });
}

/* ---------- Géolocalisation ---------- */
function locate() {
  if (!navigator.geolocation) return toast(t('locate_fail'));
  navigator.geolocation.getCurrentPosition(p => {
    const ll = [p.coords.latitude, p.coords.longitude];
    if (meMarker) map.removeLayer(meMarker);
    meMarker = L.marker(ll, { icon: L.divIcon({ className: '', html: '<div class="me"></div>', iconSize: [16, 16] }) }).addTo(map);
    map.setView(ll, 15);
  }, () => toast(t('locate_fail')), { enableHighAccuracy: true, timeout: 8000 });
}

function bind() {
  document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === 'pane-' + b.dataset.tab));
  }));
  $('#go').addEventListener('click', search);
  $('#swap').addEventListener('click', () => { const f = $('#from').value; $('#from').value = $('#to').value; $('#to').value = f; });
  $('#results').addEventListener('click', e => { const buy=e.target.closest('[data-buy]'); if(buy){buyTrip(buy.dataset.buy);} });
  $('#handle').addEventListener('click', () => $('#panel').classList.toggle('min'));
  $('#locate').addEventListener('click', locate);
  $('#logout').addEventListener('click', () => Auth.logout());
  bindFeedback();
}

function refresh() {
  fillSelects(); renderTickets(); if (typeof Subs !== 'undefined') Subs.renderPassenger(me);
  if (activePaymentContext) { showPaymentForm(activePaymentContext.paymentId, activePaymentContext.bookingId); return; }
  if (current && $('#results').innerHTML) { $('#from').value = current.from; $('#to').value = current.to; search(); }
  else drawStations();
}

document.addEventListener('DOMContentLoaded', () => {
  if (!me) return;
  I18n.apply();
  $('#uname').textContent = me.name; $('#av').textContent = (me.name || '?').trim().charAt(0).toUpperCase();
  if (me.role === 'admin') $('#adminLink').hidden = false;
  map = MapKit.create('map', [36.385, 6.642], 13);
  stationLayer = L.layerGroup().addTo(map); routeLayer = L.layerGroup().addTo(map);
  bind(); refresh();
  const sts = Store.all('stations');
  if (sts.length) map.fitBounds(L.latLngBounds(sts.map(s => [s.lat, s.lng])), fitOpts());
  I18n.onChange(refresh);
});
