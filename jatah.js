// Hitungan Jatah Hari Ini. Semua uang dalam rupiah bulat, tanggal 'YYYY-MM-DD'.
(function (root) {
  const DAY = 86400000;
  const ymd = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const addDays = (s, n) => new Date(Date.parse(s) + n * DAY).toISOString().slice(0, 10);
  // Hari yang harus dicukupi: hari ini sampai sehari sebelum uang masuk, minimal 1.
  const daysLeft = (today, payday) => Math.max(1, Math.round((Date.parse(payday) - Date.parse(today)) / DAY));
  const sum = list => list.reduce((t, x) => t + x.amount, 0);

  function hitung(s, today) {
    const spent = sum(s.spend.filter(x => x.date === today));
    const reserved = sum(s.bills.filter(b => !b.paid)) + s.save;
    const days = daysLeft(today, s.payday);
    const pool = s.balance + spent - reserved; // uang bebas di awal hari
    const jatah = Math.max(0, Math.floor(pool / days));
    return {
      days, spent, reserved, jatah,
      left: jatah - spent,
      free: s.balance - reserved,
      short: Math.max(0, reserved - s.balance - spent),
      tomorrow: days > 1 ? Math.max(0, Math.floor((s.balance - reserved) / (days - 1))) : null,
      expired: today >= s.payday
    };
  }
  // Kalau beli barang seharga price sekarang, jadi gimana?
  function coba(s, today, price) {
    return hitung({ ...s, balance: s.balance - price, spend: s.spend.concat({ date: today, amount: price }) }, today);
  }
  // "25rb", "1,5jt", "20.000" -> angka rupiah
  function parseRp(text) {
    const t = String(text).toLowerCase().replace(/rp|\s/g, '');
    const m = t.match(/^([\d.,]+)(rb|ribu|k|jt|juta)?$/);
    if (!m) return 0;
    if (m[2]) return Math.round(parseFloat(m[1].replace(',', '.')) * (m[2][0] === 'j' ? 1e6 : 1e3)) || 0;
    return Number(m[1].replace(/[.,]/g, '')) || 0;
  }
  // Hari berturut-turut (sampai kemarin) yang jajannya tidak lewat jatah.
  function streak(s, today) {
    let n = 0;
    for (let d = addDays(today, -1); s.log[d] !== undefined && sum(s.spend.filter(x => x.date === d)) <= s.log[d]; d = addDays(d, -1)) n++;
    return n;
  }

  const api = { ymd, addDays, daysLeft, hitung, coba, parseRp, streak };
  if (typeof module !== 'undefined') module.exports = api; else root.Jatah = api;
})(this);
