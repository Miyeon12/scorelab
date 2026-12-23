// J리그 공식 경기 페이지에서 천황배·르방컵 실시간 기록(사실 정보만: 점수·시간·득점·카드·교체·선발·통계) 읽기.
// 이 사이트는 웹 화면에서 바로 못 읽어서 앱(APK 11 이상)의 중계(/proxy)로 받는다. 해설 문장은 가져오지 않고 공식 페이지 링크만 건다.
window.JL = (function () {
  const HOST = 'https://www.jleague.jp/';
  const on = () => { try { return +(localStorage.getItem('sl_apk') || 0) >= 11; } catch { return false; } };
  const mem = new Map(), wait = new Map();
  async function page(path, ttl) {
    const c = mem.get(path);
    if (c && Date.now() - c.t < ttl) return c.v;
    if (wait.has(path)) return wait.get(path);
    const p = (async () => {
      const r = await fetch('/proxy?u=' + encodeURIComponent(HOST + path), { cache: 'no-store' });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`J리그 페이지를 못 받았어요 (${r.status})`);
      const v = flight(await r.text());
      if (mem.size > 12) mem.delete(mem.keys().next().value);
      mem.set(path, { t: Date.now(), v });
      return v;
    })().finally(() => wait.delete(path));
    wait.set(path, p);
    return p;
  }
  // ───── 페이지 안의 데이터 꺼내기 ─────
  function flight(html) {
    let o = '';
    for (const m of html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)) o += JSON.parse(m[1]);
    return o;
  }
  function objAt(o, i) { // i 위치의 { 부터 짝이 맞는 }까지
    let d = 0, q = false;
    for (let k = i; k < o.length; k++) {
      const c = o[k];
      if (q) { if (c === '\\') k++; else if (c === '"') q = false; continue; }
      if (c === '"') q = true; else if (c === '{') d++; else if (c === '}' && --d === 0) return JSON.parse(o.slice(i, k + 1));
    }
    return null;
  }
  const num = v => typeof v === 'number' ? v : null;
  const PER = { 'First Half': ['1', 0], 'Second Half': ['2', 45], 'Extra Time (First Half)': ['3', 90], 'Extra Time (Second Half)': ['4', 105] };
  // 상태 → 앱 공통 코드. min은 그 구간 안의 분(사이트 표기). 합산 분으로 와도 킥오프 시각에 가까운 쪽을 고른다.
  function state(type, x, ko) {
    const L = x.liveMatchInfo || {}, pk = x.penalty && num(x.penalty.homeTeamScore) != null && num(x.penalty.awayTeamScore) != null ? [x.penalty.homeTeamScore, x.penalty.awayTeamScore] : null;
    if (x.isCanceled) return { st: type === 'pre' ? 'CANC' : 'ABD', el: null, pk };
    if (type === 'pre') return { st: 'NS', el: null, pk: null };
    if (type === 'post') return { st: pk ? 'PEN' : 'FT', el: 90, pk };
    if (pk || x.penaltyLabelOnly) return { st: 'P', el: 120, pk };
    const p = L.periodOfTime, m = num(L.passedMinutes) || 0, end = L.showPeriodEndLabel === true;
    const base = { 'first-half': 0, 'second-half': 45, 'extra-first-half': 90, 'extra-second-half': 105 }[p];
    if (base == null) return { st: 'LIVE', el: null, pk };
    const gone = (Date.now() - ko) / 6e4 - (base >= 45 ? 17 : 0) - (base >= 90 ? 8 : 0);
    const el = base && m >= base && Math.abs(m - gone) < Math.abs(base + m - gone) ? m : base + m;
    if (p === 'first-half') return end ? { st: 'HT', el: 45, pk } : { st: '1H', el, pk };
    if (p === 'second-half') return end ? { st: 'BT', el: 90, pk } : { st: '2H', el, pk };
    return { st: end && p === 'extra-first-half' ? 'BT' : 'ET', el: end ? (base === 90 ? 105 : 120) : el, pk };
  }
  // 일정 페이지 한 장으로 여러 경기 점수를 한꺼번에
  async function list(ttl = 40e3) {
    const o = await page('match/', ttl), out = new Map();
    if (!o) return out;
    for (const m of o.matchAll(/\{"id":"(20\d{8})","state":"/g)) {
      const x = objAt(o, m.index);
      const h = /\/match\/((?:emperor|leaguecup)\/\d{4}\/\d{6})/.exec(x?.detailHref || '');
      if (h) out.set(h[1], x);
    }
    return out;
  }
  const rowState = (x, ko) => {
    const type = { live: 'in', 'game-over': 'post' }[x.state] || 'pre', s = state(type, x, ko);
    const gh = num(x.homeTeam?.score), ga = num(x.awayTeam?.score);
    return type !== 'pre' && !x.isCanceled && (gh == null || ga == null) ? null : { ...s, gh, ga };
  };
  // 경기 한 장 (영어 페이지: 팀·선수 이름이 로마자)
  async function detail(path, ttl = 25e3) {
    const o = await page('en/match/' + path + '/', ttl);
    if (!o) return null;
    const m = /\{"type":"(pre|in|post)-game","tournament/.exec(o);
    if (!m) return null; // 없는 경기 번호 (이 사이트는 404 대신 빈 안내 화면을 줌)
    const x = objAt(o, m.index), ko = Date.parse(String(x.date || '').replace('$D', ''));
    const s = state(m[1], x, ko);
    const d = { path, type: m[1], ko, h: x.homeTeam.name, a: x.awayTeam.name, gh: m[1] === 'pre' ? null : num(x.homeTeam.score) ?? 0, ga: m[1] === 'pre' ? null : num(x.awayTeam.score) ?? 0, ...s,
      venue: x.stadium?.name || '', people: num(x.stadium?.numberOfPeople), ev: [], xi: {}, stats: {} };
    const sc = [...(x.homeTeam.playerScoreList || []).map(g => ({ ...g, s: 'home' })), ...(x.awayTeam.playerScoreList || []).map(g => ({ ...g, s: 'away' }))];
    // 이벤트 (최신순으로 옴 → 오래된 순으로)
    let i = -1, best = [];
    while ((i = o.indexOf('"events":[{"period":', i + 1)) >= 0) { const e = objAt('{' + o.slice(i, i + 200000), 0); if (e?.events?.length > best.length) best = e.events; }
    best.slice().reverse().forEach(e => {
      const P = PER[e.period]; if (!P) return;
      const min = P[1] + (e.time || 0), at = min + (e.extraTime ? '+' + e.extraTime : '') + "'";
      for (const side of ['home', 'away']) {
        const ps = e[side + 'Players'] || [], sub = [null, null];
        ps.forEach(p => {
          const t = p.eventType || '';
          if (t === 'sub-in') sub[0] = p; else if (t === 'sub-out') sub[1] = p;
          else if (/goal|yellow|red/.test(t)) {
            const og = /own/.test(t) || (/goal/.test(t) && sc.some(g => g.ownGoal && g.name === p.name && parseInt(g.scoreTime) === min));
            d.ev.push({ side, min, at, k: /goal/.test(t) ? og ? 'own-goal' : 'goal' : /red/.test(t) || /yellow.*yellow/.test(t) ? 'red-card' : 'yellow-card', p: p.name, pos: p.position });
          }
        });
        if (sub[0] || sub[1]) d.ev.push({ side, min, at, k: 'substitution', p: sub[0]?.name || '', out: sub[1]?.name || '', pos: sub[1]?.position });
      }
    });
    // 득점자 목록에는 있는데 이벤트에 아직 없는 골
    sc.forEach(g => { const min = parseInt(g.scoreTime) || 0; if (!d.ev.some(e => /goal/.test(e.k) && e.p === g.name && e.min === min)) d.ev.push({ side: g.s, min, at: g.scoreTime || '', k: g.ownGoal ? 'own-goal' : 'goal', p: g.name }); });
    d.ev.sort((a, b) => a.min - b.min);
    if (d.type === 'post' && d.st === 'FT' && (x.isExtended || d.ev.some(e => e.min > 90 && !e.at.startsWith('90+')) || o.includes('{"id":"extra-first-half"'))) { d.st = 'AET'; d.el = 120; }
    // 선발 (팀 이름으로 어느 쪽인지)
    for (const q of o.matchAll(/\{"teamName":"([^"]*)","teamNameS"/g)) {
      const side = q[1] === d.h ? 'home' : q[1] === d.a ? 'away' : '';
      if (!side || d.xi[side]) continue;
      const t = objAt(o, q.index); if (t?.players?.length >= 11) d.xi[side] = t.players.slice(0, 11).map(p => { const [pos, no] = String(p.position || '').split(' '); return { n: p.name, pos, no: no || '' }; });
    }
    // 통계: "Shots-info-home" 칸 안의 첫 숫자
    const cells = [...o.matchAll(/"([A-Za-z][A-Za-z /%]*)-info-(home|away)"/g)];
    cells.forEach((c, n) => {
      const seg = o.slice(c.index + c[0].length, Math.min(cells[n + 1]?.index ?? Infinity, c.index + 2600)), v = /"children":\[?(\d+(?:\.\d+)?)[,\]}]/.exec(seg);
      if (v) (d.stats[c[1]] = d.stats[c[1]] || {})[c[2]] ??= v[1];
    });
    return d;
  }
  // ───── 일본 선수 이름(로마자 "성 이름") → 한글 ─────
  const V = { a: 0, i: 20, u: 13, e: 5, o: 8, ya: 2, yu: 17, yo: 12 };
  const C = { '': 11, k: [0, 15], g: 0, s: 9, z: 12, j: 12, t: [3, 16], d: 3, ch: [12, 14], n: 2, h: 18, f: 18, b: 7, p: 17, m: 6, r: 5 };
  function word(w) {
    w = w.toLowerCase().replace(/[^a-z]/g, '');
    const out = []; let first = true;
    while (w) {
      let m;
      if (out.length && (m = /^([kstp])(?=\1)|^t(?=ch)/.exec(w))) { out[out.length - 1][2] = 19; w = w.slice(1); continue; }
      if (out.length && (m = /^[nm](?![aiueoy])/.exec(w))) { out[out.length - 1][2] = 4; w = w.slice(1); continue; }
      if ((m = /^(sh|ch|j)([aiueo])/.exec(w))) {
        const v = { a: 'a', i: 'i', u: 'u', e: 'e', o: 'o' }[m[2]], sh = m[1] === 'sh', c = sh ? 9 : m[1] === 'j' ? 12 : C.ch[first ? 0 : 1];
        out.push([c, sh ? ({ a: 2, i: 20, u: 17, e: 7, o: 12 })[v] : V[v], 0]);
      } else if ((m = /^tsu/.exec(w))) out.push([10, 18, 0]);
      else if ((m = /^(ky|gy|ny|hy|by|py|my|ry)([auo])/.exec(w))) { const c = C[m[1][0]]; out.push([Array.isArray(c) ? c[first ? 0 : 1] : c, V['y' + m[2]], 0]); }
      else if ((m = /^y([auo])/.exec(w))) out.push([11, V['y' + m[1]], 0]);
      else if ((m = /^w([ao])/.exec(w))) out.push([11, m[1] === 'a' ? 9 : 8, 0]);
      else if ((m = /^([kgsztdnhfbpmr]?)([aiueo])/.exec(w))) { const c = C[m[1]]; out.push([Array.isArray(c) ? c[first ? 0 : 1] : c, /[sz]/.test(m[1]) && m[2] === 'u' ? 18 : V[m[2]], 0]); }
      else return '';
      w = w.slice(m[0].length); first = false;
    }
    return out.map(([c, v, t]) => String.fromCharCode(0xac00 + (c * 21 + v) * 28 + t)).join('');
  }
  function name(n) {
    const p = String(n || '').trim().split(/\s+/);
    // "ANZAI Soma"처럼 성만 대문자면 일본 선수, 전부 대문자면 외국 선수(영어 표기 유지)
    if (p.length === 2 && p[0] === p[0].toUpperCase() && p[1] !== p[1].toUpperCase()) { const a = word(p[0]), b = word(p[1]); if (a && b) return `${a} ${b}`; }
    return p.map(w => w === w.toUpperCase() ? w[0] + w.slice(1).toLowerCase() : w).join(' ');
  }
  const short = n => { const p = name(n).split(' '); return /[가-힣]/.test(p[0]) ? p[0] : p[p.length - 1]; };
  return { on, list, rowState, detail, name, short, url: p => HOST + 'match/' + p + '/' };
})();
