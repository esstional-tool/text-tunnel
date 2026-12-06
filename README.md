# Text Tunnel (text-tunnel)

> 내 PC와 휴대폰을 한 번 짝지어 두면, 앱만 열어 **대화·사진·동영상·파일**을 주고받고 **다른 PC 화면도 보고 조종**하는 개인용 메신저. 대화는 어디에도 저장되지 않는다.

![Text Tunnel 화면 미리보기](docs/screenshots/overview.png)

## 프로젝트 정보

| 항목 | 내용 |
|---|---|
| 목적 | 내 PC ↔ 내 휴대폰 사이 텍스트·사진·동영상·파일 전달, 내 다른 PC 화면 보기·조종 |
| 성격 | **개인 프로젝트 · 비영리** — 광고·결제·외부 공개 서비스 없음, 공부를 겸해 만듦 (작업마다 [학습 노트](docs/learn/README.md)) |
| 사용자 | 본인 1명 — 메신저는 PC·휴대폰 **최대 2대**, 원격은 같은 짝 열쇠를 가진 PC 에이전트 |
| 지키는 원칙 | **DB·외부 저장소·SaaS 없음** · 서버에 기록 없음(메모리에만, 짧게) · **의존성 0**(예외: HEIC 사진 변환용 `heic-convert` 하나, 이슈 #59 · Node 내장 모듈만) · QR 짝 맺기 |
| 만든 날짜 | **2026-10-20** (저장소 생성) · 개발 시작 2026-10-14 |
| 상태 | 사용 중 · 메신저 + 흔적 지우기 확장 + 원격 화면 보기·조종(1~4단계) + 파일 공유 + 토스·카카오톡풍 UI 까지 병합 완료 |

## 배포 환경

| 구분 | 내용 |
|---|---|
| 서비스 주소 | https://text-tunnel.onrender.com |
| 호스팅 | **Render** — Web Service · Instance **Free** · 지역 Singapore(권장 설정으로 생성) · Runtime Node · Build Command 없음 · Start `node server.js` |
| 배포 방식 | **`main` 에 병합하면 자동 재배포**(약 20초). 무료 플랜은 15분 동안 접속이 없으면 잠들고 다음 접속에 30초~1분 걸려 깨어남 → 앱에 "서버 깨우는 중" 화면 |
| 서버 | Node.js 내장 `http` 사용 (SSE + POST) — 의존성 0 (HEIC 변환용 `heic-convert` 하나만 예외) · `engines.node >= 20` · 개발은 Node 24 |
| 저장소 | **DB 없음.** 메시지·파일은 서버 **메모리**에만(파일 10분 만료, 전체 300MB, 파일 하나 100MB). 브라우저에는 짝 열쇠만 저장 |
| 환경 변수 | **Render 에는 따로 설정한 것이 없다** (`PORT` 는 Render 가 자동으로 넣음). 선택값은 아래 [실행](#실행) 표 |
| 앱 형태 | PWA(홈 화면 설치, 휴대폰·PC) · 크롬/엣지 확장(방문 기록 지우기, 수동 설치) · 원격 에이전트(C# 5, Windows 내장 `csc.exe` 로 빌드, 앱에서 zip 으로 받기) |
| 소스 관리 | GitHub **공개(Public)** 저장소 `esstional-tool/text-tunnel` (2026-10-23 비공개에서 전환 — 공개 전에 비밀값·회사 정보가 없는지 이력 전체를 검사함) · 기본 브랜치 `main` · 이슈 → 브랜치 → PR → 확정 후 병합 |
| 개발 환경 | Windows 11 · Node.js 24 · Edge(헤드리스, 원격 디버깅으로 브라우저 시험) · GitHub CLI |
| 자동 시험 | 서버·에이전트·브라우저 시험 약 360항목 (`tests/`, 아래 [시험](#시험)) |

### 사용 계정

| 서비스 | 계정 / 식별자 |
|---|---|
| GitHub | 조직 `esstional-tool` · 로그인 계정 `PlusUltraCode` (이 PC 의 GitHub CLI 에 영구 로그인) |
| Render | 서비스 이름 `text-tunnel` · **GitHub 로그인으로 가입하는 방식**으로 안내해 만듦 · ⚠ **Render 계정의 이메일·워크스페이스 이름은 기록에 남아 있지 않다** → Render 대시보드 → Account Settings 에서 확인해 이 칸에 적을 것 |
| 앱 시험 | 이 문서의 스크린샷은 **데모 화면(`#demo-…`)과 합성 화면(`--fake-screen`)** 으로 찍은 개발용 데이터이며 실제 대화·화면이 아님 |

## 화면

### 휴대폰 · PC 앱

<table>
  <tr>
    <td align="center" valign="top"><img src="docs/screenshots/01-welcome.png" width="210"><br><b>시작</b><br>짝 맺기 방법 고르기</td>
    <td align="center" valign="top"><img src="docs/screenshots/02-qr.png" width="210"><br><b>QR 연결</b><br>PC 가 QR, 휴대폰이 찍기 · 6자리 코드</td>
    <td align="center" valign="top"><img src="docs/screenshots/03-chat.png" width="210"><br><b>대화</b><br>카카오톡풍: 하늘색 배경, 노란 내 말풍선</td>
  </tr>
  <tr>
    <td align="center" valign="top"><img src="docs/screenshots/04-attach-preview.png" width="210"><br><b>보내기 전 미리보기</b><br>사진·파일을 한 번에 고르고 보내기</td>
    <td align="center" valign="top"><img src="docs/screenshots/05-menu.png" width="210"><br><b>메뉴</b><br>새 기기 연결 · 원격 · 흔적 지우기</td>
    <td align="center" valign="top"><img src="docs/screenshots/06-share.png" width="210"><br><b>다른 앱으로 공유</b><br>받은 파일을 카카오톡 등으로 (공유 버튼)</td>
  </tr>
  <tr>
    <td align="center" valign="top"><img src="docs/screenshots/07-chat-dark.png" width="210"><br><b>다크 모드</b><br>시스템 설정을 따라 자동</td>
    <td></td><td></td>
  </tr>
</table>

### 원격 화면 보기·조종 (PC)

<table>
  <tr>
    <td align="center" valign="top"><img src="docs/screenshots/08-host-setup.png" width="380"><br><b>이 PC 원격 허용 켜기</b><br>에이전트 받기 · 연결 코드 · 트레이 설정 안내</td>
    <td align="center" valign="top"><img src="docs/screenshots/09-host-running.png" width="380"><br><b>에이전트가 켜지면</b><br>상태가 실시간으로 "켜져 있어요"</td>
  </tr>
  <tr>
    <td align="center" valign="top"><img src="docs/screenshots/10-remote-pin.png" width="380"><br><b>접속 PIN</b><br>원격 PC 주인이 정한 PIN 을 입력해야 보임</td>
    <td align="center" valign="top"><img src="docs/screenshots/11-remote-view.png" width="380"><br><b>원격 화면</b><br>바뀐 부분만 전송 · 화질 자동 조절 · 속도 표시</td>
  </tr>
  <tr>
    <td align="center" valign="top"><img src="docs/screenshots/12-remote-control.png" width="380"><br><b>조종 켜기</b><br>마우스·키보드 (원격 PC 주인이 허용해야 함)</td>
    <td></td>
  </tr>
</table>

| 문서 | 인쇄용 | 내용 |
|---|---|---|
| [docs/WORKLOG.md](docs/WORKLOG.md) | [PDF](docs/pdf/WORKLOG.pdf) | 작업 내역 · 결정 이유 · 시험 기록 · 겪은 문제 |
| [docs/TECH.md](docs/TECH.md) | — | **사용 기술 한눈에 보기** (기술별 쓰임새·파일·학습 노트, 기능별 지도) |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | [PDF](docs/pdf/ARCHITECTURE.pdf) | 아키텍처 공부 노트 (개념 · 왜 그렇게 · 다른 선택지) |
| [docs/FLOWS.md](docs/FLOWS.md) | [PDF](docs/pdf/FLOWS.pdf) | 흐름별 상세 해설 (API 명세 · 짝 맺기 · 업로드 · 확장 연결 단계별 · 펼쳐 보는 실제 코드) |
| [docs/STUDY.md](docs/STUDY.md) | [PDF](docs/pdf/STUDY.pdf) | 다음 단계 공부 로드맵 (7단계 + 곁가지, 이 코드로 하는 실습 과제·참고 자료) |
| 이 README | [PDF](docs/pdf/README.pdf) | 기능 목록 |
| [docs/learn/](docs/learn/README.md) | — | **학습 노트**: 작업(이슈)마다 새로 쓴 기술 정리 · 실제 코드 · 스스로 확인 질문 |

GitHub 파일 화면은 인쇄(Ctrl+P)하면 본문이 비어 나온다. 인쇄·보관은 PDF 를 쓴다(코드 펼치기가 모두 열린 상태). 문서를 고친 뒤 PDF 다시 만들기: `node scripts/docs-pdf.js` (gh 로그인 + Edge 필요, 중간 파일은 임시 폴더에서 지워짐).

---

## 기능

### 1. 연결
- **QR 짝 맺기** — PC에서 "QR 띄우기" → 휴대폰 기본 카메라로 찍으면 연결. QR이 안 되면 **6자리 코드** 입력 (5분·1회용)
- **자동 연결** — 한 번 짝 맺으면 다음부터는 앱만 열면 바로 연결
- **둘만** — 내 PC + 내 휴대폰, 최대 2대 (3번째 기기는 못 들어옴)
- **다시 연결** — 상대를 기다리는 화면에 QR이 항상 떠 있어서 연결이 풀린 기기는 다시 찍기만 하면 됨
- **상태 표시** — 상단에 "연결됨" / "상대 기기를 기다리는 중"
- 아이폰은 사파리와 홈 화면 앱의 저장 공간이 달라서, 홈 화면 앱을 처음 열 때 코드를 한 번 입력

### 2. 메시지
- **텍스트** — 말풍선 누르면 복사, 링크는 눌러서 바로 열기
- **카톡식 말풍선** — 같은 사람·같은 분 메시지는 묶이고 시간은 옆에
- **PC 입력** — Enter 보내기, Shift+Enter 줄바꿈
- **안 읽은 메시지** — 다른 탭을 보고 있으면 탭 제목에 숫자
- **놓친 메시지 다시 받기** — 화면이 꺼졌거나 앱을 닫아 둔 사이 온 메시지·사진·대화 지우기를 **2분 안에** 다시 열면 빠짐없이·순서대로·한 번씩 받음

### 3. 사진·동영상·파일
- **+ 버튼** — 📷 앨범(갤러리) / 카메라(휴대폰) / 파일
- **보내기 전 미리보기** — 고른 것 확인·✕로 빼기
- **화질** — 기본 일반 화질(긴 변 2048px로 줄여 빠르게), "원본 화질" 켜면 그대로
- **앨범** — 여러 장은 바둑판 말풍선 하나로 묶이고 "모두 저장"
- **크게 보기** — 사진 누르면 전체 화면, 옆으로 넘기기·저장
- **PC** — 끌어다 놓기, Ctrl+V 캡처 붙여 넣기
- **안드로이드** — 갤러리에서 "공유 → Tunnel"로 바로 보내기 (설치한 앱)
- **사진은 모두 JPG 로** (이슈 #57): 보내기 전에 브라우저에서 JPG 로 바꾼다 (PNG·WebP·GIF 등 전부, 투명 배경은 흰색, 긴 변 2048px 이하. "원본 화질"을 켜면 크기는 그대로). 안드로이드 크롬이 읽지 못하는 HEIC 사진은 보낼 수 없고, 카메라 설정을 JPEG 로 바꾸라고 안내한다
- **크기** — 파일 하나 100MB까지, 종류 무관 (8MB 조각으로 나눠 올림)
- **PC 에 바로 저장 (큰 파일, 이슈 #55)** — 휴대폰 보내기 트레이의 **PC에 바로 저장** 을 켜면, 파일을 서버 메모리에 쌓지 않고 조각을 받는 대로 PC 로 넘겨 PC 디스크에 바로 쓴다. 한도는 서버 메모리가 아니라 `STREAM_MAX_MB`(기본 1024MB)와 PC 디스크 공간. PC 쪽은 "파일 받기" → 저장 위치 선택. 보내는 동안 두 기기 모두 켜져 있어야 하고, 끊기면 처음부터 다시 보낸다 (이어 받기는 아직 없음). 저장 위치를 고를 수 있는 브라우저(Edge·Chrome 데스크톱)에서만 받을 수 있다
- **끊겨도 이어서** — 업로드 중 연결이 끊기거나 서버가 재시작되면 자동으로 최대 5번 다시 시도하고, 받은 데까지 건너뛰어 이어서 올림 (같은 사진이 두 번 가지 않음)

- **고른 사진은 바로 붙잡아 둠 (이슈 #40)**: 안드로이드는 고른 사진을 임시 참조로 줘서, 미리보기에 올려 두고 기다리는 사이 카메라가 아직 저장 중이거나 구글 포토처럼 클라우드에만 있거나 지워지면 "이미지를 찾을 수 없습니다"처럼 읽지 못했다. 이제 고르는 순간 사진 내용을 메모리로 복사하고(30MB 이하), 읽을 수 없는 파일은 바로 포기하지 않고 **0.6·1.2·2초 간격으로 다시 읽어 본다**(카메라가 저장 중이거나 클라우드에서 내려받는 중인 사진은 잠깐 뒤 읽히는 경우가 많다, 이슈 #42). 그래도 안 되는 것만 알리고 뺀다. 보내는 중 읽기 실패는 5번 다시 시도하지 않고 "파일을 읽을 수 없어요 · 다시 골라 주세요"로 바로 알린다

### 4. 기록 안 남기기 (앱 기본)
- 대화는 어디에도 저장 안 됨 (새로고침·창 닫기 시 사라짐)
- 사진·파일은 서버 메모리에 10분만 있다가 자동 삭제
- 놓친 메시지용 보관도 서버 메모리에 2분만 (대화 지우기·둘 다 나가면 즉시 삭제)
- 둘 다 앱을 닫으면 방·파일 즉시 사라짐 (연결만 끊긴 경우 30초 기다림)
- **🗑 휴지통** (헤더) — 누르는 즉시 양쪽 화면 대화 + 서버 파일 삭제
- 사진·동영상은 브라우저 캐시에도 안 남음 (`Cache-Control: no-store`)
- 서버 로그에 방·코드·열쇠·대화를 남기지 않음

### 5. 흔적 지우기 확장 프로그램 (PC 크롬·엣지, 현재 1.2.0)
웹사이트는 보안상 브라우저 방문 기록을 지울 수 없어서 `extension/` 의 확장 프로그램이 대신 지운다.
- **자동 삭제** — 앱을 열거나 "text tunnel"을 검색하는 즉시 그 기록 삭제 (끌 수 있음)
- **지금 지우기** — 방문 기록 + 관련 검색 기록(구글·빙·네이버·다음) + 다운로드 목록 + 캐시
- **완전 정리 단축키** (기본 Ctrl+Shift+9) — 양쪽 대화·서버 파일 삭제 → 연결 정보·사이트 데이터 삭제 → 앱 창 닫기. 다시 쓰려면 QR 재연결
  - 앱 창이 앞에 있으면 앱이 직접 키를 받아 항상 동작. 앱이 뒤에 있을 때 안 되면 다른 프로그램이 같은 키를 쓰는 것 → `edge://extensions/shortcuts` 에서 Ctrl+Shift+8 처럼 다른 숫자로
- 다른 사이트 기록·다른 검색·연결 열쇠(지금 지우기의 경우)는 건드리지 않음
- **설치**: 앱 메뉴 → 방문 기록 지우기 → zip 받기 → 압축 풀기 → `edge://extensions`(또는 `chrome://extensions`) → 개발자 모드 → 압축 풀린 폴더 로드. **앱을 설치한 브라우저에 설치**해야 함
- **자동 업데이트 안 됨** — 새 버전이 나오면 앱 화면에 안내. zip 다시 받아 기존 폴더에 덮어쓰고 확장 페이지에서 새로고침

### 6. 원격 화면 보기·조종 (이슈 #17 보기, #21 PIN, #23 조종)
내 노트북 화면을 다른 내 PC 브라우저에서 보고, 허용하면 마우스·키보드로 조종한다.
- **앱에서 켜는 길 (이슈 #30)**: 앱 메뉴(PC) → **이 PC 원격 허용 켜기 (에이전트)** — 에이전트가 켜져 있는지 **실시간 상태** 표시 · ① **에이전트 받기**(서버가 `/text-tunnel-agent.zip` 제공: 소스 + 빌드·실행 스크립트 + 안내, 서버 주소가 실행 명령에 자동으로 들어감) · ② **연결 코드 만들기**(실행 명령 `.\run-agent.cmd --code 123456` 을 복사, 5분·한 번) · ③ 트레이 설정 안내. 브라우저는 다른 프로그램의 마우스·키보드를 대신 눌러 줄 수 없어 에이전트 프로그램은 필요하다
- **Windows 시작 시 자동 실행**: 트레이 메뉴 체크 (또는 `--autostart on|off`) — 시작 프로그램(HKCU Run)에 등록/삭제, 관리자 권한 불필요
- **노트북에서 에이전트 실행** (직접 빌드하는 방법): `agent\build-agent.cmd` 로 빌드 (Windows 에 내장된 컴파일러라 설치 불필요, `agentemote-agent.exe` 생성) → 처음 한 번 `remote-agent.exe --code ABC123` (메신저 메뉴 → 새 기기 연결 의 코드, 같은 짝 열쇠를 받음) → 그다음부터는 `remote-agent.exe` 만. 시계 옆 트레이 아이콘에서 ON/OFF·종료
- **접속 PIN (이슈 #21) — 조종당하는 PC 의 주인이 정한다**: 트레이 아이콘 메뉴 → **접속 PIN 설정…** (또는 `remote-agent.exe --set-pin 123456`, 6~12자리 숫자). **PIN 을 정하기 전에는 아무도 화면을 볼 수 없다.** PIN 은 에이전트 PC 에만 해시(PBKDF2)로 저장되고, 맞는지도 **서버가 아니라 에이전트가** 확인한다 (서버·보는 쪽은 PIN 을 저장하지 않음)
- **보는 PC**: 메신저 메뉴 → **원격 화면 보기** → PIN 입력 → 초당 프레임·한 장 크기·KB/s 가 함께 표시됨
- **안전장치**: 보는 동안 노트북 화면 맨 위에 **빨간 "원격 접속 중" 띠**가 항상 떠 있고(1초마다 다시 맨 위로 — 다른 창이 덮어도 복구) · 누가 보기 시작하는 순간 **토스트 알림 + 소리**, 끝나면 토스트 (`--quiet` 로 끌 수 있음). **알림은 조종당하는 PC 에서만 나오고 보는 쪽에는 없음** · 보는 사람이 없으면 화면을 찍지도 보내지도 않음 · 트레이에서 언제든 OFF · 같은 짝 열쇠를 가진 기기만 볼 수 있음
- **조종 (이슈 #23) — 보기와 별개의 허용**: 기본은 **꺼짐(보기만)**. 조종당하는 PC 의 주인이 트레이 메뉴 **원격 조종 허용** (또는 `--allow-control`, 설정은 `control.on` 파일로 저장)을 켜야 하고, 보는 사람이 화면 위 **조종 켜기** 단추를 눌러야 입력이 간다. 조종 중에는 띠가 **"원격 조종 중"**(자주색)으로 바뀌고 캔버스에 테두리가 생긴다
- **즉시 중지**: **Ctrl+Alt+F12**(어느 창이 앞에 있든) · 트레이 "조종 즉시 중지" · 설정 폴더에 `panic.now` 파일 만들기 → 조종 허용이 꺼지고, 눌려 있던 키·마우스 버튼도 모두 뗌. 다시 쓰려면 주인이 허용을 다시 켜야 함
- 입력은 **PIN 을 통과한 보는 사람**의 것만 (서버가 막고, 에이전트가 자기가 확인해 준 사람인지 다시 확인). 마우스 좌표는 화면 비율(0~1)이라 해상도·배율이 달라도 맞음. 키 입력 내용은 서버도 에이전트도 **저장·기록하지 않음**
- Ctrl+Alt+Del·잠금 화면·관리자 권한 창(UAC)은 Windows 가 막아 조종 불가. 브라우저가 가로채는 키(Ctrl+W, F5 일부 등)는 전달되지 않을 수 있음
- **폰 앱 두 종류 (이슈 #50)**: 갤럭시에서 접근성 권한이 있는 앱이 Play 프로텍트에 막혀서, 기본으로 받는 앱을 **보기 전용**(`text-tunnel-phone-view.apk`, 접근성 선언 없음 → 설치가 막히지 않음)으로 바꿨다. 터치·글자 입력까지 하려면 연결 화면의 **조종 포함 앱**(`text-tunnel-phone.apk`)을 받는다(Play 프로텍트가 막으면 앱 검사를 잠깐 끄고 설치). 두 앱은 따로 설치된다.
- **휴대폰 원격 연결하기 — 버튼 하나로 폰 앱 받기·열기 (이슈 #48)**: 폰의 앱 메뉴 → *휴대폰 원격 연결하기* 를 누르면, 폰에 앱이 **이미 있으면 바로 열려 자동으로 짝을 맺고**, **없으면 APK(`/download/text-tunnel-phone.apk`)가 자동으로 내려받아진다**(받은 뒤 설치하고 버튼을 한 번 더). 안드로이드 인텐트 링크 하나(`intent://…;S.browser_fallback_url=<APK>`)로 크롬이 설치 여부를 판단한다. 앱에서 PIN(처음 한 번)과 화면 공유 허용만 하면 컴퓨터의 *원격 화면 보기* 에서 그 폰을 볼 수 있다. 화면에는 "폰이 연결됐어요" 상태가 실시간으로 뜬다. APK 는 저장소의 `public/download/` 에 서명해서 둔다(`androiduild-release.cmd`). 아이폰은 지원하지 않는다.
- **폰 원격 조종 — 컴퓨터로 휴대폰 화면 보기·조종 (이슈 #46, 안드로이드)**: 폰에 설치하는 작은 앱(`android/`, 자세한 사용법은 [android/README.md](android/README.md))이 PC 에이전트와 **같은 프로토콜**로 서버에 입장한다. PC 의 *원격 화면 보기* 가 그대로 쓰이고, 에이전트가 폰이면 **폰 도구줄**(뒤로·홈·최근·알림·글자 보내기)이 나타난다. 마우스 클릭=탭(0.5초 넘게=길게), 드래그=스와이프, 휠=스크롤, 오른쪽 버튼=뒤로, 가운데=홈, 키보드 글자=입력칸(한글은 글자 보내기 칸). 화면 캡처는 MediaProjection, 터치 주입은 접근성 서비스. 안전장치: 화면 공유 중 **알림이 항상 떠 있고 중지·조종 끄기 단추**, **PIN 은 폰 주인이 정하고 폰이 직접 확인**, **조종은 별도 허용(기본 꺼짐)**. 웹(PWA)만으로는 안드로이드 브라우저가 화면 공유·입력 주입을 못 해서 앱이 필요하고, 아이폰은 OS 가 허용하지 않는다
- **무차별 대입 방어**: 에이전트에서 5번 틀리면 10분간 잠금 · 서버도 보는 기기당 5번, 열쇠당 10분에 10번으로 막음 (`REMOTE_AUTH_TIMEOUT_SEC` 로 확인 대기 시간 조절, 기본 8초)
- **접속 기록**: 에이전트 옆 `access.log` 에 접속 시작/끝·PIN 실패를 남김 (PIN·열쇠·화면 내용은 기록 안 함)
- **바뀐 부분만 전송 (이슈 #24)**: 에이전트가 화면을 64x64 칸으로 나눠 이전 화면과 비교하고, **바뀐 칸만 조각**으로 보낸다 (바뀐 게 없으면 아무것도 안 보냄 · 면적이 60% 이상 바뀌거나 10초마다·처음·서버 요청 시에는 전체 화면). 보는 화면은 조각을 캔버스에 덧그린다. 속도 표시에 갱신 횟수·평균 크기·조각 수가 나온다. (합성 화면 시험에서 초당 약 150KB → 약 6KB)
- **화질·속도 자동 조절 (이슈 #25)**: 에이전트가 올리는 데 걸린 시간(이동평균)과 서버의 "보는 사람이 못 따라옴(slow)" 신호를 보고 **JPEG 품질(25~92)과 보내는 간격(100~600ms)을 스스로 내리고 올린다.** 조각마다 **JPEG 와 PNG 중 더 작은 것**을 보낸다 (글자·UI 같은 단순한 영역은 PNG 가 수십 배 작고 선명, 사진·잡음은 JPEG). 화면 위 선택칸에서 **자동 / 화질 우선 / 속도 우선**을 고를 수 있고(속도 우선은 가로 960px), 최종 범위는 에이전트가 정한다. 아래 줄에 현재 화질·전송 시간·PNG/JPEG 조각 수가 보인다
- **기록**: 화면은 서버 메모리에 **키 프레임 1장 + 그 뒤 조각들만** 짧게 들고(조각이 많이 쌓이면 새 키 프레임으로 교체, 상한 6MB) 디스크에는 저장하지 않음 (보는 사람이 없으면 받지도 않음)
- 서버 코드는 `remote/server.js` (`/api/remote/*`), 보는 화면은 `public/remote.js`, 에이전트(C#)는 `agent/` — 메신저와 분리된 모듈

### 7. 앱 메뉴 (⋯)
새 기기 연결(QR·코드) · 대화 지우기 · **PC 원격 연결**(이 PC 원격 허용 켜기 · 원격 화면 보기 — PC 에서만) · **휴대폰 원격 연결하기** · 방문 기록 지우기(PC) · 앱으로 설치 · 이 기기 이름 바꾸기 · 연결 해제

### 8. 기타
- **받은 파일 공유하기 (이슈 #35)**: 받은 PDF·동영상(말풍선의 공유 버튼)·사진(크게 보기의 공유 버튼, 앨범은 아래 줄 "공유" = 그 말풍선의 사진 전부)을 누르면 **기기의 공유창**이 떠서 카카오톡·문자·메일 등 설치된 앱을 고를 수 있다. 브라우저 기본 기능(Web Share API)이라 카카오 SDK·앱 키·외부 스크립트·서버 변경이 없고, 앱은 외부로 아무것도 보내지 않는다(사용자가 고른 앱으로만). 파일 공유를 지원하지 않는 기기·형식이면 버튼이 숨겨진다. 큰 파일을 받는 사이 브라우저의 "사용자 동작" 허용이 만료되면 "한 번 더 눌러 주세요"가 나오고 두 번째 누름은 즉시 공유. 공유하려고 받아 둔 파일 사본은 기기 메모리에만 있고 대화를 지우면 같이 비워진다
- **디자인 (이슈 #33)**: 화면·버튼·메뉴는 토스처럼(굵은 큰 제목, 회색 바탕+흰 카드, 파랑 강조, 둥근 큰 버튼, 바텀시트), 대화는 카카오톡처럼(하늘색 배경, 내 말풍선 노랑, 상대 흰색, 시간은 말풍선 옆). 색은 모두 `public/style.css` 맨 위 토큰 — 라이트/다크(시스템·수동)가 같은 토큰을 다시 정의
- 휴대폰·PC 같은 화면, 다크 모드 자동
- 홈 화면·바탕화면 아이콘으로 설치 (PWA). 작업 표시줄 아이콘이 싫으면 `edge://apps` 에서 '창으로 열기' 끄기
- 서버를 업데이트하면 앱을 다시 열 때 자동 적용 (확장만 수동)
- 무료 서버가 잠들어 있으면 "서버 깨우는 중" (최대 1분)

---

## 실행

```
node server.js          # http://localhost:8787
```

Windows 에서는 `start.cmd` 더블클릭. 화면만 보려면 `http://localhost:8787/#demo` (서버 연결 없이 예시 대화, `#demo-tray` `#demo-qr` `#demo-ext` 등 장면 지정 가능).

| 환경변수 | 기본값 | 뜻 |
|---|---|---|
| `PORT` | 8787 | 포트 (Render 는 자동 지정) |
| `MAX_MB` | 100 | 파일 하나 최대 크기 |
| `MEM_MB` | 300 | 서버가 들고 있는 파일 전체 최대 크기 (PC 에 바로 저장 기능은 여기 포함되지 않음) |
| `STREAM_MAX_MB` | 1024 | PC 에 바로 저장으로 보낼 수 있는 파일 최대 크기 (서버 메모리와 무관, 이슈 #55) |
| `MAX_ROOMS` | 50 | 동시에 열려 있을 수 있는 연결 수 |
| `STALE_SEC` | 90 | 살아 있음 신호가 이만큼 없으면 꽉 찬 방에서 자리를 내줌 |
| `REPLAY_SEC` | 120 | 끊겼다 다시 연결한 기기에 다시 보내 줄 최근 메시지 보관 시간 (메모리) |

## 시험

```
node tests/pair.test.js http://localhost:8787                   # 짝 맺기 16항목 (⚠ 마지막 항목이 IP 를 10분간 차단 — 에이전트 시험보다 **나중에**, 또는 그 사이 서버 재시작)
node tests/upload.test.js http://localhost:8787                 # 업로드 이어 올리기 9항목
node tests/stream.test.js http://localhost:8787                 # PC 에 바로 저장: 조각 중계·밀림·취소·끊김 20항목 (STREAM_TEST_MB=60 + MEM_MB=10 이면 메모리 한도를 넘는 파일 시험)
node tests/stream-ui.test.js http://localhost:8787              # PC 에 바로 저장 화면 (Edge 필요) 13항목
SKIP_RL=1 node tests/pair.test.js https://text-tunnel.onrender.com  # 실제 서버 (IP 차단 시험 제외)
STALE_SEC=3 node server.js   # 다른 터미널에서 띄운 뒤
node tests/rejoin.test.js http://localhost:8787                 # 유령 자리 정리 6항목
REPLAY_SEC=3 node server.js  # 다른 터미널에서 띄운 뒤
node tests/replay.test.js http://localhost:8787                 # 놓친 메시지 다시 받기 10항목
# REMOTE_AUTH_TIMEOUT_SEC=2 로 서버를 띄운 뒤
node tests/remote-patch.test.js http://localhost:8787           # 바뀐 부분 서버 31항목 — 키 프레임/조각 저장·번호 이후 묶음·잘못된 묶음 거절·상한
node tests/remote-dirty.test.js http://localhost:8787           # 바뀐 부분 진짜 에이전트(합성 화면 --fake-screen) — 바뀐 칸만 오는지·합쳐짐·주기적 전체 화면
node tests/pick.test.js http://localhost:8787                     # 고른 파일 붙잡기 8항목 (Edge — 읽기가 실패하는 가짜 파일, 원본이 사라진 뒤에도 복사본 업로드)
node tests/remote-phone.test.js http://localhost:8787             # 폰 원격 서버 9항목 — platform·폰용 입력(n 이동 동작, s 글자, k 의 ch) 검사
node tests/remote-phone-ui.test.js http://localhost:8787          # 폰 도구줄 8항목 (Edge + 가짜 폰 에이전트)
node tests/phone-connect.test.js http://localhost:8787            # 휴대폰 원격 연결하기 버튼·APK 내려받기 (Edge 필요, 20)
node tests/phone-agent.test.js http://localhost:8787              # 폰 앱 실제 시험 (에뮬레이터 필요 — android/README.md 의 "폰 원격 시험")
node tests/share.test.js http://localhost:8787                    # 받은 파일 공유 21항목 (Edge — navigator.share 를 가짜로 바꿔 넘어가는 파일 확인, 폰이 서버에 올린 PDF 의 전체 경로 포함)
node tests/agent-zip.test.js http://localhost:8787               # 에이전트 zip 17항목 (내용·CRC·주입 방어·zip 만으로 빌드·자동 실행 등록/삭제) — Windows
node tests/remote-host-ui.test.js http://localhost:8787         # "이 PC 원격 허용 켜기" 화면 14항목 (Edge) — Windows
node tests/remote-quality.test.js http://localhost:8787         # 화질·속도 서버 15항목 — 프로필 전달·상태 전달·slow 표시
node tests/remote-adapt.test.js http://localhost:8787           # 화질·속도 진짜 에이전트 13항목 (지연 프록시로 느린 네트워크 흉내: 화질↓→풀리면↑, 프로필, PNG/JPEG 선택)
node tests/remote-control.test.js http://localhost:8787         # 조종(입력) 서버 32항목 — 허용 전 거절·PIN 전 거절·이상한 입력 버림·한도
node tests/remote.test.js http://localhost:8787                 # 원격 서버 51항목 (가짜 에이전트가 PIN 확인)
# Windows 전용 — agent\build-agent.cmd 로 빌드한 뒤. 에이전트가 이 PC 화면을 로컬 서버로 보냄:
node tests/remote-agent.test.js http://localhost:8787           # 진짜 에이전트 32항목 (PIN 해시 저장·잠금·로그)
# 위 둘 + Edge 를 --remote-debugging-port=9333 으로 띄운 뒤:
node tests/remote-control-agent.test.js http://localhost:8787  # 조종 진짜 에이전트 — 1부(입력을 파일에 기록, 화면이 잠겨 있어도 됨) + 2부(진짜 입력, 풀려 있을 때만 / ⚠ 커서를 움직임)
node tests/remote-ui.test.js http://localhost:8787              # 보는 화면 38항목 (PIN 입력·틀림·자동 재인증 + 조종 단추·입력 전달 + 조각 덧그리기 픽셀 확인 + 화질·속도 선택)
```

## Render 배포

New → Web Service → 이 저장소 선택

- Runtime: Node
- Build Command: (비움)
- Start Command: `node server.js`
- Instance Type: Free

main 에 머지하면 자동 재배포(약 20초). 무료 플랜은 15분 동안 접속이 없으면 잠들고, 다음 접속 때 30초~1분 뒤 깨어난다.
