/* Authentification côté navigateur (prototype).
   ⚠ Ce n'est PAS une sécurité réelle : tout est stocké dans le navigateur.
   En production, remplacez par un serveur (sessions/JWT, mots de passe hachés côté serveur, HTTPS). */
const Auth = (() => {
  const UK = 'masari_users_v1', SK = 'masari_session_v1';
  const ADMIN = { name: 'Administrateur', email: 'admin@masari.dz', password: 'Masari@2026' };
  const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const canSubtle = () => typeof crypto !== 'undefined' && crypto.subtle && crypto.subtle.digest;
  const rid = () => 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  async function hash(pw, salt, alg) {
    const s = salt + ':' + pw;
    if (alg === 'sha256' && canSubtle()) {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
    }
    let h = 2166136261;
    for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(16);
  }
  async function build(name, email, password, role) {
    const salt = rid(), alg = canSubtle() ? 'sha256' : 'fnv';
    return { id: rid(), name, email: email.toLowerCase(), role, salt, alg, hash: await hash(password, salt, alg), created: new Date().toISOString() };
  }
  async function ensureAdmin() {
    const users = rd(UK, []);
    if (!users.some(u => u.role === 'admin')) { users.push(await build(ADMIN.name, ADMIN.email, ADMIN.password, 'admin')); wr(UK, users); }
  }
  const pub = u => ({ id: u.id, name: u.name, email: u.email, role: u.role, created: u.created });

  return {
    demoAdmin: ADMIN,
    session: () => rd(SK, null),
    async login(email, password, role) {
      await ensureAdmin();
      const u = rd(UK, []).find(x => x.email === email.trim().toLowerCase());
      if (!u || (await hash(password, u.salt, u.alg)) !== u.hash) return { ok: false, err: 'bad_creds' };
      if (role === 'admin' && !['admin','driver'].includes(u.role)) return { ok: false, err: 'not_admin' };
      wr(SK, pub(u)); return { ok: true, user: pub(u) };
    },
    async createDriver(name, email, password) {
      await ensureAdmin(); const users = rd(UK, []);
      if (users.some(x => x.email === email.trim().toLowerCase())) return { ok: false, err: 'email_used' };
      const u = await build(name.trim(), email.trim(), password, 'driver'); users.push(u); wr(UK, users); return { ok: true, user: pub(u) };
    },
    async register(name, email, password) {
      await ensureAdmin();
      const users = rd(UK, []);
      if (users.some(x => x.email === email.trim().toLowerCase())) return { ok: false, err: 'email_used' };
      const u = await build(name.trim(), email.trim(), password, 'voyageur');
      users.push(u); wr(UK, users); wr(SK, pub(u)); return { ok: true, user: pub(u) };
    },
    logout() { try { localStorage.removeItem(SK); } catch (e) {} location.href = 'login.html'; },
    /* need: 'any' (connecté) ou 'admin' */
    guard(need) {
      const s = rd(SK, null);
      if (!s || (need === 'admin' && s.role !== 'admin') || (need === 'staff' && !['admin','driver'].includes(s.role))) { location.replace('login.html' + (s ? '?denied=1' : '')); return null; }
      return s;
    },
    users: () => rd(UK, []).filter(u => u.role === 'voyageur').map(pub),
    removeUser(id) { wr(UK, rd(UK, []).filter(u => u.id !== id)); }
  };
})();
