// 예측 모델: 최근 경기 득실 기반 포아송(Dixon-Coles 보정) + 결장/피로/폼 보정
const Model = (() => {
  const FIN = new Set(['FT', 'AET', 'PEN']);
  // 리그별 경기당 평균 총 득점 (대략치)
  const LEAGUE_GOALS = { 39: 2.85, 140: 2.6, 135: 2.65, 78: 3.1, 61: 2.75, 88: 3.1, 94: 2.6, 40: 2.6, 2: 3.0, 3: 2.8, 98: 2.55, 292: 2.5, 293: 2.55 };
  const RHO = -0.08;

  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  // 조정값 (지난 시즌 백테스트로 맞춤). opp = 상대 팀 수준 보정
  // 2026-12 백테스트(EPL·라리가·K리그·NBA·KBL·MLB·KBO 지난 2시즌)로 한 시즌에 맞추고 다음 시즌으로 검증한 값
  const P = { socHome: 0.55, socDecay: 0.97, socK: 6, socWs: 0.9, socTot: 0.5, socForm: 0, socOpp: 0,
    hoopWs: 0.65, hoopSd: 0.9, hoopHca: 0.6, hoopOpp: 0, baseWs: 0.7, baseHome: 0.04, baseTot: 0.3, baseSpread: 0.6, baseShrink: 0.7, baseOpp: 0,
    volWs: 0.5, volHome: 0.004, volK: 0.5, volPs: 0.5 };
  // 상대 수준: 순위표 전체(rows)가 있으면 상대의 경기당 득·실점
  const oppRate = (table, id) => { const r = table?.rows?.[id]; if (!r) return null; const gp = r.all?.played; const pf = r.pf ?? (gp ? r.gf / gp : null), pa = r.pa ?? (gp ? r.ga / gp : null); return pf == null || pa == null ? null : { pf, pa, gp: gp || 10 }; };

  function base(leagueId) {
    const t = LEAGUE_GOALS[leagueId] || 2.7;
    return { home: t * P.socHome, away: t * (1 - P.socHome), avg: t / 2 };
  }

  // 팀 최근 경기 프로필
  function profile(teamId, fixtures, beforeTs, leagueId, table) {
    const b = base(leagueId);
    const fin = (fixtures || [])
      .filter(f => FIN.has(f.fixture.status.short) && f.fixture.timestamp < beforeTs)
      .sort((x, y) => y.fixture.timestamp - x.fixture.timestamp)
      .slice(0, 10);
    let w = 1, sw = 0, gf = 0, ga = 0, pts = 0, pw = 0;
    const form = [];
    fin.forEach((f, i) => {
      const home = f.teams.home.id === teamId;
      const g1 = home ? f.goals.home : f.goals.away;
      const g2 = home ? f.goals.away : f.goals.home;
      // 홈/원정 차이를 걷어낸 득실
      // 상대가 강팀이면 같은 득점도 더 크게 쳐줌
      const o = P.socOpp ? oppRate(table, home ? f.teams.away.id : f.teams.home.id) : null;
      const oD = o ? Math.pow(clamp(o.pa / b.avg, 0.5, 2), P.socOpp) : 1, oA = o ? Math.pow(clamp(o.pf / b.avg, 0.5, 2), P.socOpp) : 1;
      gf += w * g1 * (home ? b.avg / b.home : b.avg / b.away) / oD;
      ga += w * g2 * (home ? b.avg / b.away : b.avg / b.home) / oA;
      sw += w;
      if (i < 5) {
        const r = g1 > g2 ? 'W' : g1 < g2 ? 'L' : 'D';
        form.push({ r, f, home, g1, g2 });
        const wf = 1 - i * 0.12;
        pts += wf * (r === 'W' ? 3 : r === 'D' ? 1 : 0);
        pw += wf;
      }
      w *= P.socDecay;
    });
    const n = fin.length;
    const k = n / (n + P.socK); // 표본이 적으면 평균 쪽으로 당김
    const att = n ? clamp(1 + (gf / sw / b.avg - 1) * k, 0.45, 2.4) : 1;
    const def = n ? clamp(1 + (ga / sw / b.avg - 1) * k, 0.45, 2.4) : 1;
    const last = form[0] || null;
    const restDays = last ? (beforeTs - last.f.fixture.timestamp) / 86400 : null;
    return { att, def, form, n, last, restDays, formPts: pw ? pts / pw : null, gfAvg: n ? fin.reduce((s, f) => s + (f.teams.home.id === teamId ? f.goals.home : f.goals.away), 0) / n : null, gaAvg: n ? fin.reduce((s, f) => s + (f.teams.home.id === teamId ? f.goals.away : f.goals.home), 0) / n : null };
  }

  // 시즌 전체 득실(순위표)을 60%, 최근 흐름을 40% 섞어서 우연한 대량 득점에 덜 흔들리게
  function withSeason(pf, row, leagueId) {
    const gp = row?.all?.played;
    if (!gp || row.gf == null || row.ga == null) return pf;
    const b = base(leagueId), k = gp / (gp + P.socK);
    const sAtt = 1 + ((row.gf / gp) / b.avg - 1) * k, sDef = 1 + ((row.ga / gp) / b.avg - 1) * k;
    return { ...pf, att: clamp(P.socWs * sAtt + (1 - P.socWs) * pf.att, 0.45, 2.4), def: clamp(P.socWs * sDef + (1 - P.socWs) * pf.def, 0.45, 2.4), season: { gp, gf: row.gf, ga: row.ga } };
  }

  // 주전 목록: 최근 경기 선발 라인업들에서 집계
  function usualXI(teamId, lineupSets) {
    const m = new Map();
    let games = 0;
    (lineupSets || []).forEach(ls => {
      const t = (ls || []).find(x => x.team.id === teamId);
      if (!t) return;
      games++;
      t.startXI.forEach(({ player: p }) => {
        const e = m.get(p.id) || { id: p.id, name: p.name, pos: p.pos, starts: 0 };
        e.starts++;
        m.set(p.id, e);
      });
    });
    return { map: m, games };
  }

  const POS_KO = { G: 'GK', D: 'DF', M: 'MF', F: 'FW' };

  // 결장/로테이션 영향
  function absences(teamId, injuries, usual, confirmed) {
    const items = [];
    (injuries || []).filter(i => i.team.id === teamId).forEach(i => {
      const u = usual.map.get(i.player.id);
      const doubt = /question|doubt/i.test(i.player.type || '');
      const key = !!u;
      items.push({
        name: i.player.name, pos: u ? u.pos : null, reason: i.player.reason || '',
        kind: doubt ? '출전 불투명' : '결장', key,
        w: (key ? 1 : 0.15) * (doubt ? 0.5 : 1)
      });
    });
    let rotation = [];
    if (confirmed) {
      const t = confirmed.find(x => x.team.id === teamId);
      if (t) {
        const ids = new Set(t.startXI.map(s => s.player.id));
        const already = new Set((injuries || []).map(i => i.player.id));
        const need = Math.max(1, usual.games);
        usual.map.forEach(u => {
          if (u.starts >= need && !ids.has(u.id) && !already.has(u.id)) {
            rotation.push({ name: u.name, pos: u.pos, reason: '확정 라인업에서 빠짐', kind: '선발 제외', key: true, w: 0.7 });
          }
        });
      }
    }
    const all = items.concat(rotation);
    let own = 1, opp = 1;
    const notes = [];
    all.forEach(a => {
      const o0 = own, p0 = opp;
      if (a.pos === 'F') own *= 1 - 0.07 * a.w;
      else if (a.pos === 'M') { own *= 1 - 0.035 * a.w; opp *= 1 + 0.02 * a.w; }
      else if (a.pos === 'D') opp *= 1 + 0.05 * a.w;
      else if (a.pos === 'G') opp *= 1 + 0.08 * a.w;
      else own *= 1 - 0.02 * a.w;
      a.ownPct = (own / o0 - 1) * 100;
      a.oppPct = (opp / p0 - 1) * 100;
    });
    own = clamp(own, 0.72, 1);
    opp = clamp(opp, 1, 1.32);
    return { items: all, own, opp, keyCount: all.filter(a => a.key).length };
  }

  function restMult(d) {
    if (d == null) return 1;
    if (d < 2.6) return 0.93;
    if (d < 3.6) return 0.97;
    return 1;
  }

  function pois(k, l) {
    let p = Math.exp(-l);
    for (let i = 1; i <= k; i++) p *= l / i;
    return p;
  }

  function tau(x, y, lh, la) {
    if (x === 0 && y === 0) return 1 - lh * la * RHO;
    if (x === 0 && y === 1) return 1 + lh * RHO;
    if (x === 1 && y === 0) return 1 + la * RHO;
    if (x === 1 && y === 1) return 1 - RHO;
    return 1;
  }

  function grid(lh, la, startH = 0, startA = 0, dc = true) {
    const N = 10, g = [];
    let s = 0;
    for (let x = 0; x <= N; x++) {
      g[x] = [];
      for (let y = 0; y <= N; y++) {
        let p = pois(x, lh) * pois(y, la);
        if (dc && startH === 0 && startA === 0) p *= tau(x, y, lh, la);
        g[x][y] = p;
        s += p;
      }
    }
    for (let x = 0; x <= N; x++) for (let y = 0; y <= N; y++) g[x][y] /= s;
    return g;
  }

  function summarize(g, sh = 0, sa = 0) {
    let H = 0, D = 0, A = 0;
    const scores = [];
    g.forEach((row, x) => row.forEach((p, y) => {
      const a = x + sh, b = y + sa;
      if (a > b) H += p; else if (a < b) A += p; else D += p;
      scores.push({ s: `${a}-${b}`, p });
    }));
    scores.sort((a, b) => b.p - a.p);
    return { H, D, A, top: scores.slice(0, 4) };
  }

  // 핸디캡(홈 기준 h): 3-way
  function handicap(g, h) {
    let W = 0, D = 0, L = 0;
    g.forEach((row, x) => row.forEach((p, y) => {
      const d = x + h - y;
      if (Math.abs(d) < 1e-9) D += p; else if (d > 0) W += p; else L += p;
    }));
    return { W, D, L };
  }

  function overUnder(g, line) {
    let O = 0, U = 0;
    g.forEach((row, x) => row.forEach((p, y) => { if (x + y > line) O += p; else if (x + y < line) U += p; }));
    return { O, U };
  }

  // 배당(승무패·언오버)이 말하는 확률에 맞는 기대득점 찾기. 컵대회처럼 리그 수준이 다른 팀끼리 붙는 경기에 씀
  function fitMarket(m) {
    const inv = 1 / m.h + 1 / m.d + 1 / m.a, t = { H: 1 / m.h / inv, D: 1 / m.d / inv, A: 1 / m.a / inv };
    const L = m.ou && m.ou.o > 1 && m.ou.u > 1 && m.ou.line % 1 === 0.5 ? m.ou.line : null, over = L ? (1 / m.ou.o) / (1 / m.ou.o + 1 / m.ou.u) : 0;
    const err = (h, a) => {
      const g = grid(h, a), s = summarize(g);
      let e = (s.H - t.H) ** 2 + (s.D - t.D) ** 2 + (s.A - t.A) ** 2;
      if (L) { let o = 0; g.forEach((r, x) => r.forEach((p, y) => { if (x + y > L) o += p; })); e += 0.2 * (o - over) ** 2; }
      return e;
    };
    let h = 1.4, a = 1.3, e = err(h, a);
    for (let st = 0.6; st > 0.008;) {
      let moved = false;
      for (const [dh, da] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const nh = clamp(h + dh * st, 0.1, 6), na = clamp(a + da * st, 0.1, 6), ne = err(nh, na);
        if (ne < e - 1e-9) { h = nh; a = na; e = ne; moved = true; break; }
      }
      if (!moved) st /= 2;
    }
    return [h, a];
  }

  function predict({ fixture, homeFx, awayFx, injuries, homeLineups, awayLineups, confirmed, table, mkt }) {
    const lid = fixture.league.id;
    const ts = fixture.fixture.timestamp;
    const hId = fixture.teams.home.id, aId = fixture.teams.away.id;
    const b = base(lid);
    const ph = withSeason(profile(hId, homeFx, ts, lid, table), table?.h, lid);
    const pa = withSeason(profile(aId, awayFx, ts, lid, table), table?.a, lid);
    const uh = usualXI(hId, homeLineups);
    const ua = usualXI(aId, awayLineups);
    const ah = absences(hId, injuries, uh, confirmed);
    const aa = absences(aId, injuries, ua, confirmed);
    const rh = restMult(ph.restDays), ra = restMult(pa.restDays);
    const fh = ph.formPts == null ? 1 : 1 + P.socForm * (ph.formPts - 1.4);
    const fa = pa.formPts == null ? 1 : 1 + P.socForm * (pa.formPts - 1.4);

    const raw = { h: b.home * ph.att * pa.def, a: b.away * pa.att * ph.def };
    let lh = raw.h * ah.own * aa.opp * rh * (1 + (1 - ra) / 2) * fh;
    let la = raw.a * aa.own * ah.opp * ra * (1 + (1 - rh) / 2) * fa;
    // 공격·수비 수치가 겹쳐 곱해지며 부풀려지는 것을 막으려고 총득점을 리그 평균 쪽으로 30% 당김
    const T = lh + la, LT = b.home + b.away, sc = ((1 - P.socTot) * T + P.socTot * LT) / T;
    lh = clamp(lh * sc, 0.2, 4.5);
    la = clamp(la * sc, 0.2, 4.5);

    const byMkt = !!(mkt && mkt.h > 1 && mkt.d > 1 && mkt.a > 1);
    if (byMkt) [lh, la] = fitMarket(mkt);

    const g = grid(lh, la);
    const s = summarize(g);
    const ou = overUnder(g, 2.5);
    let btts = 0;
    g.forEach((row, x) => row.forEach((p, y) => { if (x > 0 && y > 0) btts += p; }));

    const adj = [];
    const pct = v => (v - 1) * 100;
    if (Math.abs(pct(ah.own * aa.opp)) >= 1) adj.push({ t: '결장 영향 → 홈 득점 기대', v: pct(ah.own * aa.opp) });
    if (Math.abs(pct(aa.own * ah.opp)) >= 1) adj.push({ t: '결장 영향 → 원정 득점 기대', v: pct(aa.own * ah.opp) });
    if (rh < 1) adj.push({ t: `홈팀 휴식 ${ph.restDays.toFixed(1)}일 (피로)`, v: pct(rh) });
    if (ra < 1) adj.push({ t: `원정팀 휴식 ${pa.restDays.toFixed(1)}일 (피로)`, v: pct(ra) });
    if (Math.abs(pct(fh)) >= 1) adj.push({ t: '홈팀 최근 폼', v: pct(fh) });
    if (Math.abs(pct(fa)) >= 1) adj.push({ t: '원정팀 최근 폼', v: pct(fa) });
    if (Math.abs(pct(sc)) >= 1) adj.push({ t: '총득점을 리그 평균 쪽으로 보정', v: pct(sc) });

    let conf = 0;
    if (ph.n >= 6 && pa.n >= 6) conf++;
    if (uh.games && ua.games) conf++;
    if (confirmed && confirmed.length) conf++;
    if (byMkt) conf = Math.max(conf, 2);
    const confLabel = conf >= 3 ? '높음' : conf === 2 ? '보통' : '낮음';

    return { lh, la, g, ...s, ou, btts, ph, pa, ah, aa, uh, ua, adj: byMkt ? [] : adj, mkt: byMkt, raw, conf: confLabel, hasConfirmed: !!(confirmed && confirmed.length) };
  }

  // 경기 중 실시간 확률: 남은 시간만큼 포아송
  function live(lh, la, gh, ga, elapsed) {
    const rem = clamp((95 - (elapsed || 0)) / 90, 0.02, 1);
    const g = grid(lh * rem, la * rem, gh, ga, false);
    return { ...summarize(g, gh, ga), g, gh, ga };
  }

  // 배당 가치 평가
  function value(probs, odds) {
    const keys = Object.keys(probs);
    const valid = keys.every(k => odds[k] > 1);
    if (!valid) return null;
    const inv = keys.reduce((s, k) => s + 1 / odds[k], 0);
    const out = {};
    keys.forEach(k => {
      const imp = (1 / odds[k]) / inv;
      out[k] = { p: probs[k], imp, ev: probs[k] * odds[k] - 1, odd: odds[k] };
    });
    out._margin = inv - 1;
    return out;
  }

  // ───── 공통: 점수차(홈-원정)·총점 분포. 핸디·언오버는 이것만 보고 계산 ─────
  function dists(g, gh = 0, ga = 0) {
    const md = new Map(), td = new Map();
    g.forEach((row, x) => row.forEach((p, y) => {
      const m = x + gh - (y + ga), t = x + y + gh + ga;
      md.set(m, (md.get(m) || 0) + p); td.set(t, (td.get(t) || 0) + p);
    }));
    return { md: [...md], td: [...td] };
  }
  // 축구: 저장된 기대득점으로 경기 전 확률 상태 재구성
  function ctx(lh, la) { const g = grid(lh, la); return { ...summarize(g), ...dists(g), g }; }

  // 정규분포 누적확률
  function phi(z) { const t = 1 / (1 + 0.2316419 * Math.abs(z)); const d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }

  // ───── 농구 ─────
  const HOOP = { 1001: { hca: 2.4, sd: 12.5, sdt: 18, avg: 229, q: 12 }, 1002: { hca: 3.2, sd: 11, sdt: 15, avg: 163, q: 10 }, 1003: { hca: 3.4, sd: 11, sdt: 15, avg: 166, q: 10 }, 1004: { hca: 2.6, sd: 11, sdt: 15, avg: 160, q: 10 }, 1005: { hca: 1.2, sd: 11, sdt: 14, avg: 129, q: 10 } };
  const hcfg = lid => HOOP[lid] || HOOP[1001];
  // 점수차·총점을 정규분포로 (동점은 연장이라 승패로 나눔)
  function hoopDists(mu, tot, sd, sdt) {
    const md = [];
    let H = 0, A = 0;
    for (let m = -70; m <= 70; m++) {
      if (m === 0) continue;
      const p = phi((m + 0.5 - mu) / sd) - phi((m - 0.5 - mu) / sd);
      md.push([m, p]); if (m > 0) H += p; else A += p;
    }
    const tie = phi((0.5 - mu) / sd) - phi((-0.5 - mu) / sd), hs = H / (H + A);
    md.push([1, tie * hs], [-1, tie * (1 - hs)]);
    H += tie * hs; A += tie * (1 - hs);
    const td = [];
    for (let t = Math.round(tot - 5 * sdt); t <= Math.round(tot + 5 * sdt); t++) td.push([t, phi((t + 0.5 - tot) / sdt) - phi((t - 0.5 - tot) / sdt)]);
    return { H, D: 0, A, md, td };
  }

  // 종목 공통 팀 프로필: 최근 경기 득실·흐름·휴식
  function teamProf(teamId, fixtures, beforeTs, table, opp) {
    const lgH = table?.lg ? table.lg / 2 : null;
    const fin = (fixtures || []).filter(f => FIN.has(f.fixture.status.short) && f.fixture.timestamp < beforeTs)
      .sort((x, y) => y.fixture.timestamp - x.fixture.timestamp).slice(0, 10);
    let w = 1, sw = 0, gf = 0, ga = 0, wins = 0;
    const form = [];
    fin.forEach((f, i) => {
      const home = f.teams.home.id === teamId;
      const g1 = home ? f.goals.home : f.goals.away, g2 = home ? f.goals.away : f.goals.home;
      // 상대 수준 보정: 수비 약한 팀 상대 득점은 깎고, 강팀 상대는 더해줌
      const o = opp && lgH ? oppRate(table, home ? f.teams.away.id : f.teams.home.id) : null;
      const a1 = o ? opp * (o.pa - lgH) : 0, a2 = o ? opp * (o.pf - lgH) : 0;
      gf += w * (g1 - a1); ga += w * (g2 - a2); sw += w; w *= 0.9;
      if (i < 5) { const r = g1 > g2 ? 'W' : g1 < g2 ? 'L' : 'D'; form.push({ r, f, home, g1, g2 }); if (r === 'W') wins++; }
    });
    const n = fin.length, last = form[0] || null;
    return { n, form, last, restDays: last ? (beforeTs - last.f.fixture.timestamp) / 86400 : null,
      rf: n ? gf / sw : null, ra: n ? ga / sw : null, formPts: form.length ? wins / form.length * 3 : null,
      gfAvg: n ? fin.reduce((s, f) => s + (f.teams.home.id === teamId ? f.goals.home : f.goals.away), 0) / n : null,
      gaAvg: n ? fin.reduce((s, f) => s + (f.teams.home.id === teamId ? f.goals.away : f.goals.home), 0) / n : null };
  }
  const mix = (season, recent, ws = 0.6) => season != null && recent != null ? ws * season + (1 - ws) * recent : season ?? recent;

  function predictHoops({ fixture, homeFx, awayFx, table, inj, mkt }) {
    const lid = fixture.league.id, ts = fixture.fixture.timestamp, cfg = hcfg(lid);
    const hId = fixture.teams.home.id, aId = fixture.teams.away.id;
    const ph = teamProf(hId, homeFx, ts, table, P.hoopOpp), pa = teamProf(aId, awayFx, ts, table, P.hoopOpp);
    const half = cfg.avg / 2;
    // 농구는 시즌 득실이 최근 몇 경기보다 훨씬 믿을 만해서 시즌 75%
    const pfH = mix(table?.h?.pf, ph.rf, P.hoopWs) ?? half, paH = mix(table?.h?.pa, ph.ra, P.hoopWs) ?? half;
    const pfA = mix(table?.a?.pf, pa.rf, P.hoopWs) ?? half, paA = mix(table?.a?.pa, pa.ra, P.hoopWs) ?? half;
    const raw = { h: (pfH + paA) / 2 + cfg.hca * P.hoopHca / 2, a: (pfA + paH) / 2 - cfg.hca * P.hoopHca / 2 };
    let eh = raw.h, ea = raw.a;
    const adj = [];
    // 연전(하루 쉬고 경기) 피로
    if (ph.restDays != null && ph.restDays < 1.6) { eh -= 1.5; ea += 0.5; adj.push({ t: '홈팀 연전 (휴식 1일)', pts: -2 }); }
    if (pa.restDays != null && pa.restDays < 1.6) { ea -= 1.5; eh += 0.5; adj.push({ t: '원정팀 연전 (휴식 1일)', pts: 2 }); }
    // 부상: 팀 주요 선수(득점·리바·어시 1위)가 빠지면 크게, 나머지는 작게
    const outOf = tid => {
      const keys = new Set((inj?.leaders?.[tid] || []).map(l => l.id));
      const items = (inj?.list || []).filter(i => i.team === tid).map(i => ({ ...i, key: keys.has(i.id), w: i.out ? 1 : 0.4 }));
      // 오래 빠진 선수는 이미 최근 성적에 녹아 있어서 영향은 작게 잡음
      const pts = Math.min(6, items.reduce((s, i) => s + (i.key ? 2.5 : 0.4) * i.w, 0));
      return { items, pts, keyCount: items.filter(i => i.key && i.out).length };
    };
    const ih = outOf(hId), ia = outOf(aId);
    if (ih.pts >= 0.5) { eh -= ih.pts * 0.7; ea += ih.pts * 0.3; adj.push({ t: '홈팀 부상·결장', pts: -ih.pts }); }
    if (ia.pts >= 0.5) { ea -= ia.pts * 0.7; eh += ia.pts * 0.3; adj.push({ t: '원정팀 부상·결장', pts: ia.pts }); }
    // 최근 흐름 (5경기 승률)
    const fh = ph.formPts != null ? (ph.formPts / 3 - 0.5) * 2 : 0, fa = pa.formPts != null ? (pa.formPts / 3 - 0.5) * 2 : 0;
    if (Math.abs(fh - fa) >= 0.8) { eh += (fh - fa) / 4; ea -= (fh - fa) / 4; adj.push({ t: '최근 5경기 흐름', pts: (fh - fa) / 2 }); }
    let mu = eh - ea, tot = eh + ea;
    // 총점은 리그 평균 쪽으로 15% 당김
    const lgAvg = table?.lg || cfg.avg;
    const t2 = 0.85 * tot + 0.15 * lgAvg;
    if (Math.abs(t2 - tot) >= 1) adj.push({ t: '총점을 리그 평균 쪽으로 보정', pts: t2 - tot, total: true });
    tot = t2;
    // 해외 배당 라인이 있으면 50:50으로 섞음 (농구 배당 라인은 매우 정확함)
    if (mkt?.ah?.line != null) { const m2 = 0.5 * mu + 0.5 * (-mkt.ah.line); adj.push({ t: `해외 핸디 라인(홈 ${mkt.ah.line > 0 ? '+' : ''}${mkt.ah.line})과 반반 섞기`, pts: m2 - mu }); mu = m2; }
    if (mkt?.ou?.line != null) { const t3 = 0.5 * tot + 0.5 * mkt.ou.line; adj.push({ t: `해외 언오버 라인(${mkt.ou.line})과 반반 섞기`, pts: t3 - tot, total: true }); tot = t3; }
    const d = hoopDists(mu, tot, cfg.sd * P.hoopSd, cfg.sdt);
    let conf = 0;
    if (ph.n >= 6 && pa.n >= 6) conf++;
    if (table?.h && table?.a) conf++;
    if (inj?.list) conf++;
    return { sport: 'basketball', mu, tot, eh: (tot + mu) / 2, ea: (tot - mu) / 2, raw, ...d, ph, pa, ih, ia, adj, conf: conf >= 3 ? '높음' : conf === 2 ? '보통' : '낮음', hasConfirmed: false };
  }
  function hoopCtx(lid, mu, tot) { const c = hcfg(lid); return hoopDists(mu, tot, c.sd, c.sdt); }
  // 경기 중: 남은 시간 비율만큼만 불확실성을 남김
  function hoopLive(lid, mu, tot, gh, ga, period, clock) {
    const c = hcfg(lid);
    const [mm, ss] = String(clock || '0:0').split(':').map(Number);
    const left = period > 4 ? (mm || 0) + (ss || 0) / 60 : (4 - period) * c.q + (mm || 0) + (ss || 0) / 60;
    const r = Math.max(0.01, Math.min(1, left / (4 * c.q)));
    return hoopDists(gh - ga + mu * r, gh + ga + tot * r, c.sd * Math.sqrt(r), c.sdt * Math.sqrt(r));
  }

  // ───── 야구 ─────
  const LG_RUNS = 4.4;
  function runGrid(lh, la, gh = 0, ga = 0) {
    const N = 16, g = [];
    let s = 0;
    // 야구 득점은 경기마다 편차가 커서 포아송을 넓게 퍼뜨림 (기대득점 ×0.6/1/1.4 평균)
    const sp = P.baseSpread, pm = (k, l) => (pois(k, l * (1 - sp)) + pois(k, l) + pois(k, l * (1 + sp))) / 3;
    for (let x = 0; x <= N; x++) { g[x] = []; for (let y = 0; y <= N; y++) { const p = pm(x, lh) * pm(y, la); g[x][y] = p; s += p; } }
    for (let x = 0; x <= N; x++) for (let y = 0; y <= N; y++) g[x][y] /= s;
    const sm = summarize(g, gh, ga), d = dists(g, gh, ga);
    // 동점이면 연장: 무승부 확률을 승·패 비율대로 나누고 점수차 ±1로 옮김
    const hs = sm.H / ((sm.H + sm.A) || 1), tie = sm.D;
    d.md = d.md.filter(([m]) => m !== 0).concat([[1, tie * hs], [-1, tie * (1 - hs)]]);
    return { H: sm.H + tie * hs, D: 0, A: sm.A + tie * (1 - hs), top: sm.top, ...d };
  }
  const eraF = (era, lgEra = 4.1) => era == null ? 1 : clamp(0.8 + 0.2 * (era / lgEra), 0.88, 1.15);
  function predictBase({ fixture, homeFx, awayFx, table }) {
    const ts = fixture.fixture.timestamp, hId = fixture.teams.home.id, aId = fixture.teams.away.id;
    const ph = teamProf(hId, homeFx, ts, table, P.baseOpp), pa = teamProf(aId, awayFx, ts, table, P.baseOpp);
    // 리그 평균 득점: 순위표가 있으면 그 리그 실제 평균 (KBO ≈ 5점, MLB ≈ 4.4점)
    const LG = table?.lg ? table.lg / 2 : LG_RUNS, lgEra = LG * 0.92;
    const rsH = mix(table?.h?.pf, ph.rf, P.baseWs) ?? LG, raH = mix(table?.h?.pa, ph.ra, P.baseWs) ?? LG;
    const rsA = mix(table?.a?.pf, pa.rf, P.baseWs) ?? LG, raA = mix(table?.a?.pa, pa.ra, P.baseWs) ?? LG;
    const raw = { h: (rsH + raA) / 2 * (1 + P.baseHome), a: (rsA + raH) / 2 * (1 - P.baseHome) };
    let lh = raw.h, la = raw.a;
    const adj = [];
    const pr = fixture.probables || {};
    // 상대 선발투수 평균자책점(ERA)이 낮을수록 득점 기대가 줄어듦
    const fH = eraF(pr.a?.era, lgEra), fA = eraF(pr.h?.era, lgEra);
    if (pr.a?.era != null) { lh *= fH; adj.push({ t: `원정 선발 ${pr.a.name} (ERA ${pr.a.era.toFixed(2)}) → 홈 득점`, v: (fH - 1) * 100 }); }
    if (pr.h?.era != null) { la *= fA; adj.push({ t: `홈 선발 ${pr.h.name} (ERA ${pr.h.era.toFixed(2)}) → 원정 득점`, v: (fA - 1) * 100 }); }
    const T = lh + la, sc = ((1 - P.baseTot) * T + P.baseTot * 2 * LG) / T;
    lh = clamp(lh * sc, 1.2, 9); la = clamp(la * sc, 1.2, 9);
    if (Math.abs(sc - 1) >= 0.01) adj.push({ t: '총득점을 리그 평균 쪽으로 보정', v: (sc - 1) * 100 });
    const d = runGrid(lh, la);
    // 야구는 이변이 많아서 확률을 50% 쪽으로 당김
    if (P.baseShrink !== 1) { const h = 0.5 + (d.H - 0.5) * P.baseShrink; d.H = h; d.A = 1 - h; }
    let conf = 0;
    if (ph.n >= 6 && pa.n >= 6) conf++;
    if (table?.h && table?.a) conf++;
    if (pr.h?.era != null && pr.a?.era != null) conf++;
    return { sport: 'baseball', lh, la, raw, ...d, ph, pa, adj, conf: conf >= 3 ? '높음' : conf === 2 ? '보통' : '낮음', hasConfirmed: false };
  }
  function baseLive(lh, la, gh, ga, inning) {
    const r = clamp((9.5 - (inning || 1)) / 9, 0.03, 1);
    return runGrid(lh * r, la * r, gh, ga);
  }

  // ───── 배구 ─────
  // 한 랠리(1점)를 이길 확률 p 하나로 세트(25점, 5세트는 15점, 듀스는 2점 차)와 3선승 경기 결과를 계산한다.
  function setWin(p, a = 0, b = 0, to = 25) {
    const q = 1 - p, D = p * p / (p * p + q * q), memo = new Map();
    const f = (x, y) => {
      if (x >= to && x - y >= 2) return 1;
      if (y >= to && y - x >= 2) return 0;
      if (x >= to - 1 && y >= to - 1) { const d = x - y; return d === 0 ? D : d === 1 ? p + q * D : d === -1 ? p * D : d > 0 ? 1 : 0; }
      const k = x * 64 + y; if (memo.has(k)) return memo.get(k);
      const v = p * f(x + 1, y) + q * f(x, y + 1); memo.set(k, v); return v;
    };
    return f(a, b);
  }
  // 세트 승률 → 랠리 승률 (역함수, 이분법)
  function rallyOf(s) {
    s = clamp(s, 0.02, 0.98);
    let lo = 0.3, hi = 0.7;
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (setWin(m) < s) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  // 세트 점수 분포: 지금 세트 스코어(sh:sa)와 진행 중인 세트의 승률(cur)에서 시작
  function volDist(p, sh = 0, sa = 0, cur = null) {
    const s4 = setWin(p), s5 = setWin(p, 0, 0, 15), out = new Map();
    const go = (h, a, pr, first) => {
      if (h === 3 || a === 3) { const k = `${h}:${a}`; out.set(k, (out.get(k) || 0) + pr); return; }
      const w = first ?? (h + a === 4 ? s5 : s4);
      go(h + 1, a, pr * w, null); go(h, a + 1, pr * (1 - w), null);
    };
    go(sh, sa, 1, cur);
    let H = 0; const md = new Map(), td = new Map(), top = [];
    out.forEach((v, k) => { const [h, a] = k.split(':').map(Number); if (h === 3) H += v; md.set(h - a, (md.get(h - a) || 0) + v); td.set(h + a, (td.get(h + a) || 0) + v); top.push({ s: k, p: v }); });
    top.sort((x, y) => y.p - x.p);
    return { H, D: 0, A: 1 - H, md: [...md], td: [...td], top, s4, s5 };
  }
  function predictVolley({ fixture, homeFx, awayFx, table }) {
    const ts = fixture.fixture.timestamp, hId = fixture.teams.home.id, aId = fixture.teams.away.id;
    const ph = teamProf(hId, homeFx, ts, table, 0), pa = teamProf(aId, awayFx, ts, table, 0);
    const share = (f, a) => f != null && a != null && f + a > 0 ? f / (f + a) : null;
    // 세트 득실 비율(시즌·최근) → 랠리 승률, 시즌 득점 비율(점수 득실)이 있으면 섞음
    const strength = (row, pr) => {
      const ss = mix(share(row?.pf, row?.pa), share(pr.rf, pr.ra), P.volWs);
      let r = ss != null ? rallyOf(ss * 0.9 + 0.05) : 0.5;
      if (row?.ps != null) r = (1 - P.volPs) * r + P.volPs * row.ps;
      return { ss, r };
    };
    const H = strength(table?.h, ph), A = strength(table?.a, pa);
    const l5 = H.r * (1 - A.r) / (H.r * (1 - A.r) + A.r * (1 - H.r));
    const p = clamp(0.5 + (l5 - 0.5) * P.volK + P.volHome, 0.35, 0.65);
    const d = volDist(p);
    const adj = [{ t: '홈 코트', v: P.volHome * 100 }];
    let conf = 0;
    if (ph.n >= 6 && pa.n >= 6) conf++;
    if (table?.h && table?.a) conf++;
    if (table?.h?.ps != null) conf++;
    const lh = d.top.reduce((s, x) => s + x.p * +x.s.split(':')[0], 0), la = d.top.reduce((s, x) => s + x.p * +x.s.split(':')[1], 0);
    return { sport: 'volleyball', mu: p, lh, la, rh: H.r, ra: A.r, ...d, ph, pa, adj, conf: conf >= 3 ? '높음' : conf === 2 ? '보통' : '낮음', hasConfirmed: false };
  }
  // 경기 중: 세트 스코어 + 지금 세트 점수
  function volLive(p, sh, sa, ph = 0, pa = 0) {
    const to = sh + sa === 4 ? 15 : 25;
    return volDist(p, sh, sa, ph || pa ? setWin(p, ph, pa, to) : null);
  }

  // 저장된 예측 → 확률 상태
  function ctxOf(pr) {
    if (pr.sport === 'basketball') return hoopCtx(pr.lid, pr.mu, pr.tot);
    if (pr.sport === 'baseball') return runGrid(pr.lh, pr.la);
    if (pr.sport === 'volleyball') return volDist(pr.mu ?? 0.5);
    return ctx(pr.lh, pr.la);
  }
  // 경기 중이면 현재 스코어·시간 반영
  function liveOf(pr, f) {
    const gh = f.goals.home || 0, ga = f.goals.away || 0, st = f.fixture.status;
    if (pr.sport === 'basketball') return hoopLive(pr.lid, pr.mu, pr.tot, gh, ga, st.period, st.clock);
    if (pr.sport === 'baseball') return baseLive(pr.lh, pr.la, gh, ga, st.period);
    if (pr.sport === 'volleyball') return volLive(pr.mu ?? 0.5, gh, ga, st.pts?.[0], st.pts?.[1]);
    const l = live(pr.lh, pr.la, gh, ga, st.elapsed);
    return { ...l, ...dists(l.g, gh, ga) };
  }

  return { P, predict, predictHoops, predictBase, predictVolley, setWin, volDist, live, liveOf, value, handicap, overUnder, ctx, ctxOf, POS_KO, FIN };
})();
