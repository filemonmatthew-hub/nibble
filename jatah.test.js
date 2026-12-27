const test = require('node:test'), assert = require('node:assert');
const J = require('./jatah.js');
const base = () => ({ balance: 600000, payday: '2027-01-06', save: 0, bills: [], spend: [] });
const T = '2026-12-27';

test('dibagi rata sampai sehari sebelum uang masuk', () => {
  const r = J.hitung(base(), T);
  assert.equal(r.days, 10); assert.equal(r.jatah, 60000); assert.equal(r.left, 60000);
});
test('tagihan belum dibayar dan tabungan disisihkan', () => {
  const s = { ...base(), save: 50000, bills: [{ amount: 150000 }, { amount: 99000, paid: true }] };
  assert.equal(J.hitung(s, T).jatah, 40000);
});
test('jajan hari ini mengurangi sisa, bukan jatah', () => {
  const s = { ...base(), balance: 575000, spend: [{ date: T, amount: 25000 }] };
  const r = J.hitung(s, T);
  assert.equal(r.jatah, 60000); assert.equal(r.left, 35000); assert.equal(r.tomorrow, 63888);
});
test('kebablasan membuat jatah besok turun', () => {
  const r = J.coba(base(), T, 150000);
  assert.equal(r.left, -90000); assert.equal(r.tomorrow, 50000);
});
test('uang tidak cukup untuk tagihan', () => {
  const r = J.hitung({ ...base(), bills: [{ amount: 700000 }] }, T);
  assert.equal(r.jatah, 0); assert.equal(r.short, 100000);
});
test('tanggal gajian lewat ditandai dan tidak bagi nol', () => {
  const r = J.hitung(base(), '2027-01-06');
  assert.equal(r.expired, true); assert.equal(r.days, 1);
});
test('hari terakhir tidak punya besok', () => assert.equal(J.hitung(base(), '2027-01-05').tomorrow, null));
test('baca nominal', () => {
  for (const [t, n] of [['25rb', 25000], ['1,5jt', 1500000], ['Rp 20.000', 20000], ['15k', 15000], ['500000', 500000], ['abc', 0], ['', 0]])
    assert.equal(J.parseRp(t), n, t);
});
test('streak berhenti di hari yang kebablasan atau tidak tercatat', () => {
  const s = { ...base(), log: { '2026-12-23': 50000, '2026-12-24': 50000, '2026-12-25': 50000, '2026-12-26': 50000 }, spend: [{ date: '2026-12-24', amount: 60000 }, { date: '2026-12-26', amount: 50000 }] };
  assert.equal(J.streak(s, T), 2);
  assert.equal(J.streak({ ...base(), log: {} }, T), 0);
});
