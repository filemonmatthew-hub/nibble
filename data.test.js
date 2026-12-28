const test = require('node:test'), assert = require('node:assert');
const D = require('./data.js');
const T = '2026-12-28';
const base = () => ({ balance: 500000, payday: '2027-01-06', save: 0, bills: [], spend: [], incomes: [], log: {} });

test('catat mengurangi saldo dan memberi id', () => {
  const s = base(), x = D.addSpend(s, { date: T, amount: 20000, cat: 'makan', note: '  nasi  ' });
  assert.equal(s.balance, 480000); assert.equal(x.note, 'nasi'); assert.ok(x.id);
});
test('edit menyesuaikan saldo dengan selisihnya', () => {
  const s = base(), x = D.addSpend(s, { date: T, amount: 20000, cat: 'makan' });
  D.editSpend(s, x.id, { amount: 25000, cat: 'minum', date: '2026-12-27' });
  assert.equal(s.balance, 475000); assert.equal(s.spend[0].date, '2026-12-27'); assert.equal(s.spend[0].cat, 'minum');
});
test('hapus mengembalikan saldo, dan bisa dibatalkan', () => {
  const s = base(), x = D.addSpend(s, { date: T, amount: 20000, cat: 'makan' });
  const undo = D.removeSpend(s, x.id);
  assert.equal(s.balance, 500000); assert.equal(s.spend.length, 0);
  undo(); assert.equal(s.balance, 480000); assert.equal(s.spend.length, 1);
});
test('per hari: terbaru dulu, hanya bulan yang diminta, bisa dicari', () => {
  const s = base();
  D.addSpend(s, { date: '2026-11-30', amount: 1000, cat: 'jajan' });
  D.addSpend(s, { date: '2026-12-01', amount: 2000, cat: 'jajan', note: 'Cilok' });
  D.addSpend(s, { date: T, amount: 3000, cat: 'minum' });
  const g = D.byDay(s, '2026-12');
  assert.deepEqual(g.map(d => [d.date, d.total]), [[T, 3000], ['2026-12-01', 2000]]);
  assert.equal(D.byDay(s, '2026-12', 'cilok').length, 1);
});
test('data lama tanpa id dan incomes dirapikan', () => {
  const s = D.sanitize({ balance: 1000, payday: T, spend: [{ date: T, amount: 500, cat: 'makan' }] });
  assert.ok(s.spend[0].id); assert.deepEqual(s.incomes, []); assert.deepEqual(s.bills, []);
});
test('file backup bolak-balik', () => {
  const s = base(); D.addSpend(s, { date: T, amount: 5000, cat: 'makan' });
  assert.deepEqual(D.fromBackup(D.toBackup(s, 'biru')), { data: D.sanitize(s), theme: 'biru' });
});
test('file yang salah ditolak', () => {
  for (const bad of ['', 'halo', '{}', '{"app":"nibble","data":{"balance":"x"}}', '{"app":"lain","data":{"balance":1,"payday":"2027-01-01"}}'])
    assert.equal(D.fromBackup(bad), null, bad);
});
test('isi rusak di backup dibuang', () => {
  const s = D.sanitize({ balance: 1, payday: T, spend: [{ date: 'x', amount: 1 }, { date: T, amount: -5 }, null, { date: T, amount: 7, cat: '<img>' }], deco: 'x', wear: 'constructor' });
  assert.equal(s.spend.length, 1); assert.equal(s.spend[0].cat, 'lain'); assert.deepEqual(s.deco, []); assert.equal(s.wear, null);
});
test('CSV aman dibuka di spreadsheet', () => {
  const s = base(); D.addSpend(s, { date: T, amount: 5000, cat: 'makan', note: '=1+1, "es"' });
  s.incomes.push({ date: T, amount: 9000 });
  const csv = D.toCSV(s);
  assert.match(csv, /^tanggal,jenis,kategori,nominal,catatan/);
  assert.ok(csv.includes(`${T},keluar,makan,5000,"'=1+1, ""es"""`)); assert.ok(csv.includes(`${T},masuk,,9000,`));
});
