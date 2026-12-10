let role = 'voyageur', mode = 'login';

function render() {
  const isV = role === 'voyageur', reg = isV && mode === 'register';
  $('#roleV').classList.toggle('on', isV); $('#roleA').classList.toggle('on', !isV);
  $('#nameBox').hidden = !reg;
  $('#ftitle').textContent = t(reg ? 'create_account' : 'login');
  $('#submit').textContent = t(reg ? 'register' : 'login');
  $('#toggle').hidden = !isV;
  $('#toggle').textContent = t(reg ? 'have_account' : 'no_account');
  $('#demo').hidden = isV;
  $('#pw').autocomplete = reg ? 'new-password' : 'current-password';
  renderSession();
}
function renderSession() {
  const s = Auth.session(), box = $('#already');
  if (!s) { box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = `<span>${esc(t('already'))} <b>${esc(s.email === 'admin@masari.dz' && s.name === 'Administrateur' ? t('role_admin') : s.name)}</b></span>
    <button class="btn sm" id="go">${esc(t('continue'))}</button><button class="btn ghost sm" id="out">${esc(t('logout'))}</button>`;
  $('#go').onclick = () => { location.href = ['admin','driver'].includes(s.role) ? 'admin.html' : 'index.html'; };
  $('#out').onclick = () => Auth.logout();
}
function fail(key) { const e = $('#err'); e.hidden = false; e.textContent = t(key); }

async function submit(ev) {
  ev.preventDefault(); $('#err').hidden = true;
  const email = $('#email').value.trim(), pw = $('#pw').value, name = $('#name').value.trim();
  const reg = role === 'voyageur' && mode === 'register';
  if (!email || !pw || (reg && !name)) return fail('fill_all');
  if (reg && pw.length < 6) return fail('pw_short');
  const r = reg ? await Auth.register(name, email, pw) : await Auth.login(email, pw, role);
  if (!r.ok) return fail(r.err);
  location.href = ['admin','driver'].includes(r.user.role) ? 'admin.html' : 'index.html';
}

document.addEventListener('DOMContentLoaded', () => {
  I18n.apply();
  const q = new URLSearchParams(location.search);
  if (q.get('denied')) { role = 'admin'; setTimeout(() => fail('not_admin'), 0); }
  $('#roleV').onclick = () => { role = 'voyageur'; $('#err').hidden = true; render(); };
  $('#roleA').onclick = () => { role = 'admin'; mode = 'login'; $('#err').hidden = true; render(); };
  $('#toggle').onclick = () => { mode = mode === 'login' ? 'register' : 'login'; $('#err').hidden = true; render(); };
  $('#showpw').onclick = () => { const p = $('#pw'); p.type = p.type === 'password' ? 'text' : 'password'; };
  $('#form').addEventListener('submit', submit);
  I18n.onChange(render); render();
});
