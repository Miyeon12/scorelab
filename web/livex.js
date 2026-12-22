// 해외 리그 실시간 중계 (ESPN): NBA 슛 차트·승리 확률, 축구 포메이션·타임라인, MLB 다이아몬드·투구 위치
const LiveX = (() => {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const HC = '#2fb37c', AC = '#4d82d6';
  const nodes = new Map();
  const ko = t => (typeof Teams !== 'undefined' ? Teams.ko(t) : t.name);
  const hhmmss = t => { const d = new Date(t); return [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, '0')).join(':'); };
  const sideOf = (x, tid) => String(tid || '') === x.hid ? 'H' : String(tid || '') === x.aid ? 'A' : null;
  const colOf = s => s === 'H' ? HC : s === 'A' ? AC : 'var(--line)';

  // 선수 이름 사전 (id → 짧은 이름)
  function names(x) {
    const m = new Map();
    (x.box.players || []).forEach(t => (t.statistics || []).forEach(g => (g.athletes || []).forEach(a => a.athlete && m.set(String(a.athlete.id), a.athlete.shortName || a.athlete.displayName))));
    (x.rosters || []).forEach(t => (t.roster || []).forEach(r => r.athlete && m.set(String(r.athlete.id), r.athlete.shortName || r.athlete.displayName)));
    return m;
  }

  // ───── 공통 틀 ─────
  function node(fid, f, x) {
    let st = nodes.get(fid);
    if (!st || st.sp !== x.sp) {
      const el = document.createElement('div');
      el.className = 'sec card trk trkx';
      st = { el, sp: x.sp, seen: null, lastKey: '' };
      el.innerHTML = `<h2>실시간 중계 <em class="lv-at"></em></h2>
        <div class="trk-stage"></div>
        <div class="lgd" style="margin:6px 2px 0"><span><i style="background:${HC}"></i>${esc(ko(f.teams.home))} (홈)</span><span><i style="background:${AC}"></i>${esc(ko(f.teams.away))} (원정)</span></div>
        <div class="trk-now"></div><div class="trk-wp"></div><div class="trk-extra"></div>
        <details class="trk-feed-box" open><summary class="sub">문자중계</summary><div class="trk-feed"></div></details>
        <p class="sub trk-note">${x.src === 'jl' ? `J리그 공식 기록 기준이라 TV보다 조금 늦을 수 있어요. 일본 선수 이름은 발음대로 옮긴 표기예요. <a href="${esc(x.link)}" target="_blank" rel="noopener">공식 문자중계 보기 ↗</a>` : 'ESPN 기록 기준이라 TV보다 10~30초 늦을 수 있어요. 선수 이름과 문자중계는 ESPN 영어 표기 그대로예요.'}</p>`;
      nodes.set(fid, st);
      if (nodes.size > 4) nodes.delete(nodes.keys().next().value);
    }
    const done = /post/.test(x.st?.type?.state || '') || f.fixture.status.short === 'FT';
    if (x.src === 'jl') st.el.querySelector('.trk-feed-box summary').textContent = '주요 기록';
    st.el.querySelector('h2').firstChild.textContent = done ? '중계 기록 ' : '실시간 중계 ';
    st.el.querySelector('.lv-at').textContent = done ? '' : hhmmss(x.at) + ' 기준';
    try {
      if (x.sp === 'basketball') hoop(st, f, x);
      else if (x.sp === 'baseball') base(st, f, x);
      else soc(st, f, x);
    } catch (e) { st.el.querySelector('.trk-now').textContent = '중계 화면을 그리지 못했어요: ' + (e.message || e); }
    return st.el;
  }
  function feed(st, rows) {
    st.el.querySelector('.trk-feed').innerHTML = rows.length ? rows.map(r => `<div class="fd${r.hot ? ' hot' : ''}"><span class="dot" style="background:${r.c}"></span><span>${esc(r.t)}</span><em>${esc(r.q)}</em></div>`).join('') : '<p class="sub">아직 중계가 없어요.</p>';
  }
  function nowLine(st, html, hot, key) {
    const box = st.el.querySelector('.trk-now');
    box.innerHTML = html;
    if (hot && st.lastKey && key !== st.lastKey) { box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash'); }
    st.lastKey = key;
  }
  // 승리 확률 흐름 (홈 기준)
  function wpChart(st, x, labels) {
    const box = st.el.querySelector('.trk-wp');
    const w = x.wp.filter(p => p.homeWinPercentage != null);
    if (w.length < 3) { box.innerHTML = ''; return; }
    const W = 300, Hh = 70, n = w.length;
    const pts = w.map((p, i) => `${(i / (n - 1) * W).toFixed(1)},${((1 - p.homeWinPercentage) * Hh).toFixed(1)}`).join(' ');
    const last = w[n - 1].homeWinPercentage;
    const marks = (labels || []).map(([fr, t]) => `<line x1="${(fr * W).toFixed(1)}" y1="0" x2="${(fr * W).toFixed(1)}" y2="${Hh}" class="wpq"/><text x="${(fr * W + 2).toFixed(1)}" y="9" class="wpl">${t}</text>`).join('');
    box.innerHTML = `<div class="wph"><b>승리 확률 흐름 <em class="sub" style="font-style:normal;font-weight:400">ESPN 계산</em></b><span><i style="background:${HC}"></i>${Math.round(last * 100)}% · <i style="background:${AC}"></i>${Math.round((1 - last) * 100)}%</span></div>
      <svg viewBox="0 0 ${W} ${Hh}" class="wpc" preserveAspectRatio="none"><rect x="0" y="0" width="${W}" height="${Hh / 2}" style="fill:${HC};opacity:.08"/><rect x="0" y="${Hh / 2}" width="${W}" height="${Hh / 2}" style="fill:${AC};opacity:.08"/>
      <line x1="0" y1="${Hh / 2}" x2="${W}" y2="${Hh / 2}" class="wpm"/>${marks}<polyline points="${pts}" class="wpline"/></svg>
      <div class="wpax"><span>${esc(labels?.[0]?.[2] || '시작')}</span><span>지금</span></div>`;
  }

  // ───── 농구 (NBA) ─────
  const courtSvg = () => `<svg viewBox="0 0 280 150" class="court" aria-label="코트">
    <rect x="1" y="1" width="278" height="148" rx="3" class="fl"/>
    <line x1="140" y1="1" x2="140" y2="149"/><circle cx="140" cy="75" r="18"/>
    <rect x="1" y="50" width="58" height="50"/><rect x="221" y="50" width="58" height="50"/>
    <circle cx="59" cy="75" r="18"/><circle cx="221" cy="75" r="18"/>
    <path d="M1 12 H14 A63 63 0 0 1 14 138 H1"/><path d="M279 12 H266 A63 63 0 0 0 266 138 H279"/>
    <circle cx="14" cy="75" r="2.6" class="rim"/><circle cx="266" cy="75" r="2.6" class="rim"/>
    <g class="shots"></g><g class="pop"></g></svg>`;
  // ESPN 좌표: x = 사이드라인 기준 0~50ft, y = 골대 기준 거리(ft). 홈은 오른쪽 골대, 원정은 왼쪽 골대를 공격.
  const shotXY = (c, side) => {
    if (!c || c.x < -5 || c.x > 55 || c.y < -5 || c.y > 60) return null;
    return side === 'H' ? { x: 266 - c.y * 2.98, y: c.x * 3 } : { x: 14 + c.y * 2.98, y: 150 - c.x * 3 };
  };
  function hoopKo(p, nm) {
    const t = String(p.text || ''), ty = String(p.type?.text || '');
    const who = id => nm.get(String(id)) || '';
    const a = who(p.participants?.[0]?.athlete?.id), b = who(p.participants?.[1]?.athlete?.id);
    const made = /\bmakes\b/.test(t), miss = /\bmisses\b/.test(t);
    if (made || miss) {
      const kind = /free throw/i.test(t) ? '자유투' : /three point/i.test(t) ? '3점슛' : /dunk/i.test(t) ? '덩크' : /layup/i.test(t) ? '레이업' : /hook/i.test(t) ? '훅슛' : /tip/i.test(t) ? '팁인' : '2점슛';
      const ft = /free throw (\d) of (\d)/i.exec(t);
      return `${a} ${kind}${ft ? ` (${ft[1]}/${ft[2]})` : ''} ${made ? '성공' : '실패'}${made && b && /assist/i.test(t) ? ` · 어시스트 ${b}` : ''}${miss && b && /block/i.test(t) ? ` · 블록 ${b}` : ''}`;
    }
    if (/offensive rebound/i.test(t)) return `${a || '팀'} 공격 리바운드`;
    if (/defensive rebound/i.test(t)) return `${a || '팀'} 수비 리바운드`;
    if (/rebound/i.test(t)) return `${a || '팀'} 리바운드`;
    if (/enters the game/i.test(t)) return `교체: ${a} IN · ${b} OUT`;
    if (/timeout/i.test(t)) return '작전 타임';
    if (/steal/i.test(t)) return `${b || a} 스틸 (${a} 턴오버)`;
    if (/turnover|bad pass|traveling|lost ball|offensive foul/i.test(t)) return `${a || '팀'} 턴오버`;
    if (/technical/i.test(t)) return `${a || '팀'} 테크니컬 파울`;
    if (/foul/i.test(t)) return `${a} 파울${/shooting/i.test(t) ? ' (슈팅)' : ''}`;
    if (/jump ball/i.test(ty) || /jump ball/i.test(t)) return '점프볼';
    if (/end of/i.test(t)) return t.replace(/End of the (\d)\w+ Quarter/i, '$1쿼터 종료').replace(/End of Game/i, '경기 종료');
    if (/violation/i.test(t)) return `${a || '팀'} 바이올레이션`;
    return t;
  }
  const qn = n => n > 4 ? 'OT' + (n > 5 ? n - 4 : '') : n + 'Q';
  function hoop(st, f, x) {
    const stage = st.el.querySelector('.trk-stage');
    if (!stage.firstChild) stage.innerHTML = courtSvg();
    const svg = stage.querySelector('svg'), nm = names(x);
    const plays = x.plays;
    const shots = plays.filter(p => p.shootingPlay && p.pointsAttempted > 1).map(p => ({ p, s: sideOf(x, p.team?.id) })).map(o => ({ ...o, c: shotXY(o.p.coordinate, o.s) })).filter(o => o.c && o.s);
    const n = shots.length;
    svg.querySelector('.shots').innerHTML = shots.map((o, i) => {
      const op = (0.25 + 0.75 * Math.max(0, 1 - (n - 1 - i) / 30)).toFixed(2), col = colOf(o.s), X = o.c.x.toFixed(1), Y = o.c.y.toFixed(1);
      return o.p.scoringPlay ? `<circle cx="${X}" cy="${Y}" r="3.4" style="fill:${col};stroke:#fff;stroke-width:.8;opacity:${op}"/>`
        : `<path d="M${(o.c.x - 2.6).toFixed(1)} ${(o.c.y - 2.6).toFixed(1)} l5.2 5.2 m0 -5.2 l-5.2 5.2" style="stroke:${col};stroke-width:1.6;opacity:${op};fill:none"/>`;
    }).join('');
    const lastShot = shots[n - 1];
    const key = lastShot ? lastShot.p.id : '';
    if (lastShot && st.seen !== null && key !== st.seen) {
      const col = colOf(lastShot.s);
      svg.querySelector('.pop').innerHTML = `<circle cx="${lastShot.c.x.toFixed(1)}" cy="${lastShot.c.y.toFixed(1)}" r="6" class="ring" style="stroke:${col}"/>${lastShot.p.scoringPlay ? `<text x="${lastShot.c.x.toFixed(1)}" y="${(lastShot.c.y - 12).toFixed(1)}" text-anchor="middle" class="plus" fill="${col}">+${lastShot.p.scoreValue}</text>` : ''}`;
    }
    st.seen = key;
    const lp = plays[plays.length - 1];
    if (lp) { const s = sideOf(x, lp.team?.id); nowLine(st, `<span class="dot" style="background:${colOf(s)}"></span><b>${esc(hoopKo(lp, nm))}</b> <span class="sub">${qn(lp.period?.number)} ${esc(lp.clock?.displayValue || '')}</span>`, lp.scoringPlay, lp.id); }
    // 승리 확률 (쿼터 구분선)
    const qStart = []; let prevQ = 0; const idx = new Map(plays.map((p, i) => [p.id, i]));
    x.wp.forEach((w, i) => { const pi = idx.get(w.playId); const q = pi != null ? plays[pi].period?.number : prevQ; if (q && q !== prevQ) { if (prevQ) qStart.push([i / Math.max(1, x.wp.length - 1), qn(q)]); prevQ = q; } });
    wpChart(st, x, [[0, '', '1Q 시작'], ...qStart]);
    // 쿼터 점수 + 팀 기록 + 득점 1~3위
    const nq = Math.max(4, x.hls.length, x.als.length);
    const row = (ls, team, side, tot) => `<tr><td><span class="dot" style="background:${colOf(side)}"></span>${esc(ko(team))}</td>${Array.from({ length: nq }, (_, i) => `<td>${ls[i]?.displayValue ?? '-'}</td>`).join('')}<td><b>${tot ?? '-'}</b></td></tr>`;
    const stat = (t, k) => (t?.statistics || []).find(s => s.name === k)?.displayValue;
    const T = x.box.teams || [], th = T.find(t => String(t.team?.id) === x.hid), ta = T.find(t => String(t.team?.id) === x.aid);
    const cmp = (lab, k, hi = true) => { const a = stat(th, k), b = stat(ta, k); if (a == null && b == null) return ''; const na = parseFloat(a), nb = parseFloat(b); return `<div class="sb"><b class="${(hi ? na > nb : na < nb) ? 'bt' : ''}">${esc(a ?? '-')}</b><span>${lab}</span><b class="${(hi ? nb > na : nb < na) ? 'bt' : ''}">${esc(b ?? '-')}</b></div>`; };
    const top = tid => { const g = (x.box.players || []).find(t => String(t.team?.id) === tid)?.statistics?.[0]; if (!g) return []; const k = g.names || g.labels || [], iP = k.indexOf('PTS'), iR = k.indexOf('REB'), iA = k.indexOf('AST');
      return (g.athletes || []).filter(a => a.stats?.length).map(a => ({ n: a.athlete.shortName || a.athlete.displayName, p: +a.stats[iP] || 0, r: a.stats[iR], as: a.stats[iA] })).sort((a, b) => b.p - a.p).slice(0, 3); };
    const tl = (list, side) => list.map(p => `<div class="tp"><span class="dot" style="background:${colOf(side)}"></span><span>${esc(p.n)}</span><b>${p.p}점</b><em>${p.r ?? '-'}R ${p.as ?? '-'}A</em></div>`).join('');
    st.el.querySelector('.trk-extra').innerHTML = `<table class="ls"><thead><tr><th></th>${Array.from({ length: nq }, (_, i) => `<th>${qn(i + 1)}</th>`).join('')}<th>합</th></tr></thead><tbody>
      ${row(x.hls, f.teams.home, 'H', f.goals.home)}${row(x.als, f.teams.away, 'A', f.goals.away)}</tbody></table>
      <div class="sbx">${cmp('야투', 'fieldGoalsMade-fieldGoalsAttempted')}${cmp('야투율 %', 'fieldGoalPct')}${cmp('3점', 'threePointFieldGoalsMade-threePointFieldGoalsAttempted')}${cmp('자유투', 'freeThrowsMade-freeThrowsAttempted')}${cmp('리바운드', 'totalRebounds')}${cmp('어시스트', 'assists')}${cmp('턴오버', 'totalTurnovers', false)}${cmp('스틸', 'steals')}${cmp('블록', 'blocks')}${cmp('페인트존 득점', 'pointsInPaint')}${cmp('속공 득점', 'fastBreakPoints')}</div>
      <div class="tps"><div>${tl(top(x.hid), 'H')}</div><div>${tl(top(x.aid), 'A')}</div></div>
      <p class="sub" style="margin:4px 2px 0">● 성공 · ✕ 실패 (최근 슛일수록 진하게)</p>`;
    feed(st, plays.slice(-16).reverse().map(p => ({ c: colOf(sideOf(x, p.team?.id)), t: hoopKo(p, nm), q: `${qn(p.period?.number)} ${p.clock?.displayValue || ''}`, hot: p.scoringPlay && p.scoreValue >= 3 })));
  }

  // ───── 야구 (MLB) ─────
  const diaSvg = () => `<div class="mlbst"><svg viewBox="0 -12 200 192" class="dia" aria-label="그라운드">
    <path d="M100 158 L18 60 Q100 -20 182 60 Z" class="fl"/>
    <path d="M100 150 L148 102 L100 54 L52 102 Z" class="inf"/>
    <circle cx="100" cy="104" r="5" class="mound"/>
    <g class="spray"></g>
    <g class="bases">${[[148, 102, 1], [100, 54, 2], [52, 102, 3]].map(([x, y, n]) => `<g class="base b${n}" transform="translate(${x} ${y})"><rect x="-7" y="-7" width="14" height="14" transform="rotate(45)"/><text y="-12" text-anchor="middle"></text></g>`).join('')}
      <path d="M94 150 h12 v4 l-6 5 l-6 -5 z" class="hp"/></g>
    <g class="bat"><text x="100" y="174" text-anchor="middle"></text></g>
  </svg><svg viewBox="0 0 90 110" class="zone" aria-label="투구 위치"><rect x="0" y="0" width="90" height="110" class="zbg"/><rect x="25" y="30" width="40" height="46" class="zr"/>
    <path d="M25 45.3h40M25 60.7h40M38.3 30v46M51.7 30v46" class="zg"/><path d="M33 98h24l-4 6h-16z" class="zh"/><g class="pz"></g></svg></div>`;
  const KTYPE = { ball: '볼', 'strike-looking': '루킹 스트라이크', 'strike-swinging': '헛스윙', 'foul-ball': '파울', 'hit-by-pitch': '몸에 맞는 공', single: '안타', double: '2루타', triple: '3루타', 'home-run': '홈런', 'ground-out': '땅볼 아웃', 'fly-out': '뜬공 아웃', 'line-out': '직선타 아웃', 'pop-out': '내야 뜬공', 'foul-out': '파울 플라이', strikeout: '삼진', walk: '볼넷', sacrifice: '희생타', 'caught-stealing': '도루 실패', 'stolen-base': '도루' };
  const PTYPE = { FF: '포심', SI: '싱커', FC: '커터', SL: '슬라이더', ST: '스위퍼', CU: '커브', KC: '너클커브', CH: '체인지업', FS: '스플리터', FO: '포크', KN: '너클볼', SV: '슬러브' };
  const mph = v => v ? `${v}mph(${Math.round(v * 1.609)}km)` : '';
  function baseKo(p) {
    const t = String(p.text || ''), ty = p.type?.type === 'play-result' ? p.alternativeType?.type : p.type?.type;
    if (/strikes out|struck out/i.test(t)) return '삼진';
    if (/walked|walks/i.test(t)) return '볼넷';
    if (/homered/i.test(t)) return '홈런';
    if (/doubled/i.test(t)) return '2루타';
    if (/tripled/i.test(t)) return '3루타';
    if (/singled/i.test(t)) return '안타';
    if (/double play/i.test(t)) return '병살';
    return KTYPE[ty] || '';
  }
  function base(st, f, x) {
    const stage = st.el.querySelector('.trk-stage');
    if (!stage.firstChild) stage.innerHTML = diaSvg();
    const nm = names(x), who = id => nm.get(String(id)) || '';
    const plays = x.plays.filter(p => p.type?.type !== 'start-batterpitcher' && p.type?.type !== 'end-batterpitcher');
    const last = plays[plays.length - 1] || {};
    const res = [...plays].reverse().find(p => p.type?.type === 'play-result' || p.outs != null);
    const lastAb = last.atBatId, abPitches = x.plays.filter(p => p.atBatId === lastAb && p.pitchCoordinate && p.summaryType === 'P');
    const sit = x.situation || {};
    const dia = stage.querySelector('.dia');
    // 주자: situation이 있으면 그걸, 없으면 마지막 결과의 주자
    const occ = n => { const k = ['onFirst', 'onSecond', 'onThird'][n - 1]; return sit[k]?.athlete?.id || sit[k]?.playerId || (res && res.atBatId === lastAb || res === last ? res?.[k]?.athlete?.id : null) || (sit[k] === true ? '•' : null); };
    const endHalf = /end-inning/.test(last.type?.type || '');
    [1, 2, 3].forEach(n => { const id = endHalf ? null : occ(n), b = dia.querySelector('.b' + n); b.classList.toggle('on', !!id); b.querySelector('text').textContent = id && id !== '•' ? who(id) : ''; });
    const pit = last.participants?.find(q => q.type === 'pitcher')?.athlete?.id, bat = last.participants?.find(q => q.type === 'batter')?.athlete?.id;
    const half = last.period?.type, batSide = half === 'Bottom' ? 'H' : 'A';
    const bt = dia.querySelector('.bat text');
    bt.textContent = bat && !endHalf ? `타자 ${who(bat)} · 투수 ${who(pit)}` : '';
    bt.setAttribute('fill', colOf(batSide));
    // 타구 분포 (ESPN 좌표: 홈플레이트 ≈ (125, 205))
    const hits = []; const seenAb = new Set();
    [...x.plays].reverse().forEach(p => { if (p.hitCoordinate && p.type?.type === 'play-result' && !seenAb.has(p.atBatId)) { seenAb.add(p.atBatId); hits.push(p); } });
    dia.querySelector('.spray').innerHTML = hits.slice(0, 24).reverse().map((p, i, arr) => {
      const X = 100 + (p.hitCoordinate.x - 125) * 0.72, Y = 150 + (p.hitCoordinate.y - 205) * 0.72, s = sideOf(x, p.team?.id) === 'H' ? 'A' : 'H';
      const hit = /single|double|triple|home/i.test(p.alternativeType?.type || '') || /singled|doubled|tripled|homered/.test(p.text || '');
      const batS = p.period?.type === 'Bottom' ? 'H' : 'A'; void s;
      return `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${i === arr.length - 1 ? 4 : 2.6}" style="fill:${hit ? colOf(batS) : 'none'};stroke:${colOf(batS)};stroke-width:1.2;opacity:${(0.35 + 0.65 * (i + 1) / arr.length).toFixed(2)}"/>`;
    }).join('');
    // 투구 위치 (ESPN 좌표 → 스트라이크존: x 80~150, y 145~205 근처)
    const zx = v => 25 + (v - 80) / 70 * 40, zy = v => 30 + (v - 145) / 60 * 46;
    stage.querySelector('.pz').innerHTML = abPitches.map((p, i) => {
      const ty = p.type?.type || '', c = /ball/.test(ty) ? '#3ec28c' : /strike|foul/.test(ty) ? '#f2c94c' : '#ff6f59';
      return `<g transform="translate(${Math.max(4, Math.min(86, zx(p.pitchCoordinate.x))).toFixed(1)} ${Math.max(4, Math.min(106, zy(p.pitchCoordinate.y))).toFixed(1)})"><circle r="5.5" style="fill:${c};stroke:#000;stroke-width:.6"/><text y="2.6" text-anchor="middle" class="pzn">${i + 1}</text></g>`;
    }).join('');
    const lpitch = [...x.plays].reverse().find(p => p.summaryType === 'P' && p.pitchType);
    const cnt = last.resultCount || last.pitchCount || {}, outs = endHalf ? 0 : (last.outs ?? sit.outs ?? 0);
    const balls = sit.balls ?? cnt.balls ?? 0, strikes = sit.strikes ?? cnt.strikes ?? 0;
    const dots = (n, max, cls) => Array.from({ length: max }, (_, i) => `<i class="${i < n ? cls : ''}"></i>`).join('');
    const lastRes = [...x.plays].reverse().find(p => p.type?.type === 'play-result' && p.text);
    nowLine(st, `<div class="bso"><span>B</span>${dots(balls, 3, 'b')}<span>S</span>${dots(strikes, 2, 's')}<span>O</span>${dots(outs, 2, 'o')}<em class="sub" style="margin-left:auto;font-style:normal">${esc(last.period?.number ? `${last.period.number}회${half === 'Bottom' ? '말' : '초'}` : '')}</em></div>
      ${lpitch ? `<div class="sub">마지막 투구: ${esc(PTYPE[lpitch.pitchType.abbreviation] || lpitch.pitchType.text)} ${mph(lpitch.pitchVelocity)} · ${esc(KTYPE[lpitch.type?.type] || lpitch.type?.text || '')}</div>` : ''}
      ${lastRes ? `<div><b>${esc(baseKo(lastRes) ? baseKo(lastRes) + ' · ' : '')}${esc(lastRes.text)}</b></div>` : ''}`, lastRes?.scoringPlay, lastRes?.id);
    wpChart(st, x, [[0, '', '1회']]);
    // 이닝 점수
    const n = Math.max(9, x.hls.length, x.als.length), cell = (ls, i) => ls[i]?.displayValue ?? '';
    const tot = (t, k) => { const v = (x.box.teams || []).find(q => String(q.team?.id) === t)?.statistics; const g = v?.find(s => s.name === 'batting')?.stats || []; return g.find(s => s.name === k)?.displayValue; };
    const hh = tot(x.hid, 'hits'), ah = tot(x.aid, 'hits');
    st.el.querySelector('.trk-extra').innerHTML = `<table class="ls bb"><thead><tr><th></th>${Array.from({ length: n }, (_, i) => `<th>${i + 1}</th>`).join('')}<th>R</th><th>H</th></tr></thead><tbody>
      <tr><td><span class="dot" style="background:${AC}"></span>${esc(ko(f.teams.away))}</td>${Array.from({ length: n }, (_, i) => `<td>${cell(x.als, i)}</td>`).join('')}<td><b>${f.goals.away ?? ''}</b></td><td>${ah ?? ''}</td></tr>
      <tr><td><span class="dot" style="background:${HC}"></span>${esc(ko(f.teams.home))}</td>${Array.from({ length: n }, (_, i) => `<td>${cell(x.hls, i)}</td>`).join('')}<td><b>${f.goals.home ?? ''}</b></td><td>${hh ?? ''}</td></tr></tbody></table>
      <p class="sub" style="margin:4px 2px 0">오른쪽 상자: 이번 타석 투구 위치 (초록 볼 · 노랑 스트라이크/파울 · 빨강 인플레이). 그라운드 점: 최근 타구 (채움 = 안타)</p>`;
    feed(st, x.plays.filter(p => p.type?.type === 'play-result' && p.text).slice(-14).reverse().map(p => ({ c: colOf(p.period?.type === 'Bottom' ? 'H' : 'A'), t: (baseKo(p) ? baseKo(p) + ' · ' : '') + p.text, q: `${p.period?.number || ''}회${p.period?.type === 'Bottom' ? '말' : '초'}`, hot: p.scoringPlay })));
  }

  // ───── 축구 ─────
  const pitchSvg = () => `<svg viewBox="0 0 280 180" class="pitch" aria-label="경기장">
    <rect x="1" y="1" width="278" height="178" rx="3" class="fl"/>
    <line x1="140" y1="1" x2="140" y2="179"/><circle cx="140" cy="90" r="22"/>
    <rect x="1" y="44" width="40" height="92"/><rect x="239" y="44" width="40" height="92"/>
    <rect x="1" y="70" width="14" height="40"/><rect x="265" y="70" width="14" height="40"/>
    <g class="xi"></g></svg>`;
  const EVK = { goal: '골', 'own-goal': '자책골', 'penalty---scored': 'PK 골', 'yellow-card': '경고', 'red-card': '퇴장', substitution: '교체', 'penalty---missed': 'PK 실축', 'penalty---saved': 'PK 선방', kickoff: '킥오프', halftime: '전반 종료', 'end-regular-time': '경기 종료', 'start-2nd-half': '후반 시작', 'var-decision': 'VAR', 'shot-on-target': '유효 슈팅', 'shot-off-target': '슈팅', 'shot-blocked': '슈팅 (막힘)', 'corner-kick': '코너킥', foul: '파울', offside: '오프사이드', 'free-kick': '프리킥', save: '선방', 'hand-ball': '핸드볼' };
  const ROW = a => { a = String(a || '').toUpperCase(); if (a === 'G' || a === 'GK') return 0; if (/^(CD|CB|LB|RB|SW|LWB|RWB|D)/.test(a)) return 1; if (/^(DM|CDM)/.test(a)) return 2; if (/^(CM|LM|RM|M)/.test(a)) return 3; if (/^(AM|CAM)/.test(a)) return 4; return 5; };
  const LR = a => { a = String(a || '').toUpperCase(); return /(^L|-L$|^LW)/.test(a) ? 0 : /(^R|-R$|^RW)/.test(a) ? 2 : 1; };
  function lineup(x, side) {
    const r = (x.rosters || []).find(t => t.homeAway === (side === 'H' ? 'home' : 'away'));
    if (!r) return null;
    const xi = (r.roster || []).filter(p => p.starter);
    if (xi.length < 11) return null;
    const rows = new Map();
    xi.forEach(p => { const k = ROW(p.position?.abbreviation); if (!rows.has(k)) rows.set(k, []); rows.get(k).push(p); });
    const ks = [...rows.keys()].sort((a, b) => a - b), depth = ks.length;
    const out = [];
    ks.forEach((k, ri) => {
      const ps = rows.get(k).sort((a, b) => LR(a.position?.abbreviation) - LR(b.position?.abbreviation) || (a.formationPlace || 0) - (b.formationPlace || 0));
      const xr = ri === 0 ? 9 : 9 + ri / (depth - 1) * 104;
      ps.forEach((p, j) => out.push({ p, x: side === 'H' ? xr : 280 - xr, y: side === 'H' ? 180 - (j + 1) / (ps.length + 1) * 180 : (j + 1) / (ps.length + 1) * 180 }));
    });
    return { form: r.formation || '', out, subs: (r.roster || []).filter(p => !p.starter && p.subbedIn) };
  }
  function soc(st, f, x) {
    const stage = st.el.querySelector('.trk-stage');
    if (!stage.firstChild) stage.innerHTML = pitchSvg();
    const svg = stage.querySelector('svg');
    const L = [lineup(x, 'H'), lineup(x, 'A')];
    const short = n => { const s = String(n || '').split(' '); return s.length > 1 ? s.slice(1).join(' ') : s[0]; };
    const badge = p => { const pl = p.plays || []; let g = 0, y = 0, r = 0, so = null; pl.forEach(q => { if (q.scoringPlay && !q.ownGoal) g++; if (q.yellowCard) y++; if (q.redCard) r++; if (q.substitution && p.subbedOut) so = q.clock?.displayValue; }); return { g, y, r, so }; };
    svg.querySelector('.xi').innerHTML = L.map((l, si) => !l ? '' : l.out.map(({ p, x: X, y: Y }) => {
      const b = badge(p), c = si ? AC : HC;
      return `<g transform="translate(${X.toFixed(1)} ${Y.toFixed(1)})" style="opacity:${b.so ? .55 : 1}"><circle r="7.5" style="fill:${c};stroke:#fff;stroke-width:1"/><text y="3" text-anchor="middle" class="jn">${esc(p.jersey || '')}</text>
        <text y="16" text-anchor="middle" class="pn2">${esc(short(p.athlete?.shortName || p.athlete?.displayName))}</text>
        ${b.g ? `<text x="7" y="-5" class="ev">${'⚽'.repeat(Math.min(3, b.g))}</text>` : ''}${b.r ? '<rect x="-11" y="-11" width="5" height="7" rx="1" style="fill:#e5484d"/>' : b.y ? '<rect x="-11" y="-11" width="5" height="7" rx="1" style="fill:#f2c94c"/>' : ''}${b.so ? `<text x="8" y="8" class="ev so">▼${esc(b.so)}</text>` : ''}</g>`;
    }).join('')).join('') || `<text x="140" y="94" text-anchor="middle" class="nolu">선발 명단이 아직 없어요</text>`;
    // 지금 상황: 마지막 주요 이벤트
    const kev = x.kev.filter(k => k.type?.type);
    const lk = kev[kev.length - 1], lkSide = lk ? sideOf(x, lk.team?.id) : null;
    const st2 = x.st?.type || {};
    if (lk) nowLine(st, `<span class="dot" style="background:${colOf(lkSide)}"></span><b>${esc(EVK[lk.type.type] || lk.type.text)}</b> ${esc(lk.shortText || lk.text || '')} <span class="sub">${esc(lk.clock?.displayValue || '')}</span>`, lk.scoringPlay, lk.id);
    else nowLine(st, `<span class="sub">${esc(st2.detail || '')}</span>`, false, '');
    // 타임라인 (골·카드·교체)
    const minOf = k => { const v = parseInt(String(k.clock?.displayValue || '').replace(/'.*/, '')) || Math.round((k.clock?.value || 0) / 60); return v; };
    const cur = Math.max(90, ...kev.map(minOf));
    const icon = k => { const t = k.type.type; return /goal|scored/.test(t) ? '⚽' : t === 'yellow-card' ? '🟨' : t === 'red-card' ? '🟥' : t === 'substitution' ? '⇄' : ''; };
    const tl = kev.filter(k => icon(k)).map(k => { const s = sideOf(x, k.team?.id), left = Math.min(100, minOf(k) / cur * 100); return `<span class="tle ${s === 'H' ? 'up' : 'dn'}" style="left:${left.toFixed(1)}%" title="${esc(k.shortText || '')}">${icon(k)}</span>`; }).join('');
    const nowMin = f.fixture.status.elapsed || (f.fixture.status.short === 'FT' ? cur : 0);
    st.el.querySelector('.trk-wp').innerHTML = `<div class="tl"><div class="tlbar"><div class="tlfill" style="width:${Math.min(100, nowMin / cur * 100).toFixed(1)}%"></div><i style="left:${(45 / cur * 100).toFixed(1)}%"></i></div>${tl}</div><div class="wpax"><span>0'</span><span>45'</span><span>${cur}'</span></div>`;
    // 통계
    const T = x.box.teams || [], th = T.find(t => String(t.team?.id) === x.hid), ta = T.find(t => String(t.team?.id) === x.aid);
    const g = (t, k) => (t?.statistics || []).find(s => s.name === k)?.displayValue;
    const cmp = (lab, k, hi = true) => { const a = g(th, k), b = g(ta, k); if (a == null && b == null) return ''; const na = parseFloat(a), nb = parseFloat(b); return `<div class="sb"><b class="${(hi ? na > nb : na < nb) ? 'bt' : ''}">${esc(a ?? 0)}</b><span>${lab}</span><b class="${(hi ? nb > na : nb < na) ? 'bt' : ''}">${esc(b ?? 0)}</b></div>`; };
    const pa = parseFloat(g(th, 'possessionPct')), pb = parseFloat(g(ta, 'possessionPct'));
    const poss = !isNaN(pa) && !isNaN(pb) ? `<div class="poss"><div style="width:${pa}%;background:${HC}">${Math.round(pa)}%</div><div style="width:${pb}%;background:${AC}">${Math.round(pb)}%</div></div><p class="sub" style="text-align:center;margin:2px 0 6px">점유율</p>` : '';
    const pass = t => { const a = parseFloat(g(t, 'accuratePasses')), b = parseFloat(g(t, 'totalPasses')); return b ? Math.round(a / b * 100) : null; };
    const pp = [pass(th), pass(ta)];
    st.el.querySelector('.trk-extra').innerHTML = `${L[0] || L[1] ? `<p class="sub" style="margin:2px 2px 8px">포메이션 ${esc(L[0]?.form || '-')} vs ${esc(L[1]?.form || '-')} · ▼ = 교체 아웃</p>` : ''}${poss}<div class="sbx">${cmp('슈팅', 'totalShots')}${cmp('유효 슈팅', 'shotsOnTarget')}${cmp('코너킥', 'wonCorners')}${cmp('선방', 'saves')}${cmp('파울', 'foulsCommitted', false)}${cmp('오프사이드', 'offsides', false)}${cmp('경고', 'yellowCards', false)}${cmp('퇴장', 'redCards', false)}
      ${pp[0] != null ? `<div class="sb"><b class="${pp[0] > pp[1] ? 'bt' : ''}">${pp[0]}%</b><span>패스 성공률</span><b class="${pp[1] > pp[0] ? 'bt' : ''}">${pp[1]}%</b></div>` : ''}${cmp('태클', 'totalTackles')}${cmp('가로채기', 'interceptions')}</div>`;
    // 문자중계: 해설(commentary)이 있으면 그걸, 없으면 주요 이벤트
    const com = x.comm.length ? x.comm.slice(-16).reverse().map(c => { const k = c.play || {}; const s = sideOf(x, k.team?.id) || (k.team?.displayName === f.teams.home.name ? 'H' : k.team?.displayName === f.teams.away.name ? 'A' : null); const ty = k.type?.type; return { c: colOf(s), t: (ty && EVK[ty] ? `[${EVK[ty]}] ` : '') + (c.text || ''), q: c.time?.displayValue || '', hot: /goal|scored/.test(ty || '') }; })
      : kev.slice(-16).reverse().map(k => ({ c: colOf(sideOf(x, k.team?.id)), t: `[${EVK[k.type.type] || k.type.text}] ${k.text || k.shortText || ''}`, q: k.clock?.displayValue || '', hot: k.scoringPlay }));
    feed(st, com);
  }

  return { node, drop: fid => nodes.delete(fid) };
})();
