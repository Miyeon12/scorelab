// 무료 데이터: ESPN 공개 JSON(키 없음)을 받아서 앱이 쓰는 모양(API-Football과 같은 구조)으로 바꾼다.
// 축구·농구·야구 공통.
// 저장: 기록·설정·내 팀은 localStorage(약 5MB, 바로 저장). 다시 받을 수 있는 캐시(c:)는 큰 저장소 IndexedDB에 두고 메모리로 읽는다.
const Store = (() => {
  const mem = new Map(), dirty = new Set(), isC = k => k.startsWith('c:'), CAP = 8e6;
  let db = null, size = 0, timer = 0;
  const drop = k => { const o = mem.get(k); if (o) { size -= o.s.length; mem.delete(k); } dirty.add(k); };
  const put = (k, s, t) => { const o = mem.get(k); if (o) size -= o.s.length; mem.set(k, { s, t }); size += s.length; };
  function later() { if (!timer) timer = setTimeout(flush, 800); }
  function trim() { // 너무 커지면 오래된 캐시부터 (횟수 제한이 있는 c:ts·c:jl은 남김)
    if (size < CAP) return;
    for (const [k] of [...mem].filter(([k]) => !/^c:(ts|jl):/.test(k)).sort((a, b) => a[1].t - b[1].t)) { if (size < CAP * 0.6) break; drop(k); }
  }
  function flush() {
    clearTimeout(timer); timer = 0; trim();
    if (!db || !dirty.size) return;
    const ks = [...dirty]; dirty.clear();
    try {
      const st = db.transaction('c', 'readwrite').objectStore('c');
      ks.forEach(k => { const o = mem.get(k); if (o) st.put(o, k); else st.delete(k); });
    } catch { ks.forEach(k => dirty.add(k)); }
  }
  const ready = new Promise(ok => {
    const go = () => { // 예전 버전이 localStorage에 둔 캐시를 옮기고 자리를 비움
      try { Object.keys(localStorage).filter(isC).forEach(k => { const s = localStorage.getItem(k); if (!mem.has(k)) { let t = 0; try { t = JSON.parse(s).t || 0; } catch { } put(k, s, t || Date.now()); dirty.add(k); } localStorage.removeItem(k); }); } catch { }
      later(); ok();
    };
    const late = setTimeout(go, 2500); // 저장소가 응답이 없어도 앱은 열림
    const end = () => { clearTimeout(late); go(); };
    try {
      const q = indexedDB.open('scorelab', 1);
      q.onupgradeneeded = () => q.result.createObjectStore('c');
      q.onerror = end;
      q.onsuccess = () => {
        db = q.result; const old = Date.now() - 45 * 864e5;
        const c = db.transaction('c').objectStore('c'), ks = c.getAllKeys(), vs = c.getAll();
        vs.onerror = end;
        vs.onsuccess = () => { ks.result.forEach((k, i) => { const o = vs.result[i]; if (mem.has(k)) return; if (!o || o.t < old) dirty.add(k); else put(k, o.s, o.t); }); end(); };
      };
    } catch { end(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  return {
    ready, flush,
    get(k, d) { try { const v = isC(k) ? mem.get(k)?.s : localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { const s = JSON.stringify(v); if (isC(k)) { put(k, s, (v && v.t) || Date.now()); dirty.add(k); later(); return true; } try { localStorage.setItem(k, s); return true; } catch { return false; } },
    del(k) { if (isC(k)) { drop(k); later(); } else try { localStorage.removeItem(k); } catch { } },
    clearCache() { [...mem.keys()].forEach(drop); flush(); },
    info: () => ({ cache: size, n: mem.size, big: !!db })
  };
})();

const Api = (() => {
  const SITE = 'https://site.api.espn.com/apis/site/v2/sports/';
  const STAND = 'https://site.api.espn.com/apis/v2/sports/';
  // 앱 리그 id → ESPN 경로 (K리그·KBO·KBL은 ESPN에 없음)
  const PATH = {
    39: 'soccer/eng.1', 140: 'soccer/esp.1', 135: 'soccer/ita.1', 78: 'soccer/ger.1', 61: 'soccer/fra.1', 2: 'soccer/uefa.champions', 3: 'soccer/uefa.europa',
    88: 'soccer/ned.1', 94: 'soccer/por.1', 40: 'soccer/eng.2', 98: 'soccer/jpn.1',
    1001: 'basketball/nba', 1002: 'basketball/euroleague', 1003: 'basketball/acb',
    2001: 'baseball/mlb',
    // 컵대회 (ESPN)
    45: 'soccer/eng.fa', 48: 'soccer/eng.league_cup', 143: 'soccer/esp.copa_del_rey', 81: 'soccer/ger.dfb_pokal', 137: 'soccer/ita.coppa_italia',
    66: 'soccer/fra.coupe_de_france', 848: 'soccer/uefa.europa.conf', 17: 'soccer/afc.champions',
    18: 'soccer/afc.cup', 7: 'soccer/afc.asian.cup', 90: 'soccer/ned.cup', 96: 'soccer/por.taca.portugal', 181: 'soccer/sco.tennents', 185: 'soccer/sco.cis',
    531: 'soccer/uefa.super_cup', 528: 'soccer/eng.charity', 556: 'soccer/esp.super_cup', 547: 'soccer/ita.super_cup', 529: 'soccer/ger.super_cup', 526: 'soccer/fra.super_cup', 543: 'soccer/ned.supercup'
  };
  // 경기가 드문 대회: 진행 중·곧 시작하는 경기가 없으면 실시간 조회를 최대 10분 쉼
  const RARE = new Set([45, 48, 143, 81, 137, 66, 18, 7, 90, 96, 181, 185, 531, 528, 556, 547, 529, 526, 543]), restTill = {};
  function rest(lid, fx) {
    if (!RARE.has(lid)) return;
    const now = Date.now(), next = fx.filter(f => f.fixture.status.short === 'NS').map(f => f.fixture.timestamp * 1000).filter(t => t > now - 36e5);
    restTill[lid] = fx.some(f => live.has(f.fixture.status.short)) ? 0 : Math.min(now + 6e5, ...next);
  }
  // 한국 리그: 다음 스포츠 일정 API (앱 안의 /proxy 중계로 받음)
  const NV = { 292: ['kl', 'kfootball', 'soccer'], 293: ['kl2', 'kfootball', 'soccer'], 1004: ['kbl', 'basketball', 'basketball'], 1005: ['wkbl', 'basketball', 'basketball'], 2002: ['kbo', 'kbaseball', 'baseball'],
    3001: ['vl', 'volleyball', 'volleyball'], 3002: ['wvl', 'volleyball', 'volleyball'] };
  const DMAPI = 'https://sports.daum.net/api/arms/SPORTS_SCHEDULE';
  const sportOf = lid => NV[lid] ? NV[lid][2] : (PATH[lid] || 'soccer/').split('/')[0];
  // ESPN·다음에 없는 대회: TheSportsDB 무료 API (라운드별 조회, 분당 30회 제한, 실시간 점수는 없어서 J리그 공식 페이지로 채움 → jleague.js). base = 팀 전력을 빌려 올 리그
  // jl = J리그 공식 사이트의 대회 이름, list = 앱에 넣어 둔 일정(다른 무료 출처가 없는 르방컵)
  const TS = { 102: { id: 5637, base: 98, jl: 'emperor', rounds: [1, 2, 3, 16, 0, 125, 150, 200] }, 101: { base: 98, jl: 'leaguecup', list: () => window.LEVAIN || [] } };
  const has = lid => !!(PATH[lid] || NV[lid] || TS[lid]);
  const LID = Object.fromEntries(Object.entries(PATH).filter(([, v]) => v.startsWith('soccer/')).map(([k, v]) => [v.split('/')[1], +k]));

  function today() { return ymd(new Date()); }
  function ymd(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  const compact = d => d.replace(/-/g, '');
  const shift = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return ymd(x); };

  function usage() {
    const u = Store.get('usage', {});
    return u.day === today() ? u : { day: today(), n: 0 };
  }
  function bump() { const u = usage(); u.n++; Store.set('usage', u); }

  // 경기 id → 리그 (상세 조회에 리그 경로가 필요)
  let fl = Store.get('fl', {});
  let flDirty = false;
  const remember = (id, lid) => { if (lid && fl[id] !== lid) { fl[id] = lid; flDirty = true; } };
  setInterval(() => { if (flDirty) { const ks = Object.keys(fl); if (ks.length > 3000) ks.slice(0, ks.length - 2000).forEach(k => delete fl[k]); Store.set('fl', fl); flDirty = false; } }, 3000);

  // 해외 배당(DraftKings) 보관: 경기 id → 배당
  let xo = Store.get('xodds', {});
  let xoDirty = false;
  setInterval(() => { if (xoDirty) { const ks = Object.keys(xo); if (ks.length > 1500) ks.slice(0, ks.length - 1000).forEach(k => delete xo[k]); Store.set('xodds', xo); xoDirty = false; } }, 3000);
  const dec = s => { if (s == null || s === '') return null; if (/even/i.test(s)) return 2; const n = +String(s).replace('+', ''); if (!n) return null; return +(n > 0 ? 1 + n / 100 : 1 + 100 / -n).toFixed(2); };
  const lineNum = s => s == null ? null : +String(s).replace(/^[ou]/i, '');
  function parseOdds(o) {
    if (!o) return null;
    const ml = o.moneyline || {}, ps = o.pointSpread || {}, tt = o.total || {};
    const x = {
      src: o.provider?.displayName || o.provider?.name || '해외',
      h: dec(ml.home?.close?.odds), d: dec(ml.draw?.close?.odds) || dec(o.drawOdds?.moneyLine), a: dec(ml.away?.close?.odds),
      h0: dec(ml.home?.open?.odds), d0: dec(ml.draw?.open?.odds), a0: dec(ml.away?.open?.odds)
    };
    if (ps.home?.close?.line != null) x.ah = { line: lineNum(ps.home.close.line), h: dec(ps.home.close.odds), a: dec(ps.away?.close?.odds) };
    if (tt.over?.close?.line != null) x.ou = { line: lineNum(tt.over.close.line), o: dec(tt.over.close.odds), u: dec(tt.under?.close?.odds) };
    return x.h || x.ah || x.ou ? x : null;
  }
  function parsePick(pc) { // 경기 요약의 pickcenter (대체용)
    if (!pc) return null;
    const x = { src: pc.provider?.name || '해외', h: dec(pc.homeTeamOdds?.moneyLine), d: dec(pc.drawOdds?.moneyLine), a: dec(pc.awayTeamOdds?.moneyLine) };
    if (pc.spread != null && pc.homeTeamOdds?.spreadOdds != null) x.ah = { line: +pc.spread, h: dec(pc.homeTeamOdds.spreadOdds), a: dec(pc.awayTeamOdds?.spreadOdds) };
    if (pc.overUnder != null && pc.overOdds != null) x.ou = { line: +pc.overUnder, o: dec(pc.overOdds), u: dec(pc.underOdds) };
    return x.h || x.ah || x.ou ? x : null;
  }
  const keepOdds = (id, x) => { if (x) { xo[id] = { ...x, t: Date.now() }; xoDirty = true; } };

  const inflight = new Map();
  // ESPN 응답에서 이 앱이 안 쓰는 큰 덩어리(기사·영상·링크·전체 플레이 기록)를 버리고 저장. 실시간 중계는 따로 받아서 영향 없음
  const JUNK = new Set(['links', 'tickets', 'broadcasts', 'geoBroadcasts', 'highlights', 'headlines', 'videos', 'news', 'article', 'plays', 'winprobability', 'commentary', 'seasonseries']);
  function slim(o) {
    if (Array.isArray(o)) o.forEach(slim);
    else if (o && typeof o === 'object') for (const k in o) { if (JUNK.has(k)) delete o[k]; else if (k === 'logos' && Array.isArray(o[k])) o[k] = o[k].slice(0, 1).map(l => ({ href: l.href })); else slim(o[k]); }
    return o;
  }
  async function getJson(url, ttl, force) {
    const key = 'c:' + url;
    const c = Store.get(key);
    if (!force && c && Date.now() - c.t < ttl * 1000) return c.d;
    if (inflight.has(key)) return inflight.get(key);
    const p = (async () => {
      let r;
      try { r = await fetch(url); } catch { if (c) return c.d; throw new Error('인터넷 연결을 확인해 주세요.'); }
      bump();
      if (!r.ok) { if (c) return c.d; throw new Error(`데이터를 못 받았어요 (${r.status})`); }
      const d = slim(await r.json());
      Store.set(key, { t: Date.now(), d });
      return d;
    })();
    inflight.set(key, p);
    try { return await p; } finally { inflight.delete(key); }
  }

  // ───── 변환 ─────
  const live = new Set(['1H', 'HT', '2H', 'ET', 'BT', 'P', 'LIVE', 'INT']);
  function short(st) {
    const t = st?.type || {};
    const n = t.name || '';
    if (t.state === 'pre') return /POSTPONED/.test(n) ? 'PST' : /CANCEL/.test(n) ? 'CANC' : 'NS';
    if (t.state === 'in') {
      if (/HALFTIME/.test(n)) return 'HT';
      if (/FIRST_HALF/.test(n)) return '1H';
      if (/SECOND_HALF/.test(n)) return '2H';
      if (/EXTRA|OVERTIME/.test(n)) return 'ET';
      if (/SHOOTOUT|PENALT/.test(n)) return 'P';
      return 'LIVE';
    }
    if (/POSTPONED/.test(n)) return 'PST';
    if (/CANCEL/.test(n)) return 'CANC';
    if (/ABANDON/.test(n)) return 'ABD';
    if (/PEN/.test(n)) return 'PEN';
    if (/AET|EXTRA/.test(n)) return 'AET';
    return t.completed === false ? 'PST' : 'FT';
  }
  const num = s => s == null ? null : typeof s === 'object' ? (s.value ?? (s.displayValue != null ? +s.displayValue : null)) : +s;
  const team = t => ({ id: +t.id, name: t.displayName || t.name || t.shortDisplayName, logo: t.logo || t.logos?.[0]?.href || '' });

  function evType(e) {
    const ty = (e.type?.type || e.type?.text || '').toLowerCase();
    if (e.scoringPlay || /goal/.test(ty)) return { type: 'Goal', detail: /own/.test(ty) ? 'Own Goal' : /penal/.test(ty) ? 'Penalty' : 'Normal Goal' };
    if (/red/.test(ty)) return { type: 'Card', detail: 'Red Card' };
    if (/yellow/.test(ty)) return { type: 'Card', detail: 'Yellow Card' };
    return null;
  }
  function details(list) {
    return (list || []).map(d => {
      const t = evType(d);
      if (!t) return null;
      const who = d.athletesInvolved?.[0]?.displayName || d.participants?.[0]?.athlete?.displayName || '';
      return { time: { elapsed: parseInt(d.clock?.displayValue) || 0 }, team: { id: +(d.team?.id || 0) }, player: { name: who }, ...t };
    }).filter(Boolean);
  }
  // 야구 선발투수
  const pitch = new Map();
  function probable(x) {
    const p = x?.probables?.[0];
    if (!p?.athlete) return null;
    let stats = p.statistics;
    if (stats && !Array.isArray(stats)) stats = stats.splits?.categories || stats.categories || [];
    const st = Object.fromEntries((Array.isArray(stats) ? stats : []).map(s => [s.name || s.abbreviation, s.displayValue]));
    return { name: p.athlete.displayName || p.athlete.fullName, era: st.ERA != null ? +st.ERA : null, w: st.wins, l: st.losses };
  }

  function conv(e, lid) {
    const c = e.competitions?.[0] || {};
    const cs = c.competitors || [];
    const h = cs.find(x => x.homeAway === 'home') || cs[0], a = cs.find(x => x.homeAway === 'away') || cs[1];
    if (!h || !a) return null;
    const st = e.status || c.status;
    const s = short(st);
    const sport = sportOf(lid);
    const started = s !== 'NS' && s !== 'PST' && s !== 'CANC';
    const gh = started ? num(h.score) : null, ga = started ? num(a.score) : null;
    const ts = Date.parse(e.date || c.date) / 1000;
    remember(+e.id, lid);
    if (s === 'NS') keepOdds(+e.id, parseOdds(c.odds?.[0]));
    const f = {
      sport,
      fixture: { id: +e.id, date: e.date, timestamp: ts, status: { short: s, long: st?.type?.description || s, elapsed: sport === 'soccer' ? (parseInt(st?.displayClock) || null) : null, detail: st?.type?.shortDetail || '', period: st?.period || 0, clock: st?.displayClock || '' }, venue: { name: c.venue?.fullName || '' } },
      league: { id: lid, name: e.league?.name || '', season: e.season?.year || null, round: '' },
      teams: { home: { ...team(h.team), winner: h.winner ?? null, record: h.records?.[0]?.summary || '' }, away: { ...team(a.team), winner: a.winner ?? null, record: a.records?.[0]?.summary || '' } },
      goals: { home: gh, away: ga },
      events: sport === 'soccer' ? details(c.details) : []
    };
    if (sport === 'baseball') {
      // 경기 요약에는 투수 기록이 빠질 때가 있어서 목록에서 본 기록을 이어 씀
      const pr = { h: probable(h), a: probable(a) }, old = pitch.get(+e.id) || {};
      ['h', 'a'].forEach(k => { if (!pr[k] || (pr[k].era == null && old[k]?.name === pr[k].name)) pr[k] = old[k] || pr[k]; });
      pitch.set(+e.id, pr);
      f.probables = pr;
    }
    return f;
  }

  // ───── 목록 ─────
  const enabledLids = () => App.settings().leagues.filter(has);

  // ───── 다음 (K리그·KBL·KBO) ─────
  function h53(str, seed = 0) { // 문자열 → 고정 숫자 id
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
  }
  let ng = Store.get('ng', {}); // 경기 id → [다음 gameId, 날짜]
  let ngDirty = false;
  setInterval(() => { if (ngDirty) { const ks = Object.keys(ng); if (ks.length > 3000) ks.slice(0, ks.length - 2000).forEach(k => delete ng[k]); Store.set('ng', ng); ngDirty = false; } }, 3000);
  // 시즌 키: 농구는 가을에 시작하는 '20262027' 형식, 나머지는 연도
  const seasonKey = (lid, d) => { const y = +d.slice(0, 4), m = +d.slice(5, 7); return NV[lid][2] === 'basketball' || NV[lid][2] === 'volleyball' ? (m >= 8 ? `${y}${y + 1}` : `${y - 1}${y}`) : `${y}`; };
  const dmRaw = (lid, from, to, sk = true) => `${DMAPI}?leagueCode=${NV[lid][0]}&fromDate=${compact(from)}&toDate=${compact(to)}` + (sk ? `&seasonKey=${seasonKey(lid, to)}` : '');
  const nvUrl = (lid, from, to) => '/proxy?u=' + encodeURIComponent(dmRaw(lid, from, to));
  const nvList = d => { const s = d?.document?.schedule; return s && typeof s === 'object' ? Object.values(s).flat() : null; };
  // 다음은 경기가 끝나도 한동안 '진행 중'으로 둔다 → 끝났을 시간이 지났으면 경기 상세(문자중계의 종료 문구)로 확인
  const LONG = { soccer: 125, basketball: 105, volleyball: 75, baseball: 165 }, chk = new Map();
  async function settle(list) {
    const now = Date.now();
    await Promise.all(list.map(async (f, i) => {
      const s = f.fixture.status.short, id = f.fixture.id;
      const age = (now - f.fixture.timestamp * 1000) / 6e4;
      if (!live.has(s) || age < LONG[f.sport] || age > 36 * 60) return;
      let c = chk.get(id);
      if (!c || (!c.f && now - c.t > 6e4)) { c = { t: now, f: null }; chk.set(id, c); try { const r = await gameLive(id); if (r && r.f.fixture.status.short === 'FT') c.f = r.f; } catch { } }
      if (c.f) list[i] = c.f;
    }));
    return list;
  }
  const nvGames = (lid, from, to, ttl, force) => getJson(nvUrl(lid, from, to), ttl, force).then(d => {
    const list = nvList(d);
    if (!Array.isArray(list)) Store.del('c:' + nvUrl(lid, from, to)); // 오류 응답은 캐시에 남기지 않음
    return settle((list || []).map(g => nvConv(g, lid)).filter(Boolean));
  });
  // 연결 확인: 날 응답을 그대로 보여줌 (설정 화면)
  async function nvDiag(lid) {
    const from = shift(today(), -3), to = shift(today(), 3), out = [];
    const u = nvUrl(lid, from, to);
    const variants = [['기본', u], ['시즌 키 없이', '/proxy?u=' + encodeURIComponent(dmRaw(lid, from, to, false))]];
    for (const [name, url] of variants) {
      try {
        const r = await fetch(url, { cache: 'no-store' }); const t = await r.text();
        let n = '-', parsed = '-';
        try { const d = JSON.parse(t), l = nvList(d); n = Array.isArray(l) ? l.length : '배열 아님'; parsed = Array.isArray(l) ? l.map(g => nvConv(g, lid)).filter(Boolean).length : 0; } catch (e) { n = 'JSON 아님'; }
        out.push(`[${name}] HTTP ${r.status} · ${t.length}자 · 경기 ${n}개 · 변환 ${parsed}개\n${t.slice(0, 500)}`);
      } catch (e) { out.push(`[${name}] 실패: ${e.message}`); }
    }
    return `기간 ${from} ~ ${to}\n` + out.join('\n\n');
  }
  function nvShort(g, sport) {
    const c = String(g.gameStatus || '').toUpperCase(), pt = String(g.periodType || '').toUpperCase();
    if (/CANCEL/.test(c)) return 'CANC';
    if (/POSTPONE|SUSPEND|DELAY/.test(c)) return 'PST';
    if (c === 'END' || /^(END|FINAL)/.test(c)) return 'FT';
    if (!c || c === 'BEFORE' || c === 'READY') return 'NS';
    if (sport === 'soccer') { if (/HALF_?TIME|BREAK|^HT/.test(pt)) return 'HT'; if (/SHOOT|PK|PEN/.test(pt)) return 'P'; if (/EXTRA/.test(pt)) return 'ET'; if (/SECOND|2/.test(pt)) return '2H'; if (/FIRST|1/.test(pt)) return '1H'; }
    return 'LIVE';
  }
  const nvNum = v => v == null || v === '' ? null : +v;
  function nvConv(g, lid) {
    if (!g || g.gameId == null) return null;
    const sport = NV[lid][2], raw = nvShort(g, sport), s = sport === 'volleyball' && raw === 'LIVE' && Math.max(+g.homeResult || 0, +g.awayResult || 0) >= 3 ? 'FT' : raw, pt = String(g.periodType || '');
    const started = s !== 'NS' && s !== 'PST' && s !== 'CANC';
    const sd = String(g.startDate || ''), st = String(g.startTime || '0000').padStart(4, '0');
    const day = `${sd.slice(0, 4)}-${sd.slice(4, 6)}-${sd.slice(6, 8)}`, dt = `${day}T${st.slice(0, 2)}:${st.slice(2, 4)}:00`;
    const ts = Date.parse(dt + '+09:00') / 1000;
    const id = 7e12 + +g.gameId;
    remember(id, lid);
    if (!ng[id] || ng[id][1] !== day) { ng[id] = [g.gameId, day]; ngDirty = true; }
    const tm = side => ({ id: lid * 1e10 + (+g[side + 'TeamId'] || h53(String(g[side + 'TeamName'])) % 1e9), name: g[side + 'TeamName'] || '?', logo: String(g[side + 'TeamImageUrl'] || '').replace(/^http:/, 'https:') });
    const gh = started ? nvNum(g.homeResult) : null, ga = started ? nvNum(g.awayResult) : null;
    const period = parseInt((pt.match(/\d+/) || [])[0]) || 0;
    const label = s === 'LIVE' && pt ? (sport === 'baseball' && period ? `${period}회` : sport === 'basketball' && period ? `${period}Q` : sport === 'volleyball' && period ? `${period}세트` : pt) : '';
    const f = {
      sport,
      fixture: { id, date: dt, timestamp: ts, status: { short: s, long: label || s, elapsed: null, detail: label, period, clock: '' }, venue: { name: g.fieldName || '' } },
      league: { id: lid, name: g.leagueName || '', season: +String(g.seasonKey || day).slice(0, 4) || null, round: '' },
      teams: { home: { ...tm('home'), winner: s === 'FT' ? (raw === 'FT' ? g.homeWlt === 'W' : +g.homeResult > +g.awayResult) : null, record: '' }, away: { ...tm('away'), winner: s === 'FT' ? (raw === 'FT' ? g.awayWlt === 'W' : +g.awayResult > +g.homeResult) : null, record: '' } },
      goals: { home: gh, away: ga },
      events: []
    };
    if (sport === 'baseball') {
      const p = n => n ? { name: n, era: null } : null;
      f.probables = { h: p(g.homeStartPitcher), a: p(g.awayStartPitcher) };
    }
    return f;
  }
  // 경기 상세 (실시간 중계): 문자중계·쿼터 점수·팀/선수 기록·라인업. 캐시 없이 바로 받음
  const QORD = p => { const s = String(p || '').toUpperCase(), n = parseInt((s.match(/\d+/) || [])[0]) || 0; return /OVER|EXTRA/.test(s) ? 10 + n : /SECOND/.test(s) ? 2 : /FIRST/.test(s) ? 1 : n; };
  const secOf = t => { if (typeof t === 'number') return t * 60; const [m, x] = String(t || '0:0').split(':').map(Number); return (m || 0) * 60 + (x || 0); };
  async function gameLive(id) {
    const lid = fl[id], x = ng[id];
    if (!NV[lid] || !x) return null;
    const raw = `https://sports.daum.net/api/arms/SPORTS_GAME?gameId=${x[0]}&detail=liveData,lineup`;
    const r = await fetch('/proxy?u=' + encodeURIComponent(raw), { cache: 'no-store' });
    bump();
    if (!r.ok) throw new Error(`중계 데이터를 못 받았어요 (${r.status})`);
    const g = (await r.json())?.document;
    if (!g || g.gameId == null) return null;
    const sp = NV[lid][2], T = s => g[s]?.team || {};
    const f = nvConv({ gameId: g.gameId, startDate: g.startDate, startTime: g.startTime, gameStatus: g.gameStatus, periodType: g.periodType, fieldName: g.field?.name,
      leagueName: g.league?.name, seasonKey: g.season?.seasonKey,
      homeTeamId: T('home').teamId, homeTeamName: T('home').shortNameKo || T('home').name, homeResult: g.home?.result, homeWlt: g.home?.wlt, homeTeamImageUrl: T('home').imageUrl,
      awayTeamId: T('away').teamId, awayTeamName: T('away').shortNameKo || T('away').name, awayResult: g.away?.result, awayWlt: g.away?.wlt, awayTeamImageUrl: T('away').imageUrl,
      homeStartPitcher: g.homeStartPitcher?.nameKo, awayStartPitcher: g.awayStartPitcher?.nameKo }, lid);
    let text = (g.liveData?.liveText || []).slice();
    if (sp !== 'baseball') text = text.map((e, i) => ({ ...e, i })).sort((a, b) => QORD(a.period) - QORD(b.period) || secOf(a.time) - secOf(b.time) || a.i - b.i);
    const st = f.fixture.status;
    // 다음은 경기가 끝나도 한동안 '진행 중'으로 둬서, 문자중계의 종료 문구로 먼저 끝냄
    const lastTx = String(text[text.length - 1]?.text || ''), gh0 = f.goals.home, ga0 = f.goals.away;
    if (st.short !== 'FT' && gh0 != null && (/경기\s*종료/.test(lastTx) || (sp === 'volleyball' && /세트\s*종료/.test(lastTx) && Math.max(gh0, ga0) >= 3) || (sp === 'basketball' && /게임\s*종료/.test(lastTx) && QORD(g.periodType) >= 4 && gh0 !== ga0))) {
      st.short = 'FT'; st.long = st.detail = '경기 종료';
      f.teams.home.winner = gh0 > ga0; f.teams.away.winner = ga0 > gh0;
    }
    const live = st.short !== 'NS' && st.short !== 'FT' && st.short !== 'CANC' && st.short !== 'PST';
    const curP = text.filter(e => e.period === g.periodType);
    const lastT = curP.length ? Math.max(...curP.map(e => secOf(e.time))) : 0;
    if (sp === 'basketball' && live) {
      const ot = /OVER|EXTRA/i.test(g.periodType || ''), len = ot ? 300 : 600, left = Math.max(0, len - lastT);
      if (ot) st.period = 4 + (parseInt((String(g.periodType).match(/\d+/) || [])[0]) || 1);
      st.clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      st.long = st.detail = `${st.period > 4 ? 'OT' : st.period + 'Q'} ${st.clock}`;
    }
    if (sp === 'soccer' && live) { // 다음은 후반을 0분부터 다시 셈
      const pt = String(g.periodType || '').toUpperCase(), base = /EXTRA/.test(pt) ? (/SECOND/.test(pt) ? 105 : 90) : /SECOND/.test(pt) ? 45 : 0;
      st.elapsed = st.short === 'HT' ? 45 : base + Math.round(lastT / 60) || null;
    }
    if (sp === 'volleyball') { // 세트 스코어 + 지금 세트 점수
      const n = parseInt((String(g.periodType || '').match(/\d+/) || [])[0]) || 0;
      if (live && n) { st.period = n; st.pts = [+(g.homeScore?.['set' + n] || 0), +(g.awayScore?.['set' + n] || 0)]; st.long = st.detail = `${n}세트 ${st.pts[0]}:${st.pts[1]}`; }
    }
    if (sp === 'baseball') {
      const lp = String(g.liveData?.ground?.lastPeriod || text[text.length - 1]?.period || '');
      const n = parseInt(lp.slice(1)) || 0;
      if (live && n) { st.period = n; st.detail = lp[0] === 'B' ? 'bottom' : 'top'; st.long = `${n}회${lp[0] === 'B' ? '말' : '초'}`; }
    }
    return { f, live: { sp, text, period: g.periodType, hs: g.homeScore || {}, as: g.awayScore || {}, th: g.homeTeamStat || {}, ta: g.awayTeamStat || {},
      hp: g.homePerson || [], ap: g.awayPerson || [], hps: g.homePersonStat || [], aps: g.awayPersonStat || [], ground: g.liveData?.ground || null,
      goal: g.goal || [], booking: g.booking || [], hn: f.teams.home.name, an: f.teams.away.name, at: Date.now() } };
  }
  const isKor = id => !!NV[fl[id]];

  // 최근 경기 창 (다음은 기간 조회가 되니 30일씩 끊어서)
  async function nvWindow(lid, days) {
    const end = today(), parts = [];
    for (let k = 0; k < days; k += 30) parts.push([shift(end, -Math.min(days, k + 29)), shift(end, -k)]);
    const res = await Promise.all(parts.map(([a, b], i) => nvGames(lid, a, b, i ? 86400 : 3 * 3600).catch(() => [])));
    const seen = new Set();
    return res.flat().filter(f => !seen.has(f.fixture.id) && seen.add(f.fixture.id));
  }
  const nvDays = lid => NV[lid][2] === 'baseball' ? 60 : 150;

  let failed = new Set(); // 마지막 목록 조회에서 못 받은 리그
  // ───── TheSportsDB (천황배) ─────
  const TSURL = 'https://www.thesportsdb.com/api/v1/json/123/';
  const TSST = { NS: 'NS', TBD: 'NS', FT: 'FT', AET: 'AET', PEN: 'PEN', '1H': '1H', HT: 'HT', '2H': '2H', ET: 'ET', BT: 'BT', P: 'P', LIVE: 'LIVE', PST: 'PST', CANC: 'CANC', ABD: 'ABD' };
  const isTs = id => !!TS[fl[id]];
  const tsAt = e => Date.parse(e.t + 'Z');
  const tsDone = e => /^(FT|AET|PEN|PST|CANC|ABD)$/.test(e.st);
  function tsTtl(ev) { // 다음에 언제 다시 받을지 (ms)
    if (!ev.length) return 36e5;
    const open = ev.filter(e => !tsDone(e)).map(e => tsAt(e) - Date.now());
    if (!open.length) return 6 * 36e5;
    if (open.some(d => d < 6e4 && d > -4 * 36e5)) return 6e4;
    const next = open.filter(d => d >= 6e4);
    return Math.min(next.length ? Math.min(...next) : 6e5, open.some(d => d <= -4 * 36e5) ? 6e5 : 36e5);
  }
  let tsHold = 0;
  async function tsFetch(q) {
    if (Date.now() < tsHold) throw new Error('요청이 많아 잠깐 쉬는 중이에요. 1분 뒤에 다시 받아요.');
    let r;
    try { r = await fetch(`${TSURL}${q}&_=${Math.floor(Date.now() / 6e4)}`, { cache: 'no-store' }); } catch { throw new Error('인터넷 연결을 확인해 주세요.'); }
    bump();
    if (r.status === 429) tsHold = Date.now() + 65e3;
    if (!r.ok) throw new Error(`데이터를 못 받았어요 (${r.status})`);
    return r.json();
  }
  function once(key, fn) { if (inflight.has(key)) return inflight.get(key); const p = fn().finally(() => inflight.delete(key)); inflight.set(key, p); return p; }
  function tsSeason(lid) {
    const key = `c:ts:${lid}:season`, c = Store.get(key);
    if (c && Date.now() - c.t < 864e5) return Promise.resolve(c.d);
    return once(key, async () => {
      try { const d = (await tsFetch(`lookupleague.php?id=${TS[lid].id}`)).leagues[0].strCurrentSeason; Store.set(key, { t: Date.now(), d }); return d; }
      catch (e) { if (c) return c.d; throw e; }
    });
  }
  function tsRound(lid, season, r) {
    const key = `c:ts:${lid}:${season}:${r}`, c = Store.get(key);
    if (c && Date.now() - c.t < tsTtl(c.d)) return Promise.resolve(c.d);
    return once(key, async () => {
      try {
        const d = ((await tsFetch(`eventsround.php?id=${TS[lid].id}&r=${r}&s=${season}`)).events || []).map(e => ({ id: +e.idEvent, t: e.strTimestamp || `${e.dateEvent}T${e.strTime || '00:00:00'}`, st: e.strPostponed === 'yes' ? 'PST' : TSST[e.strStatus] || (e.intHomeScore != null && /finish|full/i.test(e.strStatus || '') ? 'FT' : 'NS'),
          h: [+e.idHomeTeam, e.strHomeTeam, e.strHomeTeamBadge], a: [+e.idAwayTeam, e.strAwayTeam, e.strAwayTeamBadge], gh: e.intHomeScore, ga: e.intAwayScore, v: e.strVenue || '', r }));
        Store.set(key, { t: Date.now(), d }); return d;
      } catch (e) { if (c) return c.d; throw e; }
    });
  }
  function listGames(lid) { // 앱에 넣어 둔 일정 → 공통 모양
    const m = jlMap(); let add = false;
    const out = TS[lid].list().map(([p, at, h, a, st, gh, ga, pk, round]) => {
      const id = 8e12 + +p.replace(/\D/g, ''), t = Date.parse(at), tm = n => ({ id: 8e12 + 4e9 + h53(n) % 1e9, name: n, logo: '', record: '', winner: null });
      remember(id, lid); if (!m[id]) { m[id] = TS[lid].jl + '/' + p; add = true; }
      const f = { sport: 'soccer', fixture: { id, date: new Date(t).toISOString(), timestamp: t / 1000, status: { short: 'NS', long: '', elapsed: null, detail: '', period: 0, clock: '' }, venue: { name: '' } }, league: { id: lid, name: '', season: 2026, round }, teams: { home: tm(h), away: tm(a) }, goals: { home: null, away: null }, events: [] };
      return st === 'NS' ? f : jlPut(f, { st, el: st === 'FT' ? 90 : 120, gh, ga, pk });
    });
    if (add) jlSave(m);
    return out;
  }
  async function tsGames(lid) {
    if (TS[lid].list) { const l = listGames(lid); if (window.JL && JL.on()) { try { await jlMerge(l); } catch { } } return l; }
    const season = await tsSeason(lid), seen = new Set();
    let err = null; // 한두 라운드를 못 받아도 받은 것은 보여 줌
    const got = await Promise.all(TS[lid].rounds.map(r => tsRound(lid, season, r).catch(e => { err = e; return null; })));
    if (err) { if (!got.some(x => x?.length)) throw err; failed.add(lid); }
    const ev = got.flatMap(x => x || []).filter(e => !seen.has(e.id) && seen.add(e.id) && tsAt(e));
    const perDay = {}; ev.forEach(e => { if (!e.r) { const k = ymd(new Date(tsAt(e))); perDay[k] = (perDay[k] || 0) + 1; } });
    const RN = { 1: '1회전', 2: '2회전', 3: '3회전', 16: '16강', 125: '8강', 150: '4강', 200: '결승' };
    const list = ev.map(e => {
      const at = tsAt(e), id = 8e12 + e.id, on = live.has(e.st), started = on || Model.FIN.has(e.st), min = Math.max(1, Math.round((Date.now() - at) / 6e4));
      remember(id, lid);
      const num = v => started && v != null && v !== '' ? +v : null, gh = num(e.gh), ga = num(e.ga);
      const tm = ([i, n, b]) => ({ id: 8e12 + i, name: n, logo: b ? b + '/tiny' : '', record: '', winner: null });
      const h = tm(e.h), a = tm(e.a); if (started && !on && gh !== ga) { h.winner = gh > ga; a.winner = ga > gh; }
      return { sport: 'soccer', fixture: { id, date: new Date(at).toISOString(), timestamp: at / 1000, status: { short: e.st, long: '', elapsed: e.st === '1H' ? Math.min(45, min) : e.st === '2H' ? Math.min(90, Math.max(46, min - 17)) : e.st === 'HT' ? 45 : on ? 90 : null, detail: '', period: 0, clock: '' }, venue: { name: e.v } },
        league: { id: lid, name: '', season: +String(season).slice(0, 4), round: RN[e.r] || { 4: '8강', 2: '4강', 1: '결승' }[perDay[ymd(new Date(at))]] || '' },
        teams: { home: h, away: a }, goals: { home: gh, away: ga }, events: [] };
    });
    if (window.JL && JL.on()) { try { await jlMerge(list); } catch { } }
    return list;
  }
  // ───── 천황배 실시간 (J리그 공식) : 경기 번호 찾기 → 점수 덧씌우기 ─────
  const jlMap = () => Store.get('c:jl:map2') || {}, jlSave = m => Store.set('c:jl:map2', m);
  let jlTry = 0;
  const jlFin = st => /^(FT|AET|PEN|CANC|ABD)$/.test(st);
  function jlPut(f, s) { // s = {st, el, gh, ga, pk}
    f.fixture.status = { ...f.fixture.status, short: s.st, elapsed: s.el, detail: '' };
    f.goals = { home: s.gh, away: s.ga }; f.pk = s.pk || null;
    const w = s.pk ? s.pk[0] - s.pk[1] : s.gh - s.ga, done = jlFin(s.st) && w;
    f.teams.home.winner = done ? w > 0 : null; f.teams.away.winner = done ? w < 0 : null;
    return f;
  }
  // 공식 경기 번호: 일정표에 있는 번호, 없으면 날짜+순번(01~08)을 차례로 확인. 팀 이름이 둘 다 맞아야 인정
  async function jlFind(fs, deep) {
    const m = jlMap(), names = m.n || (m.n = {}), left = fs.filter(f => !m[f.fixture.id]);
    if (!left.length) return m;
    const rows = deep ? new Map() : await JL.list(6e5);
    for (const d of new Set(left.map(f => ymd(new Date(f.fixture.timestamp * 1000))))) {
      const day = left.filter(f => ymd(new Date(f.fixture.timestamp * 1000)) === d), md = d.slice(5).replace('-', '');
      let cand = [...rows.keys()].filter(k => k.startsWith(`${TS[day[0].league.id].jl}/${d.slice(0, 4)}/${md}`));
      if (!cand.length && deep) cand = Array.from({ length: 8 }, (_, i) => `${TS[day[0].league.id].jl}/${d.slice(0, 4)}/${md}0${i + 1}`);
      for (const c of cand) {
        if (!names[c]) { const x = await JL.detail(c, 6e4).catch(() => undefined); if (x === null) break; if (!x) continue; names[c] = [x.h, x.a]; }
        const [h, a] = names[c].map(n => Teams.ko({ name: n }));
        const f = day.find(q => Teams.ko(q.teams.home) === h && Teams.ko(q.teams.away) === a);
        if (f) m[f.fixture.id] = c;
        if (day.every(q => m[q.fixture.id])) break;
      }
    }
    jlSave(m);
    return m;
  }
  // 일정표는 사이트가 1분 넘게 묶어 내보내서 경기 화면보다 늦다 → 방금 경기 화면에서 본 상태가 더 앞서면 그걸 쓴다
  const jlSeen = new Map(), jlStep = s => (({ NS: 0, '1H': 1, HT: 2, '2H': 3, LIVE: 3, BT: 4, ET: 5, P: 6 })[s.st] ?? 9) * 1000 + (s.el || 0);
  const jlFresh = (id, s) => { const c = jlSeen.get(id); return c && Date.now() - c.t < 3 * 6e4 && (!s || jlStep(c.s) >= jlStep(s)) ? c.s : s; };
  async function jlMerge(list) {
    const now = Date.now(), ms = f => f.fixture.timestamp * 1000;
    const soon = list.filter(f => (f.fixture.status.short === 'NS' || live.has(f.fixture.status.short)) && ms(f) > now - 5 * 36e5 && ms(f) < now + 8 * 864e5);
    let m = jlMap();
    const fin = Store.get('c:jl:fin') || {};
    if (soon.some(f => !m[f.fixture.id]) && now - jlTry > 9e5) {
      jlTry = now;
      const near = soon.filter(f => ms(f) < now + 36e5), job = (async () => { try { await jlFind(soon); if (near.some(f => !jlMap()[f.fixture.id])) await jlFind(near, true); } catch { } })();
      if (near.length) { await job; m = jlMap(); } // 곧 시작하는 경기가 없으면 화면을 기다리게 하지 않고 뒤에서 찾기
    }
    const act = soon.filter(f => m[f.fixture.id] && ms(f) < now + 5 * 6e4 && !fin[f.fixture.id]);
    if (act.length) {
      const rows = await JL.list().catch(() => new Map());
      await Promise.all(act.map(async f => {
        const x = rows.get(m[f.fixture.id]);
        let s = jlFresh(f.fixture.id, x ? JL.rowState(x, ms(f)) : null);
        if (!s) s = await JL.detail(m[f.fixture.id], 55e3).catch(() => null); // 일정표에 없거나 점수가 비면 경기 페이지로
        if (!s || s.st === 'NS') return;
        jlPut(f, s);
        if (jlFin(s.st)) fin[f.fixture.id] = { st: s.st, el: s.el, gh: s.gh, ga: s.ga, pk: s.pk };
      }));
      Store.set('c:jl:fin', fin);
    }
    list.forEach(f => { const s = fin[f.fixture.id]; if (s && (!jlFin(f.fixture.status.short) || (s.gh === f.goals.home && s.ga === f.goals.away))) jlPut(f, s); });
  }
  // 천황배 상세 중계 (LiveX 축구 화면이 읽는 모양으로)
  async function jlLive(id) {
    if (!window.JL || !JL.on()) return null;
    const f = (await tsGames(fl[id])).find(q => q.fixture.id === +id);
    if (!f) return null;
    let m = jlMap();
    if (!m[id]) m = await jlFind([f], true);
    if (!m[id]) return null;
    const over = jlFin(f.fixture.status.short);
    let d = await JL.detail(m[id], over ? 6e5 : 25e3);
    if (d && over && d.type !== 'post') d = await JL.detail(m[id], 25e3); // 끝났는데 경기 중에 받아 둔 화면이면 다시
    if (!d) return null;
    if (d.type !== 'pre') jlSeen.set(+id, { t: Date.now(), s: { st: d.st, el: d.el, gh: d.gh, ga: d.ga, pk: d.pk } });
    if (d.st !== 'NS' && !(over && d.type !== 'post')) jlPut(f, d);
    const hid = String(f.teams.home.id), aid = String(f.teams.away.id), tid = s => s === 'home' ? hid : aid;
    const kev = d.ev.map((e, i) => ({ id: `${i}-${e.k}-${e.min}`, type: { type: e.k, text: e.k }, clock: { displayValue: e.at }, team: { id: tid(e.side) }, scoringPlay: /goal/.test(e.k), athletesInvolved: [{ displayName: JL.name(e.p) }],
      shortText: e.k === 'substitution' ? [e.p && `IN ${JL.name(e.p)}`, e.out && `OUT ${JL.name(e.out)}`].filter(Boolean).join(' · ') : JL.name(e.p) }));
    f.events = details(kev);
    const S = d.stats, SN = { Shots: 'totalShots', 'Shots on Target': 'shotsOnTarget', Possession: 'possessionPct', 'Corner kicks': 'wonCorners', Offsides: 'offsides', Fouls: 'foulsCommitted' };
    const team = s => ({ team: { id: tid(s) }, statistics: Object.entries(SN).filter(([k]) => S[k]?.[s] != null && !(k === 'Fouls' && !+S[k].home && !+S[k].away)).map(([k, name]) => ({ name, displayValue: S[k][s] })) });
    const roster = s => {
      const xi = d.xi[s]; if (!xi) return null;
      const cnt = p => xi.filter(q => q.pos === p).length, ev = d.ev.filter(e => e.side === s), mine = (e, q) => (!e.pos || e.pos === q.pos);
      return { homeAway: s, team: { id: +tid(s) }, formation: [cnt('DF'), cnt('MF'), cnt('FW')].join('-'), roster: xi.map((q, i) => {
        const off = ev.find(e => e.k === 'substitution' && e.out === q.n && mine(e, q));
        const plays = ev.filter(e => e.k !== 'substitution' && e.p === q.n && mine(e, q)).map(e => ({ scoringPlay: e.k === 'goal', yellowCard: e.k === 'yellow-card', redCard: e.k === 'red-card' }));
        if (off) plays.push({ substitution: true, clock: { displayValue: off.at } });
        return { starter: true, formationPlace: i, jersey: q.no, athlete: { id: 0, displayName: JL.name(q.n), shortName: JL.short(q.n) }, position: { abbreviation: { GK: 'G', DF: 'D', MF: 'M', FW: 'F' }[q.pos] || q.pos }, subbedOut: !!off, plays };
      }) };
    };
    return { f, x: { sp: 'soccer', src: 'jl', link: JL.url(m[id]), lid: f.league.id, at: Date.now(), hid, aid, hn: f.teams.home.name, an: f.teams.away.name,
      st: { type: { state: over || jlFin(d.st) ? 'post' : d.st === 'NS' ? 'pre' : 'in', detail: '' } }, hls: [], als: [], plays: [], wp: [], box: { teams: [team('home'), team('away')] }, rosters: [roster('home'), roster('away')].filter(Boolean), kev, comm: [], situation: null } };
  }
  // 오늘 천황배 경기 (목록 자동 갱신용: 실시간을 못 받아도 끝난 결과는 반영)
  const tsToday = async lids => (await Promise.all((lids || []).filter(l => TS[l]).map(l => tsGames(l).catch(() => [])))).flat().filter(f => ymd(new Date(f.fixture.timestamp * 1000)) === today());
  // 같은 팀을 J1(ESPN) 순위표에서 이름으로 찾기 → 없으면 하부 리그 팀
  async function tsBase(lid, teamId) {
    const g = (await tsGames(lid)).flatMap(f => [f.teams.home, f.teams.away]).find(t => t.id === teamId);
    if (!g) return null;
    const rows = (await standings(TS[lid].base).catch(() => []))[0]?.league.standings.flat() || [], n = Teams.ko({ name: g.name });
    return rows.find(r => Teams.ko({ name: r.team.name }) === n)?.team.id || null;
  }

  async function fixturesByDate(date, force, lids) {
    failed = new Set();
    // ESPN 날짜는 미국 기준이라 전날·당일을 같이 받아서 한국 날짜로 거른다 (범위 조회는 막혀 있음)
    const days = [shift(date, -1), date];
    const ls = (lids || enabledLids()).filter(has);
    const nv = Promise.all(ls.filter(l => NV[l]).map(lid => nvGames(lid, date, date, date < shift(today(), -1) ? 86400 : 120, force).catch(() => { failed.add(lid); return []; })));
    const res = await Promise.all(ls.filter(l => PATH[l]).flatMap(lid => days.map(dd =>
      getJson(`${SITE}${PATH[lid]}/scoreboard?dates=${compact(dd)}&limit=300`, dd < shift(today(), -1) ? 86400 : 120, force)
        .then(d => (d.events || []).map(e => conv(e, lid)).filter(Boolean)).catch(() => { failed.add(lid); return []; }))));
    const seen = new Set();
    const ts = await Promise.all(ls.filter(l => TS[l]).map(l => tsGames(l).catch(() => { failed.add(l); return []; })));
    return res.flat().concat((await nv).flat(), ts.flat()).filter(f => ymd(new Date(f.fixture.timestamp * 1000)) === date && !seen.has(f.fixture.id) && seen.add(f.fixture.id));
  }

  async function liveAll(force, lids) {
    const ls = (lids || enabledLids()).filter(has);
    const res = await Promise.all(ls.filter(l => !(restTill[l] > Date.now())).map(lid => TS[lid] ? tsGames(lid).catch(() => []) : NV[lid] ? nvGames(lid, today(), today(), 30, force).catch(() => []) : getJson(`${SITE}${PATH[lid]}/scoreboard`, 30, force)
      .then(d => { const fx = (d.events || []).map(e => conv(e, lid)).filter(Boolean); rest(lid, fx); return fx; }).catch(() => [])));
    return res.flat().filter(f => live.has(f.fixture.status.short));
  }

  // ───── 경기 상세 (요약 한 번으로 스코어·이벤트·라인업·부상·최근 경기) ─────
  function summary(id, ttl, force) {
    const lid = fl[id];
    if (!lid) return Promise.reject(new Error('이 경기의 리그 정보를 몰라요. 목록에서 다시 열어 주세요.'));
    if (NV[lid] || !PATH[lid]) return Promise.reject(new Error('이 대회는 경기 요약이 없어요.'));
    return getJson(`${SITE}${PATH[lid]}/summary?event=${id}`, ttl, force).then(d => ({ d, lid }));
  }

  async function fixture(id, ttl = 60, force) {
    if (isTs(id)) return (await tsGames(fl[id])).find(f => f.fixture.id === +id) || null;
    if (NV[fl[id]]) {
      const x = ng[id];
      if (!x) throw new Error('이 경기 정보를 몰라요. 목록에서 다시 열어 주세요.');
      const list = await nvGames(fl[id], x[1], x[1], ttl, force);
      return list.find(f => f.fixture.id === +id) || null;
    }
    const { d, lid } = await summary(id, ttl, force);
    const comp = d.header?.competitions?.[0];
    if (!comp) return null;
    const f = conv({ id, date: comp.date, status: comp.status, competitions: [comp], season: d.header?.season, league: d.header?.league }, lid);
    if (f.fixture.status.short === 'NS' && !xo[id]) keepOdds(+id, parsePick(d.pickcenter?.[0]));
    const kev = f.sport === 'soccer' ? details(d.keyEvents) : [];
    if (kev.length) f.events = kev;
    return f;
  }

  // 해외 리그 실시간 중계: ESPN 요약을 캐시 없이 받아서 중계 화면용으로 추림 (요약은 1MB 가까이라 저장하지 않음)
  async function espnLive(id) {
    const lid = fl[id];
    if (TS[lid]) return jlLive(id);
    if (!PATH[lid] || NV[lid]) return null;
    let r;
    try { r = await fetch(`${SITE}${PATH[lid]}/summary?event=${id}&_=${Date.now()}`, { cache: 'no-store' }); } catch { throw new Error('인터넷 연결을 확인해 주세요.'); }
    bump();
    if (!r.ok) throw new Error(`중계 데이터를 못 받았어요 (${r.status})`);
    const d = await r.json();
    const comp = d.header?.competitions?.[0];
    if (!comp) return null;
    const f = conv({ id, date: comp.date, status: comp.status, competitions: [comp], season: d.header?.season, league: d.header?.league }, lid);
    const kev = f.sport === 'soccer' ? details(d.keyEvents) : [];
    if (kev.length) f.events = kev;
    const cs = comp.competitors || [], H = cs.find(c => c.homeAway === 'home') || {}, A = cs.find(c => c.homeAway === 'away') || {};
    return { f, x: { sp: f.sport, lid, at: Date.now(), hid: String(H.team?.id || ''), aid: String(A.team?.id || ''), hn: f.teams.home.name, an: f.teams.away.name,
      st: comp.status || {}, hls: (H.linescores || []), als: (A.linescores || []), plays: d.plays || [], wp: d.winprobability || [],
      box: d.boxscore || {}, rosters: d.rosters || [], kev: d.keyEvents || [], comm: d.commentary || [], situation: d.situation || comp.situation || null } };
  }

  // 농구 부상자 + 팀 주요 선수(득점·리바·어시 1위)
  async function injuries(id) {
    if (NV[fl[id]]) return { list: [], leaders: {} };
    try {
      const { d } = await summary(id, 900);
      const list = (d.injuries || []).flatMap(t => (t.injuries || []).map(i => ({
        team: +(t.team?.id || 0), id: +(i.athlete?.id || 0), name: i.athlete?.displayName || '',
        status: i.status || i.type?.description || '', out: /out/i.test(i.status || i.type?.name || ''),
        reason: [i.details?.type, i.details?.detail].filter(Boolean).join(' ')
      })));
      const leaders = {};
      (d.leaders || []).forEach(t => (t.leaders || []).forEach(c => (c.leaders || []).slice(0, 1).forEach(l => {
        const k = +(t.team?.id || 0); (leaders[k] = leaders[k] || []).push({ id: +l.athlete.id, name: l.athlete.displayName, cat: c.name, v: l.displayValue });
      })));
      return { list, leaders };
    } catch { return { list: [], leaders: {} }; }
  }

  function posOf(p) {
    const a = (p.position?.abbreviation || p.position?.name || '').toUpperCase();
    if (/^G/.test(a)) return 'G';
    if (/(^|-)(CD|CB|LB|RB|D|SW|WB|LWB|RWB)/.test(a) || /DEF/.test(a)) return 'D';
    if (/(^|-)(F|ST|CF|LW|RW|S)(\b|-|$)/.test(a) || /FORW|STRIK|WING/.test(a)) return 'F';
    if (/M/.test(a)) return 'M';
    return null;
  }

  async function lineups(id, done, force) {
    if (sportOf(fl[id]) !== 'soccer' || NV[fl[id]]) return [];
    try {
      const { d } = await summary(id, done ? 30 * 86400 : 180, force);
      const out = (d.rosters || []).map(r => {
        const xi = (r.roster || []).filter(p => p.starter);
        return { team: { id: +r.team.id, name: r.team.displayName }, formation: r.formation || '', startXI: xi.map(p => ({ player: { id: +p.athlete.id, name: p.athlete.displayName, number: p.jersey, pos: posOf(p) } })) };
      }).filter(t => t.startXI.length >= 11);
      return out.length === 2 ? out : [];
    } catch { return []; }
  }

  // 팀 최근 경기: 같은 리그 일정 + (축구는) 경기 요약의 최근 5경기(모든 대회)
  async function teamLast(teamId, lid, eventId) {
    if (NV[lid]) {
      const all = await nvWindow(lid, nvDays(lid)).catch(() => []);
      return all.filter(f => Model.FIN.has(f.fixture.status.short) && (f.teams.home.id === teamId || f.teams.away.id === teamId))
        .sort((a, b) => b.fixture.timestamp - a.fixture.timestamp).slice(0, 12);
    }
    if (TS[lid]) { // 컵 경기 + J1 팀이면 리그 경기까지 (팀 번호를 이 대회 번호로 바꿔서)
      const cup = (await tsGames(lid).catch(() => [])).filter(f => f.teams.home.id === teamId || f.teams.away.id === teamId);
      const eid = await tsBase(lid, teamId).catch(() => null), lg = eid ? await teamLast(eid, TS[lid].base) : [];
      const swap = t => t.id === eid ? { ...t, id: teamId } : t;
      return cup.concat(lg.map(f => ({ ...f, teams: { home: swap(f.teams.home), away: swap(f.teams.away) } }))).filter(f => Model.FIN.has(f.fixture.status.short)).sort((a, b) => b.fixture.timestamp - a.fixture.timestamp).slice(0, 12);
    }
    const out = new Map();
    if (PATH[lid]) {
      try {
        const d = await getJson(`${SITE}${PATH[lid]}/teams/${teamId}/schedule`, 3 * 3600);
        (d.events || []).forEach(e => { const f = conv(e, lid); if (f && Model.FIN.has(f.fixture.status.short)) out.set(f.fixture.id, f); });
      } catch { }
    }
    if (eventId && fl[eventId] && sportOf(lid) === 'soccer') {
      try {
        const { d } = await summary(eventId, 600);
        const g = (d.lastFiveGames || []).find(x => +x.team.id === teamId);
        const me = g && team(g.team);
        (g?.events || []).forEach(e => {
          if (out.has(+e.id) || e.homeTeamScore == null) return;
          const op = team(e.opponent || {});
          const homeIsMe = +e.homeTeamId === teamId;
          const gh = +e.homeTeamScore, ga = +e.awayTeamScore;
          const cl = LID[(e.leagueAbbreviation || '').toLowerCase()] || null;
          if (cl) remember(+e.id, cl);
          out.set(+e.id, {
            fixture: { id: +e.id, timestamp: Date.parse(e.gameDate) / 1000, status: { short: 'FT' } },
            league: { id: cl, name: e.competitionName || '' },
            teams: { home: homeIsMe ? me : op, away: homeIsMe ? op : me },
            goals: { home: gh, away: ga }
          });
        });
      } catch { }
    }
    return [...out.values()].sort((a, b) => b.fixture.timestamp - a.fixture.timestamp).slice(0, 12);
  }

  // 순위표: 리그·지구로 나뉜 표를 모두 펼쳐서
  async function standings(lid) {
    if (NV[lid]) return dmTable(lid).catch(() => nvTable(lid));
    if (!PATH[lid]) return [];
    const d = await getJson(`${STAND}${PATH[lid]}/standings`, 6 * 3600);
    const ents = (x, g) => [...((x.standings || {}).entries || []).map(en => [en, g]), ...(x.children || []).flatMap(c => ents(c, c.abbreviation || c.name || g))];
    const rows = ents(d, '').map(([en, grp]) => {
      const s = Object.fromEntries((en.stats || []).map(x => [x.name || x.type, x.value]));
      const gp = s.gamesPlayed || ((s.wins || 0) + (s.losses || 0) + (s.ties || 0));
      return { grp, gb: s.gamesBehind != null ? (s.gamesBehind ? +(+s.gamesBehind).toFixed(1) : '-') : undefined, streak: s.streak > 0 ? s.streak + '연승' : s.streak < 0 ? -s.streak + '연패' : '',
        rank: s.rank ?? s.playoffSeed, team: { id: +en.team.id, name: en.team.displayName, logo: en.team.logos?.[0]?.href },  points: s.points, goalsDiff: s.pointDifferential,
        gf: s.pointsFor, ga: s.pointsAgainst, pf: s.avgPointsFor ?? (gp ? s.pointsFor / gp : null), pa: s.avgPointsAgainst ?? (gp ? s.pointsAgainst / gp : null), wpct: s.winPercent,
        all: { played: gp, win: s.wins, draw: s.ties, lose: s.losses } };
    });
    return [{ league: { id: lid, standings: [rows] } }];
  }

  // 상대 전적: 홈팀의 이번·지난 3시즌 리그 일정에서 상대팀과의 경기만
  async function h2h(homeId, awayId, lid, season) {
    if (NV[lid]) {
      const all = await nvWindow(lid, 400).catch(() => []); // 지난 시즌까지
      return all.filter(f => Model.FIN.has(f.fixture.status.short) && [f.teams.home.id, f.teams.away.id].includes(homeId) && [f.teams.home.id, f.teams.away.id].includes(awayId))
        .sort((a, b) => b.fixture.timestamp - a.fixture.timestamp);
    }
    if (TS[lid]) {
      const [h, a] = await Promise.all([tsBase(lid, homeId), tsBase(lid, awayId)]);
      if (!h || !a) return [];
      const swap = t => ({ ...t, id: t.id === h ? homeId : awayId });
      return (await h2h(h, a, TS[lid].base, season)).map(f => ({ ...f, teams: { home: swap(f.teams.home), away: swap(f.teams.away) } }));
    }
    if (!PATH[lid] || lid === 2 || lid === 3) return [];
    const yrs = season ? [season - 1, season - 2, season - 3] : [];
    const urls = [`${SITE}${PATH[lid]}/teams/${homeId}/schedule`].concat(yrs.map(y => `${SITE}${PATH[lid]}/teams/${homeId}/schedule?season=${y}`));
    const res = await Promise.all(urls.map((u, i) => getJson(u, i ? 7 * 86400 : 3 * 3600).catch(() => ({}))));
    const out = new Map();
    res.forEach(d => (d.events || []).forEach(e => {
      const f = conv(e, lid);
      if (!f || !Model.FIN.has(f.fixture.status.short)) return;
      const ids = [f.teams.home.id, f.teams.away.id];
      if (ids.includes(homeId) && ids.includes(awayId)) out.set(f.fixture.id, f);
    }));
    return [...out.values()].sort((a, b) => b.fixture.timestamp - a.fixture.timestamp);
  }
  // 한국 리그 공식 순위 (다음): 승패·승점·득실·연속 기록
  const dmProxy = raw => '/proxy?u=' + encodeURIComponent(raw);
  async function dmTable(lid) {
    const sk = seasonKey(lid, today());
    const d = await getJson(dmProxy(`https://sports.daum.net/api/arms/SPORTS_TEAM_RANK?leagueCode=${NV[lid][0]}&seasonKey=${sk}`), 3 * 3600);
    const L = d?.document?.list;
    if (!Array.isArray(L) || !L.length) throw new Error('순위 없음');
    const sp = NV[lid][2];
    const rows = L.map(x => {
      const r = x.rank || {}, st = x.stat || {}, gp = r.game || st.gp || 0;
      if (sp === 'volleyball') { // 배구: 세트 득실(경기당) + 점수 득실 비율, 승점
        const ws = st.wset ?? null, ls = st.lset ?? null;
        return { rank: r.rank, team: { id: lid * 1e10 + x.teamId, name: x.shortNameKo || x.name, logo: String(x.imageUrl || '').replace(/^http:/, 'https:') },
          points: r.pts ?? null, pf: gp && ws != null ? ws / gp : null, pa: gp && ls != null ? ls / gp : null, ws, ls, sr: ls ? ws / ls : null,
          ps: st.pts && st.lpts ? st.pts / (st.pts + st.lpts) : null, pr: st.lpts ? st.pts / st.lpts : null, wpct: r.wpct ?? null, gb: null, streak: r.streak || '',
          all: { played: gp, win: r.win ?? 0, draw: 0, lose: r.loss ?? 0 } };
      }
      const pf = sp === 'basketball' ? st.ptsAvg : sp === 'baseball' ? (gp ? st.batR / gp : null) : (gp ? (r.gf ?? st.gf) / gp : null);
      const pa = sp === 'basketball' ? st.lostPtsAvg : sp === 'baseball' ? (gp ? st.pitR / gp : null) : (gp ? (r.ga ?? st.ga) / gp : null);
      return { rank: r.rank, team: { id: lid * 1e10 + x.teamId, name: x.shortNameKo || x.name, logo: String(x.imageUrl || '').replace(/^http:/, 'https:') },
        points: r.pts ?? null, goalsDiff: r.gd ?? null, gf: r.gf ?? st.gf ?? null, ga: r.ga ?? st.ga ?? null, pf, pa, wpct: r.wpct ?? null, gb: r.gb ?? null, streak: r.streak || '',
        era: st.pitEra ?? null, all: { played: gp, win: r.win ?? 0, draw: r.draw ?? 0, lose: r.loss ?? 0 } };
    }).sort((a, b) => (a.rank || 99) - (b.rank || 99));
    return [{ league: { id: lid, standings: [rows], official: true } }];
  }
  // KBO 선발투수 시즌 기록 (평균자책·승패): 경기 상세의 선발 id → 선수 기록
  async function kboStarters(id) {
    const lid = fl[id], x = ng[id];
    if (NV[lid]?.[2] !== 'baseball' || !x) return null;
    const g = (await getJson(dmProxy(`https://sports.daum.net/api/arms/SPORTS_GAME?gameId=${x[0]}&detail=spPitchData`), 1800))?.document;
    if (!g) return null;
    const one = async p => {
      if (!p?.personId) return null;
      try {
        const d = (await getJson(dmProxy(`https://sports.daum.net/api/arms/SPORTS_PERSON?personId=${p.personId}&leagueCode=kbo&seasonKey=${seasonKey(lid, x[1])}`), 6 * 3600))?.document || {};
        const st = d.stat || {};
        return { name: p.nameKo || p.name, era: st.pitEra != null ? +st.pitEra : null, w: st.pitW, l: st.pitL };
      } catch { return { name: p.nameKo || p.name, era: null }; }
    };
    const [h, a] = await Promise.all([one(g.homeStartPitcher), one(g.awayStartPitcher)]);
    return { h, a };
  }

  // 한국 리그 순위 (공식 순위를 못 받을 때): 최근 경기 창의 결과로 직접 계산 (시즌 전체가 아니라 근사치)
  async function nvTable(lid) {
    const all = (await nvWindow(lid, nvDays(lid))).filter(f => Model.FIN.has(f.fixture.status.short) && f.goals.home != null);
    const soc = NV[lid][2] === 'soccer', T = new Map();
    const row = t => T.get(t.id) || (T.set(t.id, { team: { id: t.id, name: t.name }, w: 0, d: 0, l: 0, gf: 0, ga: 0 }), T.get(t.id));
    all.forEach(f => {
      const h = row(f.teams.home), a = row(f.teams.away), gh = f.goals.home, ga = f.goals.away;
      h.gf += gh; h.ga += ga; a.gf += ga; a.ga += gh;
      if (gh > ga) { h.w++; a.l++; } else if (gh < ga) { a.w++; h.l++; } else { h.d++; a.d++; }
    });
    const rows = [...T.values()].map(r => {
      const gp = r.w + r.d + r.l;
      return { team: r.team, points: r.w * 3 + r.d, goalsDiff: r.gf - r.ga, gf: r.gf, ga: r.ga, pf: gp ? r.gf / gp : null, pa: gp ? r.ga / gp : null,
        wpct: gp ? (r.w + r.d / 2) / gp : null, all: { played: gp, win: r.w, draw: r.d, lose: r.l } };
    }).sort((x, y) => soc ? (y.points - x.points || y.goalsDiff - x.goalsDiff) : (y.wpct - x.wpct || y.goalsDiff - x.goalsDiff));
    rows.forEach((r, i) => { r.rank = i + 1; });
    return [{ league: { id: lid, standings: [rows] } }];
  }
  const xodds = id => xo[id] || null;

  // 경기 알림용 가벼운 점수 주소 (앱이 꺼져 있어도 폰에서 직접 확인)
  function notifyUrl(id) {
    const lid = fl[id];
    if (NV[lid]) return ng[id] ? `https://sports.daum.net/api/arms/SPORTS_GAME?gameId=${ng[id][0]}` : '';
    if (TS[lid]) return window.JL && JL.on() && jlMap()[id] ? JL.url(jlMap()[id]) : '';
    return PATH[lid] ? `${SITE}${PATH[lid]}/scoreboard/${id}` : '';
  }
  // 천황배: 두 팀 모두 J1이면 J1 순위표로 전력 비교
  async function tsTable(f) {
    const lid = f.league.id, st = await standings(TS[lid].base), rows = st[0].league.standings.flat();
    const [h, a] = await Promise.all([tsBase(lid, f.teams.home.id), tsBase(lid, f.teams.away.id)]);
    return { rows, h, a };
  }
  return { isTs, tsToday, tsTable, notifyUrl, espnLive, failed: () => [...failed], kboStarters, gameLive, isKor, nvDiag, today, ymd, usage, live, PATH, sportOf, h2h, xodds, fixturesByDate, liveAll, fixture, lineups, teamLast, standings, injuries };
})();
