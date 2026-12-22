const R = require('./run.js');
const keys = process.argv.slice(2);
const res = [];
for (const k of [0.3, 0.45, 0.6, 0.75, 1]) for (const ws of [0.3, 0.6, 0.8]) for (const h of [0, 0.006, 0.012]) {
  R.setP({ volK: k, volWs: ws, volHome: h });
  const m = keys.map(x => R.metrics(R.run(x)));
  res.push({ k, ws, h, tr: (m[0].ll + m[1].ll) / 2, te: (m[2].ll + m[3].ll) / 2, acc: (m[2].acc + m[3].acc) / 2 });
}
res.sort((a, b) => a.tr - b.tr); res.slice(0, 6).forEach(r => console.log(JSON.stringify(r)));
