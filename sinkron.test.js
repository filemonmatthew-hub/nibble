const test = require('node:test'), assert = require('node:assert');
const D = require('./data.js'), M = require('./gabung.js');
const T = '2026-12-28', copy = v => JSON.parse(JSON.stringify(v));
const base = () => D.toDoc({ balance: 500000, payday: '2027-01-06', save: 0, seeds: 10, love: 0,
  bills: [{ id: 'b1', name: 'Kos', amount: 100000, paid: false }], spend: [{ id: 's1', date: T, amount: 10000, cat: 'makan', note: '' }], incomes: [], log: {} });
const spend = (s, n) => D.addSpend(s, { date: T, amount: n, cat: 'makan' });

test('dua perangkat mencatat offline: dua catatan ada, saldo dikurangi keduanya', () => {
  const b = base(), l = copy(b), r = copy(b); spend(l, 20000); spend(r, 5000);
  const m = D.merge(b, l, r); assert.equal(m.spend.length, 3); assert.equal(m.balance, 475000);
});
test('hapus catatan yang sama di dua perangkat tidak mengembalikan uang dua kali', () => {
  const b = base(), l = copy(b), r = copy(b); D.removeSpend(l, 's1'); D.removeSpend(r, 's1'); r.seeds = 12;
  const m = D.merge(b, l, r); assert.equal(m.spend.length, 0); assert.equal(m.balance, 510000); assert.equal(m.seeds, 12);
});
test('hapus di satu perangkat dihormati, ubah menang dari hapus', () => {
  const b = base(), l = copy(b), r = copy(b); D.removeSpend(l, 's1'); spend(r, 5000);
  assert.deepEqual(D.merge(b, l, r).spend.map(x => x.amount), [5000]); assert.equal(D.merge(b, l, r).balance, 505000);
  const r2 = copy(b); D.editSpend(r2, 's1', { amount: 30000 });
  const m = D.merge(b, l, r2); assert.equal(m.spend[0].amount, 30000); assert.equal(m.balance, 480000);
});
test('tagihan sama dibayar di dua perangkat cuma mengurangi saldo sekali', () => {
  const b = base(), pay = s => { s.bills[0].paid = true; s.balance -= 100000; }, l = copy(b), r = copy(b); pay(l); pay(r); r.love = 3;
  const m = D.merge(b, l, r); assert.equal(m.balance, 400000); assert.equal(m.bills[0].paid, true);
});
test('periode baru di dua perangkat tidak menjumlahkan saldo', () => {
  const b = base(), l = copy(b), r = copy(b); Object.assign(l, { balance: 3000000, payday: '2027-02-01' }); Object.assign(r, { balance: 3000000, payday: '2027-02-01', save: 5 });
  assert.equal(D.merge(b, l, r).balance, 3000000);
});
test('biji ditambah dari dua sisi, barang digabung', () => {
  const b = base(), l = copy(b), r = copy(b); l.seeds = 15; r.seeds = 5; r.owned = ['pita']; l.owned = ['toga'];
  const m = D.merge(b, l, r); assert.equal(m.seeds, 10); assert.deepEqual(m.owned.sort(), ['pita', 'toga']);
});
test('pengingat dan suara tetap milik perangkat', () => {
  const s = D.sanitize({ ...base(), remind: '20:00', mute: true }), d = D.toDoc(s);
  assert.ok(!('remind' in d) && !('mute' in d)); assert.equal(D.fromDoc(d, s).remind, '20:00'); assert.equal(D.fromDoc(d, null).mute, false);
});
test('pertama masuk: riwayat digabung tanpa dobel, saldo ikut pilihan', () => {
  const a = base(), h = copy(a); spend(h, 7000); a.balance = 111;
  const m = D.combine(a, h); assert.equal(m.balance, 111); assert.equal(m.spend.length, 2);
});
test('data lama tanpa id mendapat id yang sama di tiap perangkat, dan stabil', () => {
  const raw = { balance: 1, payday: T, spend: [{ date: T, amount: 5, cat: 'makan' }, { date: T, amount: 5, cat: 'makan' }], incomes: [{ date: T, amount: 9 }], bills: [{ name: 'Kos', amount: 3 }] };
  const a = D.sanitize(copy(raw)), b = D.sanitize(copy(raw));
  assert.deepEqual(a, b); assert.notEqual(a.spend[0].id, a.spend[1].id); assert.deepEqual(D.sanitize(copy(a)), a);
});
test('acak: dua perangkat bertemu di hasil yang sama dan saldo cocok dengan catatan', () => {
  let seed = 7; const rnd = n => (seed = seed * 48271 % 2147483647) % n;
  const flow = s => s.incomes.reduce((t, x) => t + x.amount, 0) - s.spend.reduce((t, x) => t + x.amount, 0);
  for (let i = 0; i < 300; i++) {
    let srv = base(), d = [copy(srv), copy(srv)], bs = [copy(srv), copy(srv)]; const start = srv.balance - flow(srv);
    for (let j = 0; j < 12; j++) {
      const k = rnd(2), s = d[k];
      const a = rnd(4), one = s.spend[rnd(s.spend.length || 1)];
      if (a === 0) spend(s, 1 + rnd(9999)); else if (a === 1 && one) D.removeSpend(s, one.id); else if (a === 2 && one) D.editSpend(s, one.id, { amount: 1 + rnd(999) });
      else { d[k] = D.merge(bs[k], s, srv); srv = copy(d[k]); bs[k] = copy(srv); }
    }
    for (const k of [0, 1, 0]) { d[k] = D.merge(bs[k], d[k], srv); srv = copy(d[k]); bs[k] = copy(srv); }
    assert.ok(M.same(d[0], d[1])); assert.equal(srv.balance - flow(srv), start);
  }
});
test('hasil gabungan tidak membawa pengaturan perangkat', () => {
  const b = base(), l = copy(b), r = copy(b); spend(l, 1); spend(r, 2);
  for (const m of [D.merge(b, l, r), D.combine(l, r)]) assert.deepEqual(['remind', 'mute', 'music'].filter(k => k in m), []);
});
