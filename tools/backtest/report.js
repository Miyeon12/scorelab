// 앱에 넣을 성적표: 검증 시즌(최근 시즌)만, 조정값 적용
const fs = require('fs'), path = require('path'), R = require('./run.js');
R.setP(JSON.parse(process.env.P || '{}'));
const NAME = { epl: '프리미어리그', laliga: '라리가', kl: 'K리그1', nba: 'NBA', kbl: 'KBL', mlb: 'MLB', kbo: 'KBO' };
const SEASON = { epl_2025: '25-26', laliga_2025: '25-26', kl_2026: '2026', nba_2026: '25-26', kbl_2026: '25-26', mlb_2026: '2026', kbo_2026: '2026' };
const out = [];
for (const key of Object.keys(SEASON)) {
  const res = R.run(key), m = R.metrics(res), soc = res.sp === 'soccer', ks = soc ? ['H', 'D', 'A'] : ['H', 'A'];
  const row = { lg: NAME[key.split('_')[0]], season: SEASON[key], sp: res.sp, n: m.tested, model: +m.acc.toFixed(3), base: +m.base.toFixed(3), wpct: +m.wpctPick.toFixed(3) };
  const of = path.join(__dirname, 'raw', key + '_odds.json');
  if (fs.existsSync(of)) {
    const odds = JSON.parse(fs.readFileSync(of, 'utf8'));
    const rows = res.out.filter(x => odds[x.id] && (!soc || odds[x.id].d) && (soc || x.r !== 'D'));
    let ma = 0, ka = 0; const bets = [];
    rows.forEach(x => { const o = odds[x.id], od = { H: o.h, D: o.d, A: o.a }, inv = ks.reduce((s, k) => s + 1 / od[k], 0), s2 = x.H + x.A;
      const mp = soc ? { H: x.H, D: x.D, A: x.A } : { H: x.H / s2, A: x.A / s2 }, imp = Object.fromEntries(ks.map(k => [k, 1 / od[k] / inv]));
      ma += ks.reduce((a, b) => mp[b] > mp[a] ? b : a) === x.r; ka += ks.reduce((a, b) => imp[b] > imp[a] ? b : a) === x.r;
      const best = ks.map(k => ({ k, p: mp[k], odd: od[k], imp: imp[k], ev: mp[k] * od[k] - 1 })).filter(q => q.p >= 0.28 && q.p - q.imp <= 0.12).sort((a, b) => b.ev / (b.odd - 1) - a.ev / (a.odd - 1))[0];
      if (best && best.ev >= 0.04) bets.push(best.k === x.r ? best.odd - 1 : -1); });
    const roi = bets.reduce((s, v) => s + v, 0) / bets.length, se = Math.sqrt(bets.reduce((s, v) => s + (v - roi) ** 2, 0) / bets.length / bets.length);
    Object.assign(row, { on: rows.length, modelO: +(ma / rows.length).toFixed(3), market: +(ka / rows.length).toFixed(3), bets: bets.length, roi: +roi.toFixed(3), ci: +(1.96 * se).toFixed(3) });
  }
  out.push(row);
}
console.log(JSON.stringify(out, null, 1));
fs.writeFileSync(path.join(__dirname, 'report.json'), JSON.stringify(out));
