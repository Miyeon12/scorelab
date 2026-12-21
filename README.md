# 스코어랩 (ScoreLab)

축구 · 농구 · 야구 실시간 스코어와 통계 기반 승부 예측 안드로이드 앱.

- 해외 리그: ESPN 공개 데이터
- K리그 · KBL · KBO: 다음 스포츠 (앱 안의 프록시로 받음)
- 경기 전 분석 / 경기 중 분석, 실시간 문자중계 트래커(코트·다이아몬드·피치)

## 폴더

| 폴더 | 내용 |
|---|---|
| `web/` | 앱 화면 (HTML/JS). **여기를 올리면 설치된 앱이 자동으로 받아요.** |
| `web/version.json` | 화면 버전(`v`), 최소 앱 빌드(`minApk`), 새 APK 안내(`apk`) |
| `android/` | 네이티브 껍데기(smali), 아이콘, 시작 로더(`www-extra/index.html`), 빌드 스크립트 |

## 자동 업데이트 흐름

1. 앱은 열릴 때(최대 3시간에 한 번) `web/version.json`을 확인해요.
2. `v`가 앱의 화면 버전보다 크면 `app.html`과 `scripts`를 받아 저장해 두고, 화면 아래에 **적용** 버튼을 띄워요.
3. 새 화면이 두 번 연속 제대로 안 열리면 자동으로 앱에 든 기본 화면으로 돌아가요.
4. `apk.vc`가 설치된 앱 빌드보다 크면 **새 앱 내려받기** 안내를 띄워요 (`apk.url` = 릴리스의 APK 주소).

### 화면만 고칠 때
`web/`의 파일을 고치고 → `update.js`의 `SL_VER`·`V`와 `version.json`의 `v`·`name`을 같이 올려서 커밋.

### 앱(APK)을 새로 낼 때
`android/build.py`로 빌드 → 같은 서명 키로 서명 → `releases/ScoreLab.apk` 교체 → `version.json`의 `apk`를 갱신.
서명 키(`*.p12`)는 저장소에 올리지 않아요. 키를 잃어버리면 기존 앱 위에 업데이트 설치가 안 돼요.

> 통계로 확률을 추정하는 참고용 도구예요. 결과를 보장하지 않아요.

## 설치 링크
https://github.com/Miyeon12/scorelab/raw/main/releases/ScoreLab.apk
