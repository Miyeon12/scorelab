"""지난 경기의 배당(ESPN 요약 pickcenter: DraftKings 등) 모으기. 출력 raw/<키>_odds.json = {id: {h, d, a}} (소수 배당)"""
import json, os, sys, random, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fetch import get, ESPN, OUT
PATHS = {'epl': 'soccer/eng.1', 'laliga': 'soccer/esp.1', 'nba': 'basketball/nba', 'mlb': 'baseball/mlb'}
dec = lambda ml: None if ml in (None, '', 0) else (1 + ml / 100 if ml > 0 else 1 + 100 / -ml)
for key, n in [a.split(':') for a in sys.argv[1:]]:
    games = json.load(open(os.path.join(OUT, key + '.json')))
    random.seed(1); games = games if int(n) >= len(games) else random.sample(games, int(n))
    out = {}
    for g in games:
        d = get(f"{ESPN}{PATHS[key.split('_')[0]]}/summary?event={g['id']}")
        pc = (d.get('pickcenter') or [])
        if not pc: continue
        p = pc[0]; h = dec((p.get('homeTeamOdds') or {}).get('moneyLine')); a = dec((p.get('awayTeamOdds') or {}).get('moneyLine')); dr = dec((p.get('drawOdds') or {}).get('moneyLine'))
        if h and a: out[g['id']] = {'h': h, 'a': a, 'd': dr}
        time.sleep(0.1)
    json.dump(out, open(os.path.join(OUT, key + '_odds.json'), 'w'))
    print(key, len(games), '→ 배당', len(out), flush=True)
