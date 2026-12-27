const test = require('node:test'), assert = require('node:assert');
const G = require('./game.js');
const T = '2026-12-27';
test('hadiah cuma sekali sehari, besok bisa lagi', () => {
  const s = G.init({});
  assert.equal(G.reward(s, T, 'catat'), 5); assert.equal(G.reward(s, T, 'catat'), 0); assert.equal(s.seeds, 15);
  assert.equal(G.reward(s, '2026-12-28', 'catat'), 5);
});
test('beli butuh biji cukup, tidak dipotong dua kali', () => {
  const s = G.init({});
  assert.equal(G.buy(s, 'pita'), false); assert.equal(s.seeds, 10);
  s.seeds = 40; assert.equal(G.buy(s, 'pita'), true); G.buy(s, 'pita'); assert.equal(s.seeds, 25);
});
test('streak membuka aksesori gratis, data lama tetap punya', () => {
  const s = G.init({ best: 7, wear: 'toga' });
  assert.equal(G.owns(s, 'toga'), true); assert.equal(G.owns(s, 'mahkota'), false); assert.equal(s.wear, 'toga');
});
test('pasang: topi dan dinding satu, hiasan banyak', () => {
  const s = G.init({});
  G.use(s, 'pita'); G.use(s, 'pesta'); assert.equal(s.wear, 'pesta');
  G.use(s, 'poster'); G.use(s, 'lampu'); assert.deepEqual(s.deco, ['poster', 'lampu']);
  G.use(s, 'poster'); assert.deepEqual(s.deco, ['lampu']);
});
test('nyuapin makan biji dan naikkan level', () => {
  const s = G.init({ seeds: 10 });
  for (let i = 0; i < 10; i++) assert.equal(G.feed(s), true);
  assert.equal(G.feed(s), false); assert.equal(G.level(s), 2);
});
test('hadiah mini game dibatasi per hari', () => {
  const s = G.init({});
  assert.equal(G.playReward(s, T, 30), 10); assert.equal(G.playReward(s, T, 30), 5); assert.equal(G.playReward(s, T, 30), 0);
  assert.equal(G.playReward(s, '2026-12-28', 2), 0); assert.equal(s.seeds, 25);
});
