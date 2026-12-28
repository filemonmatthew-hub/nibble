// Ekonomi biji: hadiah harian, belanja di toko, dan kedekatan dengan hamster.
(function (root) {
  const REWARD = { datang: 5, catat: 5, elus: 2, suap: 2, hemat: 10 };
  // [nama, jenis, harga biji, streak yang membukanya gratis]
  const ITEMS = {
    topi: ['Topi baseball', 'topi', 15, 1], pita: ['Pita', 'topi', 15], kacamata: ['Kacamata', 'topi', 25, 3], hitam: ['Kacamata hitam', 'topi', 30],
    headphone: ['Headphone', 'topi', 40], pesta: ['Topi pesta', 'topi', 35],
    toga: ['Toga', 'topi', 80, 7], mahkota: ['Mahkota', 'topi', 150, 14],
    poster: ['Poster', 'kamar', 15], tanaman: ['Tanaman', 'kamar', 20], lampu: ['Lampu hias', 'kamar', 30],
    hoodie: ['Hoodie', 'baju', 50], jersey: ['Jersey', 'baju', 45],
    mint: ['Dinding mint', 'dinding', 40], persik: ['Dinding persik', 'dinding', 40]
  };
  function init(s) {
    // Pita dulu hadiah streak pertama; yang sudah punya tetap punya.
    if (!s.v) { if (s.best >= 1) s.owned = (s.owned || []).concat('pita'); s.v = 2; }
    s.seeds = s.seeds ?? 10; s.love = s.love || 0; s.owned = s.owned || []; s.deco = s.deco || []; s.best = s.best || 0;
    return s;
  }
  function day(s, today) {
    if (!s.daily || s.daily.date !== today) s.daily = { date: today, done: {} };
    return s.daily;
  }
  // Tiap hadiah cuma sekali sehari. Mengembalikan jumlah biji yang didapat.
  function reward(s, today, key) {
    const d = day(s, today);
    if (d.done[key]) return 0;
    d.done[key] = true; s.seeds += REWARD[key]; return REWARD[key];
  }
  const owns = (s, id) => s.owned.includes(id) || (ITEMS[id][3] !== undefined && s.best >= ITEMS[id][3]);
  function buy(s, id) {
    if (owns(s, id)) return true;
    if (s.seeds < ITEMS[id][2]) return false;
    s.seeds -= ITEMS[id][2]; s.owned.push(id); return true;
  }
  // Pasang atau lepas. Topi dan dinding cuma satu, hiasan kamar boleh banyak.
  function use(s, id) {
    const kind = ITEMS[id][1];
    if (kind === 'topi') s.wear = s.wear === id ? null : id;
    else if (kind === 'baju') s.body = s.body === id ? null : id;
    else if (kind === 'dinding') s.wall = s.wall === id ? null : id;
    else s.deco = s.deco.includes(id) ? s.deco.filter(x => x !== id) : s.deco.concat(id);
  }
  function feed(s) {
    if (s.seeds < 1) return false;
    s.seeds--; s.love++; return true;
  }
  // Hasil mini game jadi biji, paling banyak 15 sehari.
  const PLAY_CAP = 15;
  function playReward(s, today, score) {
    const d = day(s, today), n = Math.max(0, Math.min(Math.floor(score / 3), PLAY_CAP - (d.play || 0)));
    d.play = (d.play || 0) + n; s.seeds += n; return n;
  }
  const level = s => 1 + Math.floor(s.love / 10);
  const api = { REWARD, ITEMS, init, day, reward, owns, buy, use, feed, level, playReward, PLAY_CAP };
  if (typeof module !== 'undefined') module.exports = api; else root.Game = api;
})(this);
