// Operasi data: catat, ubah, hapus, riwayat, backup. Tidak menyentuh tampilan.
(function (root) {
  const M = typeof module !== 'undefined' ? require('./gabung.js') : root.Gabung;
  const CATS = ['makan', 'minum', 'jalan', 'jajan', 'belanja', 'lain'];
  const WEAR = ['topi', 'pita', 'kacamata', 'hitam', 'headphone', 'pesta', 'toga', 'mahkota'];
  const BODY = ['hoodie', 'jersey'], WALL = ['mint', 'persik'], DECO = ['poster', 'tanaman', 'lampu'];
  const isDate = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d));
  const money = n => Number.isSafeInteger(n) && n > 0;
  const int = (n, fallback = 0) => Number.isSafeInteger(n) && n >= 0 ? n : fallback;
  const text = (t, max) => typeof t === 'string' ? t.trim().slice(0, max) : '';
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const cat = c => CATS.includes(c) ? c : 'lain';
  const only = (list, v) => list.includes(v) ? v : null;
  const list = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];

  // Id tetap untuk data lama yang belum punya, supaya dua perangkat dengan backup yang sama tidak jadi dobel.
  const oldIds = (prefix, items, key) => {
    const n = {};
    return items.map((x, i) => { if (x.id) return x; const k = key(x); n[k] = (n[k] || 0) + 1; return { ...x, id: (prefix + k + '-' + n[k]).slice(0, 80) }; });
  };

  function addSpend(s, x) {
    const item = { id: newId(), date: x.date, amount: x.amount, cat: cat(x.cat), note: text(x.note, 60) };
    s.spend.push(item); s.balance -= item.amount; return item;
  }
  function editSpend(s, id, x) {
    const item = s.spend.find(i => i.id === id);
    if (!item) return null;
    s.balance += item.amount - x.amount;
    return Object.assign(item, { amount: x.amount, date: x.date ?? item.date, cat: cat(x.cat ?? item.cat), note: text(x.note ?? item.note, 60) });
  }
  // Mengembalikan fungsi untuk membatalkan.
  function removeSpend(s, id) {
    const i = s.spend.findIndex(x => x.id === id);
    if (i < 0) return () => {};
    const [item] = s.spend.splice(i, 1); s.balance += item.amount;
    return () => { s.spend.splice(i, 0, item); s.balance -= item.amount; };
  }
  function byDay(s, month, query = '') {
    const q = query.trim().toLowerCase(), days = {};
    for (const x of s.spend) {
      if (!x.date.startsWith(month)) continue;
      if (q && !(x.note + ' ' + x.cat + ' ' + x.amount).toLowerCase().includes(q)) continue;
      const d = days[x.date] || (days[x.date] = { date: x.date, total: 0, items: [] });
      d.total += x.amount; d.items.unshift(x);
    }
    return Object.values(days).sort((a, b) => b.date.localeCompare(a.date));
  }
  // Terima data lama atau dari file, buang isian yang rusak.
  function sanitize(raw) {
    const s = { ...raw };
    s.balance = Number.isSafeInteger(raw.balance) ? raw.balance : 0;
    s.payday = raw.payday; s.save = int(raw.save);
    s.spend = list(raw.spend).filter(x => isDate(x.date) && money(x.amount))
      .map(x => ({ id: text(x.id, 80), date: x.date, amount: x.amount, cat: cat(x.cat), note: text(x.note, 60) }));
    s.spend = oldIds('s', s.spend, x => x.date + x.cat + x.amount);
    s.incomes = list(raw.incomes).filter(x => isDate(x.date) && money(x.amount)).map(x => ({ id: text(x.id, 80), date: x.date, amount: x.amount }));
    s.incomes = oldIds('i', s.incomes, x => x.date + x.amount);
    s.bills = list(raw.bills).filter(b => money(b.amount)).map(b => ({ id: text(b.id, 80), name: text(b.name, 40) || 'Tagihan', amount: b.amount, paid: !!b.paid }));
    s.bills = oldIds('b', s.bills, b => b.name + b.amount);
    s.log = {};
    for (const [d, n] of Object.entries(raw.log || {})) if (isDate(d) && int(n, -1) >= 0) s.log[d] = n;
    s.wear = only(WEAR, raw.wear); s.body = only(BODY, raw.body); s.wall = only(WALL, raw.wall);
    s.deco = Array.isArray(raw.deco) ? raw.deco.filter(d => DECO.includes(d)) : [];
    s.owned = Array.isArray(raw.owned) ? raw.owned.filter(o => [...WEAR, ...BODY, ...WALL, ...DECO].includes(o)) : [];
    for (const k of ['seeds', 'love', 'best', 'high']) if (s[k] !== undefined) s[k] = int(s[k]);
    if (typeof s.remind !== 'string' || !/^\d\d:\d\d$/.test(s.remind)) s.remind = null;
    s.mute = !!s.mute; s.music = !!s.music;
    if (!s.daily || typeof s.daily !== 'object' || typeof s.daily.done !== 'object') delete s.daily;
    return s;
  }
  const toBackup = (s, theme) => JSON.stringify({ app: 'nibble', format: 1, theme, data: s });
  function fromBackup(t) {
    try {
      const f = JSON.parse(t);
      if (f.app !== 'nibble' || !f.data || !Number.isSafeInteger(f.data.balance) || !isDate(f.data.payday)) return null;
      return { data: sanitize(f.data), theme: f.theme };
    } catch (e) { return null; }
  }
  function toCSV(s) {
    // Awalan ' mencegah catatan dibaca sebagai rumus.
    const cell = v => { let t = String(v); if (/^[=+\-@]/.test(t)) t = "'" + t; return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
    const rows = s.spend.map(x => [x.date, 'keluar', x.cat, x.amount, x.note || ''])
      .concat((s.incomes || []).map(x => [x.date, 'masuk', '', x.amount, '']))
      .sort((a, b) => a[0].localeCompare(b[0]));
    return [['tanggal', 'jenis', 'kategori', 'nominal', 'catatan'], ...rows].map(r => r.map(cell).join(',')).join('\n');
  }

  // ---- sinkron antar perangkat
  // Pengaturan yang memang milik perangkat, tidak ikut disimpan di akun.
  const DEVICE = ['remind', 'mute', 'music'];
  const toDoc = s => { const d = sanitize(JSON.parse(JSON.stringify(s))); DEVICE.forEach(k => delete d[k]); return d; };
  const fromDoc = (doc, s) => sanitize({ ...doc, remind: s && s.remind, mute: s && s.mute, music: s && s.music });
  const sum = a => a.reduce((t, x) => t + x.amount, 0);
  // Saldo tanpa pengaruh catatan. Yang digabung angka ini, lalu catatan hasil gabungan dihitungkan lagi,
  // jadi saldo selalu cocok dengan daftarnya.
  const flow = s => sum(s.incomes) - sum(s.spend) - sum(s.bills.filter(b => b.paid));
  const byId = (a, b) => (a.date || '').localeCompare(b.date || '') || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  function mergeDaily(b, l, r) {
    if (!l || !r) return l || r;
    if (l.date !== r.date) return l.date > r.date ? l : r;
    return { ...r, ...l, done: { ...r.done, ...l.done }, play: Math.max(l.play || 0, r.play || 0) };
  }
  function merge(b, l, r) {
    if (M.same(l, b)) return r;
    if (M.same(r, b)) return l;
    const m = M.map(b, l, r);
    m.spend = M.list(b.spend, l.spend, r.spend, byId);
    m.incomes = M.list(b.incomes, l.incomes, r.incomes, byId);
    m.bills = M.list(b.bills, l.bills, r.bills, byId);
    m.log = M.map(b.log, l.log, r.log);
    m.owned = M.set(b.owned, l.owned, r.owned); m.deco = M.set(b.deco, l.deco, r.deco);
    for (const k of ['seeds', 'love']) m[k] = Math.max(0, (l[k] || 0) + (r[k] || 0) - (b[k] || 0));
    for (const k of ['best', 'high']) m[k] = Math.max(l[k] || 0, r[k] || 0);
    m.daily = M.same(l.daily, b.daily) ? r.daily : M.same(r.daily, b.daily) ? l.daily : mergeDaily(b.daily, l.daily, r.daily);
    if (!m.daily) delete m.daily;
    // Periode baru diisi di dua perangkat: saldonya diisi ulang, bukan ditambah, jadi pakai satu saja.
    const reset = l.payday !== b.payday && r.payday !== b.payday, anchor = s => s.balance - flow(s);
    m.balance = (reset ? anchor(l) : anchor(l) + anchor(r) - anchor(b)) + flow(m);
    return toDoc(m);
  }
  // Pertama kali masuk dan dua-duanya sudah berisi: riwayat digabung, sisanya ikut yang dipilih (main).
  function combine(main, other) {
    const m = { ...main };
    m.spend = M.list([], main.spend, other.spend, byId); m.incomes = M.list([], main.incomes, other.incomes, byId);
    m.log = M.map({}, main.log, other.log); m.owned = M.set([], main.owned, other.owned);
    for (const k of ['seeds', 'love', 'best', 'high']) m[k] = Math.max(main[k] || 0, other[k] || 0);
    return toDoc(m);
  }
  const api = { newId, toDoc, fromDoc, merge, combine, addSpend, editSpend, removeSpend, byDay, sanitize, toBackup, fromBackup, toCSV };
  if (typeof module !== 'undefined') module.exports = api; else root.Data = api;
})(this);
