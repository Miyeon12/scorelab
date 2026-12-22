// 실시간 중계: 다음 문자중계로 코트·다이아몬드·피치 위에 경기 상황을 그려주고, 경기 중 분석을 만든다.
// 다음은 선수 좌표를 주지 않아서 위치는 이벤트 종류(3점슛·리바운드·좌익수 안타 등)로 추정해 표시한다.
const Live = (() => {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pct = p => Math.round(p * 100) + '%';
  const HC = '#2fb37c', AC = '#4d82d6';
  const rnd = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  const clampY = (y, a, b) => Math.max(a, Math.min(b, y));
  const secOf = t => { if (typeof t === 'number') return t * 60; const [m, x] = String(t || '0:0').split(':').map(Number); return (m || 0) * 60 + (x || 0); };
  const qLab = p => { const s = String(p || '').toUpperCase(), n = parseInt((s.match(/\d+/) || [])[0]) || 0; if (/OVER|EXTRA/.test(s)) return 'OT' + (n > 1 ? n : ''); if (/QUARTER/.test(s)) return n + 'Q'; if (/SET/.test(s)) return n + '세트'; if (/FIRST/.test(s)) return '전반'; if (/SECOND/.test(s)) return '후반'; return s; };
  // 농구 중계 시각(쿼터 경과)을 남은 시간으로
  const hoopClock = (q, t) => { const ot = /OVER|EXTRA/i.test(q || ''), left = Math.max(0, (ot ? 300 : 600) - secOf(t)); return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; };
  const when = (sp, q, t) => sp === 'volleyball' ? qLab(q) : sp === 'basketball' ? `${qLab(q)} ${hoopClock(q, t)}` : sp === 'soccer' ? socMin(q, t) : `${qLab(q)} ${t ?? ''}`;
  const socMin = (q, t) => { const p = String(q || '').toUpperCase(), base = /EXTRA/.test(p) ? (/SECOND/.test(p) ? 105 : 90) : /SECOND/.test(p) ? 45 : 0, cap = base + (/EXTRA/.test(p) ? 15 : 45), m = base + (+t || 0); return m > cap ? `${cap}+${m - cap}'` : `${m}'`; };
  const nameMap = d => { const m = new Map(); [...(d.hp || []), ...(d.ap || [])].forEach(p => { m.set(String(p.cpPersonId), p.nameKo || p.name); m.set(String(p.personId), p.nameKo || p.name); }); return m; };

  // ───── 농구 ─────
  const BR = { x: 266, y: 75 }, BL = { x: 14, y: 75 };
  function hoopEv(e, d) {
    const t = String(e.text || '').replace(/\s+/g, ' ').trim();
    let side = null, rest = t;
    if (d.hn && t.startsWith(d.hn)) { side = 'H'; rest = t.slice(d.hn.length).trim(); } else if (d.an && t.startsWith(d.an)) { side = 'A'; rest = t.slice(d.an.length).trim(); }
    const parts = rest.split(' '), act = parts.pop() || '', who = parts.join(' ');
    const pts = /성공/.test(act) ? (/3점/.test(act) ? 3 : /자유투/.test(act) ? 1 : /슛/.test(act) ? 2 : 0) : 0;
    return { side, who, act, pts, text: t, q: e.period, time: e.time };
  }
  function hoopPos(ev, i) {
    if (!ev.side) return null;
    const att = ev.side === 'H' ? BR : BL, def = ev.side === 'H' ? BL : BR, dir = ev.side === 'H' ? -1 : 1, a = ev.act;
    const around = (B, r0, r1, sp = 2.4) => { const ang = (rnd(i, 1) - 0.5) * sp, r = r0 + rnd(i, 2) * (r1 - r0), dx = B === BR ? -1 : 1; return { x: B.x + dx * Math.cos(ang) * r, y: clampY(B.y + Math.sin(ang) * r, 8, 142) }; };
    if (/3점/.test(a)) return around(att, 62, 66);
    if (/자유투/.test(a) && !/파울/.test(a)) return { x: att.x + dir * 44, y: 75 };
    if (/슛|덩크|레이업|팁인/.test(a)) return around(att, /덩크|레이업|골밑|팁인/.test(a) ? 4 : 14, /덩크|레이업|골밑|팁인/.test(a) ? 12 : 46);
    if (/공격리바운드/.test(a)) return around(att, 8, 22);
    if (/리바운드/.test(a)) return around(def, 8, 22);
    if (/블록/.test(a)) return around(def, 6, 16);
    if (/스틸|디플렉션/.test(a)) return around(def, 30, 80, 1.6);
    if (/턴오버/.test(a)) return around(att, 30, 90, 1.6);
    if (/어시스트/.test(a)) return around(att, 25, 55);
    if (/파울/.test(a)) return around(def, 15, 60);
    return null;
  }
  // 코트 위 5명 (추정): 다음 중계에 교체 기록이 빠질 때가 있어서, 마지막 교체아웃 뒤에 플레이한 선수도 코트 위로 봄
  function onCourt(d, evs) {
    const pick = side => {
      const st = new Map();
      (side === 'H' ? d.hp : d.ap).forEach(p => { if (p.isStarted) st.set(p.nameKo || p.name, { inn: 0, out: -1, act: -1 }); });
      evs.forEach((ev, i) => {
        if (ev.side !== side || !ev.who) return;
        const x = st.get(ev.who) || { inn: -1, out: -1, act: -1 }; st.set(ev.who, x);
        if (/교체/.test(ev.act)) { if (/IN/i.test(ev.act)) x.inn = i + 1; else x.out = i + 1; } else x.act = i + 1;
      });
      return [...st].filter(([, x]) => Math.max(x.inn, x.act) > x.out).sort((a, b) => Math.max(b[1].inn, b[1].act) - Math.max(a[1].inn, a[1].act)).slice(0, 5).map(([n]) => n);
    };
    return { H: pick('H'), A: pick('A') };
  }
  const courtSvg = () => `<svg viewBox="0 0 280 150" class="court" aria-label="코트">
    <rect x="1" y="1" width="278" height="148" rx="3" class="fl"/>
    <line x1="140" y1="1" x2="140" y2="149"/><circle cx="140" cy="75" r="18"/>
    <rect x="1" y="50" width="58" height="50"/><rect x="221" y="50" width="58" height="50"/>
    <circle cx="59" cy="75" r="18"/><circle cx="221" cy="75" r="18"/>
    <path d="M1 12 H14 A63 63 0 0 1 14 138 H1"/><path d="M279 12 H266 A63 63 0 0 0 266 138 H279"/>
    <circle cx="14" cy="75" r="2.6" class="rim"/><circle cx="266" cy="75" r="2.6" class="rim"/>
    <g class="trail"></g><g class="pop"></g>
    <g class="ball" transform="translate(140 75)"><circle r="9" class="pl"/><circle r="3.6" class="bl" cx="7" cy="-7"/><text class="pn" y="22" text-anchor="middle"></text></g>
  </svg>`;

  // ───── 야구 ─────
  const FPOS = [['좌중간', 62, 18], ['우중간', 138, 18], ['좌익수', 36, 34], ['중견수', 100, 10], ['우익수', 164, 34], ['유격수', 74, 76], ['2루수', 126, 76], ['3루수', 56, 104], ['1루수', 144, 104], ['투수', 100, 104], ['포수', 100, 156], ['홈런', 100, -4]];
  const STUFF = { FAST: '직구', TWOS: '투심', CUTT: '커터', CURV: '커브', SLID: '슬라이더', SWEP: '스위퍼', FORK: '포크', CHUP: '체인지업', CHAN: '체인지업', SINK: '싱커', KNUC: '너클', SPLI: '스플리터' };
  const diamondSvg = () => `<svg viewBox="0 -12 200 192" class="dia" aria-label="그라운드">
    <path d="M100 158 L18 60 Q100 -20 182 60 Z" class="fl"/>
    <path d="M100 150 L148 102 L100 54 L52 102 Z" class="inf"/>
    <circle cx="100" cy="104" r="5" class="mound"/>
    <g class="bases">${[[148, 102, 1], [100, 54, 2], [52, 102, 3]].map(([x, y, n]) => `<g class="base b${n}" transform="translate(${x} ${y})"><rect x="-7" y="-7" width="14" height="14" transform="rotate(45)"/><text y="-12" text-anchor="middle"></text></g>`).join('')}
      <path d="M94 150 h12 v4 l-6 5 l-6 -5 z" class="hp"/></g>
    <g class="hit" transform="translate(100 150)"><circle r="4" class="bl"/></g>
    <g class="bat"><text x="100" y="174" text-anchor="middle"></text></g>
  </svg>`;

  // ───── 축구 ─────
  const pitchSvg = () => `<svg viewBox="0 0 280 180" class="pitch" aria-label="경기장">
    <rect x="1" y="1" width="278" height="178" rx="3" class="fl"/>
    <line x1="140" y1="1" x2="140" y2="179"/><circle cx="140" cy="90" r="22"/>
    <rect x="1" y="44" width="40" height="92"/><rect x="239" y="44" width="40" height="92"/>
    <rect x="1" y="70" width="14" height="40"/><rect x="265" y="70" width="14" height="40"/>
    <g class="trail"></g><g class="pop"></g>
    <g class="ball" transform="translate(140 90)"><circle r="9" class="pl"/><circle r="3.6" class="bl" cx="7" cy="-7"/><text class="pn" y="22" text-anchor="middle"></text></g>
  </svg>`;
  function socEv(e, d) {
    const t = String(e.text || '').replace(/\s+/g, ' ').trim().replace(/^(연장\s*)?(전반|후반)\s*[\d+]+\s*/, '');
    const parts = t.split(' '), act = parts.pop() || '', who = parts.join(' ');
    const hp = new Set(d.hp.map(p => p.nameKo)), ap = new Set(d.ap.map(p => p.nameKo));
    let side = hp.has(who) ? 'H' : ap.has(who) ? 'A' : null;
    return { side, who, act, text: String(e.text || '').trim(), q: e.period, time: e.time, goal: /득점|자책골/.test(act), own: /자책/.test(act) };
  }
  // ───── 배구 ─────
  // 홈 = 왼쪽 코트. 득점한 쪽의 반대편 코트에 공이 떨어진 걸로 그림
  const volSvg = () => `<svg viewBox="0 0 280 150" class="vcourt" aria-label="배구 코트">
    <rect x="1" y="1" width="278" height="148" rx="3" class="out"/>
    <rect x="30" y="25" width="220" height="100" class="fl"/>
    <line x1="103" y1="25" x2="103" y2="125"/><line x1="177" y1="25" x2="177" y2="125"/>
    <line x1="140" y1="18" x2="140" y2="132" class="net"/>
    <text x="85" y="142" text-anchor="middle" class="vs-h"></text><text x="195" y="142" text-anchor="middle" class="vs-a"></text>
    <text x="85" y="78" text-anchor="middle" class="vpt vh"></text><text x="195" y="78" text-anchor="middle" class="vpt va"></text>
    <g class="trail"></g><g class="pop"></g>
    <g class="ball" transform="translate(140 75)"><circle r="8" class="pl"/><circle r="3.6" class="bl" cx="6" cy="-6"/><text class="pn" y="20" text-anchor="middle"></text></g>
  </svg>`;
  function volEv(e, d) {
    const t = String(e.text || '').replace(/\s+/g, ' ').trim();
    const side = d.hn && t.startsWith(d.hn + ' ') ? 'H' : d.an && t.startsWith(d.an + ' ') ? 'A' : null;
    const rest = side ? t.slice((side === 'H' ? d.hn : d.an).length + 1) : t, parts = rest.split(' ');
    const who = parts.length > 1 && parts[0] !== '팀' ? parts[0] : '', act = parts.slice(who ? 1 : 0).join(' ');
    // 다음 문자중계는 랠리마다 '… 득점' 한 줄이 정확히 1점 (상대 범실은 '팀 득점'으로 따로 나옴)
    const point = side && /득점$/.test(act) ? side : null;
    const kind = !point ? '' : !who ? 'err' : /블로킹 득점/.test(act) ? 'blk' : /서브 득점/.test(act) ? 'ace' : 'atk';
    return { side: point || side, who, act, text: t, q: e.period, time: null, pts: point ? 1 : 0, point, kind };
  }
  function volPos(ev, i) {
    if (!ev.point) return null;
    const left = ev.point === 'A'; // 원정 득점 → 홈(왼쪽) 코트에 떨어짐
    return { x: (left ? 40 : 150) + rnd(i, 1) * 90, y: 32 + rnd(i, 2) * 86 };
  }
  function volCount(evs) {
    const c = { H: { atk: 0, blk: 0, ace: 0, err: 0 }, A: { atk: 0, blk: 0, ace: 0, err: 0 } };
    evs.forEach(e => { if (e.point) c[e.point][e.kind]++; });
    return c;
  }
  function socPos(ev, i) {
    if (!ev.side) return null;
    const right = (ev.side === 'H') !== ev.own; // 홈은 오른쪽으로 공격
    const gx = right ? 276 : 4, dir = right ? -1 : 1, a = ev.act;
    if (ev.goal) return { x: gx + dir * 2, y: 82 + rnd(i, 3) * 16 };
    if (/슈팅|슛|페널티/.test(a)) return { x: gx + dir * (14 + rnd(i, 1) * 40), y: 50 + rnd(i, 2) * 80 };
    if (/코너/.test(a)) return { x: right ? 276 : 4, y: rnd(i, 1) > 0.5 ? 6 : 174 };
    if (/오프사이드/.test(a)) return { x: gx + dir * (40 + rnd(i, 1) * 50), y: 20 + rnd(i, 2) * 140 };
    return { x: 80 + rnd(i, 1) * 120, y: 20 + rnd(i, 2) * 140 };
  }

  // ───── 공통: 노드 유지 + 재생 ─────
  const nodes = new Map();
  function node(fid, f, d) {
    let st = nodes.get(fid);
    if (!st) {
      const el = document.createElement('div');
      el.className = 'sec card trk';
      st = { el, seen: 0, queue: [], timer: null, sp: d.sp, trail: [] };
      el.innerHTML = `<h2>실시간 중계 <em class="lv-at"></em></h2>
        <div class="trk-stage">${d.sp === 'basketball' ? courtSvg() : d.sp === 'baseball' ? diamondSvg() : d.sp === 'volleyball' ? volSvg() : pitchSvg()}</div>
        <div class="lgd" style="margin:6px 2px 0"><span><i style="background:${HC}"></i>${esc(d.hn)} (홈)</span><span><i style="background:${AC}"></i>${esc(d.an)} (원정)</span></div>
        <div class="trk-now"></div><div class="trk-extra"></div>
        <details class="trk-feed-box" open><summary class="sub">문자중계</summary><div class="trk-feed"></div></details>
        <p class="sub trk-note">다음 스포츠 문자중계 기준이라 TV보다 몇 초~수십 초 늦을 수 있어요. 위치는 이벤트 종류로 추정한 거예요.</p>`;
      nodes.set(fid, st);
      if (nodes.size > 4) { const k = nodes.keys().next().value; const o = nodes.get(k); clearInterval(o.timer); nodes.delete(k); }
    }
    update(st, f, d);
    return st.el;
  }

  function moveBall(st, p, ev, color) {
    const svg = st.el.querySelector('svg'); if (!svg || !p) return;
    const b = svg.querySelector('.ball'); if (!b) return;
    b.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
    b.querySelector('.pl').style.fill = color;
    b.querySelector('.pn').textContent = ev.who || '';
    st.trail.push(p); if (st.trail.length > 5) st.trail.shift();
    svg.querySelector('.trail').innerHTML = st.trail.slice(0, -1).map((q, k) => `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="3" style="fill:${color};stroke:none;opacity:${(0.2 + k * 0.15).toFixed(2)}"/>`).join('');
    const big = ev.pts || ev.goal;
    if (big) {
      const pop = svg.querySelector('.pop');
      pop.innerHTML = `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6" class="ring" style="stroke:${color}"/><text x="${p.x.toFixed(1)}" y="${(p.y - 14).toFixed(1)}" text-anchor="middle" class="plus" fill="${color}">${ev.goal ? 'GOAL' : '+' + ev.pts}</text>`;
    }
  }
  function nowLine(st, ev, d) {
    const box = st.el.querySelector('.trk-now'); if (!box || !ev) return;
    const c = ev.side === 'H' ? HC : ev.side === 'A' ? AC : 'var(--sub)';
    box.innerHTML = `<span class="dot" style="background:${c}"></span><b>${esc(ev.text)}</b> <span class="sub">${esc(when(d.sp, ev.q, ev.time))}</span>`;
    box.classList.remove('flash'); void box.offsetWidth; if (ev.pts || ev.goal) box.classList.add('flash');
  }

  function update(st, f, d) {
    const at = new Date(d.at);
    st.el.querySelector('.lv-at').textContent = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}:${String(at.getSeconds()).padStart(2, '0')} 기준`;
    if (d.sp === 'baseball') return updBase(st, f, d);
    const vol = d.sp === 'volleyball';
    const evs = d.text.map(e => d.sp === 'basketball' ? hoopEv(e, d) : vol ? volEv(e, d) : socEv(e, d));
    const posOf = (ev, i) => d.sp === 'basketball' ? hoopPos(ev, i) : vol ? volPos(ev, i) : socPos(ev, i);
    const fresh = st.seen === 0;
    const newOnes = evs.slice(st.seen).map((ev, k) => ({ ev, i: st.seen + k }));
    st.seen = evs.length;
    if (fresh) { // 처음 열면 마지막 장면만
      const last = [...newOnes].reverse().find(x => posOf(x.ev, x.i));
      if (last) moveBall(st, posOf(last.ev, last.i), last.ev, last.ev.side === 'H' ? HC : AC);
      nowLine(st, newOnes[newOnes.length - 1]?.ev, d);
    } else {
      st.queue.push(...newOnes);
      if (st.queue.length > 10) st.queue = st.queue.slice(-10); // 밀리면 최근 것만
      if (!st.timer) st.timer = setInterval(() => {
        const x = st.queue.shift();
        if (!x) { clearInterval(st.timer); st.timer = null; return; }
        const p = posOf(x.ev, x.i);
        if (p) moveBall(st, p, x.ev, x.ev.side === 'H' ? HC : AC);
        nowLine(st, x.ev, d);
      }, 900);
    }
    // 아래 정보
    const ex = st.el.querySelector('.trk-extra');
    if (vol) {
      const svg = st.el.querySelector('svg'), n = f.fixture.status.period || 0, sets = [1, 2, 3, 4, 5].filter(k => k <= Math.max(3, n) || d.hs['set' + k] || d.as['set' + k]);
      const cp = f.fixture.status.pts;
      svg.querySelector('.vs-h').textContent = `${d.hn} ${f.goals.home ?? 0}세트`; svg.querySelector('.vs-a').textContent = `${f.goals.away ?? 0}세트 ${d.an}`;
      svg.querySelector('.vh').textContent = cp ? cp[0] : ''; svg.querySelector('.va').textContent = cp ? cp[1] : '';
      const c = volCount(evs), row = (k, lab) => `<div class="sb"><b>${c.H[k]}</b><span>${lab}</span><b>${c.A[k]}</b></div>`;
      const cell = (o, k) => { const v = o['set' + k]; return v || v === 0 && (d.hs['set' + k] || d.as['set' + k]) ? v : '-'; };
      ex.innerHTML = `<table class="ls"><thead><tr><th></th>${sets.map(k => `<th>${k}세트</th>`).join('')}<th>세트</th></tr></thead><tbody>
        <tr><td><span class="dot" style="background:${HC}"></span>${esc(d.hn)}</td>${sets.map(k => `<td>${cell(d.hs, k)}</td>`).join('')}<td><b>${f.goals.home ?? '-'}</b></td></tr>
        <tr><td><span class="dot" style="background:${AC}"></span>${esc(d.an)}</td>${sets.map(k => `<td>${cell(d.as, k)}</td>`).join('')}<td><b>${f.goals.away ?? '-'}</b></td></tr></tbody></table>
        ${row('atk', '공격 득점')}${row('blk', '블로킹 득점')}${row('ace', '서브 에이스')}${row('err', '상대 범실로 얻은 점수')}
        <p class="sub" style="margin:4px 0 0">문자중계에서 센 숫자라 공식 기록과 조금 다를 수 있어요.</p>`;
    } else if (d.sp === 'basketball') {
      const oc = onCourt(d, evs);
      const qs = ['quarter1', 'quarter2', 'quarter3', 'quarter4'].concat(d.hs.extra != null ? ['extra'] : []);
      ex.innerHTML = `<table class="ls"><thead><tr><th></th>${qs.map(q => `<th>${q === 'extra' ? 'OT' : q.slice(-1) + 'Q'}</th>`).join('')}<th>합</th></tr></thead><tbody>
        <tr><td><span class="dot" style="background:${HC}"></span>${esc(d.hn)}</td>${qs.map(q => `<td>${d.hs[q] ?? '-'}</td>`).join('')}<td><b>${d.hs.total ?? f.goals.home ?? '-'}</b></td></tr>
        <tr><td><span class="dot" style="background:${AC}"></span>${esc(d.an)}</td>${qs.map(q => `<td>${d.as[q] ?? '-'}</td>`).join('')}<td><b>${d.as.total ?? f.goals.away ?? '-'}</b></td></tr></tbody></table>
        ${oc.H.length || oc.A.length ? `<div class="oc"><div><span class="sub">코트 위 추정 (${esc(d.hn)})</span><br>${oc.H.map(esc).join(' · ')}</div><div><span class="sub">코트 위 추정 (${esc(d.an)})</span><br>${oc.A.map(esc).join(' · ')}</div></div>` : ''}`;
    } else {
      const s = (k, lab) => d.th[k] != null || d.ta[k] != null ? `<div class="sb"><b>${d.th[k] ?? 0}</b><span>${lab}</span><b>${d.ta[k] ?? 0}</b></div>` : '';
      const pos = d.th.possession != null ? `<div class="poss"><div style="width:${d.th.possession}%;background:${HC}">${d.th.possession}%</div><div style="width:${100 - d.th.possession}%;background:${AC}">${100 - d.th.possession}%</div></div><p class="sub" style="text-align:center;margin:2px 0 6px">점유율</p>` : '';
      ex.innerHTML = pos + s('sht', '슈팅') + s('sog', '유효슈팅') + s('ck', '코너킥') + s('fo', '파울') + s('off', '오프사이드') + s('yel', '경고') + s('red', '퇴장');
    }
    feed(st, (vol ? evs.filter(ev => ev.side || /세트|작전/.test(ev.text)) : evs).slice(-14).reverse().map(ev => ({ c: ev.side === 'H' ? HC : ev.side === 'A' ? AC : '', t: ev.text, q: when(d.sp, ev.q, ev.time), hot: ev.pts || ev.goal })));
  }
  function feed(st, rows) {
    st.el.querySelector('.trk-feed').innerHTML = rows.length ? rows.map(r => `<div class="fd${r.hot ? ' hot' : ''}"><span class="dot" style="background:${r.c || 'var(--line)'}"></span><span>${esc(r.t)}</span><em>${esc(r.q)}</em></div>`).join('') : '<p class="sub">아직 중계가 없어요.</p>';
  }

  function updBase(st, f, d) {
    const g = d.ground || {}, nm = nameMap(d), svg = st.el.querySelector('svg');
    const name = id => id ? (nm.get(String(id)) || '') : '';
    [1, 2, 3].forEach(n => { const b = svg.querySelector('.b' + n), who = name(g['base' + n]); b.classList.toggle('on', !!g['base' + n]); b.querySelector('text').textContent = who; });
    const half = String(g.lastPeriod || d.text[d.text.length - 1]?.period || '');
    const batSide = half[0] === 'B' ? 'H' : 'A';
    svg.querySelector('.bat text').textContent = g.currentBatter ? `타자 ${name(g.currentBatter)} · 투수 ${name(g.currentPitcher)}` : '';
    svg.querySelector('.bat text').setAttribute('fill', batSide === 'H' ? HC : AC);
    // 새 타구 → 공 날리기
    const T = d.text, fresh = st.seen === 0, news = T.slice(st.seen); st.seen = T.length;
    const hitEv = [...news].reverse().find(e => / : /.test(e.text) && FPOS.some(([k]) => e.text.includes(k)));
    const hit = svg.querySelector('.hit');
    if (hitEv && !fresh) {
      const fp = FPOS.find(([k]) => hitEv.text.includes(k));
      hit.style.transition = 'none'; hit.setAttribute('transform', 'translate(100 150)'); void hit.getBoundingClientRect();
      hit.style.transition = ''; requestAnimationFrame(() => hit.setAttribute('transform', `translate(${fp[1]} ${fp[2]})`));
    }
    const lastPitch = [...T].reverse().find(e => e.textstyle === 1);
    const lastPlay = [...T].reverse().find(e => e.textstyle !== 1 && e.textstyle !== 8);
    const dots = (n, max, cls) => Array.from({ length: max }, (_, i) => `<i class="${i < n ? cls : ''}"></i>`).join('');
    st.el.querySelector('.trk-now').innerHTML = `<div class="bso"><span>B</span>${dots(g.ball || 0, 3, 'b')}<span>S</span>${dots(g.strike || 0, 2, 's')}<span>O</span>${dots(g.out || 0, 2, 'o')}</div>
      ${lastPitch ? `<div class="sub">${esc(lastPitch.text)}${lastPitch.speed ? ` · ${lastPitch.speed}km` : ''}${lastPitch.stuff ? ` ${esc(STUFF[lastPitch.stuff] || lastPitch.stuff)}` : ''}</div>` : ''}
      ${lastPlay ? `<div><b>${esc(lastPlay.text)}</b></div>` : ''}`;
    const inn = s => String(s.inning || '').split(',');
    const hi = inn(d.hs), ai = inn(d.as), n = Math.max(9, hi.length, ai.length);
    const cell = (a, i) => a[i] != null && a[i] !== '' ? a[i] : '';
    st.el.querySelector('.trk-extra').innerHTML = `<table class="ls bb"><thead><tr><th></th>${Array.from({ length: n }, (_, i) => `<th>${i + 1}</th>`).join('')}<th>R</th><th>H</th><th>E</th><th>B</th></tr></thead><tbody>
      <tr><td><span class="dot" style="background:${AC}"></span>${esc(d.an)}</td>${Array.from({ length: n }, (_, i) => `<td>${cell(ai, i)}</td>`).join('')}<td><b>${d.as.run ?? f.goals.away ?? ''}</b></td><td>${d.as.hit ?? ''}</td><td>${d.as.error ?? ''}</td><td>${d.as.ballfour ?? ''}</td></tr>
      <tr><td><span class="dot" style="background:${HC}"></span>${esc(d.hn)}</td>${Array.from({ length: n }, (_, i) => `<td>${cell(hi, i)}</td>`).join('')}<td><b>${d.hs.run ?? f.goals.home ?? ''}</b></td><td>${d.hs.hit ?? ''}</td><td>${d.hs.error ?? ''}</td><td>${d.hs.ballfour ?? ''}</td></tr></tbody></table>`;
    const pl = p => { const k = String(p || ''), m = parseInt(k.slice(1)) || ''; return k[0] === 'T' ? `${m}회초` : k[0] === 'B' ? `${m}회말` : ''; };
    feed(st, T.filter(e => e.textstyle !== 1).slice(-14).reverse().map(e => ({ c: String(e.period)[0] === 'B' ? HC : String(e.period)[0] === 'T' ? AC : '', t: e.text, q: pl(e.period), hot: /홈인|홈런/.test(e.text) })));
  }

  // ───── 경기 중 분석 ─────
  function analysis(f, d, c, pre, P) {
    const H = d.hn, A = d.an, gh = f.goals.home ?? 0, ga = f.goals.away ?? 0, diff = gh - ga, L = [];
    const lead = diff > 0 ? H : diff < 0 ? A : null, wp = diff >= 0 ? c.H : c.A;
    const favNow = c.H >= c.A ? ['H', H, c.H] : ['A', A, c.A];
    let title = lead ? `${lead} ${Math.abs(diff)}${d.sp === 'soccer' ? '골' : d.sp === 'volleyball' ? '세트' : '점'} 리드 · 승리 확률 ${pct(lead === H ? c.H : c.A)}` : `동점 · ${favNow[1]} 쪽 ${pct(favNow[2])}`;
    void wp;
    if (pre && pre.H != null) {
      const pf = pre.H >= pre.A ? ['H', H, pre.H] : ['A', A, pre.A];
      if (pf[0] === favNow[0]) L.push(['=', `경기 전 예측(${pf[1]} ${pct(pf[2])})대로 가고 있어요.`]);
      else L.push(['!', `경기 전엔 ${pf[1]} ${pct(pf[2])}로 봤는데 지금은 ${favNow[1]} 쪽으로 넘어왔어요.`]);
    }
    if (d.sp === 'basketball') {
      const evs = d.text.map(e => hoopEv(e, d));
      const qs = String(d.period || '').toUpperCase(), cq = evs.filter(e => String(e.q).toUpperCase() === qs);
      const now = cq.length ? Math.max(...cq.map(e => secOf(e.time))) : 0;
      const recent = cq.filter(e => now - secOf(e.time) <= 180), rh = recent.filter(e => e.side === 'H').reduce((s, e) => s + e.pts, 0), ra = recent.filter(e => e.side === 'A').reduce((s, e) => s + e.pts, 0);
      if (rh + ra) L.push([rh > ra ? 'H' : ra > rh ? 'A' : '=', `최근 3분 득점 ${H} ${rh} : ${ra} ${A}${Math.abs(rh - ra) >= 5 ? ` — ${rh > ra ? H : A} 흐름이에요` : ''}`]);
      const th = d.th, ta = d.ta, cmp = (k, lab, unit = '', hi = true, min = 0) => { if (th[k] == null || ta[k] == null) return; const x = +th[k], y = +ta[k]; if (Math.abs(x - y) < min) return; const better = hi ? x > y : x < y; L.push([x === y ? '=' : better ? 'H' : 'A', `${lab} ${H} ${unit === '%' ? x.toFixed(0) : x}${unit} : ${unit === '%' ? y.toFixed(0) : y}${unit} ${A}`]); };
      cmp('fgPct', '야투율', '%', true, 3); cmp('pt3Pct', '3점 성공률', '%', true, 5); cmp('reb', '리바운드', '', true, 4); cmp('to', '턴오버', '', false, 3); cmp('pf', '파울', '', false, 4);
      const st = f.fixture.status, per = st.period || 1, left = secOf(st.clock || '0:0');
      const played = Math.min(per, 4) * 600 - left + Math.max(0, per - 4) * 300;
      if (played > 240 && P && P.tot) { const pace = (gh + ga) / played * (per > 4 ? 2400 + (per - 4) * 300 : 2400); L.push(['=', `지금 페이스면 총점 약 ${pace.toFixed(0)}점 (경기 전 예상 ${P.tot.toFixed(0)}점)`]); }
      const nm = nameMap(d), top = (arr, side) => { const p = [...arr].sort((x, y) => (y.pts || 0) - (x.pts || 0))[0]; if (p && p.pts) L.push([side, `${side === 'H' ? H : A} 최다 득점 ${nm.get(String(p.personId)) || ''} ${p.pts}점${p.reb ? ` ${p.reb}리바` : ''}${p.ast ? ` ${p.ast}어시` : ''}`]); };
      top(d.hps, 'H'); top(d.aps, 'A');
    } else if (d.sp === 'volleyball') {
      const evs = d.text.map(e => volEv(e, d)), pts = evs.filter(e => e.point), cp = f.fixture.status.pts;
      if (cp) L.push([cp[0] > cp[1] ? 'H' : cp[0] < cp[1] ? 'A' : '=', `${f.fixture.status.period}세트 ${H} ${cp[0]} : ${cp[1]} ${A}`]);
      const last = pts.slice(-10), rh = last.filter(e => e.point === 'H').length;
      if (last.length >= 6) L.push([rh > last.length - rh ? 'H' : rh < last.length - rh ? 'A' : '=', `최근 ${last.length}점 ${H} ${rh} : ${last.length - rh} ${A}${Math.abs(2 * rh - last.length) >= 4 ? ` — ${rh * 2 > last.length ? H : A} 흐름이에요` : ''}`]);
      let run = 0, who = null; for (let i = pts.length - 1; i >= 0; i--) { if (!who) who = pts[i].point; if (pts[i].point !== who) break; run++; }
      if (run >= 3) L.push([who, `${who === 'H' ? H : A} ${run}연속 득점 중`]);
      const c = volCount(evs), cmp = (k, lab, hi = true) => { const x = c.H[k], y = c.A[k]; if (x + y) L.push([x === y ? '=' : (x > y) === hi ? 'H' : 'A', `${lab} ${H} ${x} : ${y} ${A}`]); };
      cmp('blk', '블로킹 득점'); cmp('ace', '서브 에이스'); cmp('err', '상대 범실로 얻은 점수');
      if (P && P.mu != null) L.push(['=', `경기 전 랠리 승률 예상 ${H} ${pct(P.mu)} · 실제 ${pts.length ? pct(pts.filter(e => e.point === 'H').length / pts.length) : '-'}`]);
    } else if (d.sp === 'baseball') {
      const g = d.ground || {}, on = [1, 2, 3].filter(n => g['base' + n]);
      const half = String(g.lastPeriod || ''), att = half[0] === 'B' ? H : A;
      if (on.length) L.push([half[0] === 'B' ? 'H' : 'A', `${att} ${g.out || 0}사 ${on.join(',')}루${on.some(n => n >= 2) ? ' — 득점권 찬스' : ''}`]);
      if (d.hs.hit != null && d.as.hit != null) L.push([d.hs.hit > d.as.hit ? 'H' : d.hs.hit < d.as.hit ? 'A' : '=', `안타 ${H} ${d.hs.hit} : ${d.as.hit} ${A}`]);
      if ((d.hs.error || 0) + (d.as.error || 0)) L.push([d.hs.error < d.as.error ? 'H' : d.hs.error > d.as.error ? 'A' : '=', `실책 ${H} ${d.hs.error || 0} : ${d.as.error || 0} ${A}`]);
      if (d.th.batLob != null && d.ta.batLob != null) L.push(['=', `잔루 ${H} ${d.th.batLob} : ${d.ta.batLob} ${A}`]);
      if (P && P.lh != null) L.push(['=', `경기 전 예상 총득점 ${(P.lh + P.la).toFixed(1)}점 · 지금 ${gh + ga}점`]);
    } else {
      const th = d.th, ta = d.ta;
      if (th.possession != null) L.push([th.possession > 52 ? 'H' : th.possession < 48 ? 'A' : '=', `점유율 ${H} ${th.possession}% : ${100 - th.possession}% ${A}`]);
      if (th.sht != null) L.push([th.sht > ta.sht ? 'H' : th.sht < ta.sht ? 'A' : '=', `슈팅 ${H} ${th.sht}(유효 ${th.sog ?? 0}) : ${ta.sht}(유효 ${ta.sog ?? 0}) ${A}`]);
      if (th.ck != null) L.push([th.ck > ta.ck ? 'H' : th.ck < ta.ck ? 'A' : '=', `코너킥 ${H} ${th.ck} : ${ta.ck} ${A}`]);
      if ((th.red || 0) + (ta.red || 0)) L.push([th.red < ta.red ? 'H' : 'A', `퇴장 ${H} ${th.red || 0} : ${ta.red || 0} ${A} — 수적 차이`]);
      if (P && P.lh != null) L.push(['=', `경기 전 기대득점 ${H} ${P.lh.toFixed(2)} : ${P.la.toFixed(2)} ${A}`]);
    }
    const ico = s => s === 'H' ? `<span class="dot" style="background:${HC}"></span>` : s === 'A' ? `<span class="dot" style="background:${AC}"></span>` : s === '!' ? '<span class="dot" style="background:var(--coral)"></span>' : '<span class="dot" style="background:var(--draw)"></span>';
    return `<div class="rk">경기 중 분석 · <b>실시간</b></div><div class="rt">${esc(title)}</div>
      <div class="rs">${d.sp === 'soccer' ? `승 ${pct(c.H)} · 무 ${pct(c.D)} · 패 ${pct(c.A)}` : `${esc(H)} ${pct(c.H)} · ${esc(A)} ${pct(c.A)}`} — 현재 스코어와 남은 시간 반영</div>
      <ul class="lvl">${L.map(([s, t]) => `<li>${ico(s)}${esc(t)}</li>`).join('')}</ul>`;
  }

  function drop(fid) { const st = nodes.get(fid); if (st) { clearInterval(st.timer); nodes.delete(fid); } }

  // ───── K리그 선발 명단 (다음: 경기 약 1시간 전 발표) ─────
  function lineup(d) {
    const st = side => (side === 'H' ? d.hp : d.ap).filter(p => p.isStarted);
    const H = st('H'), A = st('A');
    if (H.length < 11 && A.length < 11) return '';
    const ROWS = { GK: 0, DF: 1, MF: 2, FW: 3 };
    const goals = new Map(), cards = new Map(), outs = new Map();
    (d.goal || []).forEach(g => { if (g.goalType !== 'OWN' && g.person) goals.set(g.person.personId, (goals.get(g.person.personId) || 0) + 1); });
    (d.booking || []).forEach(b => b.person && cards.set(b.person.personId, b.cardType === 'RED' || cards.get(b.person.personId) === 'YELLOW' && b.cardType === 'YELLOW' ? 'RED' : 'YELLOW'));
    const absMin = (pt, m) => (/SECOND/.test(pt || '') ? 45 : /EXTRA/.test(pt || '') ? 90 : 0) + (+m || 0);
    (d.substitution || []).forEach(x => x.outPerson && outs.set(x.outPerson.personId, { m: absMin(x.periodType, x.timeMin), inn: x.inPerson?.nameKo }));
    const form = ps => [1, 2, 3].map(r => ps.filter(p => ROWS[p.positionName] === r).length).filter(Boolean).join('-');
    const place = (ps, side) => {
      const rows = [0, 1, 2, 3].map(r => ps.filter(p => (ROWS[p.positionName] ?? 2) === r).sort((a, b) => (a.formationPlace || 0) - (b.formationPlace || 0))).filter(r => r.length);
      const out = [];
      rows.forEach((r, ri) => { const xr = ri === 0 ? 9 : 9 + ri / (rows.length - 1) * 104; r.forEach((p, j) => out.push({ p, x: side === 'H' ? xr : 280 - xr, y: side === 'H' ? 180 - (j + 1) / (r.length + 1) * 180 : (j + 1) / (r.length + 1) * 180 })); });
      return out;
    };
    const dot = ({ p, x, y }, c) => { const g = goals.get(p.personId), cd = cards.get(p.personId), o = outs.get(p.personId);
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" style="opacity:${o ? .55 : 1}"><circle r="7.5" style="fill:${c};stroke:#fff;stroke-width:1"/><text y="3" text-anchor="middle" class="jn">${esc(p.backNumber || '')}</text>
        <text y="16" text-anchor="middle" class="pn2">${esc(p.nameKo || p.name)}</text>${g ? `<text x="7" y="-5" class="ev">${'⚽'.repeat(Math.min(3, g))}</text>` : ''}${cd ? `<rect x="-11" y="-11" width="5" height="7" rx="1" style="fill:${cd === 'RED' ? '#e5484d' : '#f2c94c'}"/>` : ''}${o ? `<text x="8" y="8" class="ev so">▼${o.m}'</text>` : ''}</g>`; };
    const bench = side => { const ins = (d.substitution || []).filter(x => x.homeAway === (side === 'H' ? 'HOME' : 'AWAY'));
      return ins.length ? ins.map(x => `<div class="sbn"><span class="dot" style="background:${side === 'H' ? HC : AC}"></span>${absMin(x.periodType, x.timeMin)}' <b>${esc(x.inPerson?.nameKo || '')}</b> ↔ ${esc(x.outPerson?.nameKo || '')}</div>`).join('') : ''; };
    const subs = bench('H') + bench('A');
    return `<div class="sec card klu"><h2>선발 명단 <em>${esc(form(H) || '-')} vs ${esc(form(A) || '-')}</em></h2>
      <div class="trk-stage"><svg viewBox="0 0 280 180" class="pitch" aria-label="선발 명단"><rect x="1" y="1" width="278" height="178" rx="3" class="fl"/>
        <line x1="140" y1="1" x2="140" y2="179"/><circle cx="140" cy="90" r="22"/><rect x="1" y="44" width="40" height="92"/><rect x="239" y="44" width="40" height="92"/><rect x="1" y="70" width="14" height="40"/><rect x="265" y="70" width="14" height="40"/>
        ${place(H, 'H').map(o => dot(o, HC)).join('')}${place(A, 'A').map(o => dot(o, AC)).join('')}</svg></div>
      <div class="lgd" style="margin:6px 2px 0"><span><i style="background:${HC}"></i>${esc(d.hn)} (홈)</span><span><i style="background:${AC}"></i>${esc(d.an)} (원정)</span></div>
      ${subs ? `<details class="trk-feed-box"><summary class="sub">교체 ${(d.substitution || []).length}명</summary>${subs}</details>` : ''}
      <p class="sub trk-note">다음 스포츠 발표 기준 (보통 킥오프 1시간 전). 좌우 위치는 대략이에요.</p></div>`;
  }

  return { node, analysis, drop, lineup };
})();
