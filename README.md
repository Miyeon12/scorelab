# 스코어랩 (ScoreLab)

축구 · 농구 · 야구 실시간 스코어와 통계 기반 승부 예측 안드로이드 앱.

- 해외 리그·컵대회(FA컵, 카라바오컵, 코파 델 레이, DFB 포칼, 코파 이탈리아, 쿠프 드 프랑스, KNVB 베이커, 타사 드 포르투갈, 스코틀랜드 컵, AFC 챔피언스리그, AFC 아시안컵)·슈퍼컵(UEFA·잉글랜드·스페인·이탈리아·독일·프랑스·네덜란드), 컨퍼런스리그: ESPN 공개 데이터
- K리그 · KBL · WKBL · KBO · V리그(남녀): 다음 스포츠 (앱 안의 프록시로 받음)
- 르방컵(일본 리그컵): 일정·결과는 `web/levain.js`(J리그 공식 페이지에서 정리), 경기 중 점수는 천황배와 같은 방식
- 천황배(일본 FA컵): 일정·결과는 TheSportsDB 무료 API, 실시간 점수·득점·교체·통계는 J리그 공식 경기 페이지(앱 3.3 이상의 중계로만 받음, 사실 기록만 사용)
- 일본 프로야구(NPB)는 무료로 쓸 수 있는 데이터 출처가 없어 빠져 있어요.
- 경기 전 분석 / 경기 중 분석, 실시간 문자중계 트래커(코트·다이아몬드·피치)

## 폴더

| 폴더 | 내용 |
|---|---|
| `web/` | 앱 화면 (HTML/JS). **여기를 올리면 설치된 앱이 자동으로 받아요.** |
| `web/version.json` | 화면 버전(`v`), 최소 앱 빌드(`minApk`), 새 APK 안내(`apk`) |
| `android/` | 네이티브 껍데기(smali), 경기 알림 소스(`java/`), 아이콘, 시작 로더(`www-extra/index.html`), 빌드 스크립트 |

## 자동 업데이트 흐름

1. 앱은 열릴 때(최대 3시간에 한 번) `web/version.json`을 확인해요.
2. `v`가 앱의 화면 버전보다 크면 `app.html`과 `scripts`를 받아 저장해 두고, 화면 아래에 **적용** 버튼을 띄워요.
3. 새 화면이 두 번 연속 제대로 안 열리면 자동으로 앱에 든 기본 화면으로 돌아가요.
4. `apk.vc`가 설치된 앱 빌드보다 크면 **새 앱 내려받기** 안내를 띄워요 (`apk.url` = 릴리스의 APK 주소).

### 화면만 고칠 때
`web/`의 파일을 고치고 → `update.js`의 `SL_VER`·`V`와 `version.json`의 `v`·`name`을 같이 올려서 커밋.

### 앱(APK)을 새로 낼 때
`android/build.py`로 빌드 → 같은 서명 키로 서명 → `releases/ScoreLab.apk` 교체 → `version.json`의 `apk`를 갱신.

경기 알림(3.2~): `android/java/`의 SLNotify·SLReceiver·SLBridge를 javac(android.jar) → dx → baksmali로 smali로 바꿔 `android/smali/`에 합쳐요.
`patch_manifest.py`는 원본 매니페스트에 알림 권한(POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED)과 리시버를 넣어요.
웹 화면은 `window.SLNative`(알림 허용·관심 경기 목록 전달·테스트)를 쓰고, 앱이 꺼져 있어도 폰이 알람으로 깨어나 ESPN/다음 점수를 직접 확인해요.
서명 키(`*.p12`)는 저장소에 올리지 않아요. 키를 잃어버리면 기존 앱 위에 업데이트 설치가 안 돼요.

> 통계로 확률을 추정하는 참고용 도구예요. 결과를 보장하지 않아요.

## 설치 링크
https://github.com/Miyeon12/scorelab/raw/main/releases/ScoreLab.apk
