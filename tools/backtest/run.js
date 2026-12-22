// 백테스트: 지난 시즌 각 경기를 "경기 전 시점"으로 되돌려 앱 모델로 예측하고 실제 결과와 비교
// 사용: node run.js MODEL.js 리그_시즌 [...]   (예: node run.js ../work/model.js epl_2025 nba_2026)
const fs = require('fs'), path = require('path');
const [modelPath, ...keys] = require.main === module ? process.argv.slice(2) : [process.env.MODEL || path.join(__dirname, '../work/model.js')];
const Model = new Function(fs.readFileSync(modelPath, 'utf8') + '\n;return Model;')();
const LID = { epl: 39, laliga: 140, kl: 292, nba: 1001, kbl: 1004, mlb: 2001, kbo: 2002, wkbl: 1005, vl: 3001, wvl: 3002 };
const SP = { epl: 'soccer', laliga: 'soccer', kl: 'soccer', nba: 'basketball', kbl: 'basketball', mlb: 'baseball', kbo: 'baseball', wkbl: 'basketball', vl: 'volleyball', wvl: 'volleyball' };
const DEF = { ...Model.P };
let PARAMS = JSON.parse(process.env.P || '{}');
const opts = { min: +(process.env.MIN || 3), json: !!process.env.JSON };

function fx(g, lid) {
  return { fixture: { id: g.id, timestamp: g.ts, status: { short: 'FT' } }, league: { id: lid }, teams: { home: { id: g.h }, away: { id: g.a } }, goals: { home: g.hs, away: g.as_ } };
}
function table(prior) {
  const t = {};
  const row = id => t[id] || (t[id] = { team: { id }, all: { played: 0, win: 0, draw: 0, lose: 0 }, gf: 0, ga: 0, points: 0 });
  prior.forEach(g => {
    const h = row(g.h), a = row(g.a);
    h.all.played++; a.all.played++; h.gf += g.hs; h.ga += g.as_; a.gf += g.as_; a.ga += g.hs;
    if (g.hs > g.as_) { h.all.win++; a.all.lose++; h.points += 3; } else if (g.hs < g.as_) { a.all.win++; h.all.lose++; a.points += 3; } else { h.all.draw++; a.all.draw++; h.points++; a.points++; }
  });
  Object.values(t).forEach(r => { r.pf = r.gf / r.all.played; r.pa = r.ga / r.all.played; r.wpct = (r.all.win + r.all.draw / 2) / r.all.played; });
  const pfs = Object.values(t).map(r => r.pf);
  return { rows: t, lg: pfs.length ? 2 * pfs.reduce((a, b) => a + b, 0) / pfs.length : null };
}

function run(key) {
  const lg = key.split('_')[0], lid = LID[lg], sp = SP[lg];
  const games = JSON.parse(fs.readFileSync(path.join(__dirname, 'raw', key + '.json'), 'utf8')).sort((a, b) => a.ts - b.ts);
  const out = [];
  for (let i = 0; i < games.length; i++) {
    const g = games[i];
    const prior = games.filter(x => x.ts < g.ts - 3600);
    const tb = table(prior);
    const th = tb.rows[g.h], ta = tb.rows[g.a];
    if (!th || !ta || th.all.played < opts.min || ta.all.played < opts.min) continue;
    const pf = prior.map(x => fx(x, lid));
    const homeFx = pf.filter(x => x.teams.home.id === g.h || x.teams.away.id === g.h);
    const awayFx = pf.filter(x => x.teams.home.id === g.a || x.teams.away.id === g.a);
    const f = fx(g, lid); f.fixture.status.short = 'NS';
    const T = { h: th, a: ta, lg: tb.lg, rows: tb.rows };
    Object.assign(Model.P, DEF, PARAMS);
    let p;
    if (sp === 'basketball') p = Model.predictHoops({ fixture: f, homeFx, awayFx, table: T, inj: null, mkt: null });
    else if (sp === 'volleyball') p = Model.predictVolley({ fixture: f, homeFx, awayFx, table: T });
    else if (sp === 'baseball') p = Model.predictBase({ fixture: f, homeFx, awayFx, table: T });
    else p = Model.predict({ fixture: f, homeFx, awayFx, injuries: [], homeLineups: [], awayLineups: [], confirmed: null, table: T });
    const r = g.hs > g.as_ ? 'H' : g.hs < g.as_ ? 'A' : 'D';
    out.push({ id: g.id, ts: g.ts, H: p.H, D: p.D || 0, A: p.A, r, mu: p.mu, tot: p.tot, lh: p.lh, la: p.la, hs: g.hs, as: g.as_, hw: th.wpct, aw: ta.wpct });
  }
  return { key, sp, n: games.length, out };
}

function metrics(res) {
  const o = res.out, soc = res.sp === 'soccer';
  const ks = soc ? ['H', 'D', 'A'] : ['H', 'A'];
  const freq = Object.fromEntries(ks.map(k => [k, o.filter(x => x.r === k).length / o.length]));
  let acc = 0, brier = 0, ll = 0, bAcc = 0, bBrier = 0, bLL = 0, wAcc = 0;
  const calib = {};
  o.forEach(x => {
    const P = soc ? { H: x.H, D: x.D, A: x.A } : (() => { const s = x.H + x.A; return { H: x.H / s, A: x.A / s }; })();
    if (!soc && x.r === 'D') return;
    const pick = ks.reduce((a, b) => P[b] > P[a] ? b : a);
    acc += pick === x.r; bAcc += (soc ? 'H' : (freq.H >= freq.A ? 'H' : 'A')) === x.r;
    const wpick = x.hw >= x.aw ? 'H' : 'A'; wAcc += wpick === x.r;
    ks.forEach(k => { brier += (P[k] - (x.r === k)) ** 2; bBrier += (freq[k] - (x.r === k)) ** 2; });
    ll -= Math.log(Math.max(1e-6, P[x.r])); bLL -= Math.log(Math.max(1e-6, freq[x.r]));
    // 보정: 홈 승 확률 구간별 실제 홈 승 비율
    const b = Math.min(9, Math.floor(P.H * 10));
    (calib[b] = calib[b] || { n: 0, w: 0, p: 0 }); calib[b].n++; calib[b].w += x.r === 'H'; calib[b].p += P.H;
  });
  const n = o.filter(x => soc || x.r !== 'D').length;
  return { key: res.key, games: res.n, tested: n, acc: acc / n, base: bAcc / n, wpctPick: wAcc / n, brier: brier / n, baseBrier: bBrier / n, ll: ll / n, baseLL: bLL / n, freq,
    calib: Object.entries(calib).sort((a, b) => a[0] - b[0]).map(([b, c]) => ({ bin: `${b * 10}-${b * 10 + 10}%`, n: c.n, pred: c.p / c.n, act: c.w / c.n })) };
}

module.exports = { run, metrics, Model, setP: p => { PARAMS = p; }, cache: {} };
if (require.main !== module) return;
const all = keys.map(run).map(r => ({ r, m: metrics(r) }));
if (opts.json) { console.log(JSON.stringify(all.map(x => x.m))); fs.writeFileSync(path.join(__dirname, 'last.json'), JSON.stringify(all.map(x => ({ m: x.m, out: x.r.out })))); }
else all.forEach(({ m }) => {
  const f = v => (v * 100).toFixed(1) + '%';
  console.log(`\n== ${m.key}: ${m.tested}/${m.games}경기  적중 ${f(m.acc)} (기준 ${f(m.base)}, 승률 높은 팀 ${f(m.wpctPick)})  Brier ${m.brier.toFixed(4)} (기준 ${m.baseBrier.toFixed(4)})  LogLoss ${m.ll.toFixed(4)} (기준 ${m.baseLL.toFixed(4)})`);
  console.log('   홈승 확률 구간 → 실제: ' + m.calib.map(c => `${c.bin} n${c.n} 예측${f(c.pred)}/실제${f(c.act)}`).join(' | '));
});
