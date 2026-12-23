// 화면과 흐름
const App = (() => {
  const LEAGUES = [
    { id: 39, ko: '프리미어리그', c: '잉글랜드', on: 1 },
    { id: 140, ko: '라리가', c: '스페인', on: 1 },
    { id: 135, ko: '세리에 A', c: '이탈리아', on: 1 },
    { id: 78, ko: '분데스리가', c: '독일', on: 1 },
    { id: 61, ko: '리그 1', c: '프랑스', on: 1 },
    { id: 2, ko: '챔피언스리그', c: 'UEFA', on: 1 },
    { id: 3, ko: '유로파리그', c: 'UEFA', on: 0 },
    { id: 848, ko: '컨퍼런스리그', c: 'UEFA', on: 0 },
    { id: 17, ko: 'AFC 챔피언스리그', c: '아시아 · K리그 팀 출전', on: 0 },
    { id: 88, ko: '에레디비시', c: '네덜란드', on: 0 },
    { id: 94, ko: '프리메이라리가', c: '포르투갈', on: 0 },
    { id: 40, ko: '챔피언십', c: '잉글랜드 2부', on: 0 },
    { id: 98, ko: 'J1 리그', c: '일본', on: 1 },
    { id: 292, ko: 'K리그1', c: '한국 · 다음', on: 1 },
    { id: 293, ko: 'K리그2', c: '한국 · 다음', on: 0 },
    // 컵대회·슈퍼컵 (cup: 순위표 없음, 설정에서 따로 묶음)
    { id: 18, ko: 'AFC 챔피언스리그 2', c: '아시아', on: 1, cup: 1 },
    { id: 7, ko: 'AFC 아시안컵', c: '국가대표', on: 1, cup: 1 },
    { id: 45, ko: 'FA컵', c: '잉글랜드', on: 1, cup: 1 },
    { id: 48, ko: '카라바오컵', c: '잉글랜드 리그컵', on: 1, cup: 1 },
    { id: 143, ko: '코파 델 레이', c: '스페인', on: 1, cup: 1 },
    { id: 137, ko: '코파 이탈리아', c: '이탈리아', on: 1, cup: 1 },
    { id: 81, ko: 'DFB 포칼', c: '독일', on: 1, cup: 1 },
    { id: 66, ko: '쿠프 드 프랑스', c: '프랑스', on: 1, cup: 1 },
    { id: 90, ko: 'KNVB 베이커', c: '네덜란드', on: 1, cup: 1 },
    { id: 96, ko: '타사 드 포르투갈', c: '포르투갈', on: 1, cup: 1 },
    { id: 181, ko: '스코티시컵', c: '스코틀랜드', on: 0, cup: 1 },
    { id: 185, ko: '스코티시 리그컵', c: '스코틀랜드', on: 0, cup: 1 },
    { id: 102, ko: '천황배', c: '일본 FA컵', on: 1, cup: 1 },
    { id: 101, ko: '르방컵', c: '일본 리그컵', on: 1, cup: 1 },
    { id: 531, ko: 'UEFA 슈퍼컵', c: '유럽', on: 1, cup: 1 },
    { id: 528, ko: '커뮤니티 실드', c: '잉글랜드 슈퍼컵', on: 1, cup: 1 },
    { id: 556, ko: '스페인 슈퍼컵', c: '스페인', on: 1, cup: 1 },
    { id: 547, ko: '이탈리아 슈퍼컵', c: '이탈리아', on: 1, cup: 1 },
    { id: 529, ko: '독일 슈퍼컵', c: '독일', on: 1, cup: 1 },
    { id: 526, ko: '프랑스 슈퍼컵', c: '프랑스', on: 1, cup: 1 },
    { id: 543, ko: '네덜란드 슈퍼컵', c: '네덜란드', on: 1, cup: 1 },
    { id: 1001, sp: 'basketball', ko: 'NBA', c: '미국', on: 1 },
    { id: 1002, sp: 'basketball', ko: '유로리그', c: '유럽', on: 0 },
    { id: 1003, sp: 'basketball', ko: 'ACB', c: '스페인', on: 0 },
    { id: 1004, sp: 'basketball', ko: 'KBL', c: '한국 · 다음', on: 1 },
    { id: 1005, sp: 'basketball', ko: 'WKBL', c: '한국 여자농구 · 다음', on: 1 },
    { id: 2001, sp: 'baseball', ko: 'MLB', c: '미국 · 3~10월', on: 1 },
    { id: 2002, sp: 'baseball', ko: 'KBO', c: '한국 · 다음 · 3~10월', on: 1 },
    { id: 2003, sp: 'baseball', ko: 'NPB', c: '일본 · 무료 데이터 출처 없음', on: 0, na: 1 },
    { id: 3001, sp: 'volleyball', ko: 'V리그 남자부', c: '한국 · 다음 · 10~4월', on: 1 },
    { id: 3002, sp: 'volleyball', ko: 'V리그 여자부', c: '한국 · 다음 · 10~4월', on: 1 }
  ];
  LEAGUES.forEach(l => { l.sp = l.sp || 'soccer'; });
  const SPORTS = [['soccer', '축구', '⚽'], ['basketball', '농구', '🏀'], ['baseball', '야구', '⚾'], ['volleyball', '배구', '🏐']];
  const SPKO = Object.fromEntries(SPORTS.map(x => [x[0], x[1]]));
  const LSP = Object.fromEntries(LEAGUES.map(l => [l.id, l.sp]));
  const spOf = f => f.sport || LSP[f.league?.id] || 'soccer';
  const unit = sp => sp === 'soccer' ? '골' : sp === 'volleyball' ? '세트' : '점';
  const LKO = Object.fromEntries(LEAGUES.map(l => [l.id, l.ko]));
  const ORDER = Object.fromEntries(LEAGUES.map((l, i) => [l.id, i]));

  const DEF = { v: 3, leagues: LEAGUES.filter(l => l.on).map(l => l.id), depth: 2, refresh: 15, realtime: true, sport: 'soccer' };
  let S = { ...DEF, ...Store.get('settings', {}) };
  delete S.demo;
  if ((S.v || 0) < 2) { S = { ...S, depth: 2 }; delete S.key; } // API-Football → 무료 데이터로 이전
  // 새로 생긴 기본 리그는 한 번만 켜줌 (사용자가 끈 건 다시 안 켬)
  const known = new Set(S.known || LEAGUES.filter(l => l.sp === 'soccer').map(l => l.id));
  const fresh = LEAGUES.filter(l => l.on && !known.has(l.id)).map(l => l.id);
  if (fresh.length || !S.known || S.v < 3) { S = { ...S, v: Math.max(S.v || 0, 3), leagues: [...new Set([...S.leagues, ...fresh])], known: LEAGUES.map(l => l.id) }; Store.set('settings', S); }
  // v2.1: 한국 리그(K리그1·KBL·KBO)를 기존 사용자에게도 한 번 켜줌
  if ((S.v || 0) < 4) { S = { ...S, v: 4, leagues: [...new Set([...S.leagues, 292, 1004, 2002])] }; Store.set('settings', S); }
  // v3.1: 목록 갱신 기본 15초 (예전 기본 60초였던 경우만)
  if ((S.v || 0) < 5) { S = { ...S, v: 5, refresh: S.refresh >= 60 ? 15 : S.refresh }; Store.set('settings', S); }
  // v3.3: 컵대회를 한 번 켜 줌 (예전엔 기본이 꺼짐이라 있는 줄 모르기 쉬웠음)
  if ((S.v || 0) < 6) { S = { ...S, v: 6, leagues: [...new Set([...S.leagues, ...LEAGUES.filter(l => l.cup && l.on).map(l => l.id)])] }; Store.set('settings', S); }
  if ((S.v || 0) < 7) { S = { ...S, v: 7, leagues: [...new Set([...S.leagues, 101])] }; Store.set('settings', S); }
  const settings = () => S;
  const save = () => Store.set('settings', S);

  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pct = p => Math.round(p * 100) + '%';
  const sgn = x => (x > 0 ? '+' : '') + Math.round(x * 100) + '%';
  const won = n => Math.floor(n).toLocaleString('ko-KR') + '원';
  const hm = ts => { const d = new Date(ts * 1000); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const md = ts => { const d = new Date(ts * 1000); return `${d.getMonth() + 1}/${d.getDate()}`; };
  const addDays = (n, from = new Date()) => { const d = new Date(from); d.setDate(d.getDate() + n); return Api.ymd(d); };
  const isFin = f => Model.FIN.has(f.fixture.status.short);
  const isLive = f => Api.live.has(f.fixture.status.short);
  const enabled = f => S.leagues.includes(f.league.id) && spOf(f) === S.sport;
  const sportLids = () => S.leagues.filter(id => LSP[id] === S.sport);
  const tn = t => Teams.ko(t);
  const nowS = () => Date.now() / 1000;

  function logo(t) {
    const i = esc((tn(t) || '?')[0]);
    return t.logo ? `<img class="logo" src="${esc(t.logo)}" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'ini',textContent:'${i}'}))">`
      : `<span class="ini">${i}</span>`;
  }

  // ───────── 저장소: 예측·배당·조합 ─────────
  const preds = () => Store.get('preds', {});
  const oddsAll = () => Store.get('odds', {});
  const getSlip = () => Store.get('slip', []);
  const setSlip = s => { Store.set('slip', s); slipBadge(); };
  const slipHist = () => Store.get('slips', []);

  function savePred(f, p) {
    const all = preds();
    const old = all[f.fixture.id] || {};
    all[f.fixture.id] = { ...old, d: Api.ymd(new Date(f.fixture.timestamp * 1000)), ts: f.fixture.timestamp, lid: f.league.id, h: tn(f.teams.home), a: tn(f.teams.away), post: isFin(f) || undefined, H: p.H, D: p.D, A: p.A, lh: p.lh, la: p.la, mu: p.mu, tot: p.tot, mk: p.mkt || undefined, sport: spOf(f), at: Date.now(), mv: MV };
    Store.set('preds', all);
  }
  const MV = 5; // 모델 버전: 바뀌면 예정 경기 예측을 다시 계산
  function syncResults(list) {
    const all = preds();
    let ch = false;
    list.forEach(f => { const p = all[f.fixture.id]; if (p && isFin(f) && !p.res) { p.res = [f.goals.home, f.goals.away]; ch = true; } });
    if (ch) Store.set('preds', all);
  }

  const fmtL = l => (l > 0 ? '+' : '') + l;
  // 아시안 핸디·언오버 정산: 쿼터 라인(.25/.75)은 반반 나눠서, 딱 맞으면 적특(원금)
  function asianRet(v0, line, odd) {
    const parts = Math.abs(Math.round(line * 4)) % 2 === 1 ? [line - 0.25, line + 0.25] : [line];
    let r = 0;
    parts.forEach(l => { const v = v0 + l; r += (v > 1e-9 ? odd : Math.abs(v) < 1e-9 ? 1 : 0) / parts.length; });
    return r;
  }
  // dist: [값, 확률] 목록 (점수차 md 또는 총점 td), sg: 부호
  function asian(dist, sg, line, odd) {
    let ev = 0, pw = 0;
    dist.forEach(([v, p]) => { const r = asianRet(sg * v, line, odd); ev += p * r; if (r > 1) pw += p; });
    return { p: pw, ev: ev - 1 };
  }
  function hc3(md, l) { let W = 0, D = 0, L = 0; md.forEach(([m, p]) => { const d = m + l; if (Math.abs(d) < 1e-9) D += p; else if (d > 0) W += p; else L += p; }); return { W, D, L }; }
  function ou2(td, l) { let O = 0, U = 0; td.forEach(([t, p]) => { if (t > l) O += p; else if (t < l) U += p; }); return { O, U }; }

  // 한 경기의 베팅 선택지: 베트맨(직접 입력) + 해외(자동)
  function options(names, o, c, x) {
    const out = [];
    o = o || {};
    const two = (mk, rows, line, src = x.src) => {
      const inv = rows.reduce((s, r) => s + 1 / r.odd, 0);
      rows.forEach(r => {
        const imp = (1 / r.odd) / inv, nm = r.p == null; // nm: 모델 확률 없음 → 배당 환산 확률로 대신
        out.push({ ...r, mk, line, src, imp, margin: inv - 1, nm, p: nm ? imp : r.p, ev: nm ? 1 / inv - 1 : (r.ev ?? r.p * r.odd - 1) });
      });
    };
    const push = (mk, rows, line) => two(mk, rows, line, '베트맨');
    const hasG = !!c?.md, soc = (names.sp || 'soccer') === 'soccer';
    if (x && !soc && x.h > 1 && x.a > 1) two('x12', [
      { k: 'H', side: 'H', p: c?.H, odd: x.h, label: `${names.h} 승`, short: '승' },
      { k: 'A', side: 'A', p: c?.A, odd: x.a, label: `${names.a} 승`, short: '패' }]);
    if (x && soc && x.h > 1 && x.d > 1 && x.a > 1) two('x1x2', [
      { k: 'H', side: 'H', p: c?.H, odd: x.h, label: `${names.h} 승`, short: '승' },
      { k: 'D', side: 'D', p: c?.D, odd: x.d, label: '무승부', short: '무' },
      { k: 'A', side: 'A', p: c?.A, odd: x.a, label: `${names.a} 승`, short: '패' }]);
    if (x && x.ah && x.ah.h > 1 && x.ah.a > 1) {
      const L = x.ah.line, hh = hasG ? asian(c.md, 1, L, x.ah.h) : {}, aa = hasG ? asian(c.md, -1, -L, x.ah.a) : {};
      two('xah', [{ k: 'H', side: 'H', p: hh.p, ev: hh.ev, odd: x.ah.h, label: `${names.h} 핸디 ${fmtL(L)}`, short: `홈 ${fmtL(L)}` },
        { k: 'A', side: 'A', p: aa.p, ev: aa.ev, odd: x.ah.a, label: `${names.a} 핸디 ${fmtL(-L)}`, short: `원정 ${fmtL(-L)}` }], L);
    }
    if (x && x.ou && x.ou.o > 1 && x.ou.u > 1) {
      const L = x.ou.line, ov = hasG ? asian(c.td, 1, -L, x.ou.o) : {}, un = hasG ? asian(c.td, -1, L, x.ou.u) : {};
      two('xou', [{ k: 'O', side: 'O', p: ov.p, ev: ov.ev, odd: x.ou.o, label: `오버 ${L}`, short: `오버 ${L}` },
        { k: 'U', side: 'U', p: un.p, ev: un.ev, odd: x.ou.u, label: `언더 ${L}`, short: `언더 ${L}` }], L);
    }
    if (!soc && o.h > 1 && o.a > 1) push('1x2', [
      { k: 'H', side: 'H', p: c?.H, odd: o.h, label: `${names.h} 승`, short: '승' },
      { k: 'A', side: 'A', p: c?.A, odd: o.a, label: `${names.a} 승`, short: '패' }]);
    if (soc && o.h > 1 && o.d > 1 && o.a > 1) push('1x2', [
      { k: 'H', side: 'H', p: c?.H, odd: o.h, label: `${names.h} 승`, short: '승' },
      { k: 'D', side: 'D', p: c?.D, odd: o.d, label: '무승부', short: '무' },
      { k: 'A', side: 'A', p: c?.A, odd: o.a, label: `${names.a} 승`, short: '패' }]);
    if (o.hl != null && o.hh > 1 && o.ha > 1) {
      const hc = hasG ? hc3(c.md, o.hl) : {};
      const L = (o.hl > 0 ? '+' : '') + o.hl;
      const rows = [{ k: 'W', side: 'H', p: hc.W, odd: o.hh, label: `${names.h} 핸디(${L}) 승`, short: '핸디승' }];
      if (o.hd > 1) rows.push({ k: 'D', side: 'D', p: hc.D, odd: o.hd, label: `핸디(${L}) 무`, short: '핸디무' });
      rows.push({ k: 'L', side: 'A', p: hc.L, odd: o.ha, label: `${names.a} 핸디(${L}) 승`, short: '핸디패' });
      push('hc', rows, o.hl);
    }
    if (o.ul != null && o.uu > 1 && o.uo > 1) {
      const ou = hasG ? ou2(c.td, o.ul) : {};
      push('ou', [{ k: 'U', side: 'U', p: ou.U, odd: o.uu, label: `언더 ${o.ul}`, short: '언더' }, { k: 'O', side: 'O', p: ou.O, odd: o.uo, label: `오버 ${o.ul}`, short: '오버' }], o.ul);
    }
    return out;
  }

  // 추천 등급: 기대값 + 최소 확률
  const kelly = o => o.ev / (o.odd - 1);
  // 모델 성적표: 지난 시즌 경기를 경기 전 시점으로 되돌려 예측한 결과 (scratchpad bt/report.js로 생성)
  const REPORT = [{"lg": "프리미어리그", "season": "25-26", "sp": "soccer", "n": 344, "model": 0.485, "base": 0.419, "wpct": 0.477, "on": 246, "modelO": 0.443, "market": 0.463, "bets": 80, "roi": -0.11, "ci": 0.295}, {"lg": "라리가", "season": "25-26", "sp": "soccer", "n": 343, "model": 0.519, "base": 0.496, "wpct": 0.466, "on": 236, "modelO": 0.521, "market": 0.538, "bets": 101, "roi": -0.086, "ci": 0.261}, {"lg": "K리그1", "season": "2026", "sp": "soccer", "n": 209, "model": 0.392, "base": 0.354, "wpct": 0.364}, {"lg": "NBA", "season": "25-26", "sp": "basketball", "n": 1183, "model": 0.683, "base": 0.553, "wpct": 0.676, "on": 467, "modelO": 0.668, "market": 0.694, "bets": 169, "roi": 0.099, "ci": 0.205}, {"lg": "KBL", "season": "25-26", "sp": "basketball", "n": 253, "model": 0.628, "base": 0.553, "wpct": 0.628}, {"lg": "WKBL", "season": "25-26", "sp": "basketball", "n": 80, "model": 0.662, "base": 0.6, "wpct": 0.613}, {"lg": "MLB", "season": "2026", "sp": "baseball", "n": 2384, "model": 0.536, "base": 0.527, "wpct": 0.54, "on": 688, "modelO": 0.549, "market": 0.565, "bets": 338, "roi": -0.011, "ci": 0.121}, {"lg": "KBO", "season": "2026", "sp": "baseball", "n": 684, "model": 0.554, "base": 0.518, "wpct": 0.556}, {"lg": "V리그 남자부", "season": "25-26", "sp": "volleyball", "n": 115, "model": 0.635, "base": 0.557, "wpct": 0.617}, {"lg": "V리그 여자부", "season": "25-26", "sp": "volleyball", "n": 115, "model": 0.635, "base": 0.583, "wpct": 0.574}];
  function reportCard(sp) {
    const rows = REPORT.filter(r => !sp || r.sp === sp), f = v => v == null ? '-' : Math.round(v * 100) + '%';
    if (!rows.length) return '';
    return `<div class="card rpt"><h2 class="ct">모델 성적표 <span class="sub">· 지난 시즌 검증</span></h2>
      <table class="rpt-t"><thead><tr><th>리그</th><th>모델</th><th>배당</th><th>단순</th><th>추천 수익률</th></tr></thead><tbody>
      ${rows.map(r => `<tr><td><b>${esc(r.lg)}</b><span class="sub"> ${esc(r.season)}</span></td><td><b>${f(r.modelO ?? r.model)}</b></td><td>${r.market != null ? f(r.market) : '-'}</td><td>${f(Math.max(r.base, r.wpct))}</td><td>${r.roi != null ? `${r.roi >= 0 ? '+' : ''}${Math.round(r.roi * 100)}% <span class="sub">±${Math.round(r.ci * 100)}</span>` : '-'}</td></tr>`).join('')}
      </tbody></table>
      <p class="sub" style="margin:8px 0 0">적중 = 가장 높은 확률을 준 결과가 맞은 비율. 배당이 있는 리그는 배당이 남아 있는 같은 경기들끼리 비교했어요. <b>배당</b>은 배당이 가장 낮았던 쪽(시장 예상)의 적중률, <b>단순</b>은 '홈팀' 또는 '승률 높은 팀'만 고른 적중률이에요.</p>
      <p class="sub" style="margin:6px 0 0">결론: 모델은 단순 기준보다는 낫지만 <b>배당(시장)보다는 못 맞혀요</b>. 추천대로 걸었을 때 수익률도 오차(±)가 커서 <b>돈을 번다는 근거가 없어요</b>. 추천은 참고만 하세요.</p></div>`;
  }
  // 컵대회: 지난 컵 636경기에서 자체 모델 43%, 해외 배당 59% 적중 → 배당 기준으로 예측하고(mk) 60% 이상 유력한 쪽만 추천
  const CUPS = new Set(LEAGUES.filter(l => l.cup).map(l => l.id));
  // 컵 예측에 쓸 배당: 해외 배당, 없으면 직접 넣은 베트맨 승무패
  const cupOdds = fid => { const x = Api.xodds(fid), o = oddsAll()[fid] || {}; return mktOk(x) ? x : mktOk(o) ? { h: +o.h, d: +o.d, a: +o.a } : null; };
  const mktOk = x => !!(x && x.h > 1 && x.d > 1 && x.a > 1);
  function grade(opts, conf, lid, mk) {
    if (CUPS.has(lid)) {
      const best = mk ? opts.filter(o => (o.mk === '1x2' || o.mk === 'x1x2') && o.side !== 'D' && !o.nm && o.p >= 0.6).sort((x, y) => y.p - x.p || y.odd - x.odd)[0] : null;
      return best ? { level: '유력', best } : { level: '관망', best: null };
    }
    // 기대값이 비슷하면 확률 높은 쪽을 우선 (켈리 비율 = 기대값 / (배당-1))
    // 시장 확률과 12%p 넘게 차이 나면 모델 쪽 오류일 가능성이 커서 추천에서 뺌
    const best = opts.filter(o => !o.nm && o.p >= 0.28 && o.p - o.imp <= 0.12).sort((x, y) => kelly(y) - kelly(x))[0];
    if (!best) return { level: '관망', best: null };
    if (best.ev >= 0.10 && conf !== '낮음') return { level: '추천', best };
    if (best.ev >= 0.04) return { level: '약한 추천', best };
    return { level: '관망', best };
  }

  function predOpts(fid) {
    const pr = preds()[fid];
    if (!pr || (pr.mv !== MV && pr.ts > nowS())) return [];
    return options({ h: pr.h, a: pr.a, sp: pr.sport }, oddsAll()[fid], Model.ctxOf(pr), Api.xodds(fid));
  }
  function quickGrade(fid) {
    const opts = predOpts(fid);
    return opts.length ? grade(opts, undefined, (preds()[fid] || {}).lid, (preds()[fid] || {}).mk) : null;
  }
  // 조합에 넣을 항목
  const itemOf = (f, o) => ({ fid: f.fixture.id, mk: o.mk, k: o.k, side: o.side, label: o.label, short: o.short, odd: o.odd, p: o.p, imp: o.imp, ev: o.ev, margin: o.margin, line: o.line, src: o.src, home: tn(f.teams.home), away: tn(f.teams.away), ts: f.fixture.timestamp, lid: f.league.id });
  const fxMap = new Map();
  // 목록의 배당 버튼 → 조합 담기 (모델 확률이 없으면 배당 환산 확률로)
  // 목록 카드의 모든 선택지 (모델 예측이 있으면 모델 확률, 없으면 배당 환산 확률)
  function listOpts(f) {
    const fid = f.fixture.id, pr = preds()[fid];
    const ok = pr && !(pr.mv !== MV && pr.ts > nowS());
    return options({ h: tn(f.teams.home), a: tn(f.teams.away), sp: spOf(f) }, oddsAll()[fid], ok ? Model.ctxOf(pr) : null, Api.xodds(fid));
  }
  function pickFromList(fid, mk, k) {
    const f = fxMap.get(+fid);
    if (!f) return;
    const opt = listOpts(f).find(q => q.mk === mk && q.k === k);
    if (opt) addToSlip(itemOf(f, opt));
  }

  // ───────── 실시간 갱신 ─────────
  let tab = 'matches', timer = null, sTimer = null, lastAt = null;
  function stamp() { lastAt = new Date(); usageLabel(); }
  function usageLabel() {
    const u = Api.usage();
    const t = lastAt && S.realtime ? ` · ● ${String(lastAt.getHours()).padStart(2, '0')}:${String(lastAt.getMinutes()).padStart(2, '0')}:${String(lastAt.getSeconds()).padStart(2, '0')}` : '';
    $('#usage').innerHTML = lastAt && S.realtime ? `<i></i>${String(lastAt.getHours()).padStart(2, '0')}:${String(lastAt.getMinutes()).padStart(2, '0')} 갱신` : ''; void u; void t;
  }
  function every(fn) {
    clearInterval(timer);
    if (!S.realtime) return;
    timer = setInterval(() => { if (!document.hidden && !sheetOpen()) fn(); }, S.refresh * 1000);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || !S.realtime) return;
    if (sheetOpen()) sheetTick();
    else if (tab === 'matches') matchesTick();
    else if (tab === 'live') liveLoad(true);
  });

  // ───────── 탭 ─────────
  function setTab(t) {
    tab = t;
    document.querySelectorAll('nav.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
    clearInterval(timer);
    document.body.dataset.tab = t;
    ({ matches, live: liveTab, table: tableTab, slip: slipView, review, settings: settingsView })[t]();
    slipBadge();
    window.scrollTo(0, 0);
  }
  function slipBadge() {
    const items = getSlip(), n = items.length, b = $('#slipN');
    if (b) { b.textContent = n; b.style.display = n ? '' : 'none'; }
    const bar = $('#slipbar');
    if (!bar) return;
    if (!n || tab === 'slip') { bar.className = ''; bar.innerHTML = ''; document.body.classList.remove('hasbar'); return; }
    const c = combo(items);
    bar.className = 'on' + (sheetOpen() ? ' top' : '');
    document.body.classList.add('hasbar');
    bar.innerHTML = `<div><b>조합 ${n}경기</b><span>${c.odd.toFixed(2)}배</span></div><div class="pay">${won(stake)} → <b>${won(payout(stake, c.odd))}</b></div><i>${panelOpen ? '닫기 ▾' : '합계 ▴'}</i>`;
    bar.onclick = () => { panelOpen = !panelOpen; slipBadge(); };
    drawPanel();
  }
  // 조합 합계 창 (아래에서 올라옴)
  let panelOpen = false;
  function drawPanel() {
    const pn = $('#slippanel'), items = getSlip();
    if (!pn) return;
    if (!panelOpen || !items.length || tab === 'slip') { pn.className = ''; pn.innerHTML = ''; if (!items.length) panelOpen = false; return; }
    const c = combo(items), allModel = items.every(i => !i.nm);
    pn.className = 'on' + (sheetOpen() ? ' top' : '');
    pn.innerHTML = `<div class="pp">
      ${items.map((it, i) => `<div class="pi"><div><div class="sub">${esc(it.home)} vs ${esc(it.away)}</div><b>${esc(it.label)}</b> <span class="sub">${esc(it.src || '')}</span></div><div class="po">${it.odd.toFixed(2)}</div><button class="x" data-prm="${i}" aria-label="빼기">×</button></div>`).join('')}
      <div class="pst"><input id="pstake" inputmode="numeric" value="${stake}" aria-label="금액"><span>원</span></div>
      <div class="chips">${[1000, 5000, 10000, 50000, 100000].map(v => `<button class="chip" data-pst="${v}">${v / 10000 >= 1 ? v / 10000 + '만' : v / 1000 + '천'}</button>`).join('')}</div>
      <div class="tot"><div><span>합산 배당 (${items.length}경기)</span><b>${c.odd.toFixed(2)}배</b></div><div><span>예상 적중금</span><b id="ppay">${won(payout(stake, c.odd))}</b></div></div>
      <p class="sub" style="margin:6px 0 0">${allModel ? `모델 기준 적중 확률 ${(c.P * 100).toFixed(1)}% · 기대값 ${sgn(c.ev)}` : '모델 예측이 없는 경기가 있어 적중 확률은 생략했어요.'}${stake > 100000 ? ' · <b class="dn">베트맨 1회 한도 10만원 초과</b>' : ''}</p>
      <div class="row" style="margin-top:8px"><button class="btn" id="pgo">조합 탭에서 저장·자세히</button><button class="btn ghost" id="pclr">비우기</button></div></div>`;
    pn.querySelectorAll('[data-prm]').forEach(b => b.onclick = e => { e.stopPropagation(); const s = getSlip(); s.splice(+b.dataset.prm, 1); setSlip(s); redrawLists(); });
    pn.querySelectorAll('[data-pst]').forEach(b => b.onclick = () => { stake = +b.dataset.pst; Store.set('stake', stake); slipBadge(); });
    $('#pstake').oninput = e => { stake = Math.max(0, parseInt(e.target.value.replace(/\D/g, '')) || 0); Store.set('stake', stake); $('#ppay').textContent = won(payout(stake, c.odd)); const pay = document.querySelector('#slipbar .pay'); if (pay) pay.innerHTML = `${won(stake)} → <b>${won(payout(stake, c.odd))}</b>`; };
    $('#pgo').onclick = () => { panelOpen = false; if (sheetOpen()) { tab = 'slip'; history.back(); } else setTab('slip'); };
    $('#pclr').onclick = () => { setSlip([]); redrawLists(); };
  }
  // 담기 상태가 바뀌면 보이는 목록·분석 화면 버튼을 다시 그림
  function redrawLists() {
    if (sheetOpen() && cur) calcOdds();
    else if (tab === 'matches') drawMatches();
  }
  let toastT = null;
  function toast(t) {
    let el = $('#toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
    el.textContent = t; el.className = 'on';
    clearTimeout(toastT); toastT = setTimeout(() => el.className = '', 2600);
  }

  function errBox(e) { return `<div class="err">${esc(e.message || e)}</div>`; }
  function sportBar() {
    return `<div class="spbar">${SPORTS.map(([k, n, ic]) => `<button class="${S.sport === k ? 'on' : ''}" data-sp="${k}"><span>${ic}</span>${n}</button>`).join('')}</div>`;
  }
  function bindSport(again) {
    document.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { if (S.sport === b.dataset.sp) return; S.sport = b.dataset.sp; save(); again(); });
  }
  const emptyMsg = () => { const m = new Date().getMonth() + 1; return S.sport === 'baseball' && (m < 3 || m > 10) ? '지금은 야구 비시즌이에요 (KBO·MLB 3~10월).' : S.sport === 'volleyball' && m > 4 && m < 10 ? '지금은 배구 비시즌이에요 (V리그 10~4월).' : '켜 둔 리그에 이 날 일정이 없어요.'; };

  const lastScore = new Map();
  // ───── 내 팀 (즐겨찾기) ─────
  const favs = () => Store.get('favs', {});
  const favKey = (t, lid) => `${lid}:${t.id}`;
  const isFav = (t, lid) => !!favs()[favKey(t, lid)];
  function toggleFav(t, f) {
    const all = favs(), k = favKey(t, f.league.id);
    if (all[k]) delete all[k]; else all[k] = { id: t.id, lid: f.league.id, name: tn(t), logo: t.logo || '', sp: spOf(f) };
    Store.set('favs', all);
    return !!all[k];
  }
  const favGame = f => isFav(f.teams.home, f.league.id) || isFav(f.teams.away, f.league.id);

  // ───── 경기 알림 (새 APK의 window.SLNative: 앱을 닫아도 폰이 직접 점수를 확인) ─────
  const NAT = window.SLNative || null;
  const nOpt = () => ({ on: true, favs: true, start: true, goal: true, end: true, before: 10, ...Store.get('nopt', {}) });
  const bells = () => Store.get('bells', {});      // 직접 켠 경기
  const autoW = () => Store.get('autoW', {});      // 내 팀 경기 (자동)
  const muted = () => Store.get('nmute', {});      // 내 팀 경기 중 끈 것
  function wEntry(f) {
    const sp = spOf(f);
    return { id: String(f.fixture.id), fid: String(f.fixture.id), ts: f.fixture.timestamp, h: tn(f.teams.home), a: tn(f.teams.away), lg: LKO[f.league.id] || '', lid: f.league.id, hid: f.teams.home.id, aid: f.teams.away.id, sp, url: Api.notifyUrl(f.fixture.id), poll: sp === 'basketball' ? 300 : 150 };
  }
  const bellOn = id => !!bells()[id] || (nOpt().favs && !!autoW()[id] && !muted()[id]);
  function watchList() {
    const old = nowS() - 6 * 3600, out = {};
    Object.values(bells()).forEach(e => { if (e.ts > old && e.url) out[e.id] = e; });
    if (nOpt().favs) { const m = muted(); Object.values(autoW()).forEach(e => { if (e.ts > old && e.url && !m[e.id] && !out[e.id]) out[e.id] = e; }); }
    return Object.values(out).sort((x, y) => x.ts - y.ts).slice(0, 40);
  }
  function syncWatch() {
    const old = nowS() - 6 * 3600;
    [['bells', bells()], ['autoW', autoW()], ['nmute', muted()]].forEach(([k, m]) => { let ch = false; Object.keys(m).forEach(id => { if ((m[id].ts ?? m[id]) < old) { delete m[id]; ch = true; } }); if (ch) Store.set(k, m); });
    if (NAT) try { NAT.setWatch(JSON.stringify(watchList()), JSON.stringify(nOpt())); } catch { }
  }
  function pruneAuto() { // 내 팀에서 뺀 팀 경기는 자동 알림에서도 뺌
    const a = autoW(); Object.keys(a).forEach(id => { const e = a[id]; if (!isFav({ id: e.hid }, e.lid) && !isFav({ id: e.aid }, e.lid)) delete a[id]; });
    Store.set('autoW', a); syncWatch();
  }
  function noteFixtures(list) { // 목록에서 본 내 팀 경기는 자동으로 알림 목록에
    const a = autoW(); let ch = false;
    (list || []).forEach(f => { if (favGame(f) && !isFin(f) && f.fixture.timestamp > nowS() - 3 * 3600) { const e = wEntry(f), o = a[e.id]; if (e.url && (!o || o.ts !== e.ts)) { a[e.id] = e; ch = true; } } });
    if (ch) { Store.set('autoW', a); syncWatch(); }
  }
  async function scanFavs(force) { // 6시간마다 내 팀 경기 찾기 (오늘 ~ 3일 뒤)
    const fv = Object.values(favs());
    if (!NAT || !fv.length || (!force && Date.now() - Store.get('favScan', 0) < 6 * 3600e3)) return;
    Store.set('favScan', Date.now());
    const lids = [...new Set(fv.map(t => t.lid))];
    for (let k = 0; k <= 3; k++) { try { noteFixtures(await Api.fixturesByDate(Api.ymd(new Date(Date.now() + k * 864e5)), false, lids)); } catch { } }
  }
  function matchRow(f) {
    const st = f.fixture.status.short;
    const lv = isLive(f), fin = isFin(f);
    const p0 = preds()[f.fixture.id];
    const p = p0 && !(p0.mv !== MV && p0.ts > nowS()) ? p0 : null; // 옛 모델 예측은 다시 계산될 때까지 숨김
    const h = f.teams.home, a = f.teams.away, gh = f.goals.home, ga = f.goals.away;
    let foot = '';
    if (p) {
      const soc = spOf(f) === 'soccer';
      const c = lv ? Model.liveOf(p, f) : p;
      const best = [['H', c.H], ['D', c.D], ['A', c.A]].filter(x => soc || x[0] !== 'D').sort((x, y) => y[1] - x[1])[0];
      const who = best[0] === 'H' ? tn(h) : best[0] === 'A' ? tn(a) : '무승부';
      let badge = '';
      if (fin && gh != null) { const pre = [['H', p.H], ['D', p.D], ['A', p.A]].filter(x => soc || x[0] !== 'D').sort((x, y) => y[1] - x[1])[0][0]; const ok = pre === outcome(gh, ga); badge = `<i class="${ok ? 'ok' : 'no'}">${ok ? '적중' : '빗나감'}</i>`; }
      const g = !fin && !lv && quickGrade(f.fixture.id);
      foot = `<div class="mf"><span>${fin ? (p.post || p.at / 1000 > p.ts + 5 * 3600 ? '끝난 뒤 계산' : '경기 전 예측') : lv ? '실시간' : '예측'} <b>${esc(who)}${best[0] === 'D' ? '' : ' 승'} ${pct(fin ? Math.max(p.H, p.A, soc ? p.D : 0) : best[1])}</b></span>${badge}${g && g.level !== '관망' ? `<i class="v">${g.level === '추천' || g.level === '유력' ? g.level : '약추천'} ${esc(g.best.short)}</i>` : ''}</div>`;
    }
    const time = lv ? `<div class="t live"><b><span class="ld"></span>${esc(liveClock(f))}</b></div>`
      : fin ? `<div class="t"><b>종료</b></div>`
      : `<div class="t"><b>${hm(f.fixture.timestamp)}</b>${st === 'NS' ? '' : `<em>${esc({ PST: '연기', CANC: '취소', ABD: '중단' }[st] || st)}</em>`}</div>`;
    const win = (x, y) => fin && x != null && y != null && x > y;
    const lose = (x, y) => fin && x != null && y != null && x < y;
    // 점수가 바뀐 경기는 잠깐 깜빡임
    const sk = `${gh}:${ga}`, prev = lastScore.get(f.fixture.id) || { sk };
    if (prev.sk !== sk && lv) { const [pgh, pga] = prev.sk.split(':'); prev.until = Date.now() + 2500; prev.h = String(gh) !== pgh; prev.a = String(ga) !== pga; }
    prev.sk = sk; lastScore.set(f.fixture.id, prev);
    const fl = prev.until > Date.now(), hotH = fl && prev.h, hotA = fl && prev.a;
    const line = (t, x, y, hot) => `<div class="tl${win(x, y) ? ' w' : ''}${lose(x, y) ? ' l' : ''}">${logo(t)}<span class="nm">${esc(tn(t))}${isFav(t, f.league.id) ? '<i class="fv">★</i>' : ''}</span><b class="${lv ? 'lv' : ''}${hot ? ' hot' : ''}">${x ?? ''}</b></div>`;
    fxMap.set(f.fixture.id, f);
    return `<div class="m${lv ? ' is-live' : ''}${hotH || hotA ? ' scored' : ''}" data-fid="${f.fixture.id}">${time}<div class="tms">${line(h, gh, ga, hotH)}${line(a, ga, gh, hotA)}${foot}</div>${oddsRow(f)}</div>`;
  }
  // 경기 중 시간 표시: 축구 63' · 농구 3Q 5:12 · 야구 5회말
  function liveClock(f) {
    const s = f.fixture.status, sp = spOf(f);
    if (s.short === 'HT') return sp === 'soccer' ? 'HT' : '하프';
    if (s.short === 'P') return '승부차기' + (f.pk ? ` ${f.pk[0]}-${f.pk[1]}` : '');
    if (s.short === 'BT') return s.elapsed > 100 ? '연장 하프' : '연장 대기';
    if (sp === 'basketball') return s.period ? `${s.period > 4 ? 'OT' + (s.period - 4 > 1 ? s.period - 4 : '') : s.period + 'Q'} ${s.clock || ''}`.trim() : 'LIVE';
    if (sp === 'volleyball') return s.period ? `${s.period}세트${s.pts ? ` ${s.pts[0]}:${s.pts[1]}` : ''}` : 'LIVE';
    if (sp === 'baseball') return s.period ? `${s.period}회${/bot|bottom|end/i.test(s.detail) ? '말' : '초'}` : 'LIVE';
    return (s.elapsed || 0) + "'";
  }
  // 카드 아래 배당 버튼: 승무패 · 핸디 · 언더오버 (베트맨 입력값 우선, 없으면 해외 배당)
  function oddsRow(f) {
    if (f.fixture.status.short !== 'NS') return '';
    const fid = f.fixture.id, opts = listOpts(f), slip = getSlip();
    if (!opts.length) return '';
    const pick = (a, b) => { const r = opts.filter(o => o.mk === a); return r.length ? r : opts.filter(o => o.mk === b); };
    const btn = o => {
      const on = slip.some(s => s.fid === fid && s.mk === o.mk && s.k === o.k);
      const val = !o.nm && o.p >= 0.28 && o.ev >= 0.05 && o.p - o.imp <= 0.12;
      return `<button class="ob${on ? ' on' : ''}${val ? ' val' : ''}" data-pick="${fid}|${o.mk}|${o.k}"><span>${esc(o.short)}</span><b>${o.odd.toFixed(2)}</b>${o.nm ? '' : `<em>${pct(o.p)}</em>`}</button>`;
    };
    const grp = (title, rows, wide) => rows.length ? `<div class="og${wide ? ' w' : ''}"><div class="ogt">${title} <i>${esc(rows[0].src === '베트맨' ? '베트맨' : '해외')}</i></div><div class="obs" style="grid-template-columns:repeat(${rows.length},minmax(0,1fr))">${rows.map(btn).join('')}</div></div>` : '';
    const soc = spOf(f) === 'soccer';
    const x12 = soc ? pick('1x2', 'x1x2') : pick('1x2', 'x12'), hc = pick('hc', 'xah'), ou = pick('ou', 'xou');
    const hcT = hc.length ? `핸디 ${hc[0].mk === 'hc' ? '(홈 ' + fmtL(hc[0].line) + ')' : ''}` : '';
    const ouRows = ou.slice().sort((a, b) => (a.k === 'O' ? -1 : 1) - (b.k === 'O' ? -1 : 1));
    return `<div class="obr">${grp(soc ? '승무패' : '승패', x12, true)}<div class="og2">${grp(hcT, hc)}${grp('언더·오버', ouRows)}</div></div>`;
  }

  const SPI = { soccer: '⚽', basketball: '🏀', baseball: '⚾', volleyball: '🏐' };
  function grouped(list) {
    const mine = list.filter(favGame).sort((a, b) => (isLive(b) - isLive(a)) || a.fixture.timestamp - b.fixture.timestamp);
    const pin = mine.length ? `<section class="lgc myt"><div class="lgh2"><span class="lgi">⭐</span><b>내 팀</b><span>${mine.length}경기</span></div>${mine.map(matchRow).join('')}</section>` : '';
    return pin + groupedL(list);
  }
  function groupedL(list) {
    const g = {};
    list.forEach(f => (g[f.league.id] = g[f.league.id] || []).push(f));
    return Object.keys(g).sort((a, b) => ORDER[a] - ORDER[b]).map(lid => {
      const fs = g[lid].sort((a, b) => (isLive(b) - isLive(a)) || a.fixture.timestamp - b.fixture.timestamp);
      const l = fs[0].league, nl = fs.filter(isLive).length;
      return `<section class="lgc"><div class="lgh2">${l.logo ? `<img src="${esc(l.logo)}" alt="">` : `<span class="lgi">${SPI[LSP[lid]] || ''}</span>`}<b>${esc(LKO[lid] || l.name)}</b><span>${esc((LEAGUES.find(x => x.id === +lid) || {}).c?.split(' · ')[0] || '')}</span>${nl ? `<em class="lvc">LIVE ${nl}</em>` : ''}<em>${fs.length}경기</em></div>${fs.map(matchRow).join('')}</section>`;
    }).join('');
  }
  // 날짜 띠: 지난 3일 ~ 다음 7일 + 달력
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  function dateStrip(sel, from, to, max) {
    const items = [];
    for (let n = from; n <= to; n++) {
      const d = addDays(n), x = new Date(d + 'T12:00');
      items.push(`<button class="dchip${d === sel ? ' on' : ''}${n === 0 ? ' today' : ''}" data-date="${d}"><span>${n === 0 ? '오늘' : n === -1 ? '어제' : n === 1 ? '내일' : WD[x.getDay()]}</span><b>${x.getMonth() + 1}.${x.getDate()}</b></button>`);
    }
    const inRange = items.some(t => t.includes(`data-date="${sel}"`));
    const x = new Date(sel + 'T12:00');
    return `<div class="dstrip"><div class="ds">${items.join('')}</div><label class="dcal${inRange ? '' : ' on'}" aria-label="날짜 선택">${inRange ? '📅' : `<b>${x.getMonth() + 1}.${x.getDate()}</b>`}<input type="date" id="pick" value="${sel}"${max ? ` max="${max}"` : ''}></label></div>`;
  }
  function bindStrip(set) {
    document.querySelectorAll('.dchip').forEach(b => b.onclick = () => set(b.dataset.date));
    const pk = $('#pick');
    if (pk) { pk.onchange = e => { if (e.target.value) set(e.target.value); }; pk.parentElement.onclick = ev => { if (ev.target === pk) return; try { pk.showPicker(); } catch { pk.focus(); } }; }
    const on = document.querySelector('.dchip.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  // 빈 날: 가까운 경기 있는 날 찾기 (최대 10일)
  let nextHint = {};
  async function findNear(from, dir) {
    const key = `${S.sport}|${from}|${dir}`;
    if (nextHint[key] !== undefined) return nextHint[key];
    for (let k = 1; k <= 10; k++) {
      const d = Api.ymd(new Date(new Date(from + 'T12:00').getTime() + dir * k * 86400000));
      try { const l = (await Api.fixturesByDate(d, false, sportLids())).filter(enabled); if (l.length) return (nextHint[key] = { d, n: l.length }); } catch { }
    }
    return (nextHint[key] = null);
  }
  function failBox() {
    const f = Api.failed().filter(id => LSP[id] === S.sport);
    return f.length ? `<div class="warn"><b>${f.map(id => esc(LKO[id])).join(', ')}</b> 데이터를 못 받았어요. <button class="lnk" id="retry">다시 시도</button></div>` : '';
  }

  // ───────── 경기 탭 ─────────
  let mDate = Api.today(), mList = null;
  async function matches(force) {
    const v = $('#view');
    v.innerHTML = `${sportBar()}${dateStrip(mDate, -3, 7)}<div id="list">${skel()}</div>`;
    bindSport(() => { mList = null; matches(); });
    bindStrip(d => { mDate = d; matches(); });
    try {
      const want = S.sport;
      const got = await Api.fixturesByDate(mDate, force, sportLids());
      if (want !== S.sport || tab !== 'matches') return; // 그새 종목을 바꿨으면 버림
      mList = got;
      syncResults(mList);
      noteFixtures(mList);
      drawMatches();
      warm(mList.filter(enabled));
      if (mDate === Api.today()) every(matchesTick);
    } catch (e) { $('#list').innerHTML = errBox(e); }
    usageLabel();
  }
  function drawMatches() {
    const el = $('#list');
    if (!el || !mList) return;
    const list = mList.filter(enabled);
    el.innerHTML = failBox() + (list.length ? recBox(list) + grouped(list) + `<p class="disc">경기를 누르면 승부 예측·근거·실시간 중계를 볼 수 있어요.</p>`
      : `<div class="emptyc"><div class="ei">${SPI[S.sport]}</div><b>이 날은 ${SPKO[S.sport]} 경기가 없어요</b><p class="sub">${emptyMsg()}</p><div class="row" id="near" style="justify-content:center"><span class="sub">가까운 경기 찾는 중…</span></div></div>`);
    const rt = $('#retry'); if (rt) rt.onclick = () => matches(true);
    if (!list.length) nearBtns(mDate, d => { mDate = d; matches(); });
  }
  async function nearBtns(from, go) {
    const [p, n] = await Promise.all([findNear(from, -1), findNear(from, 1)]);
    const el = $('#near'); if (!el) return;
    const lab = h => { const x = new Date(h.d + 'T12:00'); return `${x.getMonth() + 1}.${x.getDate()} (${WD[x.getDay()]}) · ${h.n}경기`; };
    el.innerHTML = (p ? `<button class="btn ghost" data-go="${p.d}">← ${lab(p)}</button>` : '') + (n ? `<button class="btn" data-go="${n.d}">${lab(n)} →</button>` : '') || '<span class="sub">앞뒤 10일 안에 경기가 없어요. 설정에서 리그를 켜 보세요.</span>';
    el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  }
  const skel = () => `<div class="lgc sk">${'<div class="m"><div class="t"><b>&nbsp;</b></div><div class="tms"><div class="tl"><span class="nm">&nbsp;</span></div><div class="tl"><span class="nm">&nbsp;</span></div></div></div>'.repeat(4)}</div>`;
  async function tableOf(f) {
    try {
      if (Api.isTs(f.fixture.id)) {
        const t = await Api.tsTable(f), g = id => id ? t.rows.find(r => r.team.id === id) : undefined, h = g(t.h), a = g(t.a);
        return h && a ? { h, a, lg: null } : null;
      }
      const st = await Api.standings(f.league.id);
      const groups = st?.[0]?.league?.standings || [];
      const rows = groups.flat(), rowOf = id => rows.find(r => r.team.id === id);
      const pfs = rows.map(r => r.pf).filter(x => x > 0);
      return { h: rowOf(f.teams.home.id), a: rowOf(f.teams.away.id), lg: pfs.length ? 2 * pfs.reduce((a, b) => a + b, 0) / pfs.length : null };
    } catch { return null; }
  }
  // 모델 추천 (배당 있는 예정 경기 중 기대값 좋은 순)
  function recBox(list) {
    const recs = [];
    list.filter(f => f.fixture.status.short === 'NS').forEach(f => {
      const pr = preds()[f.fixture.id];
      if (!pr) return;
      const g = grade(predOpts(f.fixture.id), pr.q ? '보통' : undefined, f.league.id, pr.mk);
      if (g.level !== '관망') recs.push({ f, g });
    });
    if (!recs.length) return '';
    recs.sort((a, b) => kelly(b.g.best) - kelly(a.g.best));
    const slip = getSlip();
    return `<details class="card recbox"><summary>모델 추천 보기 <span class="sub">· ${Math.min(4, recs.length)}개 · 참고용</span></summary>${recs.slice(0, 4).map(({ f, g }) => {
      const b = g.best, on = slip.some(s => s.fid === f.fixture.id && s.mk === b.mk && s.k === b.k);
      return `<div class="rr" data-fid="${f.fixture.id}"><div><div class="sub">${esc(LKO[f.league.id] || '')} · ${hm(f.fixture.timestamp)} · ${esc(tn(f.teams.home))} vs ${esc(tn(f.teams.away))}</div>
        <div><b>${esc(b.label)}</b> <span class="sub">@${b.odd.toFixed(2)} ${esc(b.src)} · ${g.level === '유력' ? `배당 기준 유력 ${pct(b.p)}` : `모델 ${pct(b.p)} · 기대값 <span class="up">${sgn(b.ev)}</span>`}</span></div></div>
        <button class="add${on ? ' on' : ''}" data-pick="${f.fixture.id}|${b.mk}|${b.k}">${on ? '담김' : '담기'}</button></div>`;
    }).join('')}<p class="sub" style="margin:6px 0 0">해외 배당 기준이면 베트맨 실제 배당은 보통 더 낮아요. 지난 시즌 검증에서 추천대로 걸어도 수익이 난다는 근거는 없었어요 (리뷰 탭 → 모델 성적표).</p></details>`;
  }
  function runModel(f, d) {
    const sp = spOf(f);
    if (sp === 'basketball') return Model.predictHoops({ fixture: f, homeFx: d.homeFx, awayFx: d.awayFx, table: d.table, inj: d.hinj, mkt: Api.xodds(f.fixture.id) });
    if (sp === 'baseball') return Model.predictBase({ fixture: f, homeFx: d.homeFx, awayFx: d.awayFx, table: d.table });
    if (sp === 'volleyball') return Model.predictVolley({ fixture: f, homeFx: d.homeFx, awayFx: d.awayFx, table: d.table });
    return Model.predict({ fixture: f, homeFx: d.homeFx, awayFx: d.awayFx, injuries: d.inj || [], homeLineups: d.homeLineups || [], awayLineups: d.awayLineups || [], confirmed: d.confirmed || null, table: d.table, mkt: CUPS.has(f.league.id) ? cupOdds(f.fixture.id) : null });
  }
  // 예정 경기는 화면에 띄워두는 동안 가볍게 미리 예측 (최근 경기만, 라인업 제외)
  let warming = false;
  async function warm(list) {
    if (warming) return;
    const pr = preds();
    const todo = list.filter(f => f.fixture.status.short === 'NS' && (!pr[f.fixture.id] || pr[f.fixture.id].mv !== MV || (CUPS.has(f.league.id) && !pr[f.fixture.id].mk && cupOdds(f.fixture.id)))).slice(0, 20);
    if (!todo.length) return;
    warming = true;
    for (const f of todo) {
      try {
        const [hf, af] = await Promise.all([Api.teamLast(f.teams.home.id, f.league.id), Api.teamLast(f.teams.away.id, f.league.id)]);
        const table = await tableOf(f);
        const p = runModel(f, { homeFx: hf, awayFx: af, inj: manualInj(f.fixture.id), table });
        savePred(f, p);
        const all = preds(); all[f.fixture.id].q = true; Store.set('preds', all);
      } catch { }
    }
    warming = false;
    if (tab === 'matches' && !sheetOpen()) drawMatches();
    // 계산하는 동안 종목·날짜를 바꿨으면 지금 목록도 이어서 (방금 실패한 경기는 다시 안 함)
    const tried = new Set(list.map(f => f.fixture.id)), rest = tab === 'matches' && mList ? mList.filter(enabled).filter(f => !tried.has(f.fixture.id)) : [];
    if (rest.length) warm(rest);
  }
  // 오늘 목록은 라이브 1회 호출로만 갱신 (진행 중이거나 곧 시작하는 경기가 있을 때만)
  let mSkip = 0;
  async function matchesTick() {
    if (tab !== 'matches' || !mList || mDate !== Api.today()) return;
    if (sheetOpen() && ++mSkip % 4) return; // 경기 화면을 보는 동안엔 뒤 목록은 천천히 (데이터 절약)
    const t = nowS();
    const active = mList.filter(enabled).some(f => isLive(f) || (f.fixture.status.short === 'NS' && f.fixture.timestamp < t + S.refresh));
    if (!active) return;
    try {
      const lids = [...new Set(mList.filter(enabled).filter(f => isLive(f) || (f.fixture.status.short === 'NS' && f.fixture.timestamp < t + S.refresh)).map(f => f.league.id))];
      const lv = await Api.liveAll(true, lids);
      const map = new Map(lv.concat(await Api.tsToday(lids)).map(f => [f.fixture.id, f]));
      let gone = false;
      mList = mList.map(f => { if (map.has(f.fixture.id)) return map.get(f.fixture.id); if (isLive(f)) gone = true; return f; });
      if (gone) mList = await Api.fixturesByDate(mDate, true, sportLids()); // 끝난 경기 최종 스코어 받기
      syncResults(mList);
      drawMatches();
      stamp();
    } catch { }
  }

  // ───────── 라이브 탭 ─────────
  function liveTab() {
    $('#view').innerHTML = `${sportBar()}<div class="lvbar"><span><span class="ld"></span>${S.realtime ? `실시간 · ${S.refresh}초마다 갱신` : '실시간 꺼짐 (설정에서 켜기)'}</span><button class="lnk" id="rf">새로고침</button></div><div id="list">${skel()}</div>`;
    bindSport(liveTab);
    $('#rf').onclick = () => liveLoad(true);
    liveLoad();
    every(() => { if (tab === 'live') liveLoad(true); });
  }
  async function liveLoad(force) {
    const el = $('#list');
    if (!el) return;
    try {
      const all = (await Api.liveAll(force, sportLids())).filter(enabled);
      syncResults(all);
      if (!all.length) {
        const today = (await Api.fixturesByDate(Api.today(), false, sportLids()).catch(() => [])).filter(enabled).filter(f => f.fixture.status.short === 'NS' && f.fixture.timestamp > nowS()).sort((a, b) => a.fixture.timestamp - b.fixture.timestamp);
        el.innerHTML = `<div class="emptyc"><div class="ei">📡</div><b>지금 진행 중인 ${SPKO[S.sport]} 경기가 없어요</b>${today.length ? `<p class="sub">오늘 다음 경기</p>${grouped(today.slice(0, 5))}` : '<p class="sub">오늘 남은 경기도 없어요.</p>'}</div>`;
        stamp(); return;
      }
      el.innerHTML = grouped(all);
      const pr = preds();
      all.forEach(f => {
        if (pr[f.fixture.id]) return;
        const m = document.querySelector(`[data-fid="${f.fixture.id}"] .sc`);
        if (m) m.insertAdjacentHTML('afterend', `<div class="mini"><i>눌러서 분석</i></div>`);
      });
      stamp();
    } catch (e) { el.innerHTML = errBox(e); }
  }

  // ───────── 순위 탭 ─────────
  let tLid = null;
  async function tableTab() {
    const v = $('#view');
    const cupId = new Set(LEAGUES.filter(l => l.cup).map(l => l.id)), tl = sportLids().filter(id => !cupId.has(id)); // 컵은 순위표가 없음
    const lids = tl.length ? tl : LEAGUES.filter(l => l.sp === S.sport && !l.na && !l.cup).map(l => l.id);
    if (!lids.includes(tLid)) tLid = lids[0];
    v.innerHTML = `${sportBar()}<div class="chips">${lids.map(id => `<button class="chip${id === tLid ? ' on' : ''}" data-tl="${id}">${esc(LKO[id])}</button>`).join('')}</div><div id="list">${skel()}</div>`;
    bindSport(tableTab);
    v.querySelectorAll('[data-tl]').forEach(b => b.onclick = () => { tLid = +b.dataset.tl; tableTab(); });
    try {
      const want = tLid;
      const st = await Api.standings(tLid);
      if (want !== tLid || tab !== 'table') return;
      const groups = (st?.[0]?.league?.standings || []).filter(g => g && g.length);
      if (!groups.length) throw new Error('순위표가 아직 없어요.');
      const soc = S.sport === 'soccer', vol = S.sport === 'volleyball', off = !!st[0].league.official || !Api.isKor || true;
      const all = groups.flat(), gnames = [...new Set(all.map(r => r.grp || ''))];
      const f3 = x => x == null ? '-' : x.toFixed(3).replace(/^0/, '');
      const GK = { East: '동부', West: '서부', AL: '아메리칸리그', NL: '내셔널리그', 'Eastern Conference': '동부', 'Western Conference': '서부', 'American League': '아메리칸리그', 'National League': '내셔널리그' };
      $('#list').innerHTML = gnames.map(gn => { const rows = all.filter(r => (r.grp || '') === gn).sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99) || (b.wpct ?? 0) - (a.wpct ?? 0)); const n = rows.length; return `${gn && gnames.length > 1 ? `<div class="grph">${esc(GK[gn] || gn)}</div>` : ''}<div class="card tbl"><table class="stand"><thead><tr><th>#</th><th>팀</th><th>경기</th><th>승</th>${soc ? '<th>무</th>' : ''}<th>패</th>${soc ? '<th>득실</th><th>승점</th>' : vol ? '<th>승점</th><th>세트율</th>' : '<th>승률</th><th>차</th>'}</tr></thead><tbody>
        ${rows.map((r, i) => { const rk = r.rank ?? i + 1, zone = soc ? (rk <= 3 ? 'z1' : rk > n - 2 ? 'z3' : '') : (rk <= Math.ceil(n / 2) ? 'z1' : ''); return `<tr class="${zone}"><td><span class="rk2">${rk}</span></td><td class="tn">${r.team.logo ? `<img class="logo" src="${esc(r.team.logo)}" alt="" loading="lazy">` : ''}<span>${esc(tn(r.team))}</span>${r.streak ? `<em>${esc(r.streak)}</em>` : ''}</td><td>${r.all?.played ?? '-'}</td><td>${r.all?.win ?? '-'}</td>${soc ? `<td>${r.all?.draw ?? '-'}</td>` : ''}<td>${r.all?.lose ?? '-'}</td>${soc ? `<td>${r.goalsDiff > 0 ? '+' : ''}${r.goalsDiff ?? '-'}</td><td><b>${r.points ?? '-'}</b></td>` : vol ? `<td><b>${r.points ?? '-'}</b></td><td>${r.sr != null ? r.sr.toFixed(2) : '-'}</td>` : `<td><b>${f3(r.wpct)}</b></td><td>${r.gb ?? '-'}</td>`}</tr>`; }).join('')}
      </tbody></table></div>`; }).join('') + `<p class="disc">${soc ? '초록 = 상위권 · 빨강 = 강등권 근처' : '초록 = 상위 절반'}${vol ? ' · 세트율 = 딴 세트 ÷ 잃은 세트' : ''} · 승부 예측에 이 순위표의 득실이 쓰여요.</p>`;
      void off;
    } catch (e) { $('#list').innerHTML = errBox(e); }
  }

  // ───────── 조합 탭 ─────────
  let stake = Store.get('stake', 5000), recN = 3, recMode = 'safe';

  function combo(items) {
    const raw = items.reduce((s, i) => s * i.odd, 1);
    const odd = Math.floor(raw * 100) / 100;
    const P = items.reduce((s, i) => s * i.p, 1);
    const I = items.reduce((s, i) => s * i.imp, 1);
    const keep = items.reduce((s, i) => s / (1 + i.margin), 1);
    return { odd, P, I, ev: P * odd - 1, margin: 1 - keep };
  }
  const payout = (st, odd) => Math.floor(st * odd / 10) * 10;
  function outcome(gh, ga) { return gh > ga ? 'H' : gh < ga ? 'A' : 'D'; }
  // 정산 배수: 0 = 실패, 1 = 적특(원금), 배당 = 적중
  function ret(it, res) {
    const [gh, ga] = res;
    if (it.mk === 'xah') return asianRet(it.k === 'H' ? gh - ga : ga - gh, it.k === 'H' ? it.line : -it.line, it.odd);
    if (it.mk === 'xou') return asianRet(it.k === 'O' ? gh + ga : -(gh + ga), it.k === 'O' ? -it.line : it.line, it.odd);
    return settle(it, res) ? it.odd : 0;
  }
  function settle(it, res) {
    const [gh, ga] = res;
    if (it.mk === '1x2' || it.mk === 'x1x2' || it.mk === 'x12') return outcome(gh, ga) === it.k;
    if (it.mk === 'hc') { const d = gh + it.line - ga; return it.k === 'W' ? d > 0 : it.k === 'L' ? d < 0 : Math.abs(d) < 1e-9; }
    const t = gh + ga; return it.k === 'O' ? t > it.line : t < it.line;
  }
  function slipStatus(items) {
    const pr = preds();
    let open = false, mult = 1;
    for (const it of items) {
      const r = pr[it.fid]?.res;
      if (!r) { open = true; continue; }
      const x = ret(it, r);
      if (x === 0) return { s: 'miss', mult: 0 };
      mult *= x;
    }
    return open ? { s: 'open', mult } : { s: 'hit', mult };
  }

  function addToSlip(item) {
    let s = getSlip();
    const same = s.find(x => x.fid === item.fid);
    s = s.filter(x => x.fid !== item.fid); // 같은 경기는 하나만
    const toggleOff = same && same.mk === item.mk && same.k === item.k;
    if (!toggleOff) s.push(item);
    if (same && !toggleOff) toast(`같은 경기는 하나만 담을 수 있어서 '${same.label}' → '${item.label}'로 바꿨어요`);
    setSlip(s);
    return s.some(x => x.fid === item.fid);
  }

  function slipView() {
    const items = getSlip();
    const v = $('#view');
    const c = items.length ? combo(items) : null;
    const stTxt = { hit: ['적중', 'ok'], miss: ['실패', 'no'], open: ['진행 중', 'na'] };
    const hist = slipHist();
    let tStake = 0, tRet = 0, done = 0;
    let month = 0;
    const ym = new Date().getFullYear() * 12 + new Date().getMonth();
    hist.forEach(h => { const d = new Date(h.at); if (d.getFullYear() * 12 + d.getMonth() === ym) month += h.stake; const st = slipStatus(h.items); if (st.s !== 'open') { done++; tStake += h.stake; if (st.s === 'hit') tRet += payout(h.stake, st.mult); } });
    const verdict = c && (c.ev >= 0.05 ? ['좋은 조합', '모델 기준으로 배당이 실제 가능성보다 후한 조합이에요.', 'up'] : c.ev >= -0.05 ? ['보통', '배당과 모델 확률이 비슷해요.', ''] : ['불리한 조합', '모델 기준으로 길게 보면 손해가 나는 조합이에요.', 'dn']);
    v.innerHTML = `
      <div class="card"><h2 class="ct">내 조합 <span class="sub">· ${items.length}경기</span></h2>
        ${items.length ? items.map((it, i) => `<div class="si"><div><div class="sub">${esc(LKO[it.lid] || '')} · ${md(it.ts)} ${hm(it.ts)}</div><div>${esc(it.home)} <span class="sub">vs</span> ${esc(it.away)}</div>
          <div><b>${esc(it.label)}</b> <span class="sub">· ${esc(it.src || '베트맨')} · 모델 ${pct(it.p)} · 기대값 <span class="${it.ev >= 0 ? 'up' : 'dn'}">${sgn(it.ev)}</span></span></div></div>
          <div class="sodd">${it.odd.toFixed(2)}<button class="x" data-rm="${i}" aria-label="빼기">×</button></div></div>`).join('')
        : `<p class="empty" style="padding:20px 0">경기 목록의 <b>승·무·패 배당</b>을 누르거나,<br>분석 화면의 <b>담기</b>, 아래 <b>추천 조합 만들기</b>를 써보세요.</p>`}
      </div>
      ${c ? `<div class="card">
        <label class="sub" for="stake">구매 금액</label>
        <input id="stake" class="big-in" inputmode="numeric" value="${stake}">
        <div class="chips" style="padding-top:8px">${[1000, 5000, 10000, 50000, 100000].map(n => `<button class="chip" data-st="${n}">${(n / 10000 >= 1 ? n / 10000 + '만' : n / 1000 + '천')}</button>`).join('')}</div>
        <div class="tot"><div><span>합산 배당</span><b>${c.odd.toFixed(2)}배</b></div><div><span>예상 적중금</span><b id="pay">${won(payout(stake, c.odd))}</b></div></div>
        <div class="kv" style="margin-top:10px"><div><b>${(c.P * 100).toFixed(1)}%</b><span>모델 적중</span></div><div><b>${(c.I * 100).toFixed(1)}%</b><span>배당 기준</span></div>
          <div><b class="${c.ev >= 0 ? 'up' : 'dn'}">${sgn(c.ev)}</b><span>기대값</span></div><div><b>${(c.margin * 100).toFixed(0)}%</b><span>누적 마진</span></div></div>
        <div class="verdict ${verdict[2]}"><b>${verdict[0]}</b> · ${verdict[1]} 금액 ${won(stake)} 기준 모델 기대 손익은 <b id="evw">${c.ev >= 0 ? '+' : '-'}${won(Math.abs(Math.round(stake * c.ev)))}</b>이에요.</div>
        ${stake > 100000 ? `<div class="err">베트맨 1회 구매 한도(10만원)를 넘었어요.</div>` : ''}
        ${items.some(i => i.src && i.src !== '베트맨') ? `<p class="sub" style="margin:8px 0 0">해외 배당이 섞여 있어요. 베트맨 실제 배당은 보통 이보다 낮으니, 경기 분석 화면에서 베트맨 배당을 넣으면 더 정확해요.</p>` : ''}
        <p class="sub" style="margin:8px 0 0">경기를 많이 묶을수록 운영사 마진이 곱해져서 기대값이 떨어져요. 적중금은 10원 미만을 버린 추정치라 실제와 조금 다를 수 있어요.</p>
        <div class="row" style="margin-top:10px"><button class="btn" id="keep">기록에 저장</button><button class="btn ghost" id="clr">비우기</button></div>
        <p class="sub" id="smsg" style="margin:6px 0 0"></p>
      </div>` : ''}
      <div class="card"><h2 class="ct">추천 조합 만들기</h2>
        <p class="sub" style="margin:0 0 8px">예측해 둔 예정 경기 중 <b>배당이 있는 경기</b>에서 골라요 (베트맨 입력값 우선, 없으면 해외 배당).</p>
        <div class="chips"><button class="chip${recMode === 'safe' ? ' on' : ''}" data-mode="safe">안정형 (적중률 위주)</button><button class="chip${recMode === 'value' ? ' on' : ''}" data-mode="value">가치형 (기대값 위주)</button></div>
        <div class="chips">${[2, 3, 4, 5].map(n => `<button class="chip${recN === n ? ' on' : ''}" data-n="${n}">${n}경기</button>`).join('')}</div>
        <button class="btn" id="mk">추천 조합 만들기</button><p class="sub" id="rmsg" style="margin:8px 0 0"></p>
      </div>
      <div class="card"><h2 class="ct">조합 기록 <span class="sub">· ${hist.length}건</span></h2>
        <div class="fl"><span>이번 달 기록 합계</span><b class="${S.budget && month > S.budget ? 'dn' : ''}">${won(month)}${S.budget ? ` / 한도 ${won(S.budget)}` : ''}</b></div>
        <div class="fl"><span>한 달 한도 <span class="sub">(넘으면 알려줘요 · 비우면 끔)</span></span><input type="text" id="budget" class="bud" inputmode="numeric" value="${S.budget || ''}" placeholder="예: 100000"></div>
        ${S.budget && month > S.budget ? '<div class="err">이번 달 한도를 넘었어요.</div>' : ''}
        ${done ? `<div class="kv" style="margin-bottom:8px"><div><b>${done}</b><span>결과 나온 조합</span></div><div><b>${won(tStake)}</b><span>총 구매</span></div><div><b>${won(tRet)}</b><span>총 적중금</span></div><div><b class="${tRet >= tStake ? 'up' : 'dn'}">${tStake ? sgn(tRet / tStake - 1) : '-'}</b><span>수익률</span></div></div>` : ''}
        ${hist.length ? hist.slice().reverse().map((h, ri) => { const st = slipStatus(h.items), s = st.s; return `<details class="hi"><summary><span class="pill ${stTxt[s][1]}">${stTxt[s][0]}</span> ${h.items.length}경기 · ${h.odd.toFixed(2)}배 · ${won(h.stake)}${s === 'hit' ? ` → <b class="up">${won(payout(h.stake, st.mult))}</b>` : ''}<span class="sub" style="margin-left:auto">${new Date(h.at).getMonth() + 1}/${new Date(h.at).getDate()}</span></summary>
          ${h.items.map(it => { const r = preds()[it.fid]?.res; return `<div class="fl"><span>${esc(it.home)} vs ${esc(it.away)} · ${esc(it.label)} ${it.odd.toFixed(2)}</span><b>${r ? `${r[0]}:${r[1]} ${(x => x === 0 ? '✗' : x === 1 ? '적특' : x < it.odd ? '½' : '✓')(ret(it, r))}` : '대기'}</b></div>`; }).join('')}
          <button class="btn ghost" data-del="${hist.length - 1 - ri}" style="margin-top:6px">기록 삭제</button></details>`; }).join('') : '<p class="sub">저장한 조합이 없어요.</p>'}
      </div>`;
    v.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const s = getSlip(); s.splice(+b.dataset.rm, 1); setSlip(s); slipView(); });
    v.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { recMode = b.dataset.mode; slipView(); });
    v.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { recN = +b.dataset.n; slipView(); });
    const bd = $('#budget'); if (bd) bd.onchange = e => { S.budget = parseInt(e.target.value.replace(/\D/g, '')) || 0; save(); slipView(); };
    v.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { const h = slipHist(); h.splice(+b.dataset.del, 1); Store.set('slips', h); slipView(); });
    $('#mk').onclick = buildRec;
    if (c) {
      const upd = () => { $('#pay').textContent = won(payout(stake, c.odd)); $('#evw').textContent = (c.ev >= 0 ? '+' : '-') + won(Math.abs(Math.round(stake * c.ev))); };
      $('#stake').oninput = e => { stake = Math.max(0, parseInt(e.target.value.replace(/\D/g, '')) || 0); Store.set('stake', stake); upd(); };
      $('#stake').onchange = () => slipView();
      v.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { stake = +b.dataset.st; Store.set('stake', stake); slipView(); });
      $('#keep').onclick = () => { const h = slipHist(); h.push({ at: Date.now(), stake, odd: c.odd, items }); Store.set('slips', h); $('#smsg').textContent = '기록에 저장했어요. 결과가 나오면 자동으로 채점돼요.'; setTimeout(slipView, 700); };
      $('#clr').onclick = () => { setSlip([]); slipView(); };
    }
    refreshSlipResults();
  }

  // 결과가 안 들어온 기록 경기는 한 번 조회해서 채점
  let refreshing = false;
  async function refreshSlipResults() {
    if (refreshing) return;
    const pr = preds();
    const need = [...new Set(slipHist().flatMap(h => h.items).filter(it => !pr[it.fid]?.res && it.ts < nowS() - 2 * 3600).map(it => it.fid))].slice(0, 5);
    if (!need.length) return;
    refreshing = true;
    let got = false;
    for (const fid of need) { try { const f = await Api.fixture(fid, 1800); if (f && isFin(f)) { syncResults([f]); got = true; } } catch { } }
    refreshing = false;
    if (got && tab === 'slip') slipView();
  }

  function buildRec() {
    const pr = preds(), od = oddsAll(), t = nowS();
    const cands = [];
    Object.entries(pr).forEach(([fid, p]) => {
      if (!(p.ts > t) || (CUPS.has(p.lid) && recMode !== 'safe')) return;
      void od;
      const opts = predOpts(fid);
      if (!opts.length) return;
      let best;
      if (CUPS.has(p.lid)) best = grade(opts, undefined, p.lid, p.mk).best;
      else if (recMode === 'safe') best = opts.slice().sort((x, y) => y.p - x.p)[0];
      else best = opts.filter(o => o.p >= 0.3 && o.ev > 0).sort((x, y) => kelly(y) - kelly(x))[0];
      if (best) cands.push({ ...best, fid: +fid, home: p.h, away: p.a, ts: p.ts, lid: p.lid, score: recMode === 'safe' ? best.p : kelly(best) });
    });
    cands.sort((x, y) => y.score - x.score);
    if (cands.length < recN) {
      $('#rmsg').textContent = `조건에 맞는 경기가 ${cands.length}개뿐이에요. 경기 목록을 열어두면 예정 경기 예측이 쌓이고, 배당이 있는 경기가 후보가 돼요.${recMode === 'value' ? ' (가치형은 기대값이 + 인 선택만 골라요)' : ''}`;
      return;
    }
    setSlip(cands.slice(0, recN).map(({ score, ...x }) => x));
    slipView();
  }

  // ───────── 결과 리뷰 ─────────
  let rDate = addDays(-1);
  const OKO = { H: '홈승', D: '무', A: '원정승' };

  function scorePred(p, o) {
    const r = outcome(p.res[0], p.res[1]);
    const pick = [['H', p.H], ['D', p.D], ['A', p.A]].sort((a, b) => b[1] - a[1])[0][0];
    const brier = ['H', 'D', 'A'].reduce((s, k) => s + (p[k] - (k === r ? 1 : 0)) ** 2, 0);
    let vb = null;
    if (o) {
      const g = grade(options({ h: p.h, a: p.a, sp: p.sport }, o, Model.ctxOf(p)), undefined, p.lid);
      if (g.level !== '관망') vb = { label: g.best.label, profit: settle(g.best, p.res) ? g.best.odd - 1 : -1 };
    }
    return { r, pick, hit: pick === r, brier, vb };
  }

  function statBlock(items) {
    const n = items.length, hits = items.filter(x => x.hit).length;
    const br = n ? items.reduce((s, x) => s + x.brier, 0) / n : 0;
    const vbs = items.filter(x => x.vb);
    const roi = vbs.length ? vbs.reduce((s, x) => s + x.vb.profit, 0) / vbs.length : null;
    return `<div class="sum"><div><b>${n}</b><span>예측한 경기</span></div><div><b>${n ? pct(hits / n) : '-'}</b><span>적중률</span></div>
      <div><b>${n ? br.toFixed(2) : '-'}</b><span>브라이어 점수</span></div><div><b class="${roi > 0 ? 'up' : roi < 0 ? 'dn' : ''}">${roi == null ? '-' : sgn(roi)}</b><span>추천픽 ${vbs.length}건 수익률</span></div></div>`;
  }

  async function review(force) {
    const v = $('#view');
    v.innerHTML = `${sportBar()}${dateStrip(rDate, -10, 0, Api.today())}<div id="list">${skel()}</div>`;
    bindSport(review);
    bindStrip(d => { rDate = d; review(); });
    try {
      const all = await Api.fixturesByDate(rDate, force, sportLids());
      syncResults(all);
      const list = all.filter(enabled).sort((a, b) => ORDER[a.league.id] - ORDER[b.league.id] || a.fixture.timestamp - b.fixture.timestamp);
      const pr = preds(), od = oddsAll();
      const fin = list.filter(isFin);
      const todo = fin.filter(f => !pr[f.fixture.id]);
      const scored = [];
      const rows = list.map(f => {
        const fid = f.fixture.id, p = pr[fid];
        let right = `<span class="pill na">${isFin(f) ? '예측 없음' : esc(f.fixture.status.short)}</span>`;
        if (p && isFin(f)) {
          const s = scorePred({ ...p, res: [f.goals.home, f.goals.away] }, od[fid]);
          scored.push(s);
          right = `<div style="text-align:right"><span class="pill ${s.hit ? 'ok' : 'no'}">${s.hit ? '적중' : '빗나감'}</span><div class="sub">예측 ${OKO[s.pick]} ${pct(p[s.pick])}${s.vb ? ` · 추천픽 ${s.vb.profit > 0 ? '+' + s.vb.profit.toFixed(2) : '-1'}` : ''}</div></div>`;
        }
        const res = isFin(f) ? `<b>${f.goals.home} : ${f.goals.away}</b> · ${OKO[outcome(f.goals.home, f.goals.away)]}` : '';
        return `<div class="res" data-fid="${fid}"><div><div class="sub">${esc(LKO[f.league.id] || f.league.name)} · ${hm(f.fixture.timestamp)}</div><div>${esc(tn(f.teams.home))} <span class="sub">vs</span> ${esc(tn(f.teams.away))}</div><div>${res}</div></div>${right}</div>`;
      }).join('');
      const cum = Object.entries(pr).filter(([, p]) => p.res && (p.sport || 'soccer') === S.sport).map(([fid, p]) => scorePred(p, od[fid]));
      const hd = fin.filter(f => outcome(f.goals.home, f.goals.away) === 'H').length, dd = fin.filter(f => outcome(f.goals.home, f.goals.away) === 'D').length;
      $('#list').innerHTML = `
        <div class="card"><h2 class="ct">이 날 결과 <span class="sub">· 종료 ${fin.length}경기 (홈승 ${hd}${S.sport === 'soccer' ? ` · 무 ${dd}` : ''} · 원정승 ${fin.length - hd - dd})</span></h2>${statBlock(scored)}</div>
        ${todo.length ? `<div class="card"><button class="btn" id="bt">예측 없는 ${todo.length}경기 사후 분석</button>
          <p class="sub" style="margin:8px 0 0" id="btm">킥오프 전 데이터(최근 경기)만으로 모델을 돌려서 맞았는지 채점해요.</p></div>` : ''}
        <div class="card">${rows || `<p class="empty">${emptyMsg()}</p>`}</div>
        <div class="card"><h2 class="ct">${SPKO[S.sport]} 누적 기록</h2>${statBlock(cum)}
        <p class="sub" style="margin:10px 0 0">브라이어 점수는 낮을수록 좋아요(찍기 수준 ≈ 0.67). 추천픽 수익률은 배당을 입력한 경기에서 앱이 추천한 선택에 1씩 걸었다고 가정한 결과예요.</p></div>
        ${reportCard(S.sport)}`;
      if (todo.length) $('#bt').onclick = async () => {
        const b = $('#bt'); b.disabled = true;
        let i = 0;
        for (const f of todo) {
          b.textContent = `분석 중 ${++i}/${todo.length}`;
          try {
            const [homeFx, awayFx] = await Promise.all([Api.teamLast(f.teams.home.id, f.league.id), Api.teamLast(f.teams.away.id, f.league.id)]);
            const inj = manualInj(f.fixture.id);
            const p = runModel(f, { homeFx, awayFx, inj, table: await tableOf(f) });
            savePred(f, p);
            const all2 = preds(); all2[f.fixture.id].post = true; Store.set('preds', all2);
          } catch (e) { $('#btm').textContent = e.message; break; }
        }
        syncResults(list);
        review();
      };
    } catch (e) { $('#list').innerHTML = errBox(e); }
    usageLabel();
  }

  // ───────── 설정 ─────────
  function notifyCard() {
    if (!NAT) return `<p class="sub" style="margin:0">경기 시작·득점·종료 알림은 <b>새 앱(3.2)</b>을 설치하면 쓸 수 있어요. 아래 <b>앱 정보</b>에서 받을 수 있어요. 지금 앱 위에 덮어서 설치하면 기록은 그대로예요.</p>`;
    const o = nOpt(), ok = NAT.allowed(), w = watchList(), ck = (k, t) => `<label class="ck"><input type="checkbox" data-no="${k}" ${o[k] ? 'checked' : ''}> ${t}</label>`;
    return `<div class="fl"><span>휴대폰 알림 권한</span><b class="${ok ? 'up' : 'dn'}">${ok ? '허용됨' : '꺼져 있어요'}</b></div>
      ${ok ? '' : '<button class="btn" id="nreq" style="width:100%;margin:6px 0">알림 허용하기</button>'}
      ${ck('on', '경기 알림 사용')}${ck('favs', '내 팀 경기는 자동으로 알림')}${ck('start', '경기 시작')}${ck('goal', '득점 (축구 골 · 야구 득점 · 배구 세트)')}${ck('end', '경기 종료와 최종 스코어')}
      <div class="fl" style="align-items:center;padding-top:8px"><span>시작 전 알림</span><select id="nbefore" style="width:auto">${[0, 10, 30, 60].map(n => `<option value="${n}" ${o.before == n ? 'selected' : ''}>${n ? n + '분 전' : '안 받음'}</option>`).join('')}</select></div>
      <div class="sub" style="margin:10px 0 4px">알림 받을 경기 ${w.length}개</div>
      ${w.length ? `<div class="favl">${w.map(e => `<div class="fvi"><span class="lgi">${SPI[e.sp] || ''}</span><span>${esc(e.h)} vs ${esc(e.a)}<em>${md(e.ts)} ${hm(e.ts)} · ${esc(e.lg)}</em></span><button class="btn ghost" data-unbell="${esc(e.id)}" aria-label="알림 끄기">✕</button></div>`).join('')}</div>` : '<p class="sub" style="margin:0">경기 화면 위쪽 🔕를 누르거나 ☆로 내 팀을 정하면 여기에 생겨요.</p>'}
      <div class="row" style="margin-top:10px"><button class="btn ghost" id="ntest">테스트 알림</button><button class="btn ghost" id="nset">휴대폰 알림 설정</button></div>
      <p class="sub" style="margin:8px 0 0">앱을 닫아도 경기 중에는 2~3분마다 확인해요. 절전 모드에서는 몇 분 늦을 수 있어요. 농구는 점수가 계속 바뀌어서 시작과 종료만 알려요.</p>`;
  }
  function bindNotify() {
    const c = $('#ncard'); if (!c || !NAT) return;
    const re = () => { c.innerHTML = `<h2 class="ct">경기 알림</h2>${notifyCard()}`; bindNotify(); };
    c.querySelectorAll('[data-no]').forEach(x => x.onchange = () => { Store.set('nopt', { ...nOpt(), [x.dataset.no]: x.checked }); syncWatch(); if (x.checked && !NAT.allowed()) NAT.request(); re(); });
    const nb = $('#nbefore'); if (nb) nb.onchange = () => { Store.set('nopt', { ...nOpt(), before: +nb.value }); syncWatch(); };
    const rq = $('#nreq'); if (rq) rq.onclick = () => NAT.request();
    $('#ntest').onclick = () => { if (!NAT.allowed()) { NAT.request(); return; } NAT.test(); };
    $('#nset').onclick = () => NAT.settings();
    c.querySelectorAll('[data-unbell]').forEach(x => x.onclick = () => { const id = x.dataset.unbell, b = bells(), m = muted(), e = b[id] || autoW()[id]; delete b[id]; if (autoW()[id]) m[id] = e.ts; Store.set('bells', b); Store.set('nmute', m); syncWatch(); re(); });
  }
  function settingsView() {
    const v = $('#view');
    v.innerHTML = `<div class="set">
      <div class="card"><h2 class="ct">실시간</h2>
        <label class="ck"><input type="checkbox" id="rt" ${S.realtime ? 'checked' : ''}> 실시간 자동 갱신</label>
        <div class="fl" style="align-items:center;padding-top:10px"><span>목록 갱신 간격</span><select id="refresh" style="width:auto">${[10, 15, 30, 60, 120, 300].map(n => `<option value="${n}" ${S.refresh == n ? 'selected' : ''}>${n < 120 ? n + '초' : n / 60 + '분'}</option>`).join('')}</select></div>
        <p class="sub" style="margin:8px 0 0">한국 리그 경기 화면은 문자중계를 5초마다 받아요. 앱이 화면에 없으면 멈춰요.</p>
      </div>
      <div class="card" id="ncard"><h2 class="ct">경기 알림</h2>${notifyCard()}</div>
      <div class="card"><h2 class="ct">내 팀</h2>
        ${Object.entries(favs()).length ? `<div class="favl">${Object.entries(favs()).map(([k, t]) => `<div class="fvi">${t.logo ? `<img src="${esc(t.logo)}" alt="" onerror="this.style.visibility='hidden'">` : `<span class="lgi">${SPI[t.sp] || ''}</span>`}<span>${esc(t.name)}<em>${esc(LKO[t.lid] || '')}</em></span><button class="lnk" data-unfav="${esc(k)}">빼기</button></div>`).join('')}</div>` : ''}
        <p class="sub" style="margin:6px 0 0">경기 화면에서 팀 이름 옆 ☆을 누르면 추가돼요. 내 팀 경기는 경기 목록 맨 위에 모아서 보여요.</p>
      </div>
      <div class="card"><h2 class="ct">리그</h2>
        ${[...SPORTS.slice(0, 1), ['cup', '컵대회·슈퍼컵', '🏆'], ...SPORTS.slice(1)].map(([k, n, ic]) => { const ls = LEAGUES.filter(l => (k === 'cup' ? l.cup : l.sp === k && !l.cup) && !l.na), on = ls.filter(l => S.leagues.includes(l.id)).length; return `<details class="lgd2"><summary><span>${ic} ${n}</span><em>${on}/${ls.length} 켜짐</em></summary>${ls.map(l => `<label class="ck"><input type="checkbox" data-lg="${l.id}" ${S.leagues.includes(l.id) ? 'checked' : ''}> ${esc(l.ko)} <span class="sub">${esc(l.c)}</span></label>`).join('')}</details>`; }).join('')}
      </div>
      <div class="card"><h2 class="ct">분석</h2>
        <div class="fl" style="align-items:center"><span>주전 파악에 쓸 최근 라인업</span><select id="depth" style="width:auto">${[1, 2, 3].map(n => `<option value="${n}" ${S.depth == n ? 'selected' : ''}>최근 ${n}경기</option>`).join('')}</select></div>
      </div>
      <div class="card"><h2 class="ct">기록</h2>
        <div class="row"><button class="btn ghost" id="cp">기록 백업 (복사)</button><button class="btn ghost" id="ld">백업 불러오기</button></div>
        <div class="row" style="margin-top:8px"><button class="btn ghost" id="cc">캐시 비우기</button><button class="btn ghost" id="cl">예측 기록 지우기</button></div>
        <p class="sub" id="msg" style="margin:8px 0 0"></p>
      </div>
      <details class="card"><summary class="ct" style="cursor:pointer">문제 해결 · 데이터 출처</summary>
        <p class="sub">해외 리그는 ESPN 공개 데이터, 한국 리그(K리그·KBL·KBO)는 다음 스포츠에서 받아요. 둘 다 무료예요. 한국 리그는 앱에서만 받아지고 배당·부상자는 없어요.</p>
        <p class="sub" style="margin:8px 0 6px">한국 리그 경기가 안 뜨면 눌러서 결과 화면을 캡처해 주세요.</p>
        <div class="row"><button class="btn ghost" data-diag="1004">KBL</button><button class="btn ghost" data-diag="292">K리그1</button><button class="btn ghost" data-diag="2002">KBO</button></div>
        <pre id="diag" style="white-space:pre-wrap;word-break:break-all;font-size:12px;margin:8px 0 0;max-height:360px;overflow:auto"></pre>
      </details>
      <div class="card" id="upd"><h2 class="ct">앱 정보</h2><div class="fl"><span>버전</span><b>${esc(window.SL_VER || '')}</b></div><div id="updst"></div></div>
      <p class="disc">스코어랩 · 통계로 확률을 추정하는 참고용 도구예요. 결과를 보장하지 않아요.</p></div>`;
    $('#rt').onchange = e => { S.realtime = e.target.checked; save(); usageLabel(); };
    $('#refresh').onchange = e => { S.refresh = +e.target.value; save(); };
    bindNotify();
    v.querySelectorAll('[data-unfav]').forEach(b => b.onclick = () => { const all = favs(); delete all[b.dataset.unfav]; Store.set('favs', all); pruneAuto(); settingsView(); });
    v.querySelectorAll('[data-lg]').forEach(c => c.onchange = () => { const id = +c.dataset.lg; S.leagues = c.checked ? [...new Set([...S.leagues, id])] : S.leagues.filter(x => x !== id); save(); const d = c.closest('details'); const ls = d.querySelectorAll('[data-lg]'); d.querySelector('em').textContent = `${[...ls].filter(x => x.checked).length}/${ls.length} 켜짐`; });
    v.querySelectorAll('[data-diag]').forEach(b => b.onclick = async () => { const o = $('#diag'); o.textContent = '확인 중…'; o.textContent = navigator.userAgent.slice(-60) + '\n' + await Api.nvDiag(+b.dataset.diag); });
    $('#depth').onchange = e => { S.depth = +e.target.value; save(); };
    const msg = t => $('#msg').textContent = t;
    $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(JSON.stringify({ app: 'scorelab', v: 1, preds: preds(), odds: oddsAll(), slips: slipHist(), absent: Store.get('absent', {}), teamKo: Store.get('teamKo', {}), settings: S })); msg('복사했어요. 메모장이나 카톡 나와의 채팅에 붙여넣어 보관하세요.'); } catch { msg('복사가 막혀 있어요.'); } };
    $('#ld').onclick = async () => {
      let t = ''; try { t = await navigator.clipboard.readText(); } catch { }
      if (!t || !t.includes('preds')) t = prompt('백업한 글을 붙여넣어 주세요') || '';
      try {
        const d = JSON.parse(t.trim()); if (!d || typeof d !== 'object' || !d.preds) throw 0;
        const P = { ...d.preds, ...preds() }; Store.set('preds', P);
        if (d.odds) Store.set('odds', { ...d.odds, ...oddsAll() });
        if (Array.isArray(d.slips)) { const have = new Set(slipHist().map(h => h.at)); Store.set('slips', [...slipHist(), ...d.slips.filter(h => h && h.at && !have.has(h.at))].sort((a, b) => a.at - b.at)); }
        if (d.absent) Store.set('absent', { ...d.absent, ...Store.get('absent', {}) });
        if (d.teamKo) Store.set('teamKo', { ...d.teamKo, ...Store.get('teamKo', {}) });
        msg(`불러왔어요. 예측 ${Object.keys(d.preds).length}개${Array.isArray(d.slips) ? ` · 조합 ${d.slips.length}개` : ''}`);
      } catch { msg('백업 글이 아니에요. 「기록 백업」으로 복사한 글을 그대로 붙여넣어 주세요.'); }
    };
    $('#cc').onclick = () => { Store.clearCache(); msg('캐시를 비웠어요. 다음 조회 때 새로 받아와요.'); };
    let armed = false;
    $('#cl').onclick = () => { if (!armed) { armed = true; $('#cl').textContent = '한 번 더 누르면 삭제'; return; } Store.del('preds'); Store.del('odds'); msg('예측 기록을 지웠어요.'); $('#cl').textContent = '예측 기록 지우기'; armed = false; };
    if (window.SLUpdate) SLUpdate.status($('#updst'));
  }

  // ───────── 경기 분석 ─────────
  // 직접 체크한 결장자 → 모델 입력 형식
  const absentAll = () => Store.get('absent', {});
  function manualInj(fid) {
    const m = absentAll()[fid] || {};
    return Object.entries(m).map(([pid, x]) => ({ player: { id: +pid, name: x.name, type: x.doubt ? 'Questionable' : 'Missing Fixture', reason: '직접 체크' }, team: { id: x.team } }));
  }
  function absentPicker(t, usual) {
    const fid = cur.f.fixture.id;
    const m = absentAll()[fid] || {};
    const list = [...usual.map.values()].sort((a, b) => 'GDMF'.indexOf(a.pos) - 'GDMF'.indexOf(b.pos));
    if (!list.length) return '<p class="sub">최근 라인업이 없어 평소 선발을 모르겠어요.</p>';
    return list.map(u => { const v = m[u.id]; const st = v ? (v.doubt ? 'q' : 'out') : ''; return `<button class="pk ${st}" data-pk="${u.id}" data-team="${t.id}" data-name="${esc(u.name)}"><span class="pos">${Model.POS_KO[u.pos] || '-'}</span>${esc(u.name)}<i>${st === 'out' ? '결장' : st === 'q' ? '불투명' : '출전'}</i></button>`; }).join('');
  }
  function bindPicker() {
    sheet.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => {
      const fid = cur.f.fixture.id, all = absentAll(), m = all[fid] || {}, id = b.dataset.pk, v = m[id];
      if (!v) m[id] = { name: b.dataset.name, team: +b.dataset.team };
      else if (!v.doubt) v.doubt = true;
      else delete m[id];
      all[fid] = m; Store.set('absent', all);
      analyze(fid, false, true); // 저장된 데이터로 바로 다시 계산
    });
  }
  const sheet = $('#sheet');
  const sheetOpen = () => sheet.classList.contains('open');
  let cur = null;

  function openMatch(fid, push = true) {
    if (push) history.pushState({ m: fid }, '');
    sheet.classList.add('open');
    slipBadge();
    document.body.style.overflow = 'hidden';
    sheet.scrollTop = 0;
    analyze(+fid);
    clearInterval(sTimer);
    // 한국 리그는 다음 문자중계를 5초마다 확인 (실시간 중계)
    // 해외 리그는 경기 중이면 ESPN 요약을 8초마다
    if (S.realtime) sTimer = setInterval(() => { if (!document.hidden) sheetTick(); }, (Api.isKor(+fid) ? 5 : 8) * 1000);
  }
  function closeMatch() {
    sheet.classList.remove('open');
    setTimeout(slipBadge, 0);
    sheet.innerHTML = '';
    document.body.style.overflow = '';
    clearInterval(sTimer);
    if (cur) { Live.drop(cur.f.fixture.id); LiveX.drop(cur.f.fixture.id); }
    cur = null;
    if (tab !== 'settings') setTab(tab);
  }
  addEventListener('popstate', () => { if (sheetOpen()) closeMatch(); });

  // 분석 화면 실시간: 경기 중이면 스코어, 킥오프 75분 전부터는 확정 라인업 확인
  let ticking = false;
  async function sheetTick() {
    if (!cur || !sheetOpen() || ticking) return;
    if (sheet.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return; // 입력 중엔 건드리지 않기
    const f = cur.f, t = nowS();
    ticking = true;
    try {
      if (Api.isKor(f.fixture.id) && (isLive(f) || (f.fixture.status.short === 'NS' && f.fixture.timestamp < t + 300))) {
        const r = await Api.gameLive(f.fixture.id);
        if (r && cur && cur.f.fixture.id === r.f.fixture.id) {
          const changed = r.f.fixture.status.short !== f.fixture.status.short && (isFin(r.f) || f.fixture.status.short === 'NS');
          cur.f = r.f; cur.live = r.live; syncResults([r.f]);
          if (changed) render(true); else liveRefresh();
          stamp();
        }
      } else if (Api.isTs(f.fixture.id)) { // 천황배: 새 앱이면 J리그 공식 실시간, 아니면 1분에 한 번 결과만 확인
        const pre = f.fixture.status.short === 'NS' && f.fixture.timestamp > t + 120; // 경기 전: 75분 전부터 1분에 한 번 선발 명단 확인
        if (pre && (f.fixture.timestamp > t + 75 * 60 || cur.ex?.rosters?.length || Date.now() - (cur.luAt || 0) < 60e3)) { ticking = false; return; }
        cur.luAt = Date.now();
        const x = isFin(f) ? null : await Api.espnLive(f.fixture.id).catch(() => null);
        if (x && cur && cur.f.fixture.id === x.f.fixture.id) {
          const changed = x.f.fixture.status.short !== f.fixture.status.short && (isFin(x.f) || f.fixture.status.short === 'NS') || (!cur.ex && x.x.rosters.length > 0);
          cur.f = x.f; cur.ex = x.x; syncResults([x.f]);
          if (changed) render(true); else liveRefresh();
          stamp(); ticking = false; return;
        }
        const r = isFin(f) || f.fixture.timestamp > t ? null : await Api.fixture(f.fixture.id);
        if (r && cur && cur.f.fixture.id === r.fixture.id && (r.fixture.status.short !== f.fixture.status.short || r.goals.home !== f.goals.home || r.goals.away !== f.goals.away)) { cur.f = r; syncResults([r]); render(true); stamp(); }
      } else if (isLive(f) || (f.fixture.status.short === 'NS' && f.fixture.timestamp < t)) {
        const r = await Api.espnLive(f.fixture.id);
        if (r && cur && cur.f.fixture.id === r.f.fixture.id) {
          const changed = r.f.fixture.status.short !== f.fixture.status.short && (isFin(r.f) || f.fixture.status.short === 'NS');
          cur.f = r.f; cur.ex = r.x; syncResults([r.f]);
          if (changed) render(true); else liveRefresh();
          stamp();
        }
      } else if (Api.isKor(f.fixture.id)) {
        // K리그 경기 전: 선발 명단은 1분에 한 번만 확인
        if (spOf(f) === 'soccer' && f.fixture.status.short === 'NS' && f.fixture.timestamp - t < 90 * 60 && !(cur.live && cur.live.hp.some(p => p.isStarted)) && Date.now() - (cur.luAt || 0) > 60e3) {
          cur.luAt = Date.now();
          const r = await Api.gameLive(f.fixture.id);
          if (r && cur && cur.f.fixture.id === r.f.fixture.id) { cur.live = r.live; const lu = sheet.querySelector('#luSlot'); if (lu) lu.innerHTML = Live.lineup(r.live); stamp(); }
        }
      } else if (spOf(f) === 'soccer' && !isFin(f) && !cur.p.hasConfirmed && f.fixture.timestamp - t < 75 * 60) {
        await analyze(f.fixture.id, false, true);
        stamp();
      }
    } catch { }
    ticking = false;
  }

  async function analyze(fid, force = false, quiet = false) {
    let step = 0;
    const total = 5 + S.depth * 2;
    const prog = (t) => { step++; const p = sheet.querySelector('.prog div'); if (p) p.style.width = Math.min(100, step / total * 100) + '%'; const l = sheet.querySelector('#pl'); if (l && t) l.textContent = t; };
    if (!quiet) {
      sheet.innerHTML = `<div class="sh-top"><div class="bar"><button id="bk" aria-label="뒤로">←</button><span>분석 중</span></div></div><div class="prog"><div style="width:4%"></div></div><p class="sub" id="pl" style="text-align:center">경기 정보</p>`;
      $('#bk').onclick = () => history.back();
    }
    try {
      const f = await Api.fixture(fid, 60, force); prog('양 팀 최근 10경기');
      if (!f) throw new Error('경기 정보를 찾지 못했어요.');
      const ts = f.fixture.timestamp, hId = f.teams.home.id, aId = f.teams.away.id;
      const [homeFx, awayFx] = await Promise.all([Api.teamLast(hId, f.league.id, fid), Api.teamLast(aId, f.league.id, fid)]); prog('결장자'); prog('');
      const sp = spOf(f);
      if (sp !== 'soccer') {
        const hinj = sp === 'basketball' ? await Api.injuries(fid) : null; prog('순위');
        if (sp === 'baseball' && Api.isKor(fid)) { const ps = await Api.kboStarters(fid).catch(() => null); if (ps && (ps.h || ps.a)) f.probables = { h: ps.h || f.probables?.h, a: ps.a || f.probables?.a }; }
        const [h2h, table] = await Promise.all([Api.h2h(hId, aId, f.league.id, f.league.season).catch(() => []), tableOf(f)]);
        const p = runModel(f, { homeFx, awayFx, table, hinj });
        if (!isFin(f) && !isLive(f)) savePred(f, p);
        else if (!preds()[fid]) savePred(f, p);
        syncResults([f]);
        if (quiet && (!cur || cur.f.fixture.id !== fid)) return;
        cur = { f, p, table, inj: [], h2h, hinj };
        await withLive();
        render(quiet);
        usageLabel();
        return;
      }
      const inj = manualInj(fid); prog('최근 선발 라인업');
      const lastIds = fx => fx.filter(x => isFin(x) && x.fixture.timestamp < ts).sort((a, b) => b.fixture.timestamp - a.fixture.timestamp).slice(0, S.depth).map(x => x.fixture.id);
      const lu = async ids => { const r = []; for (const id of ids) { r.push(await Api.lineups(id, true).catch(() => [])); prog('최근 선발 라인업'); } return r; };
      const [homeLineups, awayLineups] = await Promise.all([lu(lastIds(homeFx)), lu(lastIds(awayFx))]);
      let confirmed = null;
      if (nowS() > ts - 75 * 60) {
        const r = await Api.lineups(fid, isFin(f), force).catch(() => []);
        confirmed = r && r.length ? r : null;
      }
      prog('순위');
      const h2h = await Api.h2h(hId, aId, f.league.id, f.league.season).catch(() => []);
      const table = await tableOf(f);
      const p = runModel(f, { homeFx, awayFx, inj, homeLineups, awayLineups, confirmed, table });
      if (!isFin(f) && !isLive(f)) savePred(f, p);
      else if (!preds()[fid]) savePred(f, p);
      syncResults([f]);
      if (quiet && (!cur || cur.f.fixture.id !== fid)) return; // 그새 다른 화면으로 갔으면 무시
      cur = { f, p, table, inj, h2h };
      await withLive();
      render(quiet);
      usageLabel();
    } catch (e) {
      if (quiet) return;
      sheet.innerHTML = `<div class="sh-top"><div class="bar"><button id="bk" aria-label="뒤로">←</button><span>분석 실패</span></div></div><div class="sec">${errBox(e)}<button class="btn" id="again">다시 시도</button></div>`;
      $('#bk').onclick = () => history.back();
      $('#again').onclick = () => analyze(fid, true);
    }
  }

  // 한국 리그: 경기 중·종료면 문자중계·기록을 같이 받아옴
  async function withLive() {
    if (!cur) return;
    // K리그: 킥오프 90분 전부터 선발 명단 확인
    const klPre = Api.isKor(cur.f.fixture.id) && spOf(cur.f) === 'soccer' && cur.f.fixture.status.short === 'NS' && cur.f.fixture.timestamp < nowS() + 90 * 60;
    if (!klPre && cur.f.fixture.status.short === 'NS' && cur.f.fixture.timestamp > nowS() + 300) return;
    if (!Api.isKor(cur.f.fixture.id)) {
      if (!isLive(cur.f) && !isFin(cur.f)) return;
      try { const r = await Api.espnLive(cur.f.fixture.id); if (r) { cur.f = r.f; cur.ex = r.x; syncResults([r.f]); } } catch { }
      return;
    }
    try { const r = await Api.gameLive(cur.f.fixture.id); if (r) { cur.f = r.f; cur.live = r.live; syncResults([r.f]); } } catch { }
  }
  // 경기 전 확률 (저장된 경기 전 예측)
  function ctxPre() {
    const { f, p } = cur, sp = spOf(f);
    const pr = preds()[f.fixture.id];
    const src = pr && (pr.lh != null || pr.mu != null) ? pr : p;
    return Model.ctxOf({ sport: sp, lid: f.league.id, lh: src.lh, la: src.la, mu: src.mu, tot: src.tot });
  }
  // 5초 갱신: 화면 전체를 다시 그리지 않고 점수·확률·중계만 바꿈 (스크롤·입력 유지)
  function liveRefresh() {
    if (!cur) return;
    const top = sheet.querySelector('.sh-top');
    if (top) { top.outerHTML = headHTML(); bindHead(); }
    liveRecDraw();
    if (cur.live) { const slot = sheet.querySelector('#trkSlot'); const n = Live.node(cur.f.fixture.id, cur.f, cur.live); if (slot) slot.replaceWith(n); }
    if (cur.live && spOf(cur.f) === 'soccer') { const lu = sheet.querySelector('#luSlot'); if (lu) lu.innerHTML = Live.lineup(cur.live); }
    if (cur.ex) { const slot = sheet.querySelector('#trkSlot'); const n = LiveX.node(cur.f.fixture.id, cur.f, cur.ex); if (slot) slot.replaceWith(n); }
    calcOdds();
  }
  function liveRecDraw() {
    const box = sheet.querySelector('#liveRec');
    if (!box) return;
    const { f } = cur;
    if (!isLive(f) || !cur.live) { box.style.display = 'none'; return; }
    box.style.display = '';
    box.innerHTML = Live.analysis(f, cur.live, ctxNow(), ctxPre(), preds()[f.fixture.id] || cur.p);
  }

  // 현재 확률 상태 (경기 중이면 스코어·시간 반영)
  function ctxNow() {
    const { f, p } = cur;
    const sp = spOf(f);
    const pr = preds()[f.fixture.id] || { sport: sp, lid: f.league.id, lh: p.lh, la: p.la, mu: p.mu, tot: p.tot };
    const rec = { ...pr, sport: sp, lid: f.league.id };
    if (isLive(f)) return Model.liveOf(rec, f);
    return Model.ctxOf({ sport: sp, lid: f.league.id, lh: p.lh, la: p.la, mu: p.mu, tot: p.tot });
  }

  function render(keepScroll) {
    const { f, p } = cur;
    const fid = f.fixture.id;
    const y = sheet.scrollTop;
    const pr = preds()[fid] || p;
    const lv = isLive(f), fin = isFin(f);
    const gh = f.goals.home, ga = f.goals.away;
    const probs = ctxNow();
    const sp = spOf(f), soc = sp === 'soccer';
    const h = f.teams.home, a = f.teams.away;
    void gh; void ga; void probs;

    const hasTrk = !!((cur.live || cur.ex) && (lv || fin)) || (soc && (lv || fin) && (f.events || []).length > 0);
    const panes = [['sum', '요약'], hasTrk && ['trk', lv ? '실시간 중계' : '중계 기록'], ['ana', '분석'], ['h2h', '전적'], !fin && ['odds', '배당']].filter(Boolean);
    if (!cur.pane || !panes.some(x => x[0] === cur.pane)) cur.pane = lv && hasTrk ? 'trk' : 'sum';
    const row = (lab, x, y, hi = true) => x == null || y == null ? '' : `<div class="cmp"><b class="${(hi ? x > y : x < y) ? 'bt' : ''}">${x}</b><span>${lab}</span><b class="${(hi ? y > x : y < x) ? 'bt' : ''}">${y}</b></div>`;
    const th = cur.table?.h, ta = cur.table?.a, f1 = v => v == null ? null : +v.toFixed(soc ? 2 : 1);
    sheet.innerHTML = `
    ${headHTML()}
    <nav class="ptabs">${panes.map(([k, n]) => `<button data-pane="${k}" class="${cur.pane === k ? 'on' : ''}">${n}</button>`).join('')}</nav>
    <div class="pane" data-p="sum">
      <div class="sec card rec lvrec" id="liveRec" style="display:none"></div>
      <div class="sec card rec" id="recSec"></div>
      <div id="luSlot">${soc && cur.live ? Live.lineup(cur.live) : f.fixture.status.short === 'NS' ? preXI(cur.ex, f) : ''}</div>
      ${soc ? soccerSecs(f, p, fid, lv, fin) : sp === 'basketball' ? hoopSecs(f, p) : sp === 'volleyball' ? volSecs(f, p) : baseSecs(f, p)}
    </div>
    <div class="pane" data-p="trk"><div id="trkSlot"></div>${soc && (lv || fin) && !cur.live && !cur.ex ? eventsSec(f, pr) : ''}</div>
    <div class="pane" data-p="ana">
      ${adjSec(p, sp)}
      <div class="sec card"><h2>최근 흐름 <em>직전 경기 포함</em></h2>
        <div class="cols"><div>${formBox(h, p.ph, cur.table?.h)}</div><div>${formBox(a, p.pa, cur.table?.a)}</div></div>
      </div>
    </div>
    <div class="pane" data-p="h2h">
      ${th || ta ? `<div class="sec card"><h2>시즌 비교 <em>${soc ? '경기당 득실' : '경기당 득실점'}</em></h2>
        <div class="cmp hd"><b>${esc(tn(h))}</b><span></span><b>${esc(tn(a))}</b></div>
        ${row('순위', th?.rank, ta?.rank, false)}${soc ? row('승점', th?.points, ta?.points) : row('승률', th?.wpct != null ? +th.wpct.toFixed(3) : null, ta?.wpct != null ? +ta.wpct.toFixed(3) : null)}
        ${row(soc ? '득점' : '득점', f1(th?.pf), f1(ta?.pf))}${row(soc ? '실점' : '실점', f1(th?.pa), f1(ta?.pa), false)}
        ${th?.streak || ta?.streak ? `<div class="cmp"><b>${esc(th?.streak || '-')}</b><span>연속</span><b>${esc(ta?.streak || '-')}</b></div>` : ''}</div>` : ''}
      ${h2hSec()}
    </div>
    <div class="pane" data-p="odds"><div class="sec card" id="oddsSec"></div></div>
    <p class="disc">통계로 추정한 확률이에요. 실제 결과를 보장하지 않아요.</p>`;
    bindHead();
    bindPicker();
    liveRecDraw();
    if (cur.live && (lv || fin)) { const slot = sheet.querySelector('#trkSlot'); if (slot) slot.replaceWith(Live.node(fid, f, cur.live)); }
    else if (cur.ex && (lv || fin)) { const slot = sheet.querySelector('#trkSlot'); if (slot) slot.replaceWith(LiveX.node(fid, f, cur.ex)); }
    oddsSec();
    showPane();
    sheet.querySelectorAll('[data-pane]').forEach(b => b.onclick = () => { cur.pane = b.dataset.pane; showPane(); const top = sheet.querySelector('.ptabs'); if (sheet.scrollTop > top.offsetTop) sheet.scrollTop = top.offsetTop; });
    if (keepScroll) sheet.scrollTop = y;
    void h; void a;
  }
  function showPane() {
    sheet.querySelectorAll('.pane').forEach(el => el.classList.toggle('on', el.dataset.p === cur.pane));
    sheet.querySelectorAll('[data-pane]').forEach(b => b.classList.toggle('on', b.dataset.pane === cur.pane));
  }
  function setBell() { const b = $('#bell'); if (!b || !cur) return; const on = bellOn(String(cur.f.fixture.id)); b.classList.toggle('on', on); b.textContent = on ? '🔔' : '🔕'; }
  function bindHead() {
    $('#bk').onclick = () => history.back(); $('#rf').onclick = () => analyze(cur.f.fixture.id, true);
    sheet.querySelectorAll('[data-fav]').forEach(b => b.onclick = () => {
      const t = b.dataset.fav === 'h' ? cur.f.teams.home : cur.f.teams.away, on = toggleFav(t, cur.f);
      b.classList.toggle('on', on); b.textContent = on ? '★' : '☆';
      toast(on ? `${tn(t)} · 내 팀에 추가 ⭐ 경기 목록 맨 위에 모아 보여요.${NAT && nOpt().favs ? ' 경기 알림도 자동으로 와요.' : ''}` : `${tn(t)} · 내 팀에서 뺐어요.`);
      if (on && NAT) { noteFixtures([cur.f]); scanFavs(true); if (!NAT.allowed()) NAT.request(); }
      if (!on) pruneAuto();
      setBell();
    });
    $('#bell').onclick = () => {
      if (!NAT) { toast('경기 알림은 새 앱(3.2)을 설치하면 쓸 수 있어요. 설정 → 앱 정보에서 받을 수 있어요.'); return; }
      const id = String(cur.f.fixture.id), b = bells(), m = muted(), was = bellOn(id);
      if (was) { delete b[id]; if (autoW()[id]) m[id] = cur.f.fixture.timestamp; }
      else { delete m[id]; b[id] = wEntry(cur.f); }
      Store.set('bells', b); Store.set('nmute', m); syncWatch(); setBell();
      if (!was && !NAT.allowed()) NAT.request();
      const o = nOpt();
      toast(was ? '이 경기 알림을 껐어요.' : isFin(cur.f) ? '이미 끝난 경기예요.' : `알림 켬 🔔 ${[o.before ? `시작 ${o.before}분 전` : '', o.start ? '시작' : '', o.goal ? '득점' : '', o.end ? '종료' : ''].filter(Boolean).join(' · ')} 때 알려 드려요.`);
    };
  }

  function headHTML() {
    const { f, p } = cur;
    const lv = isLive(f), fin = isFin(f), gh = f.goals.home, ga = f.goals.away, probs = ctxNow();
    const sp = spOf(f), soc = sp === 'soccer';
    const st = lv ? `LIVE ${f.fixture.status.short === 'HT' ? '하프타임' : liveClock(f)}` : fin ? '경기 종료' + (f.pk ? ` · 승부차기 ${f.pk[0]}-${f.pk[1]}` : f.fixture.status.short === 'AET' ? ' · 연장' : '') : `${md(f.fixture.timestamp)} ${hm(f.fixture.timestamp)} ${soc ? '킥오프' : '시작'}`;
    const h = f.teams.home, a = f.teams.away;
    const bigLogo = t => t.logo ? `<img src="${esc(t.logo)}" alt="" onerror="this.style.visibility='hidden'">` : `<span class="ini">${esc(tn(t)[0])}</span>`;
    const pre = lv ? ctxPre() : null;
    return `<div class="sh-top">
      <div class="bar"><button id="bk" aria-label="뒤로">←</button><span>${esc(LKO[f.league.id] || f.league.name)}${f.league.round ? ' · ' + esc(f.league.round) : ''}</span><button id="bell" class="bellb${bellOn(String(f.fixture.id)) ? ' on' : ''}" aria-label="경기 알림" style="margin-left:auto${Api.notifyUrl(f.fixture.id) ? '' : ';visibility:hidden'}">${bellOn(String(f.fixture.id)) ? '🔔' : '🔕'}</button><button id="rf" aria-label="새로고침">↻</button></div>
      <div class="vs"><div class="nm">${bigLogo(h)}<span>${esc(tn(h))}<button class="favb${isFav(h, f.league.id) ? ' on' : ''}" data-fav="h" aria-label="내 팀">${isFav(h, f.league.id) ? '★' : '☆'}</button></span></div>
        <div><div class="big">${gh == null ? 'vs' : `${gh} : ${ga}`}</div><div class="st${lv ? ' live' : ''}">${st}</div></div>
        <div class="nm">${bigLogo(a)}<span>${esc(tn(a))}<button class="favb${isFav(a, f.league.id) ? ' on' : ''}" data-fav="a" aria-label="내 팀">${isFav(a, f.league.id) ? '★' : '☆'}</button></span></div></div>
      <div class="pbar"><div class="h" style="width:${probs.H * 100}%">${pct(probs.H)}</div>${soc ? `<div class="d" style="width:${probs.D * 100}%">${pct(probs.D)}</div>` : ''}<div class="a" style="width:${probs.A * 100}%">${pct(probs.A)}</div></div>
      <div class="plab"><span>홈 승</span><span>${lv ? '실시간 확률 (현재 스코어·남은 시간)' : `${soc ? '무승부 · ' : ''}신뢰도 ${p.conf}`}</span><span>원정 승</span></div>
      ${pre ? `<div class="prebar"><span>경기 전 예측</span><div class="pbar sm"><div class="h" style="width:${pre.H * 100}%">${pct(pre.H)}</div>${soc ? `<div class="d" style="width:${pre.D * 100}%">${pct(pre.D)}</div>` : ''}<div class="a" style="width:${pre.A * 100}%">${pct(pre.A)}</div></div></div>` : ''}
    </div>`;
  }

  // 축구: 예상 지표 + 결장
  function soccerSecs(f, p, fid, lv, fin) {
    const h = f.teams.home, a = f.teams.away;
    return `
    <div class="sec card"><h2>예상 지표 <em>${p.mkt ? '배당 기준' : '시즌 득실 + 최근 경기'}</em></h2>
      <div class="kv"><div><b>${p.lh.toFixed(2)}</b><span>홈 xG</span></div><div><b>${p.la.toFixed(2)}</b><span>원정 xG</span></div>
      <div><b>${pct(p.ou.O)}</b><span>2.5 오버</span></div><div><b>${pct(p.btts)}</b><span>양팀 득점</span></div></div>
      <p class="sub" style="margin:10px 0 0">유력 스코어 ${p.top.map(s => `<b style="color:var(--ink)">${s.s}</b> ${pct(s.p)}`).join(' · ')}</p>
    </div>

    <div class="sec card"><h2>결장·출전 <em>${p.hasConfirmed ? '확정 라인업 반영' : cur.ex?.rosters?.length ? '선발 명단 나옴' : '라인업 발표 전'}</em></h2>
      <div class="cols"><div>${absList(h, p.ah)}</div><div>${absList(a, p.aa)}</div></div>
      ${p.hasConfirmed || fin ? '' : `<details class="pkbox" ${Object.keys(absentAll()[fid] || {}).length ? 'open' : ''}><summary>결장자 직접 체크 <span class="sub">· 뉴스 보고 누르면 바로 반영 (출전 → 결장 → 불투명)</span></summary>
        <div class="cols"><div><div style="font-weight:700;margin:6px 0">${esc(tn(h))}</div>${absentPicker(h, p.uh)}</div><div><div style="font-weight:700;margin:6px 0">${esc(tn(a))}</div>${absentPicker(a, p.ua)}</div></div></details>`}
      ${p.hasConfirmed || fin || lv || cur.ex?.rosters?.length ? '' : `<div class="note">확정 라인업은 보통 킥오프 20~60분 전에 나와요. ${S.realtime ? '이 화면을 열어두면 킥오프 75분 전부터 자동으로 확인해서 다시 계산해요.' : '그때 ↻을 누르면 다시 계산해요.'}${p.mkt ? ' <b>컵대회 확률은 배당 기준이라 결장 체크로는 바뀌지 않아요.</b>' : ''}</div>`}
    </div>`;
  }

  // 농구: 예상 점수 + 부상자
  function hoopSecs(f, p) {
    const h = f.teams.home, a = f.teams.away, fav = p.mu >= 0 ? tn(h) : tn(a);
    const injBox = (t, x) => `<div style="font-weight:700;margin-bottom:4px">${esc(tn(t))} <span class="sub">· 결장 ${x.items.filter(i => i.out).length}명</span></div>` +
      (x.items.length ? x.items.slice().sort((q, w) => w.key - q.key || w.out - q.out).map(i => `<div class="ab"><div class="who"><b>${esc(i.name)}</b><span class="tag${i.out ? '' : ' q'}">${esc(i.out ? '결장' : i.status === 'Day-To-Day' ? '출전 불투명' : i.status)}</span>${i.key ? '<span class="tag" style="background:var(--pitch2)">주축</span>' : ''}<div class="sub">${esc(i.reason)}</div></div></div>`).join('') : '<p class="sub">부상자 없음</p>');
    const leaders = t => (cur.hinj?.leaders?.[t.id] || []).map(l => `${esc(l.name)} <span class="sub">${{ pointsPerGame: '득점', reboundsPerGame: '리바', assistsPerGame: '어시' }[l.cat] || ''} ${esc(l.v)}</span>`).join('<br>');
    return `<div class="sec card"><h2>예상 점수 <em>시즌 득실 + 최근 10경기</em></h2>
      <div class="kv"><div><b>${p.eh.toFixed(0)}</b><span>${esc(tn(h))}</span></div><div><b>${p.ea.toFixed(0)}</b><span>${esc(tn(a))}</span></div>
      <div><b>${Math.abs(p.mu).toFixed(1)}</b><span>${esc(fav)} 우세</span></div><div><b>${p.tot.toFixed(1)}</b><span>예상 총점</span></div></div>
    </div>
    <div class="sec card"><h2>부상·결장 <em>자동 반영</em></h2>
      <div class="cols"><div>${injBox(h, p.ih)}</div><div>${injBox(a, p.ia)}</div></div>
      ${leaders(h) || leaders(a) ? `<details><summary class="sub" style="cursor:pointer;padding:6px 0">팀 주요 선수 (주축이 빠지면 크게 반영)</summary><div class="cols"><div>${leaders(h)}</div><div>${leaders(a)}</div></div></details>` : ''}
    </div>`;
  }

  // 야구: 선발투수 + 예상 득점
  function baseSecs(f, p) {
    const h = f.teams.home, a = f.teams.away, pr = f.probables || {};
    const pit = (t, x) => `<div style="font-weight:700">${esc(tn(t))}</div>${x ? `<div>${esc(x.name)}</div><div class="sub">${x.era != null ? `평균자책 ${x.era.toFixed(2)}` : ''}${x.w != null ? ` · ${x.w}승 ${x.l}패` : ''}</div>` : '<div class="sub">선발 미발표</div>'}`;
    return `<div class="sec card"><h2>선발투수 <em>평균자책이 낮을수록 상대 득점 기대 ↓</em></h2>
      <div class="cols"><div>${pit(h, pr.h)}</div><div>${pit(a, pr.a)}</div></div>
    </div>
    <div class="sec card"><h2>예상 지표 <em>시즌 득실 + 최근 경기</em></h2>
      <div class="kv"><div><b>${p.lh.toFixed(1)}</b><span>홈 예상 득점</span></div><div><b>${p.la.toFixed(1)}</b><span>원정 예상 득점</span></div>
      <div><b>${(p.lh + p.la).toFixed(1)}</b><span>예상 총득점</span></div><div><b>${pct(p.H)}</b><span>홈 승리</span></div></div>
      ${p.top ? `<p class="sub" style="margin:10px 0 0">유력 스코어(9회 기준) ${p.top.slice(0, 3).map(s => `<b style="color:var(--ink)">${s.s}</b> ${pct(s.p)}`).join(' · ')}</p>` : ''}
    </div>`;
  }

  function volSecs(f, p) {
    const h = f.teams.home, a = f.teams.away, t = cur.table || {};
    const row = (x, n) => x ? `<div class="sb"><b>${x.h}</b><span>${n}</span><b>${x.a}</b></div>` : '';
    const both = (k, fmt) => t.h?.[k] != null && t.a?.[k] != null ? { h: fmt(t.h[k]), a: fmt(t.a[k]) } : null;
    return `<div class="sec card"><h2>예상 지표 <em>한 점(랠리)을 딸 확률로 세트·경기 계산</em></h2>
      <div class="kv"><div><b>${pct(p.mu)}</b><span>홈 랠리 승률</span></div><div><b>${pct(p.s4)}</b><span>홈 세트 승률</span></div>
      <div><b>${(p.lh + p.la).toFixed(1)}</b><span>예상 세트 수</span></div><div><b>${pct(p.H)}</b><span>홈 승리</span></div></div>
      <p class="sub" style="margin:10px 0 0">세트 스코어 ${p.top.slice(0, 6).map(s => `<b style="color:var(--ink)">${s.s}</b> ${pct(s.p)}`).join(' · ')}</p>
      <p class="sub" style="margin:6px 0 0">랠리 승률이 51%만 돼도 세트 승률은 약 ${pct(Model.setWin(0.51))}, 53%면 약 ${pct(Model.setWin(0.53))}까지 올라가요.</p>
    </div>
    ${t.h && t.a ? `<div class="sec card"><h2>시즌 기록 <em>${esc(tn(h))} vs ${esc(tn(a))}</em></h2>
      ${row(both('points', v => v), '승점')}${row(both('sr', v => v.toFixed(2)), '세트 득실률')}${row(both('pr', v => v.toFixed(3)), '점수 득실률')}${row(both('wpct', v => v.toFixed(3)), '승률')}
    </div>` : ''}`;
  }

  function adjSec(p, sp) {
    if (sp === 'volleyball') return `<div class="sec card"><h2>모델 보정 내역 <em>랠리 승률 기준</em></h2>
      <div class="adj"><span>시즌·최근 세트 득실 + 점수 득실 → 랠리 승률 (홈 / 원정)</span><b>${pct(p.rh)} / ${pct(p.ra)}</b></div>
      <div class="adj"><span>홈 코트</span><b class="up">+${(Model.P.volHome * 100).toFixed(1)}%p</b></div>
      <div class="adj"><span>지난 시즌 검증으로 차이를 절반 정도로 줄임</span><b>×${Model.P.volK}</b></div>
      <div class="adj"><span>최종 홈 랠리 승률</span><b>${pct(p.mu)}</b></div></div>`;
    if (sp === 'basketball') return `<div class="sec card"><h2>모델 보정 내역 <em>점수 기준</em></h2>
      <div class="adj"><span>기본 예상 점수 (홈 / 원정)</span><b>${p.raw.h.toFixed(1)} / ${p.raw.a.toFixed(1)}</b></div>
      ${p.adj.length ? p.adj.map(x => `<div class="adj"><span>${esc(x.t)}</span><b class="${x.total ? '' : x.pts > 0 ? 'up' : 'dn'}">${x.total ? '총점 ' : '홈 '}${x.pts > 0 ? '+' : ''}${x.pts.toFixed(1)}점</b></div>`).join('') : '<p class="sub">큰 보정 요인이 없어요.</p>'}
      <div class="adj"><span>최종 예상 점수</span><b>${p.eh.toFixed(1)} / ${p.ea.toFixed(1)}</b></div></div>`;
    const lab = sp === 'baseball' ? '득점' : '기대득점';
    return `<div class="sec card"><h2>모델 보정 내역</h2>
      <div class="adj"><span>기본 ${lab} (홈 / 원정)</span><b>${p.raw.h.toFixed(2)} / ${p.raw.a.toFixed(2)}</b></div>
      ${p.adj.length ? p.adj.map(x => `<div class="adj"><span>${esc(x.t)}</span><b class="${x.v > 0 ? 'up' : 'dn'}">${x.v > 0 ? '+' : ''}${x.v.toFixed(1)}%</b></div>`).join('') : '<p class="sub">큰 보정 요인이 없어요.</p>'}
      <div class="adj"><span>최종 ${lab}</span><b>${p.lh.toFixed(2)} / ${p.la.toFixed(2)}</b></div></div>`;
  }

  // 천황배·르방컵: 경기 전 선발 명단
  function preXI(x, f) {
    if (x?.src !== 'jl' || !x.rosters.length) return '';
    const col = s => { const r = x.rosters.find(q => q.homeAway === s); return r ? `<div><b>${esc(tn(f.teams[s]))}</b> <span class="sub">${esc(r.formation)}</span>${r.roster.map(p => `<div class="sub">${esc(p.jersey)} ${esc(p.athlete.displayName)}</div>`).join('')}</div>` : '<div class="sub">아직 안 나왔어요</div>'; };
    return `<div class="sec card"><h2>선발 명단 <em>J리그 공식</em></h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${col('home')}${col('away')}</div></div>`;
  }
  function eventsSec(f, pr) {
    const ev = f.events || [];
    const pre = pr && pr.H != null ? `<p class="sub" style="margin:0 0 8px">경기 전 예측: 승 ${pct(pr.H)} · 무 ${pct(pr.D)} · 패 ${pct(pr.A)}</p>` : '';
    const ico = e => e.type === 'Goal' ? '⚽' : e.type === 'Card' ? (/red/i.test(e.detail) ? '🟥' : '🟨') : '•';
    return `<div class="sec card"><h2>경기 기록 <em>${S.realtime && isLive(f) ? S.refresh + '초마다 갱신' : ''}</em></h2>${pre}
      ${ev.length ? ev.filter(e => e.type !== 'subst').map(e => `<div class="ev${e.team.id === f.teams.away.id ? ' r' : ''}"><b>${e.time.elapsed}'</b><span>${ico(e)} ${esc(e.player?.name || '')}</span></div>`).join('') : '<p class="sub">아직 기록이 없어요.</p>'}</div>`;
  }

  function absList(t, ab) {
    const items = ab.items.slice().sort((x, y) => y.key - x.key);
    return `<div style="font-weight:700;margin-bottom:4px">${esc(tn(t))} <span class="sub">· 주전 이탈 ${ab.keyCount}명</span></div>` +
      (items.length ? items.map(x => {
        const eff = [x.ownPct < -0.5 ? `득점 ${x.ownPct.toFixed(0)}%` : '', x.oppPct > 0.5 ? `실점 +${x.oppPct.toFixed(0)}%` : ''].filter(Boolean).join(' ');
        return `<div class="ab"><span class="pos">${Model.POS_KO[x.pos] || '-'}</span><div class="who"><b>${esc(x.name)}</b><span class="tag${x.kind === '출전 불투명' ? ' q' : ''}">${x.kind}</span>${x.key ? '<span class="tag" style="background:var(--pitch2)">주전</span>' : ''}<div class="sub">${esc(x.reason)}</div></div><span class="eff">${eff}</span></div>`;
      }).join('') : '<p class="sub">알려진 결장자 없음</p>');
  }

  const RK = { W: '승', D: '무', L: '패' };
  const wdl = pf => { const c = { W: 0, D: 0, L: 0 }; pf.form.forEach(x => c[x.r]++); return c.D ? `${c.W}승 ${c.D}무 ${c.L}패` : `${c.W}승 ${c.L}패`; };
  function formBox(t, pf, row) {
    const last = pf.last, soc = spOf(cur.f) === 'soccer', tired = spOf(cur.f) === 'basketball' ? 1.6 : soc ? 3.6 : 0;
    const rec = row ? (soc ? `${row.rank}위 · ${row.points}점 · ${row.all.win}승 ${row.all.draw}무 ${row.all.lose}패` : `${row.all.win}승 ${row.all.lose}패${row.wpct != null ? ` · 승률 ${row.wpct.toFixed(3).replace(/^0/, '')}` : ''}`) : (t.record ? `시즌 ${esc(t.record)}` : '');
    return `<div style="font-weight:700">${esc(tn(t))}</div>
      ${rec ? `<div class="sub">${rec}</div>` : ''}
      <div class="form">${pf.form.map(x => `<i class="${x.r}">${RK[x.r]}</i>`).join('') || '<span class="sub">기록 없음</span>'}</div>
      ${last ? `<div class="fl"><span>직전 경기 (${md(last.f.fixture.timestamp)})</span><b>${last.home ? 'vs' : '@'} ${esc(tn(last.home ? last.f.teams.away : last.f.teams.home))} ${last.g1}:${last.g2} ${RK[last.r]}</b></div>
      <div class="fl"><span>휴식일</span><b>${pf.restDays.toFixed(1)}일${pf.restDays < tired ? ' ⚠' : ''}</b></div>` : ''}
      ${pf.n ? `<div class="fl"><span>${spOf(cur.f) === 'volleyball' ? '최근 평균 딴 세트 / 잃은 세트' : '최근 평균 득점 / 실점'}</span><b>${pf.gfAvg.toFixed(1)} / ${pf.gaAvg.toFixed(1)}</b></div>` : ''}
      ${pf.form.length ? `<details><summary class="sub" style="cursor:pointer;padding:6px 0">최근 5경기 보기</summary>${pf.form.map(x => `<div class="fl"><span>${md(x.f.fixture.timestamp)} ${x.home ? 'vs' : '@'} ${esc(tn(x.home ? x.f.teams.away : x.f.teams.home))}</span><b>${x.g1}:${x.g2}</b></div>`).join('')}</details>` : ''}`;
  }

  // ───────── 상대 전적 ─────────
  function h2hStat() {
    if (!cur) return null;
    const list = (cur.h2h || []).slice(0, 10), hId = cur.f.teams.home.id;
    if (!list.length) return null;
    let w = 0, d = 0, l = 0, gf = 0, ga = 0;
    list.forEach(m => {
      const home = m.teams.home.id === hId;
      const a = home ? m.goals.home : m.goals.away, b = home ? m.goals.away : m.goals.home;
      gf += a; ga += b;
      if (a > b) w++; else if (a < b) l++; else d++;
    });
    return { n: list.length, w, d, l, gf, ga, avg: (gf + ga) / list.length, list };
  }
  function h2hSec() {
    const st = h2hStat();
    const H = tn(cur.f.teams.home), A = tn(cur.f.teams.away);
    const u = unit(spOf(cur.f));
    if (!st) return `<div class="sec card"><h2>상대 전적</h2><p class="sub">${cur.f.league.id === 2 || cur.f.league.id === 3 ? '유럽대항전은 상대 전적을 아직 못 모아요.' : '최근 4시즌 리그에서 만난 기록이 없어요.'}</p></div>`;
    const yd = ts => { const d = new Date(ts * 1000); return `${String(d.getFullYear()).slice(2)}.${d.getMonth() + 1}.${d.getDate()}`; };
    return `<div class="sec card"><h2>상대 전적 <em>최근 ${st.n}경기 · 리그</em></h2>
      <div class="pbar sm"><div class="h" style="width:${st.w / st.n * 100}%">${st.w}</div><div class="d" style="width:${st.d / st.n * 100}%">${st.d}</div><div class="a" style="width:${st.l / st.n * 100}%">${st.l}</div></div>
      <div class="plab2"><span>${esc(H)} ${st.w}승</span><span>${st.d ? '무 ' + st.d : ''}</span><span>${esc(A)} ${st.l}승</span></div>
      <div class="fl"><span>득점 합계</span><b>${esc(H)} ${st.gf} : ${st.ga} ${esc(A)} · 경기당 ${st.avg.toFixed(1)}${u}</b></div>
      ${st.list.map(m => { const hw = m.goals.home > m.goals.away, aw = m.goals.away > m.goals.home; return `<div class="h2r"><span class="sub">${yd(m.fixture.timestamp)}</span><span class="${hw ? 'w' : ''}">${esc(tn(m.teams.home))}</span><b>${m.goals.home} : ${m.goals.away}</b><span class="${aw ? 'w' : ''}">${esc(tn(m.teams.away))}</span></div>`; }).join('')}
    </div>`;
  }

  // ───────── 결론과 근거 ─────────
  function explainOther(side, c, opt) {
    const { f, p, table } = cur, sp = spOf(f), hoop = sp === 'basketball';
    const H = tn(f.teams.home), A = tn(f.teams.away), R = [], K = [];
    const vol = sp === 'volleyball', eh = hoop ? p.eh : p.lh, ea = hoop ? p.ea : p.la, u = vol ? '세트' : '점';
    if (opt && !p.mkt) {
      const gap = (opt.p - opt.imp) * 100;
      if (gap > 0) R.push(`모델 확률 ${pct(opt.p)}가 배당 환산 ${pct(opt.imp)}보다 ${gap.toFixed(0)}%p 높아요. 배당이 실제 가능성보다 후하다는 뜻이에요.`);
      else K.push(`모델 확률 ${pct(opt.p)}가 배당 환산 ${pct(opt.imp)}보다 낮아요.`);
    }
    if (side === 'H' || side === 'A') {
      const home = side === 'H';
      const me = { n: home ? H : A, pf: home ? p.ph : p.pa, row: home ? table?.h : table?.a, e: home ? eh : ea, inj: home ? p.ih : p.ia, pit: home ? f.probables?.h : f.probables?.a };
      const op = { n: home ? A : H, pf: home ? p.pa : p.ph, row: home ? table?.a : table?.h, e: home ? ea : eh, inj: home ? p.ia : p.ih, pit: home ? f.probables?.a : f.probables?.h };
      const gap = me.e - op.e;
      if (vol) { const r1 = home ? p.mu : 1 - p.mu; (r1 >= 0.5 ? R : K).push(`랠리 승률 ${pct(r1)} → 세트 승률 ${pct(home ? p.s4 : 1 - p.s4)}`); }
      if (vol && Math.abs(gap) < 0.05) { /* 세트 기대값 차이 없음 */ } else if (gap > 0) R.push(`예상 ${vol ? '세트' : '점수'} ${me.e.toFixed(hoop ? 0 : 1)} 대 ${op.e.toFixed(hoop ? 0 : 1)}로 ${me.n} 쪽이 ${gap.toFixed(1)}${u} 앞서요.`);
      else K.push(`예상 점수는 상대가 ${(-gap).toFixed(1)}${u} 높아요.`);
      if (opt && opt.mk === 'xah' || opt?.mk === 'hc') { const L = home ? opt.line : -opt.line; if (L != null) (gap + L > 0 ? R : K).push(`핸디 ${fmtL(L)} 적용하면 예상 점수차 ${(gap + L) > 0 ? '+' : ''}${(gap + L).toFixed(1)}${u}`); }
      if (me.row && op.row && me.row.wpct != null && op.row.wpct != null) { const d = me.row.wpct - op.row.wpct; if (d >= 0.1) R.push(`시즌 승률 ${me.row.wpct.toFixed(3)} 대 ${op.row.wpct.toFixed(3)}`); else if (d <= -0.1) K.push(`시즌 승률은 상대가 높아요 (${me.row.wpct.toFixed(3)} 대 ${op.row.wpct.toFixed(3)}).`); }
      if (me.pf.formPts != null && op.pf.formPts != null) { const d = me.pf.formPts - op.pf.formPts; if (d >= 0.6) R.push(`최근 5경기 ${wdl(me.pf)}로 상대(${wdl(op.pf)})보다 흐름이 좋아요.`); else if (d <= -0.6) K.push(`최근 흐름은 상대가 더 좋아요 (${wdl(me.pf)} 대 ${wdl(op.pf)}).`); }
      if (hoop) {
        const keys = x => (x?.items || []).filter(i => i.key && i.out).map(i => i.name);
        if (keys(op.inj).length) R.push(`${op.n} 주축 결장: ${keys(op.inj).join(', ')}`);
        if (keys(me.inj).length) K.push(`${me.n}도 주축 결장: ${keys(me.inj).join(', ')}`);
        if (op.pf.restDays != null && op.pf.restDays < 1.6) R.push(`${op.n} 쪽은 연전(하루 쉬고 경기)이라 체력 부담이 있어요.`);
        if (me.pf.restDays != null && me.pf.restDays < 1.6) K.push(`${me.n} 쪽도 연전이에요.`);
      } else {
        if (me.pit?.era != null && op.pit?.era != null) { const d = op.pit.era - me.pit.era; if (d >= 0.6) R.push(`선발 ${me.pit.name}(ERA ${me.pit.era.toFixed(2)})가 상대 선발 ${op.pit.name}(${op.pit.era.toFixed(2)})보다 좋아요.`); else if (d <= -0.6) K.push(`선발은 상대 ${op.pit.name}(ERA ${op.pit.era.toFixed(2)})가 더 좋아요.`); }
        else if (!vol && (!me.pit || !op.pit)) K.push('선발투수가 아직 발표되지 않았어요. 발표 후 다시 확인하세요.');
      }
      if (home) R.push('홈 경기 이점'); else K.push('원정 경기');
    } else if (side === 'O' || side === 'U') {
      const tot = eh + ea, over = side === 'O', L = opt?.line;
      if (L != null) ((over ? tot > L : tot < L) ? R : K).push(`예상 ${vol ? '총 세트' : '총점'} ${tot.toFixed(1)}${u} (기준 ${L})`);
      const avg = (p.ph.gfAvg || 0) + (p.pa.gfAvg || 0);
      if (p.ph.n && p.pa.n && L != null) ((over ? avg > L : avg < L) ? R : K).push(`두 팀 최근 평균 득점 합 ${avg.toFixed(1)}${u}`);
      if (!hoop && !vol && f.probables?.h?.era != null && f.probables?.a?.era != null) { const e = (f.probables.h.era + f.probables.a.era) / 2; ((over ? e > 4.3 : e < 3.7) ? R : K).push(`두 선발 평균자책 평균 ${e.toFixed(2)}`); }
    }
    if (p.conf === '낮음') K.push('데이터가 적어 신뢰도가 낮아요.');
    const hh = h2hStat();
    if (hh && hh.n >= 3 && (side === 'H' || side === 'A')) {
      const me = side === 'H' ? hh.w : hh.l, op = side === 'H' ? hh.l : hh.w, nm = side === 'H' ? H : A;
      if (me - op >= 2) R.push(`상대 전적 최근 ${hh.n}경기에서 ${nm} 쪽이 ${me}승 ${op}패로 앞서요.`);
      else if (op - me >= 2) K.push(`상대 전적은 불리해요 (최근 ${hh.n}경기 ${me}승 ${op}패).`);
    }
    if (isLive(f) && !cur.pre) K.push(`경기 중 확률이라 흐름에 따라 크게 바뀌어요 (현재 ${f.goals.home}:${f.goals.away}, ${liveClock(f)}).`);
    return { R: R.slice(0, 6), K: K.slice(0, 5) };
  }

  function explain(side, c, opt) {
    if (spOf(cur.f) !== 'soccer') return explainOther(side, c, opt);
    const { f, p, table } = cur;
    const H = tn(f.teams.home), A = tn(f.teams.away);
    const R = [], K = [];
    const keyNames = ab => ab.items.filter(x => x.key && x.kind !== '출전 불투명').slice(0, 3).map(x => `${x.name}(${Model.POS_KO[x.pos] || '-'})`);
    if (opt && !p.mkt) {
      const gap = (opt.p - opt.imp) * 100;
      if (gap > 0) R.push(`모델 확률 ${pct(opt.p)}가 배당 환산 ${pct(opt.imp)}보다 ${gap.toFixed(0)}%p 높아요. 배당이 실제 가능성보다 후하다는 뜻이에요.`);
      else K.push(`모델 확률 ${pct(opt.p)}가 배당 환산 ${pct(opt.imp)}보다 낮아요.`);
    }
    if (side === 'H' || side === 'A') {
      const home = side === 'H';
      const me = { n: home ? H : A, pf: home ? p.ph : p.pa, ab: home ? p.ah : p.aa, row: home ? table?.h : table?.a, xg: home ? p.lh : p.la };
      const op = { n: home ? A : H, pf: home ? p.pa : p.ph, ab: home ? p.aa : p.ah, row: home ? table?.a : table?.h, xg: home ? p.la : p.lh };
      if (me.xg > op.xg * 1.25) R.push(`기대득점 ${me.xg.toFixed(2)} 대 ${op.xg.toFixed(2)}로 ${me.n} 쪽이 공격에서 앞서요.`);
      else if (me.xg < op.xg) K.push(`기대득점은 오히려 상대가 높아요 (${me.xg.toFixed(2)} 대 ${op.xg.toFixed(2)}).`);
      const ok = (op.ab.items || []).length, on = keyNames(op.ab), mn = keyNames(me.ab);
      if (on.length) R.push(`${op.n} 주전 ${on.length}명 이탈: ${on.join(', ')}`);
      if (mn.length) K.push(`${me.n}도 주전 ${mn.length}명 이탈: ${mn.join(', ')}`);
      void ok;
      if (me.pf.formPts != null && op.pf.formPts != null) {
        const d = me.pf.formPts - op.pf.formPts;
        if (d >= 0.5) R.push(`최근 5경기 ${wdl(me.pf)}로 상대(${wdl(op.pf)})보다 흐름이 좋아요.`);
        else if (d <= -0.5) K.push(`최근 흐름은 상대가 더 좋아요 (${wdl(me.pf)} 대 ${wdl(op.pf)}).`);
      }
      if (op.pf.restDays != null && op.pf.restDays < 3.6) R.push(`${op.n} 쪽은 ${op.pf.restDays.toFixed(1)}일 만의 경기라 체력 부담이 있어요.`);
      if (me.pf.restDays != null && me.pf.restDays < 3.6) K.push(`${me.n} 쪽도 ${me.pf.restDays.toFixed(1)}일 만의 경기예요 (피로).`);
      if (me.pf.last) (me.pf.last.r === 'W' ? R : me.pf.last.r === 'L' ? K : []).push(`${me.n} 직전 경기 ${me.pf.last.g1}:${me.pf.last.g2} ${RK[me.pf.last.r]}`);
      if (op.pf.last && op.pf.last.r === 'L') R.push(`${op.n} 쪽은 직전 경기에서 ${op.pf.last.g1}:${op.pf.last.g2}로 졌어요.`);
      if (me.row && op.row) { const d = op.row.rank - me.row.rank; if (d >= 4) R.push(`순위 ${me.row.rank}위 대 ${op.row.rank}위`); else if (d <= -4) K.push(`순위는 상대가 위예요 (${me.row.rank}위 대 ${op.row.rank}위).`); }
      if (home) R.push('홈 경기 이점'); else K.push('원정 경기');
      if (c.D >= 0.27 && (!opt || opt.mk === '1x2')) K.push(`무승부 확률도 ${pct(c.D)}로 작지 않아요.`);
    } else if (side === 'D') {
      if (Math.abs(c.H - c.A) < 0.12) R.push(`양 팀 승리 확률이 비슷해요 (${pct(c.H)} 대 ${pct(c.A)}).`);
      if (p.lh + p.la < 2.4) R.push(`예상 총득점 ${(p.lh + p.la).toFixed(1)}골로 낮아 비길 가능성이 커요.`);
      K.push(`무승부는 원래 맞히기 어려운 결과예요 (모델 ${pct(c.D)}).`);
    } else if (side === 'O' || side === 'U') {
      const tot = p.lh + p.la, over = side === 'O';
      (over ? (tot > 2.7 ? R : K) : (tot < 2.4 ? R : K)).push(`예상 총득점 ${tot.toFixed(1)}골`);
      (over ? (p.btts > 0.5 ? R : K) : (p.btts < 0.45 ? R : K)).push(`양팀 득점 확률 ${pct(p.btts)}`);
      const avg = (p.ph.gfAvg || 0) + (p.pa.gfAvg || 0);
      if (p.ph.n && p.pa.n) (over ? (avg > 2.8 ? R : K) : (avg < 2.4 ? R : K)).push(`두 팀 최근 평균 득점 합 ${avg.toFixed(1)}골`);
      const defOut = [...p.ah.items, ...p.aa.items].filter(x => x.key && (x.pos === 'D' || x.pos === 'G')).length;
      if (defOut && over) R.push(`수비 주전 ${defOut}명 이탈`);
    }
    if (!p.hasConfirmed && !isFin(f) && !isLive(f)) K.push(cur?.ex?.rosters?.length ? '선발 명단이 나왔어요. 이 대회는 명단이 확률에 자동으로 반영되지 않으니 빠진 주전이 있는지 직접 봐 주세요.' : '라인업 발표 전이에요. 킥오프 직전에 다시 확인하세요.');
    if (p.conf === '낮음') K.push('데이터가 적어 신뢰도가 낮아요.');
    const hh = h2hStat();
    if (hh && hh.n >= 3) {
      if (side === 'H' || side === 'A') {
        const me = side === 'H' ? hh.w : hh.l, op = side === 'H' ? hh.l : hh.w, nm = side === 'H' ? H : A;
        if (me - op >= 2) R.push(`상대 전적 최근 ${hh.n}경기에서 ${nm} 쪽이 ${me}승 ${hh.d}무 ${op}패로 앞서요.`);
        else if (op - me >= 2) K.push(`상대 전적은 불리해요 (최근 ${hh.n}경기 ${me}승 ${hh.d}무 ${op}패).`);
      } else if (side === 'D' && hh.d >= hh.n / 2) R.push(`최근 맞대결 ${hh.n}경기 중 ${hh.d}경기가 무승부였어요.`);
      else if (side === 'O' || side === 'U') ((side === 'O') === (hh.avg > 2.7) ? R : K).push(`최근 맞대결 평균 ${hh.avg.toFixed(1)}골`);
    }
    if (isLive(f) && !cur.pre) K.push(`경기 중 확률이라 골 하나에 크게 바뀌어요 (현재 ${f.goals.home}:${f.goals.away}, ${f.fixture.status.elapsed || 0}분).`);
    return { R: R.slice(0, 6), K: K.slice(0, 5) };
  }

  function recSec(c, opts) {
    const box = $('#recSec');
    if (!box) return;
    const { f, p } = cur;
    const H = tn(f.teams.home), A = tn(f.teams.away);
    const live = isLive(f);
    if (live) { c = ctxPre(); opts = []; }
    cur.pre = live;
    if (isFin(f)) {
      const res = outcome(f.goals.home, f.goals.away), pr = preds()[f.fixture.id], soc = spOf(f) === 'soccer';
      let ver = '';
      if (pr && pr.H != null) {
        const pk = [['H', pr.H], ['D', soc ? pr.D : 0], ['A', pr.A]].sort((x, y) => y[1] - x[1])[0], ok = pk[0] === res;
        ver = `<div class="verd ${ok ? 'ok' : 'no'}"><b>${ok ? '✓ 예측 적중' : '✗ 예측 빗나감'}</b><span>${pr.post || pr.at / 1000 > pr.ts + 5 * 3600 ? '끝난 뒤 계산한 예측' : '경기 전 예측'}: ${pk[0] === 'H' ? esc(H) + ' 승' : pk[0] === 'A' ? esc(A) + ' 승' : '무승부'} ${pct(pk[1])}</span></div>`;
      }
      box.innerHTML = `<div class="rk">경기 종료</div><div class="rt">${f.goals.home} : ${f.goals.away} · ${res === 'H' ? esc(H) + ' 승' : res === 'A' ? esc(A) + ' 승' : '무승부'}</div>${ver}`; box.className = 'sec card rec'; return;
    }
    const fav = [['H', c.H, `${H} 승`], ['D', c.D, '무승부'], ['A', c.A, `${A} 승`]].sort((x, y) => y[1] - x[1])[0];
    let level, title, sub, opt = null, side = fav[0];
    if (opts.length) {
      const cup = CUPS.has(f.league.id), g = grade(opts, p.conf, f.league.id, p.mkt);
      level = g.level;
      if (g.level !== '관망') { opt = g.best; side = opt.side; title = `${opt.label} <span class="od">@${opt.odd.toFixed(2)} ${esc(opt.src || '')}</span>`; sub = `모델 ${pct(opt.p)} · 배당 환산 ${pct(opt.imp)} · 기대값 ${sgn(opt.ev)}`; if (cup) sub = `배당으로 계산한 확률 ${pct(opt.p)} (90분 기준). 지난 컵 경기에서 60% 이상이던 팀은 약 77%가 이겼어요. 다만 배당이 낮아서, 자주 맞아도 수익이 난다는 뜻은 아니에요.`; }
      else if (cup && p.mkt) { title = '관망 — 뚜렷하게 유력한 팀이 없어요'; sub = `배당 기준으로 ${fav[2]} ${pct(fav[1])}. 컵대회는 60% 이상일 때만 추천해요.`; }
      else if (cup) { level = '참고용'; title = `${fav[2]} ${pct(fav[1])}`; sub = '해외 승무패 배당이 없어서 추천은 하지 않아요. 컵대회는 리그 수준이 다른 팀끼리 붙어서, 배당 없이 계산한 확률은 잘 안 맞아요.'; }
      else { title = '관망 — 배당 대비 가치 있는 선택이 없어요'; sub = `모델이 가장 높게 보는 건 ${fav[2]} (${pct(fav[1])})지만 배당이 그만큼 후하지 않아요.`; }
    } else {
      // 한국 리그는 자동 배당이 없으니 배당을 기다리는 것처럼 보이지 않게 모델 결론만 보여 줌
      const kor = Api.isKor(f.fixture.id), vol = spOf(f) === 'volleyball';
      level = kor ? '모델 예측' : '배당 입력 전';
      title = fav[1] >= 0.55 ? `${fav[2]} 우세` : fav[1] >= (spOf(f) === 'soccer' ? 0.45 : 0.52) ? `${fav[2]} 약간 우세` : '접전';
      sub = `${H} ${pct(c.H)}${spOf(f) === 'soccer' ? ` · 무 ${pct(c.D)}` : ''} · ${A} ${pct(c.A)}${vol && p.top ? ` · 유력 세트 스코어 ${p.top[0].s}` : ''}. ${kor ? '이 리그는 자동 배당이 없어요. 배당 탭에 직접 넣으면 걸 만한지도 판단해요.' : '배당이 들어오면 걸 만한지까지 판단해요.'}`;
      if (CUPS.has(f.league.id)) { level = '참고용'; sub = sub.replace('배당이 들어오면 걸 만한지까지 판단해요.', Api.isTs(f.fixture.id) ? '이 대회는 자동 배당이 없어요. 배당 탭에 베트맨 승무패를 넣고 ↻을 누르면 추천까지 해요. ' + (window.JL && JL.on() ? '점수는 J리그 공식 기록으로 실시간 반영돼요.' : '실시간 점수는 새 앱(3.3)을 설치하면 나와요.') : '컵대회는 해외 배당이 들어오면 그 기준으로 다시 계산해서 추천해요.'); }
    }
    if (live) { title = `${fav[2]} ${fav[1] >= 0.55 ? '우세' : fav[1] >= 0.45 ? '약간 우세' : '(접전)'}로 봤어요`; sub = `경기 시작 전 모델 ${pct(fav[1])}. 지금 상황은 위의 경기 중 분석을 보세요.`; level = '경기 전'; }
    const { R, K } = explain(side, c, opt);
    cur.pre = false;
    const lc = { '추천': 'l1', '유력': 'l1', '약한 추천': 'l2', '관망': 'l3', '배당 입력 전': 'l4', '모델 예측': 'l4', '경기 전': 'l3', '참고용': 'l4' }[level];
    const inSlip = opt && getSlip().some(x => x.fid === f.fixture.id && x.mk === opt.mk && x.k === opt.k);
    box.className = `sec card rec ${lc}`;
    box.innerHTML = `<div class="rk">${live ? '경기 전 분석' : '분석 결론'} · <b>${level}</b></div><div class="rt">${title}</div><div class="rs">${sub}</div>
      ${opt ? `<button class="btn" id="recAdd" style="margin-top:10px">${inSlip ? '조합에 담김 ✓' : '조합에 담기'}</button>` : ''}
      ${R.length ? `<h3>${opt ? '근거' : `${esc(fav[0] === 'H' ? H : fav[0] === 'A' ? A : '무승부')} 쪽 유리한 점`}</h3><ul class="pro">${R.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${K.length ? `<h3>${opt ? '주의할 점' : '불리한 점'}</h3><ul class="con">${K.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`;
    if (opt) $('#recAdd').onclick = () => { toggleAdd(opt); };
  }

  function toggleAdd(opt) {
    const { f } = cur;
    addToSlip(itemOf(f, opt));
    calcOdds();
  }

  // 베트맨 배당 입력 + 가치 계산
  let calcOdds = () => { };
  function oddsSec() {
    const { f } = cur;
    const fid = f.fixture.id;
    const o = oddsAll()[fid] || {};
    const box = $('#oddsSec');
    const n = v => (v == null || v === '' ? '' : v);
    const x = f.fixture.status.short === 'NS' ? Api.xodds(fid) : null;
    const sp = spOf(f), soc = sp === 'soccer';
    const ph = { hl: soc ? '-1' : sp === 'basketball' ? '-5.5' : '-1.5', ul: soc ? '2.5' : sp === 'basketball' ? '220.5' : sp === 'volleyball' ? '3.5' : '8.5' };
    const mv = (a, b) => a && b && Math.abs(a - b) >= 0.01 ? `${a.toFixed(2)}→<b class="${b < a ? 'dn' : 'up'}">${b.toFixed(2)}</b>` : b ? b.toFixed(2) : '-';
    box.innerHTML = `<h2>배당 <em>눌러서 조합에 담기</em></h2>
      ${x ? `<div class="xsrc">해외 배당 · ${esc(x.src)} · 자동</div><div id="vtx1x2"></div><div id="vtx12"></div><div id="vtxah"></div><div id="vtxou"></div>
        ${x.h0 ? `<div class="mvl">배당 흐름 (처음→지금) · 승 ${mv(x.h0, x.h)}${soc ? ` · 무 ${mv(x.d0, x.d)}` : ''} · 패 ${mv(x.a0, x.a)}<br><span class="sub">배당이 내려간 쪽에 돈이 몰리고 있다는 뜻이에요.</span></div>` : ''}`
        : `<p class="sub" style="margin:0 0 8px">${f.fixture.status.short === 'NS' ? (Api.isTs(fid) ? '이 대회는 자동 배당이 없어요. 아래에 베트맨 승무패 배당을 넣고 위의 ↻을 누르면 그 배당으로 다시 계산해요.' : '해외 배당이 아직 없어요.') : '경기가 시작돼서 해외 배당은 숨겼어요.'}</p>`}
      <details class="bm" ${['h', 'd', 'a', 'hl', 'hh', 'hd', 'ha', 'ul', 'uu', 'uo'].some(k => o[k] != null && o[k] !== '') ? 'open' : ''}><summary class="bh">베트맨 배당 직접 입력 <span class="sub">· 눌러서 펼치기 (입력하면 이걸 우선 써요)</span></summary>
      <div class="odds${soc ? '' : ' two'}"><div><label for="oh">승</label><input id="oh" inputmode="decimal" value="${n(o.h)}" placeholder="예 1.80"></div>
      ${soc ? `<div><label for="od">무</label><input id="od" inputmode="decimal" value="${n(o.d)}" placeholder="3.20"></div>` : ''}
      <div><label for="oa">패</label><input id="oa" inputmode="decimal" value="${n(o.a)}" placeholder="2.00"></div></div>
      <div id="vt1x2"></div>
      <div class="inl${soc ? '' : ' two'}"><div><label for="hl">핸디(홈)</label><input id="hl" inputmode="decimal" value="${n(o.hl)}" placeholder="${ph.hl}"></div>
        <div><label for="hh">핸디승</label><input id="hh" inputmode="decimal" value="${n(o.hh)}"></div>
        ${soc ? `<div><label for="hd">핸디무</label><input id="hd" inputmode="decimal" value="${n(o.hd)}"></div>` : ''}
        <div><label for="ha">핸디패</label><input id="ha" inputmode="decimal" value="${n(o.ha)}"></div></div>
      <div id="vthc"></div>
      <div class="inl two"><div><label for="ul">언오버 기준</label><input id="ul" inputmode="decimal" value="${n(o.ul)}" placeholder="${ph.ul}"></div>
        <div><label for="uu">언더</label><input id="uu" inputmode="decimal" value="${n(o.uu)}"></div>
        <div><label for="uo">오버</label><input id="uo" inputmode="decimal" value="${n(o.uo)}"></div></div>
      <div id="vtou"></div></details>`;
    const map = soc ? { oh: 'h', od: 'd', oa: 'a', hl: 'hl', hh: 'hh', hd: 'hd', ha: 'ha', ul: 'ul', uu: 'uu', uo: 'uo' } : { oh: 'h', oa: 'a', hl: 'hl', hh: 'hh', ha: 'ha', ul: 'ul', uu: 'uu', uo: 'uo' };
    const num = v => { const x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; };
    calcOdds = () => {
      if (!cur || cur.f.fixture.id !== fid) return;
      const o = Object.fromEntries(Object.entries(map).map(([i, k]) => [k, num($('#' + i).value)]));
      const all = oddsAll(); all[fid] = o; Store.set('odds', all);
      const c = ctxNow();
      const opts = options({ h: tn(f.teams.home), a: tn(f.teams.away), sp }, o, c, x);
      // 조합에 담긴 이 경기 선택은 최신 배당·확률로 갱신
      const s = getSlip(); let ch = false;
      s.forEach(it => { if (it.fid !== fid) return; const x = opts.find(q => q.mk === it.mk && q.k === it.k); if (x) { Object.assign(it, { odd: x.odd, p: x.p, imp: x.imp, ev: x.ev, margin: x.margin, label: x.label }); ch = true; } });
      if (ch) setSlip(s);
      const slip = getSlip();
      ['1x2', 'hc', 'ou', 'x1x2', 'x12', 'xah', 'xou'].forEach(mk => {
        const rows = opts.filter(x => x.mk === mk);
        const el = $('#vt' + mk);
        if (!el) return;
        el.innerHTML = rows.length ? `<table><thead><tr><th>${{ '1x2': soc ? '승무패' : '승패', hc: '핸디캡', ou: '언오버', x1x2: '승무패', x12: '승패', xah: '핸디', xou: '언오버' }[mk]}</th><th>모델</th><th>배당 환산</th><th>기대값</th><th></th></tr></thead><tbody>${rows.map(x => {
          const on = slip.some(it => it.fid === fid && it.mk === x.mk && it.k === x.k);
          return `<tr class="${x.ev >= 0.05 && x.p >= 0.28 ? 'val' : ''}"><td>${esc(x.short)} <span class="sub">${x.odd.toFixed(2)}</span></td><td>${pct(x.p)}</td><td>${pct(x.imp)}</td><td class="${x.ev >= 0 ? 'up' : 'dn'}">${sgn(x.ev)}</td><td><button class="add${on ? ' on' : ''}" data-add="${x.mk}:${x.k}">${on ? '담김' : '담기'}</button></td></tr>`;
        }).join('')}</tbody></table><p class="sub" style="margin:4px 0 8px">운영사 마진 ${(rows[0].margin * 100).toFixed(1)}% · 기대값 +5% 이상 초록색</p>` : '';
      });
      box.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const [mk, k] = b.dataset.add.split(':'); toggleAdd(opts.find(x => x.mk === mk && x.k === k)); });
      recSec(c, opts);
    };
    Object.keys(map).forEach(i => $('#' + i).addEventListener('input', calcOdds));
    calcOdds();
  }

  // ───────── 시작 ─────────
  function start() {
    document.querySelectorAll('nav.tabs button').forEach(b => b.onclick = () => { if (sheetOpen()) history.back(); setTab(b.dataset.tab); });
    $('#gear').onclick = () => { if (sheetOpen()) history.back(); setTab('settings'); };
    $('#view').addEventListener('click', e => {
      const pk = e.target.closest('[data-pick]');
      if (pk) { const [fid, mk, k] = pk.dataset.pick.split('|'); pickFromList(fid, mk, k); if (tab === 'matches') drawMatches(); return; }
      const m = e.target.closest('[data-fid]');
      if (m) openMatch(m.dataset.fid);
    });
    usageLabel();
    slipBadge();
    setTab('matches');
    if (NAT) {
      syncWatch(); setTimeout(() => scanFavs(), 4000);
      let fid = ''; try { fid = NAT.launch(); } catch { }
      if (fid) setTimeout(() => openMatch(fid), 700); // 알림을 눌러서 열었으면 그 경기
      document.addEventListener('visibilitychange', () => { if (!document.hidden && tab === 'settings' && $('#ncard')) { const c = $('#ncard'); c.innerHTML = `<h2 class="ct">경기 알림</h2>${notifyCard()}`; bindNotify(); } });
    }
    if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !/FootballAnalysisApp/.test(navigator.userAgent)) navigator.serviceWorker.register('sw.js').catch(() => { });
  }

  return { settings, start };
})();

Store.ready.then(() => App.start());
