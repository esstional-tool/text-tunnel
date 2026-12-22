# 휴대폰으로 PC 조종 (이슈 #62)
> 이슈 #62 (#44 포함) · 한 줄 요약: 휴대폰 터치를 PC 마우스·키보드 입력으로 바꿔 보내고, PC 에이전트는 글자를 유니코드로 바로 입력한다.

## 어떤 문제였나
휴대폰 메뉴에는 PC 원격 연결이 숨겨져 있어서 휴대폰으로는 PC 를 볼 수도, 조종할 수도 없었다. PC 쪽은 마우스·키 코드만 받아서 휴대폰 키보드로 한글을 칠 수 없었다.

## 새로 쓴 기술
### 1. 터치 이벤트로 마우스 흉내 내기
- **개념**: `touchstart/touchmove/touchend` 로 손가락 수·움직인 거리·누른 시간을 보고 클릭·우클릭·드래그·스크롤로 나눈다.
- **이 코드에서는**: `public/remote.js` 의 `wireInput` — 10px 넘게 움직이면 드래그, 움직이지 않고 0.5초면 우클릭, 그냥 떼면 클릭, 두 손가락이면 휠.
- **주의할 점**: `preventDefault` 를 하려면 리스너를 `{ passive: false }` 로 달아야 한다. 안 그러면 브라우저가 화면을 스크롤·확대하고, 터치 뒤에 가짜 마우스 이벤트도 한 번 더 온다.

### 2. touch-action
- 조종 중에만 캔버스에 `touch-action: none` 을 걸어 브라우저 기본 손동작(두 손가락 확대·스크롤)을 끈다. 조종을 끄면 다시 평소처럼 볼 수 있다.

### 3. Screen Wake Lock
- `navigator.wakeLock.request('screen')` 으로 보는 동안 휴대폰 화면이 꺼지지 않게 한다. 다른 앱에 갔다 오면 풀리므로 `visibilitychange` 에서 다시 요청한다.

### 4. SendInput KEYEVENTF_UNICODE (PC 에이전트, C#)
- **개념**: 키 코드 대신 글자 코드(UTF-16)를 `wScan` 에 넣고 `KEYEVENTF_UNICODE` 를 주면, 입력기(IME) 없이 그 글자가 바로 들어간다.
- **이 코드에서는**: `agent/Program.cs` 의 `Input.Text` — 글자마다 누름·뗌 두 개의 INPUT. 줄바꿈은 Enter 키로.
- **주의할 점**: INPUT 구조체는 마우스·키보드 공용체라 64비트에서 크기를 맞추려면 MOUSEINPUT 도 함께 선언해야 한다. C# 5 라 문자열 보간·`?.` 를 쓰지 않는다.

## 어떻게 시험했나
`tests/remote-touch.test.js` (20): 진짜 에이전트를 `--input-sink` 로 띄워 입력을 파일에 기록하게 하고, Edge 를 안드로이드 화면으로 열어 CDP `Input.dispatchTouchEvent` 로 탭·길게·끌기·두 손가락을 흉내 냈다.
- 실제 SendInput 유니코드 입력(화면에 글자가 찍히는지)은 이 환경에서 확인하지 못했다 — 기록 모드는 SendInput 을 부르지 않는다.

## 스스로 확인 (답은 접어 두기)
<details><summary>길게 누른 뒤 손가락을 떼면 왜 왼쪽 클릭이 따로 나가지 않나?</summary>길게 누르는 순간 이미 우클릭을 보냈다(T.long). 떼는 시점에는 그 표시를 보고 아무것도 보내지 않는다.</details>
