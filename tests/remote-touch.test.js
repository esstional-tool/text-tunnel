// 휴대폰으로 PC 조종 시험 (이슈 #62) — Windows 전용. 먼저 agent\build-agent.cmd 로 빌드하고,
// 서버(REMOTE_AUTH_TIMEOUT_SEC=2)와 Edge(--remote-debugging-port=9333)를 띄운 뒤
//   node tests/remote-touch.test.js http://localhost:8787
// 진짜 에이전트를 --input-sink 모드로 띄워, 실제 입력 대신 받은 입력을 파일에 기록하게 한다 (이 PC 의 마우스·키보드는 움직이지 않는다).
// 보는 쪽은 Edge 를 안드로이드 화면(모바일 UA·터치)으로 열고, CDP 로 탭·길게·끌기·두 손가락 스크롤을 흉내 낸다.
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const B = process.argv[2];
const D = 'http://127.0.0.1:9333';
const EXE = path.join(__dirname, '..', 'agent', 'remote-agent.exe');
const PIN = '482915';
const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36';
const ok = (c, msg) => console.log(c ? 'PASS' : 'FAIL', msg);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const post = (p, body) => fetch(`${B}/api/${p}`, { method: 'POST', body: JSON.stringify(body) }).then(async (r) => ({ ...(await r.json().catch(() => ({}))), status: r.status }));

async function cdp(wsUrl) {
  const ws = new WebSocket(wsUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const wait = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } };
  const call = (method, params = {}) => new Promise((r) => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  return { call, evaluate: async (expr) => (await call('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value, close: () => ws.close() };
}

(async () => {
  if (!fs.existsSync(EXE)) { console.log('FAIL 에이전트가 없어요 (agent\\build-agent.cmd 먼저)'); process.exit(1); }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tt-touch-'));
  const sink = path.join(dir, 'sink.log');
  const lines = () => (fs.existsSync(sink) ? fs.readFileSync(sink, 'utf8').split('\n').filter(Boolean) : []);
  const mark = () => lines().length;
  const since = (n) => lines().slice(n);
  const waitFor = async (fn, ms = 6000) => { for (let i = 0; i < ms / 100; i++) { if (await fn()) return true; await sleep(100); } return false; };
  let agent, tab;
  try {
    // 짝 열쇠 + 에이전트 (PIN·조종 허용·입력 기록)
    const pair = await post('pair/start', {});
    const key = pair.key;
    agent = spawn(EXE, ['--server', B, '--config', dir, '--quiet', '--code', pair.code, '--set-pin', PIN, '--allow-control', '--input-sink', sink], { stdio: 'ignore' });
    await sleep(3500);

    // 휴대폰 화면으로 앱 열기
    const t = await (await fetch(`${D}/json/new?about:blank`, { method: 'PUT' })).json();
    tab = await cdp(t.webSocketDebuggerUrl);
    await tab.call('Page.enable');
    await tab.call('Emulation.setUserAgentOverride', { userAgent: ANDROID_UA });
    await tab.call('Emulation.setDeviceMetricsOverride', { width: 400, height: 820, deviceScaleFactor: 2, mobile: true });
    await tab.call('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await tab.call('Page.navigate', { url: `${B}/` }); await sleep(1500);
    await tab.evaluate(`localStorage.setItem('tt.key', ${JSON.stringify(key)}); localStorage.setItem('tt.device', 'touch-phone'); localStorage.setItem('tt.name', '휴대폰'); 1`);
    await tab.call('Page.reload'); await sleep(2500);
    const q = (js) => tab.evaluate(js);

    // ── 휴대폰 메뉴: PC 원격 연결 → 원격 화면 보기 ──
    ok(await q(`!document.getElementById('mPcMenu').hidden`), '휴대폰 메뉴에 "PC 원격 연결"이 보임');
    await q(`document.getElementById('menuBtn').click(); document.getElementById('mPcMenu').click(); 1`); await sleep(300);
    ok(await q(`!document.getElementById('mRemote').hidden && document.getElementById('mHost').hidden`), '그 안에 "원격 화면 보기"는 있고 "이 PC 원격 허용 켜기"는 없음 (조종당하는 쪽은 PC)');
    await q(`document.getElementById('mRemote').click(); 1`);
    ok(await waitFor(() => q(`!document.getElementById('pinForm').hidden`), 10000), 'PIN 입력 창이 뜸');
    await q(`document.getElementById('pinInput').value = '${PIN}'; document.getElementById('pinForm').requestSubmit(); 1`);
    ok(await waitFor(() => q(`!document.getElementById('remoteCtl').hidden && !document.getElementById('remoteCtl').disabled`), 10000), '화면이 열리고 "조종 켜기" 단추가 휴대폰에도 보임');
    ok(await q(`!document.getElementById('remoteZoom').hidden`), '"확대" 단추가 보임');
    await waitFor(() => q(`document.getElementById('remoteCanvas').width > 16`), 8000);

    // 조종 켜기
    await q(`document.getElementById('remoteCtl').click(); 1`);
    ok(await waitFor(() => q(`!document.getElementById('remoteKeyBar').hidden`)), '조종을 켜면 휴대폰에 "PC 키보드 줄"이 나타남');
    ok(await q(`document.getElementById('remoteCanvas').classList.contains('ctl')`), '조종 중에는 화면이 터치를 직접 받음 (touch-action: none)');

    const rect = await q(`(() => { const r = document.getElementById('remoteCanvas').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()`);
    const at = (fx, fy) => ({ x: Math.round(rect.x + rect.w * fx), y: Math.round(rect.y + rect.h * fy) });
    const touch = (type, pts) => tab.call('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p.x, y: p.y, id: i })) });
    const has = (arr, re) => arr.some((l) => re.test(l));

    // ── 탭 = 왼쪽 클릭 ──
    let n = mark();
    const p1 = at(0.5, 0.5);
    await touch('touchStart', [p1]); await sleep(80); await touch('touchEnd', []);
    ok(await waitFor(() => has(since(n), /^mouse 4 0$/)), '탭 → 왼쪽 버튼 누름·뗌');
    ok(has(since(n), /^mouse 2 0$/) && has(since(n), /^move \d+ \d+$/), '탭 위치로 커서를 옮긴 뒤 누름');

    // ── 길게 누르기 = 오른쪽 클릭 ──
    n = mark();
    await touch('touchStart', [p1]); await sleep(750); await touch('touchEnd', []);
    ok(await waitFor(() => has(since(n), /^mouse 16 0$/)), '길게 누르기 → 오른쪽 버튼 누름·뗌 (8/16)');
    ok(!has(since(n), /^mouse 2 0$/), '길게 누르기 뒤에는 왼쪽 클릭이 따로 나가지 않음');

    // ── 한 손가락 끌기 = 드래그 ──
    n = mark();
    const a = at(0.3, 0.3), b2 = at(0.6, 0.6);
    await touch('touchStart', [a]); await sleep(50);
    for (let i = 1; i <= 6; i++) { await touch('touchMove', [{ x: a.x + ((b2.x - a.x) * i) / 6, y: a.y + ((b2.y - a.y) * i) / 6 }]); await sleep(30); }
    await touch('touchEnd', []);
    ok(await waitFor(() => has(since(n), /^mouse 4 0$/)), '끌기 → 왼쪽 버튼을 누른 채 움직이고 끝에서 뗌');
    const dl = since(n);
    const firstDown = dl.findIndex((l) => l === 'mouse 2 0'), lastUp = dl.lastIndexOf('mouse 4 0');
    ok(firstDown >= 0 && lastUp > firstDown && dl.slice(firstDown, lastUp).filter((l) => l.startsWith('move')).length >= 3, '누름과 뗌 사이에 여러 번 움직임 (드래그)');

    // ── 두 손가락 = 스크롤 ──
    n = mark();
    const s1 = at(0.4, 0.6), s2 = at(0.6, 0.6);
    await touch('touchStart', [s1, s2]); await sleep(40);
    for (let i = 1; i <= 5; i++) { await touch('touchMove', [{ x: s1.x, y: s1.y - i * 20 }, { x: s2.x, y: s2.y - i * 20 }]); await sleep(30); }
    await touch('touchEnd', []);
    ok(await waitFor(() => has(since(n), /^mouse 2048 -?\d+$/)), '두 손가락을 올리면 → 휠 스크롤 (0x0800)');
    ok(!has(since(n), /^mouse 2 0$/), '두 손가락 스크롤 중에는 클릭이 나가지 않음');

    // ── 키보드 줄: 글자(한글) + Enter ──
    n = mark();
    await q(`document.getElementById('pcText').value = '안녕 abc'; document.getElementById('pcTextForm').requestSubmit(); 1`);
    ok(await waitFor(() => has(since(n), /^text 안녕 abc$/)), '글자 입력칸 → 에이전트가 유니코드 글자로 받음 (한글 포함)');
    n = mark();
    await q(`document.querySelector('#remoteKeyBar [data-key="13"]').click(); 1`);
    ok(await waitFor(() => has(since(n), /^key 13 2$/)) && has(since(n), /^key 13 0$/), 'Enter 단추 → Enter 키 누름·뗌');
    n = mark();
    await q(`document.querySelector('#remoteKeyBar [data-key="8"]').click(); 1`);
    ok(await waitFor(() => has(since(n), /^key 8 2$/)), '⌫ 단추 → Backspace 키');

    // ── 조종을 끄면 터치가 나가지 않는다 ──
    await q(`document.getElementById('remoteCtl').click(); 1`);
    ok(await waitFor(() => q(`document.getElementById('remoteKeyBar').hidden`)), '조종을 끄면 키보드 줄이 사라짐');
    await sleep(500);
    n = mark();
    await touch('touchStart', [p1]); await sleep(80); await touch('touchEnd', []);
    await sleep(1200);
    ok(!has(since(n), /^mouse /), '조종을 끈 뒤의 탭은 PC 로 가지 않음');
  } catch (e) { console.log('ERROR', e); }
  try { tab?.close(); } catch {}
  try { agent?.kill(); } catch {}
  process.exit(0);
})();
