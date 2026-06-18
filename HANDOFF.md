# Edge Panel — 인수인계 (새 대화 이어가기용)

윈도우용 "엣지 패널"(갤럭시 엣지 패널/스마트 바탕화면 영감) Electron 데스크톱 앱.
이 문서만 읽으면 새 대화에서 바로 이어 작업할 수 있도록 정리했습니다.

## 위치 / 실행
- 프로젝트: `C:\Users\danie\Desktop\Claude Code\edge-panel` (git 미초기화)
- 개발 실행/재시작 루프 (변경 후 매번 이렇게 검증):
  ```powershell
  $base = "C:\Users\danie\Desktop\Claude Code\edge-panel"
  node --check "$base\src\main.js"; node --check "$base\renderer\renderer.js"   # 구문 먼저
  Get-Process -Name electron -ErrorAction SilentlyContinue | Stop-Process -Force
  Start-Sleep 1; Remove-Item "$base\err.log","$base\out.log" -ErrorAction SilentlyContinue
  $exe = "$base\node_modules\electron\dist\electron.exe"
  Start-Process $exe -ArgumentList "." -WorkingDirectory $base -RedirectStandardError "$base\err.log" -RedirectStandardOutput "$base\out.log"
  Start-Sleep 4; Get-Content "$base\out.log" -Tail 8; Get-Content "$base\err.log" -Tail 6
  ```
  정상이면 out.log에 `[edge] ready` / `panel did-finish-load`, err.log 비어 있음. (화면은 사용자만 보임 → 동작 확인은 사용자에게 요청)
- 설정: `%APPDATA%/edge-panel/config.json`, 위젯 레이아웃·클립보드·핀·일기 등은 `src/store.js`가 같은 폴더에 JSON으로 저장.

## 구조
- `src/main.js` — 메인. 창(패널/손잡이/핀), 트레이, IPC, 시스템 연동.
- `src/preload.js` — `window.edgeAPI`로 IPC 브리지(contextIsolation).
- `src/config.js` — 설정 기본값/병합. `src/store.js` — 범용 JSON 저장.
- `renderer/index.html` — 패널 UI 골격(헤더+뷰포트+페이저+오버레이) + 핀모드 진입.
- `renderer/renderer.js` — **핵심**. 페이지/위젯/테마/설정/모든 위젯 렌더.
- `renderer/style.css` — 전체 스타일. `renderer/handle.html` — 손잡이 창.

## 동작 핵심
- **페이지 + 위젯 반응형 그리드**: `.page`가 `grid-template-columns: repeat(auto-fill, minmax(min(var(--page-base),100%),1fr))` → 좁으면 1열, 넓으면 다열. 위젯 많으면 자동 새 페이지(`addWidget`에서 overflow 감지), 페이저 ＋로 수동 추가.
- **위젯 재배치(드래그)**: 카드 헤더(핀·× 버튼 제외) 아무 곳이나 잡고 드래그 → 같은 페이지 내 순서 변경. `startWidgetDrag`가 document 레벨 pointermove + **2D 최근접 카드**로 삽입 위치 계산(1열·다열 그리드 모두 동작). 드롭 시 `pg.widgets` 정렬 후 `saveLayout`. (구버전은 `clientY`만 봐서 다열에서 안 움직였음 → 수정됨.)
- **패널 창** `transparent:true` + bounds 슬라이드 + 닫힐 때 hide. 배경 투명도=`--panel-alpha`, 위젯 투명도=`--card-alpha` 분리.
- **손잡이**: OS 최소창(~44×38) 제약 → 큰 창 + `setShape`로 얇은 막대만 노출. 색/투명도/모양(바·둥근·알약)/이미지 커스텀, 드래그 이동(가장자리 넘나듦), 2초마다 최상위 재확인.
- **테마**: `THEMES`(13종, 스마트 바탕화면 색 반영) + `THEME_RADIUS`(모서리). `applyTheme`가 body에 CSS변수 주입. '자동'=OS. 강조색 별도.
- **핀(데스크톱 플로팅)**: 각 위젯 헤더 📌 → `index.html?pin=<id>` 로딩한 별도 always-on-top 창. `PIN` 전역 set + `saveLayout`이 `pinSave`로 분기. 메인 `pinWindows` 맵, 재시작 복원.
- **색 추출(스포이드)**: `pick:start/end`로 추출 중 자동닫힘 정지(EyeDropper가 화면 전체 가능하도록).

## 위젯 추가 레시피 (이대로 하면 됨)
1. `renderer.js`의 `const ICONS = {`에 아이콘 추가 (24x24 SVG, stroke 기반이면 CSS가 stroke 처리).
2. `renderer.js`에서 `const WIDGETS = {` **앞**에 `function renderXxxWidget(body, w) { ... }` 작성.
   - 인스턴스별 설정은 `w`에 저장하고 `saveLayout()` 호출(디데이/매크로/날씨 참고 — 핀에서도 자동 분기됨).
   - 위젯 공용 데이터는 `localStorage`(할일/습관 등) 또는 메인 `store`+IPC(클립보드/일기 등).
   - 외부 데이터는 메인에서 `fetch`(CSP 우회) 후 IPC로 반환(날씨 `weather:get` 참고).
3. `WIDGETS`에 `xxx: { name: '이름', icon: '아이콘키', render: renderXxxWidget }` 등록.
4. `style.css`에 스타일 추가(`var(--surface-2)`/`var(--border)`/`var(--accent)`/`var(--text)`/`var(--muted)` 사용).
5. 메인 연동 필요 시 `main.js`에 `ipcMain.handle/on`, `preload.js`에 브리지 추가.
6. `node --check` → 재시작 → 로그 확인.

## 구현 완료 위젯 (총 ~35종)
시계, 앱런처, 매크로(일괄실행), 스티커메모(위젯1=메모1), 계산기(마우스+키보드), 스톱워치, 스크린샷(ms-screenclip),
클립보드(1초 폴링), 시스템제어(볼륨/밝기WMI/미디어/잠금), 날씨(open-meteo), 빠른검색, 미니달력(↔디데이 날짜 점 연동),
디데이, 할일, 카운트다운, 포모도로, 단위변환, 오늘의명언, 색추출(EyeDropper), 배터리(navigator.getBattery),
감사일기·칭찬일기(AES-256-GCM 비번 잠금, 주/월 횟수+격려), 반복체크리스트(매일초기화), 습관트래커(연속일수), 칸반, 리마인더(매일 정시 알림).
현재 교시(지금 N교시/쉬는시간 + 남은시간 + 진행막대), 수업 종 타이머(다음 경계까지 카운트다운 + 종소리·알림) — 둘 다 `localStorage 'edge.schedule'` 시간표 공유, 1초마다 재로드로 동기화(핀 창 포함). 함수 `renderPeriodWidget`/`renderBellWidget`, 공용 헬퍼 `scheduleSlots`/`nowMin`/`durLabel`/`hmToMin`, 위젯 키 `period`/`classbell`.
미세먼지(open-meteo, 환경부 등급), 환율(er-api), 주식·지수(Yahoo Finance, 전일 대비), 급식(NEIS 키 없이) — 모두 메인 `fetch`+IPC, 도시/통화/심볼/학교는 위젯 `w`에 저장. 함수 `renderAirWidget`/`renderFxWidget`/`renderStockWidget`/`renderMealWidget`, 키 `air`/`fx`/`stock`/`meal`.
CPU·RAM(os, 250ms 샘플 CPU%+RAM 막대), 네트워크(PowerShell: Get-NetAdapterStatistics 델타 속도 + Get-NetConnectionProfile 이름 + netsh 신호%, 2초 폴링), 디스크(Get-PSDrive 드라이브별 막대), QR(qrcode→data URL). 메인 `psRun`=PowerShell base64 EncodedCommand. 함수 `renderSysStatWidget`/`renderNetWidget`/`renderDiskWidget`/`renderQrWidget`, 키 `cpu`/`network`/`disk`/`qr`.

## 남은 작업 (사용자 요청 순서)
사용자가 고른 미구현 위젯 **전부 완료** (~~10·11(교사)~~ ✅ · ~~30·33·32·12(API)~~ ✅ · ~~46·48·49·40(시스템+QR)~~ ✅). **남은 것은 배포뿐** (아래 "배포" 섹션).

- **배치 3 (교사) — ✅ 완료** (구현 상세는 위 "구현 완료 위젯" 섹션 참고)
- **배치 4 (API, 메인 fetch) — ✅ 완료** (핸들러는 `main.js` weather:get 다음, preload 브리지 `airGet`/`fxGet`/`stockGet`/`mealSchools`/`mealGet`)
  - **미세먼지(30)** `air:get`: open-meteo air-quality(`current=pm10,pm2_5`) + weather식 geocoding. 한국 환경부 4등급(좋음/보통/나쁨/매우나쁨). 도시별, `w.city`.
  - **환율(33)** `fx:get`: `open.er-api.com/v6/latest/<base>` (키X). 금액·기준·대상 통화 선택, `w.base/target/amount`.
  - **주식·지수(32)** `stock:get`: ⚠️ **stooq는 봇차단(JS 챌린지)으로 전부 404 → 폐기.** 대신 **Yahoo Finance chart**(`query1.finance.yahoo.com/v8/finance/chart/<sym>?interval=1d&range=1d`, **UA 헤더 필수**, 키X) 사용. 심볼당 1요청 `Promise.all`. **전일 종가 대비** 등락. 심볼: ^KS11(코스피)·^KQ11(코스닥)·^GSPC·^IXIC·^DJI·005930.KS(삼성전자)·AAPL 등. `w.symbols`.
  - **급식(12)** `meal:schools`+`meal:get`: NEIS hub(키 없이 동작 확인). 학교명 검색→선택, 날짜 이동(‹ ›), `<br/>`·알레르기번호 정리. `w.atpt/code/school`.
- **배치 5 (시스템 + QR) — ✅ 완료** (핸들러 `sys:stats`/`disk:get`/`net:stats`/`qr:make`, preload `sysStats`/`diskGet`/`netStats`/`qrMake`)
  - **CPU/RAM(46)** `sys:stats`: `os.cpus()` 250ms 델타로 CPU%, `os.totalmem/freemem`로 RAM. 2초 IPC 폴링, 막대 2개.
  - **네트워크(48)** `net:stats`: `Get-NetAdapterStatistics` 합산 델타로 ↓↑ 속도, 이름 `Get-NetConnectionProfile`, 신호% `netsh wlan show interfaces`의 `(\d+)%`(간헐적 빈 값 → 없으면 숨김). 메인 `netPrev`로 델타.
  - **디스크(49)** `disk:get`: `Get-PSDrive -PSProvider FileSystem` → 드라이브별 사용/총량 막대.
  - **QR(40)** `qr:make`: `qrcode`(설치 완료) `QRCode.toDataURL` → `<img class="qr-img">`. 내용 `w.text`.
  - ⚠️ 디스크·네트워크는 메인 `psRun(script)` = PowerShell **base64 -EncodedCommand**(utf16le)로 호출(따옴표/이스케이프 회피). `os`·`qrcode`는 `main.js` 상단 require.

## 배포 (자동 업데이트 ✅ 라이브)
- **Public repo `wizbeee/edge-panel` 생성·푸시 완료**, 릴리스 **v0.1.0** 게시(installer + blockmap + latest.yml). electron-updater 정상: 설치본에서 시작 시+주기 확인 → 자동 다운로드 → "지금 재시작".
- `package.json` build.publish에 **`releaseType: release`** 지정 → `npm run publish` 한 번이면 초안 없이 바로 공개(기본은 draft라 안 하면 수동 공개 필요했음).
- 새 버전: `package.json` `version` ↑ → `$env:GH_TOKEN = gh auth token` → `npm run publish`. 코드서명 없음(설치 시 SmartScreen → 추가정보→실행; 자동업데이트엔 무관). 로컬 산출물 `dist\Edge Panel Setup x.x.x.exe`.
- 참고: 사용자 GitHub에 `wizbeee/smart-teacher-desktop`(스마트 바탕화면, React, 비공개) — 테마/위젯 아이디어 원천.

## 주의/관례
- 운영 시스템 무단 수정 금지(메모리 feedback). 단 이 앱은 그린필드라 자유.
- 변경 후 반드시 `node --check` + 재시작 로그 확인. 화면 확인은 사용자에게.
- 저작권: 설정 하단 `© 충남삼성고 홍권능`. 사용자=홍권능(충남삼성고 교사, cnsa.hs.kr).
