// 모델 vs 배당(시장) 비교 + 앱 추천 규칙대로 1만원씩 걸었을 때 수익률
const fs = require('fs'), path = require('path'), R = require('./run.js');
const P = JSON.parse(process.env.P || '{}');
const f = v => (v * 100).toFixed(1) + '%';
for (const key of process.argv.slice(2)) {
  R.setP(P);
  const res = R.run(key), soc = res.sp === 'soccer';
  const odds = JSON.parse(fs.readFileSync(path.join(__dirname, 'raw', key + '_odds.json'), 'utf8'));
  const rows = res.out.filter(x => odds[x.id] && (!soc || odds[x.id].d) && (soc || x.r !== 'D'));
  const ks = soc ? ['H', 'D', 'A'] : ['H', 'A'];
  const M = { acc: 0, br: 0, ll: 0 }, K = { acc: 0, br: 0, ll: 0 }, B = { acc: 0, br: 0, ll: 0 };
  const bets = { 추천: [], '약한 추천': [] };
  rows.forEach(x => {
    const o = odds[x.id], od = { H: o.h, D: o.d, A: o.a };
    const inv = ks.reduce((s, k) => s + 1 / od[k], 0);
    const imp = Object.fromEntries(ks.map(k => [k, 1 / od[k] / inv]));
    const s2 = x.H + x.A, mp = soc ? { H: x.H, D: x.D, A: x.A } : { H: x.H / s2, A: x.A / s2 };
    const bl = Object.fromEntries(ks.map(k => [k, (mp[k] + imp[k]) / 2]));
    for (const [acc, pr] of [[M, mp], [K, imp], [B, bl]]) {
      const pick = ks.reduce((a, b) => pr[b] > pr[a] ? b : a);
      acc.acc += pick === x.r; ks.forEach(k => acc.br += (pr[k] - (x.r === k)) ** 2); acc.ll -= Math.log(Math.max(1e-6, pr[x.r]));
    }
    // 앱 추천 규칙 (grade)
    const opts = ks.map(k => ({ k, p: mp[k], odd: od[k], imp: imp[k], ev: mp[k] * od[k] - 1 })).filter(q => q.p >= 0.28 && q.p - q.imp <= 0.12);
    const best = opts.sort((a, b) => b.ev / (b.odd - 1) - a.ev / (a.odd - 1))[0];
    if (best && best.ev >= 0.04) bets[best.ev >= 0.10 ? '추천' : '약한 추천'].push(best.k === x.r ? best.odd - 1 : -1);
  });
  const n = rows.length, show = (lab, a) => `${lab} 적중 ${f(a.acc / n)} Brier ${(a.br / n).toFixed(4)} LogLoss ${(a.ll / n).toFixed(4)}`;
  console.log(`\n== ${key} (배당 있는 ${n}경기)\n  ${show('모델', M)}\n  ${show('배당', K)}\n  ${show('반반', B)}`);
  for (const [lv, b] of Object.entries(bets)) {
    if (!b.length) { console.log(`  ${lv}: 0건`); continue; }
    const roi = b.reduce((s, v) => s + v, 0) / b.length, sd = Math.sqrt(b.reduce((s, v) => s + (v - roi) ** 2, 0) / b.length / b.length);
    console.log(`  ${lv}: ${b.length}건 적중 ${f(b.filter(v => v > 0).length / b.length)} 수익률 ${roi >= 0 ? '+' : ''}${f(roi)} (±${f(1.96 * sd)})`);
  }
}
