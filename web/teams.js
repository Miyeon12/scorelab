// 팀 이름 한국어 변환. API 영문 이름을 정규화해서 사전에서 찾고, 없으면 사용자가 설정에서 직접 지정.
const Teams = (() => {
  const NAT = Object.fromEntries('saudi arabia:사우디아라비아,palestine:팔레스타인,oman:오만,kuwait:쿠웨이트,uzbekistan:우즈베키스탄,iran:이란,ir iran:이란,north korea:북한,jordan:요르단,south korea:대한민국,korea republic:대한민국,united arab emirates:아랍에미리트,vietnam:베트남,lebanon:레바논,yemen:예멘,australia:호주,tajikistan:타지키스탄,iraq:이라크,singapore:싱가포르,japan:일본,qatar:카타르,thailand:태국,indonesia:인도네시아,syria:시리아,kyrgyzstan:키르기스스탄,kyrgyz republic:키르기스스탄,china:중국,china pr:중국,bahrain:바레인,india:인도,hong kong:홍콩,malaysia:말레이시아,turkmenistan:투르크메니스탄,philippines:필리핀'.split(',').map(x => x.split(':')));
  const D = {
    // 잉글랜드
    'arsenal': '아스널', 'aston villa': '애스턴 빌라', 'bournemouth': '본머스', 'brentford': '브렌트퍼드', 'brighton': '브라이턴', 'brighton hove albion': '브라이턴',
    'burnley': '번리', 'chelsea': '첼시', 'crystal palace': '크리스탈 팰리스', 'everton': '에버턴', 'fulham': '풀럼', 'leeds': '리즈', 'leeds united': '리즈',
    'liverpool': '리버풀', 'manchester city': '맨시티', 'manchester united': '맨유', 'newcastle': '뉴캐슬', 'newcastle united': '뉴캐슬',
    'nottingham forest': '노팅엄', 'sunderland': '선덜랜드', 'tottenham': '토트넘', 'tottenham hotspur': '토트넘', 'west ham': '웨스트햄', 'west ham united': '웨스트햄',
    'wolves': '울버햄튼', 'wolverhampton wanderers': '울버햄튼', 'leicester': '레스터', 'leicester city': '레스터', 'ipswich': '입스위치', 'ipswich town': '입스위치',
    'southampton': '사우샘프턴', 'sheffield utd': '셰필드 Utd', 'sheffield united': '셰필드 Utd', 'sheffield wednesday': '셰필드 웬즈데이', 'middlesbrough': '미들즈브러',
    'norwich': '노리치', 'west brom': '웨스트브롬', 'west bromwich albion': '웨스트브롬', 'watford': '왓퍼드', 'coventry': '코번트리', 'stoke city': '스토크', 'stoke': '스토크',
    'hull city': '헐시티', 'swansea': '스완지', 'cardiff': '카디프', 'millwall': '밀월', 'blackburn': '블랙번', 'bristol city': '브리스톨 시티', 'preston': '프레스턴',
    'qpr': 'QPR', 'queens park rangers': 'QPR', 'portsmouth': '포츠머스', 'derby': '더비', 'derby county': '더비', 'oxford united': '옥스퍼드', 'plymouth': '플리머스', 'luton': '루턴',
    'birmingham': '버밍엄', 'wrexham': '렉섬', 'charlton': '찰턴',
    // 스페인
    'real madrid': '레알 마드리드', 'barcelona': '바르셀로나', 'atletico madrid': '아틀레티코', 'athletic': '빌바오', 'athletic bilbao': '빌바오',
    'real sociedad': '레알 소시에다드', 'villarreal': '비야레알', 'real betis': '레알 베티스', 'betis': '레알 베티스', 'sevilla': '세비야', 'valencia': '발렌시아',
    'girona': '지로나', 'celta vigo': '셀타 비고', 'celta': '셀타 비고', 'osasuna': '오사수나', 'getafe': '헤타페', 'rayo vallecano': '라요 바예카노', 'mallorca': '마요르카',
    'alaves': '알라베스', 'espanyol': '에스파뇰', 'levante': '레반테', 'elche': '엘체', 'oviedo': '오비에도', 'real oviedo': '오비에도', 'las palmas': '라스팔마스',
    'leganes': '레가네스', 'valladolid': '바야돌리드', 'deportivo': '데포르티보', 'deportivo la coruna': '데포르티보', 'racing santander': '라싱 산탄데르', 'almeria': '알메리아', 'granada': '그라나다', 'cadiz': '카디스',
    // 이탈리아
    // 국가대표 (이름이 정확히 같을 때만)
    ...NAT,
    'inter': '인테르', 'internazionale': '인테르', 'inter milan': '인테르', 'milan': 'AC 밀란', 'juventus': '유벤투스', 'napoli': '나폴리', 'atalanta': '아탈란타', 'roma': 'AS 로마', 'lazio': '라치오',
    'fiorentina': '피오렌티나', 'bologna': '볼로냐', 'torino': '토리노', 'genoa': '제노아', 'udinese': '우디네세', 'cagliari': '칼리아리', 'lecce': '레체',
    'verona': '베로나', 'hellas verona': '베로나', 'parma': '파르마', 'como': '코모', 'sassuolo': '사수올로', 'cremonese': '크레모네세', 'pisa': '피사',
    'empoli': '엠폴리', 'monza': '몬차', 'venezia': '베네치아',
    // 독일
    'bayern munich': '바이에른 뮌헨', 'bayern munchen': '바이에른 뮌헨', 'bayer leverkusen': '레버쿠젠', 'leverkusen': '레버쿠젠', 'borussia dortmund': '도르트문트', 'dortmund': '도르트문트',
    'leipzig': '라이프치히', 'stuttgart': '슈투트가르트', 'eintracht frankfurt': '프랑크푸르트', 'freiburg': '프라이부르크', 'wolfsburg': '볼프스부르크',
    'borussia monchengladbach': '묀헨글라트바흐', 'monchengladbach': '묀헨글라트바흐', 'werder bremen': '브레멘', 'mainz': '마인츠', 'hoffenheim': '호펜하임',
    'union berlin': '우니온 베를린', 'augsburg': '아우크스부르크', 'heidenheim': '하이덴하임', 'st pauli': '장크트파울리', 'koln': '쾰른', 'hamburger': '함부르크',
    'hamburg': '함부르크', 'bochum': '보훔', 'holstein kiel': '킬',
    // 프랑스
    'paris saint germain': 'PSG', 'marseille': '마르세유', 'monaco': '모나코', 'lille': '릴', 'lyon': '리옹', 'lyonnais': '리옹', 'nice': '니스', 'lens': '랑스',
    'rennes': '렌', 'stade rennais': '렌', 'nantes': '낭트', 'toulouse': '툴루즈', 'strasbourg': '스트라스부르', 'brest': '브레스트', 'stade brestois': '브레스트',
    'reims': '랭스', 'auxerre': '오세르', 'angers': '앙제', 'le havre': '르아브르', 'lorient': '로리앙', 'metz': '메스', 'paris': '파리 FC', 'saint etienne': '생테티엔',
    'montpellier': '몽펠리에',
    // 네덜란드·포르투갈
    'psv': 'PSV', 'psv eindhoven': 'PSV', 'feyenoord': '페예노르트', 'ajax': '아약스', 'az alkmaar': 'AZ', 'twente': '트벤테', 'utrecht': '위트레흐트',
    'benfica': '벤피카', 'porto': '포르투', 'sporting cp': '스포르팅', 'sporting': '스포르팅', 'braga': '브라가', 'vitoria': '비토리아', 'famalicao': '파말리캉', 'rio ave': '히우 아브', 'estoril': '이스토릴', 'gil vicente': '질 비센트', 'casa pia': '카자 피아', 'arouca': '아로카', 'moreirense': '모레이렌스', 'santa clara': '산타 클라라', 'tondela': '톤델라', 'nacional': '나시오날', 'alverca': '알베르카', 'estrela': '에스트렐라', 'vitoria guimaraes': '비토리아',
    // 유럽대항전 기타
    'celtic': '셀틱', 'rangers': '레인저스', 'galatasaray': '갈라타사라이', 'fenerbahce': '페네르바체', 'club brugge': '브뤼헤', 'brugge': '브뤼헤',
    'shakhtar donetsk': '샤흐타르', 'salzburg': '잘츠부르크', 'olympiakos': '올림피아코스', 'olympiacos': '올림피아코스', 'copenhagen': '코펜하겐',
    'slavia praha': '슬라비아 프라하', 'dinamo zagreb': '디나모 자그레브', 'young boys': '영보이스', 'bodo glimt': '보되/글림트', 'qarabag': '카라바흐',
    'union st gilloise': '위니옹 SG', 'besiktas': '베식타스',
    // 일본
    'vissel kobe': '비셀 고베', 'sanfrecce hiroshima': '산프레체 히로시마', 'kashima': '가시마', 'kashima antlers': '가시마', 'urawa': '우라와', 'urawa reds': '우라와',
    'urawa red diamonds': '우라와', 'kawasaki frontale': '가와사키', 'yokohama f marinos': '요코하마 FM', 'gamba osaka': '감바 오사카', 'cerezo osaka': '세레소 오사카',
    'tokyo': 'FC 도쿄', 'tokyo verdy': '도쿄 베르디', 'machida zelvia': '마치다', 'kashiwa reysol': '가시와', 'nagoya grampus': '나고야', 'kyoto sanga': '교토',
    'albirex niigata': '니가타', 'shonan bellmare': '쇼난', 'avispa fukuoka': '후쿠오카', 'consadole sapporo': '삿포로', 'jubilo iwata': '이와타', 'sagan tosu': '도스',
    'shimizu s pulse': '시미즈', 'yokohama': '요코하마 FC', 'fagiano okayama': '오카야마', 'v varen nagasaki': '나가사키', 'jef united chiba': '지바', 'mito hollyhock': '미토', 'tochigi city': '도치기 시티', 'tochigi': '도치기 SC', 'ryukyu': '류큐', 'gifu': '기후', 'osaka': 'FC 오사카', 'nara': '나라', 'kochi united': '고치',
    'tokushima vortis': '도쿠시마', 'vegalta sendai': '센다이', 'montedio yamagata': '야마가타', 'oita trinita': '오이타', 'roasso kumamoto': '구마모토', 'ventforet kofu': '고후',
    'renofa yamaguchi': '야마구치', 'blaublitz akita': '아키타', 'iwaki': '이와키', 'fujieda myfc': '후지에다', 'ehime': '에히메', 'imabari': '이마바리', 'kataller toyama': '도야마', 'rb omiya ardija': '오미야', 'omiya ardija': '오미야',
    'thespa gunma': '군마', 'kagoshima united': '가고시마', 'zweigen kanazawa': '가나자와', 'giravanz kitakyushu': '기타큐슈', 'kamatamare sanuki': '사누키', 'gainare tottori': '돗토리', 'azul claro numazu': '누마즈', 'nagano parceiro': '나가노',
    'fukushima united': '후쿠시마', 'tegevajaro miyazaki': '미야자키', 'vanraure hachinohe': '하치노헤', 'iwate grulla morioka': '모리오카', 'reilac shiga': '시가', 'sagamihara': '사가미하라', 'matsumoto yamaga': '마쓰모토',
    // 한국
    'ulsan': '울산 HD', 'ulsan hyundai': '울산 HD', 'ulsan hd': '울산 HD', 'jeonbuk': '전북 현대', 'jeonbuk motors': '전북 현대', 'pohang': '포항', 'pohang steelers': '포항',
    'seoul': 'FC 서울', 'gangwon': '강원', 'gimcheon': '김천 상무', 'gimcheon sangmu': '김천 상무', 'suwon': '수원 FC', 'suwon city': '수원 FC',
    'suwon samsung': '수원 삼성', 'suwon bluewings': '수원 삼성', 'suwon samsung bluewings': '수원 삼성', 'daejeon': '대전 하나', 'daejeon citizen': '대전 하나',
    'daegu': '대구', 'gwangju': '광주', 'jeju': '제주', 'jeju united': '제주', 'incheon': '인천', 'incheon united': '인천', 'anyang': '안양', 'busan': '부산',
    'busan ipark': '부산', 'jeonnam': '전남', 'jeonnam dragons': '전남', 'seoul e land': '서울 이랜드', 'bucheon': '부천', 'gimpo': '김포', 'cheongju': '충북청주',
    'chungbuk cheongju': '충북청주', 'ansan': '안산', 'cheonan': '천안', 'seongnam': '성남', 'gyeongnam': '경남', 'hwaseong': '화성', 'paju': '파주', 'gimhae': '김해',
    'yongin': '용인',
    // NBA
    'atlanta hawks': '애틀랜타', 'boston celtics': '보스턴', 'brooklyn nets': '브루클린', 'charlotte hornets': '샬럿', 'chicago bulls': '시카고',
    'cleveland cavaliers': '클리블랜드', 'dallas mavericks': '댈러스', 'denver nuggets': '덴버', 'detroit pistons': '디트로이트', 'golden state warriors': '골든스테이트',
    'houston rockets': '휴스턴', 'indiana pacers': '인디애나', 'la clippers': 'LA 클리퍼스', 'los angeles clippers': 'LA 클리퍼스', 'los angeles lakers': 'LA 레이커스',
    'memphis grizzlies': '멤피스', 'miami heat': '마이애미', 'milwaukee bucks': '밀워키', 'minnesota timberwolves': '미네소타', 'new orleans pelicans': '뉴올리언스',
    'new york knicks': '뉴욕', 'oklahoma city thunder': '오클라호마시티', 'orlando magic': '올랜도', 'philadelphia 76ers': '필라델피아', 'phoenix suns': '피닉스',
    'portland trail blazers': '포틀랜드', 'sacramento kings': '새크라멘토', 'san antonio spurs': '샌안토니오', 'toronto raptors': '토론토', 'utah jazz': '유타', 'washington wizards': '워싱턴',
    // MLB
    'arizona diamondbacks': '애리조나', 'atlanta braves': '애틀랜타', 'baltimore orioles': '볼티모어', 'boston sox': '보스턴', 'chicago cubs': '시카고 컵스',
    'chicago white sox': '시카고 화이트삭스', 'cincinnati reds': '신시내티', 'cleveland guardians': '클리블랜드', 'colorado rockies': '콜로라도', 'detroit tigers': '디트로이트',
    'houston astros': '휴스턴', 'kansas city royals': '캔자스시티', 'los angeles angels': 'LA 에인절스', 'los angeles dodgers': 'LA 다저스', 'miami marlins': '마이애미',
    'milwaukee brewers': '밀워키', 'minnesota twins': '미네소타', 'new york mets': '뉴욕 메츠', 'new york yankees': '뉴욕 양키스', 'athletics': '애슬레틱스', 'athletics athletics': '애슬레틱스',
    'philadelphia phillies': '필라델피아', 'pittsburgh pirates': '피츠버그', 'san diego padres': '샌디에이고', 'san francisco giants': '샌프란시스코', 'seattle mariners': '시애틀',
    'st louis cardinals': '세인트루이스', 'tampa bay rays': '탬파베이', 'texas rangers': '텍사스', 'toronto blue jays': '토론토', 'washington nationals': '워싱턴',
    // 유로리그
    'olympiacos': '올림피아코스', 'olympiacos piraeus': '올림피아코스', 'panathinaikos': '파나시나이코스', 'anadolu efes': '아나돌루 에페스', 'efes': '아나돌루 에페스',
    'maccabi tel aviv': '마카비 텔아비브', 'maccabi playtika tel aviv': '마카비 텔아비브', 'hapoel tel aviv': '하포엘 텔아비브', 'zalgiris': '잘기리스', 'zalgiris kaunas': '잘기리스',
    'partizan': '파르티잔', 'crvena zvezda': '츠르베나 즈베즈다', 'olimpia milano': '올림피아 밀라노', 'virtus bologna': '비르투스 볼로냐', 'baskonia': '바스코니아',
    'asvel': '아스벨', 'ldlc asvel': '아스벨', 'paris basketball': '파리 바스켓', 'dubai basketball': '두바이', 'unicaja': '우니카하', 'joventut': '호벤투트', 'gran canaria': '그란 카나리아', 'tenerife': '테네리페'
  };
  const STOP = new Set(['fc', 'cf', 'sc', 'afc', 'ac', 'as', 'ssc', 'ss', 'sv', 'vfb', 'vfl', 'tsg', 'rb', 'ud', 'cd', 'rcd', 'sd', 'ca', 'club', 'de', 'fk', 'if', 'bk', 'hd', 'ogc', 'osc', 'olympique', 'stade', 'losc', 'calcio', 'us', 'acf', 'red', 'bull', 'bc', 'hsc', 'ec', 'aj', 'rc', 'fsv', 'sk']);
  const KEEP_WHOLE = new Set(['stade rennais', 'stade brestois', 'red bull salzburg', 'ulsan hd']);
  const norm = s => {
    const base = String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    if (KEEP_WHOLE.has(base)) return base;
    return base.split(' ').filter(w => w && !STOP.has(w) && !/^\d+$/.test(w)).join(' ');
  };
  // 여러 팀 이름에 흔히 들어가는 단어는 정확히 같을 때만 (예: Charlton Athletic ≠ 빌바오, Paris FC ≠ PSG)
  const LOOSE = new Set([...Object.keys(NAT), 'athletic', 'athletics', 'inter', 'paris', 'sporting', 'nacional', 'deportivo', 'vitoria', 'estrela', 'tokyo', 'yokohama', 'seoul', 'busan', 'milan', 'derby']);
  const KEYS = Object.keys(D).sort((a, b) => b.length - a.length);
  const cache = new Map();

  function lookup(name) {
    if (cache.has(name)) return cache.get(name);
    const n = norm(name);
    let r = D[n] || D[String(name || '').toLowerCase()];
    if (!r) {
      const k = KEYS.find(k => k.length >= 4 && !LOOSE.has(k) && (' ' + n + ' ').includes(' ' + k + ' '));
      if (k) r = D[k];
    }
    cache.set(name, r || null);
    return r || null;
  }

  let custom = Store.get('teamKo', {});
  let seen = Store.get('teamsSeen', {});
  let dirty = false;

  function ko(t) {
    if (!t) return '';
    if (t.id != null && !seen[t.id]) { seen[t.id] = t.name; dirty = true; }
    return (t.id != null && custom[t.id]) || lookup(t.name) || t.name;
  }
  setInterval(() => { if (dirty) { Store.set('teamsSeen', seen); dirty = false; } }, 3000);

  function setCustom(id, v) {
    v = String(v || '').trim();
    if (v) custom[id] = v; else delete custom[id];
    Store.set('teamKo', custom);
  }
  function list() {
    return Object.entries(seen).map(([id, name]) => ({ id: +id, name, auto: lookup(name), custom: custom[id] || '' }))
      .sort((a, b) => (!!(a.auto || a.custom) - !!(b.auto || b.custom)) || a.name.localeCompare(b.name));
  }
  return { ko, setCustom, list };
})();
