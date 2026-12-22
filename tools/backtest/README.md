# 예측 백테스트

지난 시즌 각 경기를 "경기 전 시점"으로 되돌려(그 전에 끝난 경기만 사용) 앱 모델(`web/model.js`)로 예측하고 실제 결과와 비교해요.

```
python3 fetch.py                 # raw/에 리그별 시즌 결과 받기 (ESPN 팀 일정, 다음 일정)
python3 fetch_odds.py epl_2025:400 nba_2026:600   # 배당(ESPN pickcenter) 표본
MODEL=../../web/model.js node run.js ../../web/model.js epl_2025 nba_2026   # 적중률·Brier·LogLoss·보정표
node tune.js soc|hoop|base       # 앞 시즌으로 조정값 맞추고 뒤 시즌으로 검증
node market.js epl_2025 ...      # 모델 vs 배당, 앱 추천 규칙 수익률
node report.js                   # 앱 '모델 성적표' 숫자(report.json)
```
