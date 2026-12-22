"""지난 시즌 경기 결과 모으기 (백테스트용). 출력: raw/<리그>_<시즌>.json = [{id, ts, h, a, hs, as}]"""
import json, os, sys, time, urllib.request, datetime, gzip

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'raw')
ESPN = 'https://site.api.espn.com/apis/site/v2/sports/'


def get(url, ref=None):
    for k in range(4):
        try:
            rq = urllib.request.Request(url, headers={'Accept-Encoding': 'gzip', 'User-Agent': 'Mozilla/5.0', **({'Referer': ref} if ref else {})})
            with urllib.request.urlopen(rq, timeout=30) as r:
                b = r.read()
                if r.headers.get('Content-Encoding') == 'gzip':
                    b = gzip.decompress(b)
                return json.loads(b)
        except Exception as e:
            print('retry', url, e, file=sys.stderr); time.sleep(2 + k * 2)
    return {}


def espn(path, season, stype):
    teams = get(f'{ESPN}{path}/teams?limit=100')
    ids = [t['team']['id'] for t in teams['sports'][0]['leagues'][0]['teams']]
    games = {}
    for tid in ids:
        d = get(f'{ESPN}{path}/teams/{tid}/schedule?season={season}' + (f'&seasontype={stype}' if stype else ''))
        for e in d.get('events', []):
            c = e['competitions'][0]
            if not c.get('status', {}).get('type', {}).get('completed'):
                continue
            cs = c['competitors']
            h = next(x for x in cs if x['homeAway'] == 'home'); a = next(x for x in cs if x['homeAway'] == 'away')
            sc = lambda x: (x.get('score') or {}).get('value') if isinstance(x.get('score'), dict) else x.get('score')
            hs, as_ = sc(h), sc(a)
            if hs is None or as_ is None:
                continue
            games[e['id']] = dict(id=e['id'], ts=int(datetime.datetime.fromisoformat(e['date'].replace('Z', '+00:00')).timestamp()), h=str(h['team']['id']), a=str(a['team']['id']),
                                  hn=h['team'].get('displayName'), an=a['team'].get('displayName'), hs=float(hs), as_=float(as_))
        time.sleep(0.15)
    return sorted(games.values(), key=lambda g: g['ts'])


def daum(code, season, start, end):
    games = {}
    d0 = datetime.date.fromisoformat(start)
    end = datetime.date.fromisoformat(end)
    while d0 <= end:
        d1 = min(end, d0 + datetime.timedelta(days=29))
        d = get(f'https://sports.daum.net/api/arms/SPORTS_SCHEDULE?leagueCode={code}&fromDate={d0:%Y%m%d}&toDate={d1:%Y%m%d}&seasonKey={season}', 'https://sports.daum.net/')
        for day in (d.get('document', {}).get('schedule') or {}).values():
            for g in day:
                if g.get('gameStatus') != 'END' or g.get('homeResult') in (None, '') or (g.get('gameType') or {}).get('gameTypeId') != 2:
                    continue
                ts = int(datetime.datetime.strptime(g['startDate'] + (g.get('startTime') or '1800'), '%Y%m%d%H%M').replace(tzinfo=datetime.timezone(datetime.timedelta(hours=9))).timestamp())
                games[g['gameId']] = dict(id=str(g['gameId']), ts=ts, h=str(g['homeTeamId']), a=str(g['awayTeamId']), hn=g.get('homeTeamName'), an=g.get('awayTeamName'), hs=float(g['homeResult']), as_=float(g['awayResult']))
        d0 = d1 + datetime.timedelta(days=1)
        time.sleep(0.2)
    return sorted(games.values(), key=lambda g: g['ts'])


JOBS = {
    'epl_2024': lambda: espn('soccer/eng.1', 2024, None), 'epl_2025': lambda: espn('soccer/eng.1', 2025, None),
    'laliga_2024': lambda: espn('soccer/esp.1', 2024, None), 'laliga_2025': lambda: espn('soccer/esp.1', 2025, None),
    'nba_2025': lambda: espn('basketball/nba', 2025, 2), 'nba_2026': lambda: espn('basketball/nba', 2026, 2),
    'mlb_2025': lambda: espn('baseball/mlb', 2025, 2), 'mlb_2026': lambda: espn('baseball/mlb', 2026, 2),
    'kl_2025': lambda: daum('kl', 2025, '2025-02-01', '2025-12-10'), 'kl_2026': lambda: daum('kl', 2026, '2026-02-01', '2026-12-10'),
    'kbl_2025': lambda: daum('kbl', 20242025, '2024-10-01', '2025-04-15'), 'kbl_2026': lambda: daum('kbl', 20252026, '2025-10-01', '2026-04-15'),
    'vl_2025': lambda: daum('vl', 20242025, '2024-10-01', '2025-04-15'), 'vl_2026': lambda: daum('vl', 20252026, '2025-10-01', '2026-04-15'),
    'wvl_2025': lambda: daum('wvl', 20242025, '2024-10-01', '2025-04-15'), 'wvl_2026': lambda: daum('wvl', 20252026, '2025-10-01', '2026-04-15'),
    'wkbl_2025': lambda: daum('wkbl', 20242025, '2024-10-15', '2025-04-15'), 'wkbl_2026': lambda: daum('wkbl', 20252026, '2025-10-15', '2026-04-15'),
    'kbo_2025': lambda: daum('kbo', 2025, '2025-03-15', '2025-10-10'), 'kbo_2026': lambda: daum('kbo', 2026, '2026-03-15', '2026-10-10'),
}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for k in (sys.argv[1:] or JOBS):
        g = JOBS[k]()
        json.dump(g, open(os.path.join(OUT, k + '.json'), 'w'), ensure_ascii=False)
        print(k, len(g), flush=True)
