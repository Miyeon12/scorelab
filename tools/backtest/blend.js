const fs = require('fs'), path = require('path'), R = require('./run.js');
R.setP(JSON.parse(process.env.P || '{}'));
for (const key of process.argv.slice(2)) {
  const res = R.run(key), soc = res.sp === 'soccer', ks = soc ? ['H', 'D', 'A'] : ['H', 'A'];
  const odds = JSON.parse(fs.readFileSync(path.join(__dirname, 'raw', key + '_odds.json'), 'utf8'));
  const rows = res.out.filter(x => odds[x.id] && (!soc || odds[x.id].d) && (soc || x.r !== 'D'));
  const line = [0, 0.1, 0.2, 0.3, 0.5].map(w => { let br = 0, ll = 0;
    rows.forEach(x => { const o = odds[x.id], od = { H: o.h, D: o.d, A: o.a }, inv = ks.reduce((s, k) => s + 1 / od[k], 0); const s2 = x.H + x.A, mp = soc ? { H: x.H, D: x.D, A: x.A } : { H: x.H / s2, A: x.A / s2 };
      const pr = Object.fromEntries(ks.map(k => [k, w * mp[k] + (1 - w) / od[k] / inv])); ks.forEach(k => br += (pr[k] - (x.r === k)) ** 2); ll -= Math.log(pr[x.r]); });
    return `모델${w * 100}%: ${(br / rows.length).toFixed(4)}/${(ll / rows.length).toFixed(4)}`; });
  console.log(key, line.join(' | '));
}
