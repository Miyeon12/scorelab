// 자동 업데이트: 깃허브 저장소의 web/ 폴더에 새 버전이 올라오면 받아 두었다가 다음에 열 때 적용.
// 앱(APK) 자체가 새로 나오면 알림 띄우고 내려받기 링크를 보여 줌.
window.SL_VER = '3.6.2';
window.SLUpdate = (function () {
  const V = 362, NAME = window.SL_VER;
  const RAW = 'https://raw.githubusercontent.com/Miyeon12/scorelab/main/web/';
  const ls = localStorage, num = k => +(ls.getItem(k) || 0);
  let state = { msg: '', apk: null, ready: null };
  try { ls.setItem('sl_try', '0'); } catch (e) { } // 이 화면이 열렸으니 정상
  const apkNow = () => num('sl_apk') || 9;
  const enabled = () => RAW.indexOf('__' + 'OWNER') < 0;

  async function get(path, json) {
    for (let i = 0; ; i++) { // 잠깐 끊기거나 서버가 바쁘면 두 번까지 다시 시도
      try {
        const r = await fetch(RAW + path + '?t=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) throw new Error(`서버 응답 ${r.status} (${path})`);
        return json ? await r.json() : await r.text();
      } catch (e) {
        if (i >= 2) throw /fetch/i.test(e.message || '') ? new Error('깃허브에 연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.') : e;
        await new Promise(ok => setTimeout(ok, 800 * (i + 1)));
      }
    }
  }
  // 저장 공간이 꽉 찼으면 다시 받을 수 있는 캐시(c:)만 비우고 다시 저장. 예측 기록·내 팀은 건드리지 않음
  function saveWeb(txt) {
    try { ls.setItem('sl_web', txt); return; } catch (e) { }
    Object.keys(ls).filter(k => k.startsWith('c:')).forEach(k => ls.removeItem(k));
    try { ls.setItem('sl_web', txt); } catch (e) { throw new Error('폰의 앱 저장 공간이 부족해요. 설정 → 기록에서 백업한 뒤 예측 기록을 지우면 돼요.'); }
  }
  async function check(manual) {
    if (!enabled()) { state.msg = '업데이트 서버가 아직 설정되지 않았어요.'; return state; }
    if (!navigator.onLine) { state.msg = '오프라인이라 확인하지 못했어요.'; return state; }
    const last = num('sl_chk');
    if (!manual && Date.now() - last < 3 * 3600e3) return state;
    try {
      const m = await get('version.json', true);
      try { ls.setItem('sl_chk', String(Date.now())); } catch (e) { }
      state.apk = m.apk && m.apk.vc > apkNow() ? m.apk : null;
      if (m.v > V && (m.minApk || 0) <= apkNow()) {
        const cur = JSON.parse(ls.getItem('sl_web') || 'null');
        if (!cur || cur.v < m.v) {
          let html = await get(m.entry || 'app.html');
          const files = await Promise.all((m.scripts || []).map(f => get(f).then(t => [f, t])));
          for (const [f, t] of files) {
            const tag = new RegExp('<script src="' + f.replace(/[.]/g, '\\.') + '"></script>');
            if (!tag.test(html)) throw new Error(f + ' 자리를 못 찾음');
            html = html.replace(tag, () => '<script>' + t.replace(/<\/script/gi, '<\\/script') + '\n</script>');
          }
          saveWeb(JSON.stringify({ v: m.v, name: m.name, minApk: m.minApk || 0, html, at: Date.now() }));
        }
        state.ready = { v: m.v, name: m.name, notes: m.notes || '' };
        state.msg = `새 버전 ${m.name} 준비됨`;
      } else state.msg = '최신 버전이에요.';
    } catch (e) { state.msg = '업데이트 확인 실패: ' + (e.message || e); }
    show();
    return state;
  }
  function bar(html) {
    let b = document.getElementById('updbar');
    if (!b) { b = document.createElement('div'); b.id = 'updbar'; document.body.appendChild(b); }
    b.innerHTML = html; return b;
  }
  function show() {
    if (state.apk && ls.getItem('sl_apk_skip') !== String(state.apk.vc)) {
      const b = bar(`<div><b>새 앱 ${state.apk.name || ''}</b><span>${state.apk.notes || '앱을 새로 설치해야 하는 업데이트예요.'}</span></div><a class="go" href="${state.apk.url}">내려받기</a><button class="x" aria-label="닫기">✕</button>`);
      b.querySelector('.x').onclick = () => { ls.setItem('sl_apk_skip', String(state.apk.vc)); b.remove(); };
    } else if (state.ready && ls.getItem('sl_web_skip') !== String(state.ready.v)) {
      const b = bar(`<div><b>업데이트 ${state.ready.name} 준비됨</b><span>${state.ready.notes || '눌러서 바로 적용해요.'}</span></div><button class="go">적용</button><button class="x" aria-label="닫기">✕</button>`);
      b.querySelector('.go').onclick = () => location.replace('index.html');
      b.querySelector('.x').onclick = () => { ls.setItem('sl_web_skip', String(state.ready.v)); b.remove(); };
    }
  }
  function status(el) {
    if (!el) return;
    const web = JSON.parse(ls.getItem('sl_web') || 'null');
    const src = web && web.v === V ? '업데이트로 받은 화면' : '앱에 들어 있는 화면';
    const paint = () => { el.innerHTML = `<div class="fl"><span>화면</span><b>${src}</b></div><div class="fl"><span>앱(APK)</span><b>빌드 ${apkNow()}</b></div><p class="sub">${state.msg || ''}</p><div class="row"><button class="btn" id="updchk">지금 확인</button>${web && web.v === V ? '<button class="btn ghost" id="updrst">기본 화면으로</button>' : ''}</div>`;
      el.querySelector('#updchk').onclick = async () => { el.querySelector('#updchk').textContent = '확인 중…'; await check(true); paint(); };
      const r = el.querySelector('#updrst'); if (r) r.onclick = () => { ls.removeItem('sl_web'); location.replace('index.html'); };
    };
    paint();
  }
  setTimeout(() => check(false), 4000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(false); });
  return { check, status, V };
})();
