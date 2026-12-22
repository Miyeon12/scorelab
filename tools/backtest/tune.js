// 좌표 탐색: 훈련 시즌 LogLoss 평균이 줄어드는 쪽으로 조정값을 하나씩 움직임
const R = require('./run.js');
const [fam] = process.argv.slice(2);
const FAM = {
  soc: { train: ['epl_2024', 'laliga_2024', 'kl_2025'], test: ['epl_2025', 'laliga_2025', 'kl_2026'],
    grid: { socOpp: [0, 0.5, 1, 1.5], socWs: [0.3, 0.45, 0.6, 0.75, 0.9], socDecay: [0.75, 0.85, 0.92, 0.97], socK: [2, 4, 6, 10], socTot: [0, 0.15, 0.3, 0.5], socForm: [0, 0.03, 0.06], socHome: [0.52, 0.55, 0.58] } },
  hoop: { train: ['nba_2025', 'kbl_2025'], test: ['nba_2026', 'kbl_2026'],
    grid: { hoopOpp: [0, 0.5, 1], hoopWs: [0.5, 0.65, 0.75, 0.85, 0.95], hoopSd: [0.8, 0.9, 1, 1.1], hoopHca: [0.6, 0.8, 1, 1.2, 1.4] } },
  base: { train: ['mlb_2025', 'kbo_2025'], test: ['mlb_2026', 'kbo_2026'],
    grid: { baseOpp: [0, 0.5, 1], baseWs: [0.5, 0.7, 0.85, 0.95], baseHome: [0, 0.02, 0.04, 0.06], baseTot: [0.3], baseSpread: [0.4, 0.6], baseShrink: [0.3, 0.5, 0.7, 0.85, 1] } },
}[fam];
const score = (P, keys) => { R.setP(P); const ms = keys.map(k => R.metrics(R.run(k))); return { ll: ms.reduce((s, m) => s + m.ll, 0) / ms.length, ms }; };
let best = {}, bs = score(best, FAM.train).ll;
console.log('start', bs.toFixed(4));
for (let pass = 0; pass < 2; pass++) for (const [k, vals] of Object.entries(FAM.grid)) {
  for (const v of vals) { const P = { ...best, [k]: v }, s = score(P, FAM.train).ll; if (s < bs - 1e-5) { bs = s; best = P; } }
  console.log(pass, k, '→', best[k], bs.toFixed(4));
}
const f = v => (v * 100).toFixed(1) + '%';
for (const [lab, P] of [['기존', {}], ['조정', best]]) {
  const t = score(P, FAM.test);
  console.log(`\n[${lab}] 검증 시즌 LogLoss ${t.ll.toFixed(4)}`);
  t.ms.forEach(m => console.log(`  ${m.key}: 적중 ${f(m.acc)} Brier ${m.brier.toFixed(4)} LogLoss ${m.ll.toFixed(4)} (기준 ${m.baseLL.toFixed(4)})`));
}
console.log('BEST', JSON.stringify(best));
