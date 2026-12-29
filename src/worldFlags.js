// Extra world nations beyond the 16 playable Geneva delegates (68 extra -> 84 total!).
// Used for: hard flag/capital quizzes, extra roaming NPC delegates, mini-flag badges.
// Every flag is rendered cleanly from exact geometric specs (zero external images).

export const EXTRA_COUNTRIES = {
  // Europe (22)
  NL: { name: '네덜란드', cap: '암스테르담', reg: 'EU', flag: { t: 'h', c: ['#AE1C28', '#FFFFFF', '#21468B'] } },
  LU: { name: '룩셈부르크', cap: '룩셈부르크', reg: 'EU', flag: { t: 'h', c: ['#ED2939', '#FFFFFF', '#00A3E0'] } },
  RU: { name: '러시아', cap: '모스크바', reg: 'EU', flag: { t: 'h', c: ['#FFFFFF', '#0039A6', '#D52B1E'] } },
  AT: { name: '오스트리아', cap: '빈', reg: 'EU', flag: { t: 'h', c: ['#ED2939', '#FFFFFF', '#ED2939'] } },
  HU: { name: '헝가리', cap: '부다페스트', reg: 'EU', flag: { t: 'h', c: ['#CD2A3E', '#FFFFFF', '#436F4D'] } },
  BG: { name: '불가리아', cap: '소피아', reg: 'EU', flag: { t: 'h', c: ['#FFFFFF', '#00966E', '#D62612'] } },
  LT: { name: '리투아니아', cap: '빌뉴스', reg: 'EU', flag: { t: 'h', c: ['#FDB913', '#006A44', '#C1272D'] } },
  LV: { name: '라트비아', cap: '리가', reg: 'EU', flag: { t: 'h', c: ['#9E3039', '#FFFFFF', '#9E3039'], w: [2, 1, 2] } },
  EE: { name: '에스토니아', cap: '탈린', reg: 'EU', flag: { t: 'h', c: ['#0072CE', '#000000', '#FFFFFF'] } },
  IE: { name: '아일랜드', cap: '더블린', reg: 'EU', flag: { t: 'v', c: ['#169B62', '#FFFFFF', '#FF883E'] } },
  BE: { name: '벨기에', cap: '브뤼셀', reg: 'EU', flag: { t: 'v', c: ['#000000', '#FAE042', '#ED2939'] } },
  RO: { name: '루마니아', cap: '부쿠레슈티', reg: 'EU', flag: { t: 'v', c: ['#002B7F', '#FCD116', '#CE1126'] } },
  DK: { name: '덴마크', cap: '코펜하겐', reg: 'EU', flag: { t: 'nordic', bg: '#C8102E', cross: '#FFFFFF', cx: 0.378, th: 0.143 } },
  NO: { name: '노르웨이', cap: '오슬로', reg: 'EU', flag: { t: 'nordic', bg: '#BA0C2F', cross: '#FFFFFF', inner: '#00205B', cx: 0.318, th: 0.125, ith: 0.0625 } },
  FI: { name: '핀란드', cap: '헬싱키', reg: 'EU', flag: { t: 'nordic', bg: '#FFFFFF', cross: '#002F6C', cx: 0.361, th: 0.273 } },
  IS: { name: '아이슬란드', cap: '레이캬비크', reg: 'EU', flag: { t: 'nordic', bg: '#02529C', cross: '#FFFFFF', inner: '#DC1E35', cx: 0.36, th: 0.111, ith: 0.056 } },
  GR: { name: '그리스', cap: '아테네', reg: 'EU', flag: { t: 'greece' } },
  GE: { name: '조지아', cap: '트빌리시', reg: 'EU', flag: { t: 'georgia' } },
  AM: { name: '아르메니아', cap: '예레반', reg: 'EU', flag: { t: 'h', c: ['#D90012', '#0033A0', '#F2A800'] } },
  AZ: { name: '아제르바이잔', cap: '바쿠', reg: 'EU', flag: { t: 'azerbaijan' } },
  PT: { name: '포르투갈', cap: '리스본', reg: 'EU', flag: { t: 'portugal' } },
  MK: { name: '북마케도니아', cap: '스코페', reg: 'EU', flag: { t: 'macedonia' } },

  // Asia & Middle East (20)
  TR: { name: '튀르키예', cap: '앙카라', reg: 'AS', flag: { t: 'turkey' } },
  IL: { name: '이스라엘', cap: '예루살렘', reg: 'AS', flag: { t: 'israel' } },
  CN: { name: '중국', cap: '베이징', reg: 'AS', flag: { t: 'china' } },
  VN: { name: '베트남', cap: '하노이', reg: 'AS', flag: { t: 'vietnam' } },
  IN: { name: '인도', cap: '뉴델리', reg: 'AS', flag: { t: 'india' } },
  TH: { name: '태국', cap: '방콕', reg: 'AS', flag: { t: 'h', c: ['#A51931', '#FFFFFF', '#2D2A4A', '#FFFFFF', '#A51931'], w: [1, 1, 2, 1, 1] } },
  ID: { name: '인도네시아', cap: '자카르타', reg: 'AS', flag: { t: 'h', c: ['#FF0000', '#FFFFFF'] } },
  SG: { name: '싱가포르', cap: '싱가포르', reg: 'AS', flag: { t: 'singapore' } },
  BD: { name: '방글라데시', cap: '다카', reg: 'AS', flag: { t: 'disc', bg: '#006A4E', c: '#F42A41', x: 0.45, y: 0.5, r: 0.30 } },
  MM: { name: '미얀마', cap: '네피도', reg: 'AS', flag: { t: 'myanmar' } },
  LA: { name: '라오스', cap: '비엔티안', reg: 'AS', flag: { t: 'laos' } },
  PH: { name: '필리핀', cap: '마닐라', reg: 'AS', flag: { t: 'philippines' } },
  MY: { name: '말레이시아', cap: '쿠알라룸푸르', reg: 'AS', flag: { t: 'malaysia' } },
  PK: { name: '파키스탄', cap: '이슬라마바드', reg: 'AS', flag: { t: 'pakistan' } },
  UZ: { name: '우즈베키스탄', cap: '타슈켄트', reg: 'AS', flag: { t: 'uzbekistan' } },
  YE: { name: '예멘', cap: '사나', reg: 'AS', flag: { t: 'h', c: ['#CE1126', '#FFFFFF', '#000000'] } },
  AE: { name: '아랍에미리트', cap: '아부다비', reg: 'AS', flag: { t: 'uae' } },
  KW: { name: '쿠웨이트', cap: '쿠웨이트시티', reg: 'AS', flag: { t: 'kuwait' } },
  JO: { name: '요르단', cap: '암만', reg: 'AS', flag: { t: 'jordan' } },
  BH: { name: '바레인', cap: '마나마', reg: 'AS', flag: { t: 'serrated', bg: '#CE1126', teeth: 5 } },
  QA: { name: '카타르', cap: '도하', reg: 'AS', flag: { t: 'serrated', bg: '#8D1B3D', teeth: 9 } },

  // Africa (13)
  ML: { name: '말리', cap: '바마코', reg: 'AF', flag: { t: 'v', c: ['#14B53A', '#FCD116', '#CE1126'] } },
  GN: { name: '기니', cap: '코나크리', reg: 'AF', flag: { t: 'v', c: ['#CE1126', '#FCD116', '#009460'] } },
  SN: { name: '세네갈', cap: '다카르', reg: 'AF', flag: { t: 'vstar', c: ['#00853F', '#FDEF42', '#E31B23'], star: '#00853F' } },
  CM: { name: '카메룬', cap: '야운데', reg: 'AF', flag: { t: 'vstar', c: ['#007A5E', '#CE1126', '#FCD116'], star: '#FCD116' } },
  GH: { name: '가나', cap: '아크라', reg: 'AF', flag: { t: 'hstar', c: ['#CF0921', '#FCD20F', '#006B3F'], star: '#000000' } },
  NG: { name: '나이지리아', cap: '아부자', reg: 'AF', flag: { t: 'v', c: ['#008751', '#FFFFFF', '#008751'] } },
  CI: { name: '코트디부아르', cap: '야무수크로', reg: 'AF', flag: { t: 'v', c: ['#F77F00', '#FFFFFF', '#009A44'] } },
  SL: { name: '시에라리온', cap: '프리타운', reg: 'AF', flag: { t: 'h', c: ['#1EB53A', '#FFFFFF', '#0072C6'] } },
  GA: { name: '가봉', cap: '리브르빌', reg: 'AF', flag: { t: 'h', c: ['#009E60', '#FCD116', '#3A75C4'] } },
  MA: { name: '모로코', cap: '라바트', reg: 'AF', flag: { t: 'morocco' } },
  TN: { name: '튀니지', cap: '튀니스', reg: 'AF', flag: { t: 'tunisia' } },
  DZ: { name: '알제리', cap: '알제', reg: 'AF', flag: { t: 'algeria' } },
  ZA: { name: '남아프리카공화국', cap: '프리토리아', reg: 'AF', flag: { t: 'southafrica' } },

  // Americas (9)
  PE: { name: '페루', cap: '리마', reg: 'AM', flag: { t: 'v', c: ['#D91023', '#FFFFFF', '#D91023'] } },
  BO: { name: '볼리비아', cap: '수크레', reg: 'AM', flag: { t: 'h', c: ['#D52B1E', '#F9E300', '#007934'] } },
  CO: { name: '콜롬비아', cap: '보고타', reg: 'AM', flag: { t: 'h', c: ['#FCD116', '#003893', '#CE1126'], w: [2, 1, 1] } },
  AR: { name: '아르헨티나', cap: '부에노스아이레스', reg: 'AM', flag: { t: 'argentina' } },
  CL: { name: '칠레', cap: '산티아고', reg: 'AM', flag: { t: 'chile' } },
  CU: { name: '쿠바', cap: '아바나', reg: 'AM', flag: { t: 'cuba' } },
  CR: { name: '코스타리카', cap: '산호세', reg: 'AM', flag: { t: 'h', c: ['#002B7F', '#FFFFFF', '#CE1126', '#FFFFFF', '#002B7F'], w: [1, 1, 2, 1, 1] } },
  PA: { name: '파나마', cap: '파나마시티', reg: 'AM', flag: { t: 'panama' } },
  JM: { name: '자메이카', cap: '킹스턴', reg: 'AM', flag: { t: 'jamaica' } },
  BS: { name: '바하마', cap: '나소', reg: 'AM', flag: { t: 'bahamas' } },

  // Oceania (3)
  AU: { name: '호주', cap: '캔버라', reg: 'OC', flag: { t: 'australia' } },
  NZ: { name: '뉴질랜드', cap: '웰링턴', reg: 'OC', flag: { t: 'newzealand' } },
  PW: { name: '팔라우', cap: '응게룰무드', reg: 'OC', flag: { t: 'disc', bg: '#4AADD6', c: '#FFDE00', x: 0.45, y: 0.5, r: 0.36 } }
};

// Capitals + regions of the 16 core delegates (UN has no capital -> excluded from capital quiz)
export const CORE_META = {
  PL: { cap: '바르샤바', reg: 'EU' }, CH: { cap: '베른', reg: 'EU' }, KR: { cap: '서울', reg: 'AS' },
  US: { cap: '워싱턴 D.C.', reg: 'AM' }, GB: { cap: '런던', reg: 'EU' }, FR: { cap: '파리', reg: 'EU' },
  DE: { cap: '베를린', reg: 'EU' }, JP: { cap: '도쿄', reg: 'AS' }, CZ: { cap: '프라하', reg: 'EU' },
  IT: { cap: '로마', reg: 'EU' }, UA: { cap: '키이우', reg: 'EU' }, SE: { cap: '스톡홀름', reg: 'EU' },
  CA: { cap: '오타와', reg: 'AM' }, BR: { cap: '브라질리아', reg: 'AM' }, ES: { cap: '마드리드', reg: 'EU' }
};

// Look-alike flag groups (genuinely confusable yet visually distinct — fair & brutal!)
export const LOOKALIKE_GROUPS = [
  ['PL', 'ID', 'SG', 'AT', 'LV'],
  ['NL', 'LU', 'RU', 'FR', 'CR', 'TH'],
  ['IE', 'IT', 'CI', 'HU', 'NG', 'IN'],
  ['RO', 'BE', 'ML', 'GN', 'SN', 'CM', 'GH'],
  ['NO', 'IS', 'DK', 'FI', 'SE', 'GB', 'GE'],
  ['DE', 'BE', 'EE', 'YE', 'BO', 'LT', 'MM'],
  ['AM', 'CO', 'BO', 'LT', 'GA', 'GH', 'MM'],
  ['PE', 'AT', 'LV', 'CA', 'NG', 'CH'],
  ['BG', 'HU', 'SL', 'IT', 'LT', 'UZ', 'AZ'],
  ['JP', 'BD', 'PW', 'LA', 'CH'],
  ['CN', 'VN', 'TR', 'TN', 'MA', 'MK'],
  ['TR', 'TN', 'DZ', 'PK', 'AZ', 'SG', 'MY'],
  ['UA', 'SE', 'SL', 'AR', 'FI', 'IL', 'BS'],
  ['TH', 'CR', 'GR', 'US', 'MY', 'CU', 'CL', 'CZ', 'PH'],
  ['AE', 'KW', 'JO', 'YE', 'BH', 'QA', 'ZA'],
  ['AU', 'NZ', 'GB', 'US', 'MY', 'CL', 'PA'],
  ['JM', 'ZA', 'BS', 'GY', 'BR', 'PT']
];

export const EXTRA_CODES = Object.keys(EXTRA_COUNTRIES);

export function extraNpcLines(code) {
  const c = EXTRA_COUNTRIES[code];
  if (!c) return [];
  return [
    `${c.name} 대표로 왔어요! 우리 수도는 ${c.cap}랍니다.`,
    `${c.cap}에도 언젠가 꼭 놀러 오세요. 제네바랑은 또 다른 매력이 있어요.`,
    `${c.name} 국기를 한눈에 알아보셨나요? 퀴즈에서 비슷한 국기랑 헷갈리는 분이 많대요.`,
    `제네바 국제회의가 끝나면 ${c.name}로 돌아가야 하는데, 광장이 너무 좋아서 고민이에요.`
  ];
}

function star(ctx, cx, cy, r, dir = -Math.PI / 2, color = '#fff', points = 5, innerRatio = 0.382) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = dir + (i * Math.PI) / points;
    const rr = i % 2 === 0 ? r : r * innerRatio;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawMiniUnionJack(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = '#012169';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = h * 0.20;
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
  ctx.stroke();
  ctx.strokeStyle = '#C8102E';
  ctx.lineWidth = h * 0.08;
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x + w * 0.5 - h * 0.16, y, h * 0.32, h);
  ctx.fillRect(x, y + h * 0.5 - h * 0.16, w, h * 0.32);
  ctx.fillStyle = '#C8102E';
  ctx.fillRect(x + w * 0.5 - h * 0.095, y, h * 0.19, h);
  ctx.fillRect(x, y + h * 0.5 - h * 0.095, w, h * 0.19);
  ctx.restore();
}

function bands(ctx, W, H, spec) {
  const n = spec.c.length;
  const w = spec.w || spec.c.map(() => 1);
  const total = w.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (let i = 0; i < n; i++) {
    const frac = w[i] / total;
    ctx.fillStyle = spec.c[i];
    if (spec.t === 'h' || spec.t === 'hstar') ctx.fillRect(0, Math.floor(acc * H), W, Math.ceil(frac * H) + 1);
    else ctx.fillRect(Math.floor(acc * W), 0, Math.ceil(frac * W) + 1, H);
    acc += frac;
  }
}

// Draws any extra nation's 3:2 flag onto a W x H canvas context
export function drawExtraFlag(ctx, W, H, code) {
  const f = EXTRA_COUNTRIES[code]?.flag;
  if (!f) {
    ctx.fillStyle = '#888';
    ctx.fillRect(0, 0, W, H);
    return;
  }
  if (f.t === 'h' || f.t === 'v') {
    bands(ctx, W, H, f);
  } else if (f.t === 'vstar' || f.t === 'hstar') {
    bands(ctx, W, H, f);
    star(ctx, W * 0.5, H * 0.5, H * 0.145, -Math.PI / 2, f.star);
  } else if (f.t === 'nordic') {
    ctx.fillStyle = f.bg; ctx.fillRect(0, 0, W, H);
    const th = f.th * H;
    ctx.fillStyle = f.cross;
    ctx.fillRect(f.cx * W - th * 0.5, 0, th, H);
    ctx.fillRect(0, H * 0.5 - th * 0.5, W, th);
    if (f.inner) {
      const ith = f.ith * H;
      ctx.fillStyle = f.inner;
      ctx.fillRect(f.cx * W - ith * 0.5, 0, ith, H);
      ctx.fillRect(0, H * 0.5 - ith * 0.5, W, ith);
    }
  } else if (f.t === 'disc') {
    ctx.fillStyle = f.bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = f.c;
    ctx.beginPath(); ctx.arc(W * f.x, H * f.y, H * f.r, 0, Math.PI * 2); ctx.fill();
  } else if (f.t === 'greece') {
    const sh = H / 9;
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#0D5EAF' : '#FFFFFF';
      ctx.fillRect(0, i * sh, W, sh + 1);
    }
    const cs = sh * 5;
    ctx.fillStyle = '#0D5EAF'; ctx.fillRect(0, 0, cs, cs);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cs * 0.5 - sh * 0.5, 0, sh, cs);
    ctx.fillRect(0, sh * 2, cs, sh);
  } else if (f.t === 'georgia') {
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FF0000';
    const bw = H * 0.20;
    ctx.fillRect(W * 0.5 - bw * 0.5, 0, bw, H);
    ctx.fillRect(0, H * 0.5 - bw * 0.5, W, bw);
    for (const [qx, qy] of [[0.22, 0.21], [0.78, 0.21], [0.22, 0.79], [0.78, 0.79]]) {
      const cx = W * qx, cy = H * qy, a = H * 0.14, t = H * 0.045;
      ctx.fillRect(cx - t * 0.5, cy - a * 0.5, t, a);
      ctx.fillRect(cx - a * 0.5, cy - t * 0.5, a, t);
    }
  } else if (f.t === 'azerbaijan') {
    ctx.fillStyle = '#00B5E2'; ctx.fillRect(0, 0, W, H / 3 + 1);
    ctx.fillStyle = '#EF3340'; ctx.fillRect(0, H / 3, W, H / 3 + 1);
    ctx.fillStyle = '#509E2F'; ctx.fillRect(0, (2 * H) / 3, W, H / 3 + 1);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(W * 0.48, H * 0.5, H * 0.13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#EF3340';
    ctx.beginPath(); ctx.arc(W * 0.505, H * 0.5, H * 0.105, 0, Math.PI * 2); ctx.fill();
    star(ctx, W * 0.56, H * 0.5, H * 0.07, 0, '#FFFFFF', 8, 0.45);
  } else if (f.t === 'portugal') {
    ctx.fillStyle = '#006600'; ctx.fillRect(0, 0, W * 0.40, H);
    ctx.fillStyle = '#FF0000'; ctx.fillRect(W * 0.40, 0, W * 0.60, H);
    const cx = W * 0.40, cy = H * 0.5, r = H * 0.22;
    ctx.strokeStyle = '#FFCC00'; ctx.lineWidth = H * 0.025;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
    ctx.fillStyle = '#DA291C';
    ctx.fillRect(cx - r * 0.48, cy - r * 0.52, r * 0.96, r * 1.04);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx - r * 0.28, cy - r * 0.32, r * 0.56, r * 0.64);
  } else if (f.t === 'macedonia') {
    ctx.fillStyle = '#D20000'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FFE600';
    const cx = W * 0.5, cy = H * 0.5;
    const rays = [
      [[0, 0], [W * 0.14, 0]], [[W * 0.86, 0], [W, 0]],
      [[0, H], [W * 0.14, H]], [[W * 0.86, H], [W, H]],
      [[W * 0.45, 0], [W * 0.55, 0]], [[W * 0.45, H], [W * 0.55, H]],
      [[0, H * 0.40], [0, H * 0.60]], [[W, H * 0.40], [W, H * 0.60]]
    ];
    for (const [p1, p2] of rays) {
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#D20000'; ctx.beginPath(); ctx.arc(cx, cy, H * 0.20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFE600'; ctx.beginPath(); ctx.arc(cx, cy, H * 0.16, 0, Math.PI * 2); ctx.fill();
  } else if (f.t === 'turkey') {
    ctx.fillStyle = '#E30A17'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(W * 0.35, H * 0.5, H * 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E30A17';
    ctx.beginPath(); ctx.arc(W * 0.35 + H * 0.06, H * 0.5, H * 0.20, 0, Math.PI * 2); ctx.fill();
    star(ctx, W * 0.52, H * 0.5, H * 0.125, -Math.PI * 0.1, '#FFFFFF');
  } else if (f.t === 'tunisia') {
    ctx.fillStyle = '#E70013'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, H * 0.26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E70013';
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, H * 0.19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(W * 0.5 + H * 0.048, H * 0.5, H * 0.15, 0, Math.PI * 2); ctx.fill();
    star(ctx, W * 0.5 + H * 0.065, H * 0.5, H * 0.095, -Math.PI * 0.1, '#E70013');
  } else if (f.t === 'algeria') {
    ctx.fillStyle = '#006233'; ctx.fillRect(0, 0, W * 0.5, H);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(W * 0.5, 0, W * 0.5, H);
    ctx.fillStyle = '#D21034';
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, H * 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#006233';
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W * 0.5, H); ctx.clip();
    ctx.beginPath(); ctx.arc(W * 0.5 + H * 0.055, H * 0.5, H * 0.20, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#FFFFFF';
    ctx.save(); ctx.beginPath(); ctx.rect(W * 0.5, 0, W * 0.5, H); ctx.clip();
    ctx.beginPath(); ctx.arc(W * 0.5 + H * 0.055, H * 0.5, H * 0.20, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    star(ctx, W * 0.5 + H * 0.10, H * 0.5, H * 0.105, -Math.PI * 0.1, '#D21034');
  } else if (f.t === 'morocco') {
    ctx.fillStyle = '#C1272D'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#006233'; ctx.lineWidth = H * 0.036; ctx.lineJoin = 'miter';
    const cx = W * 0.5, cy = H * 0.5, r = H * 0.22;
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const p = pts[(i * 2) % 5];
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    }
    ctx.closePath(); ctx.stroke();
  } else if (f.t === 'israel') {
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#0038B8';
    ctx.fillRect(0, H * 0.094, W, H * 0.156);
    ctx.fillRect(0, H * 0.75, W, H * 0.156);
    ctx.strokeStyle = '#0038B8'; ctx.lineWidth = H * 0.03; ctx.lineJoin = 'miter';
    const r = H * 0.19, cx = W * 0.5, cy = H * 0.5;
    for (const dir of [-Math.PI / 2, Math.PI / 2]) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = dir + (i * Math.PI * 2) / 3;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.stroke();
    }
  } else if (f.t === 'china') {
    ctx.fillStyle = '#DE2910'; ctx.fillRect(0, 0, W, H);
    const u = W / 30;
    star(ctx, 5 * u, 5 * u, 3 * u, -Math.PI / 2, '#FFDE00');
    for (const [sx, sy] of [[10, 2], [12, 4], [12, 7], [10, 9]]) {
      star(ctx, sx * u, sy * u, u, Math.atan2(5 - sy, 5 - sx), '#FFDE00');
    }
  } else if (f.t === 'vietnam') {
    ctx.fillStyle = '#DA251D'; ctx.fillRect(0, 0, W, H);
    star(ctx, W * 0.5, H * 0.5, H * 0.30, -Math.PI / 2, '#FFFF00');
  } else if (f.t === 'singapore') {
    ctx.fillStyle = '#EF3340'; ctx.fillRect(0, 0, W, H * 0.5);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, H * 0.5, W, H * 0.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(W * 0.18, H * 0.25, H * 0.165, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#EF3340';
    ctx.beginPath(); ctx.arc(W * 0.215, H * 0.25, H * 0.145, 0, Math.PI * 2); ctx.fill();
    const scx = W * 0.285, scy = H * 0.255, sr = H * 0.088;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      star(ctx, scx + Math.cos(a) * sr, scy + Math.sin(a) * sr, H * 0.036, -Math.PI / 2, '#FFFFFF');
    }
  } else if (f.t === 'myanmar') {
    ctx.fillStyle = '#FECB00'; ctx.fillRect(0, 0, W, H / 3 + 1);
    ctx.fillStyle = '#34B233'; ctx.fillRect(0, H / 3, W, H / 3 + 1);
    ctx.fillStyle = '#EA2839'; ctx.fillRect(0, (2 * H) / 3, W, H / 3 + 1);
    star(ctx, W * 0.5, H * 0.53, H * 0.32, -Math.PI / 2, '#FFFFFF');
  } else if (f.t === 'laos') {
    ctx.fillStyle = '#CE1126'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#002868'; ctx.fillRect(0, H * 0.25, W, H * 0.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, H * 0.20, 0, Math.PI * 2); ctx.fill();
  } else if (f.t === 'philippines') {
    ctx.fillStyle = '#0038A8'; ctx.fillRect(0, 0, W, H * 0.5);
    ctx.fillStyle = '#CE1126'; ctx.fillRect(0, H * 0.5, W, H * 0.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.45, H * 0.5); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    const sx = W * 0.16, sy = H * 0.5;
    star(ctx, sx, sy, H * 0.16, 0, '#FCD116', 8, 0.55);
    star(ctx, W * 0.06, H * 0.14, H * 0.055, -Math.PI / 2, '#FCD116');
    star(ctx, W * 0.06, H * 0.86, H * 0.055, -Math.PI / 2, '#FCD116');
    star(ctx, W * 0.36, H * 0.5, H * 0.055, -Math.PI / 2, '#FCD116');
  } else if (f.t === 'malaysia') {
    const sh = H / 14;
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#CC0001' : '#FFFFFF';
      ctx.fillRect(0, i * sh, W, sh + 1);
    }
    const cw = W * 0.5, ch = sh * 8;
    ctx.fillStyle = '#010066'; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#FFCC00';
    ctx.beginPath(); ctx.arc(cw * 0.42, ch * 0.5, ch * 0.34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#010066';
    ctx.beginPath(); ctx.arc(cw * 0.48, ch * 0.5, ch * 0.29, 0, Math.PI * 2); ctx.fill();
    star(ctx, cw * 0.65, ch * 0.5, ch * 0.22, 0, '#FFCC00', 14, 0.45);
  } else if (f.t === 'pakistan') {
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W * 0.25, H);
    ctx.fillStyle = '#01411C'; ctx.fillRect(W * 0.25, 0, W * 0.75, H);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(W * 0.62, H * 0.5, H * 0.27, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#01411C';
    ctx.beginPath(); ctx.arc(W * 0.665, H * 0.45, H * 0.24, 0, Math.PI * 2); ctx.fill();
    star(ctx, W * 0.72, H * 0.38, H * 0.095, -Math.PI * 0.3, '#FFFFFF');
  } else if (f.t === 'uzbekistan') {
    ctx.fillStyle = '#0099B5'; ctx.fillRect(0, 0, W, H * 0.32);
    ctx.fillStyle = '#CE1126'; ctx.fillRect(0, H * 0.32, W, H * 0.025);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, H * 0.345, W, H * 0.31);
    ctx.fillStyle = '#CE1126'; ctx.fillRect(0, H * 0.655, W, H * 0.025);
    ctx.fillStyle = '#1EB53A'; ctx.fillRect(0, H * 0.68, W, H * 0.32);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(W * 0.14, H * 0.16, H * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0099B5';
    ctx.beginPath(); ctx.arc(W * 0.162, H * 0.16, H * 0.095, 0, Math.PI * 2); ctx.fill();
    for (let r = 0; r < 3; r++) {
      const cols = r === 0 ? 3 : r === 1 ? 4 : 5;
      for (let c = 0; c < cols; c++) {
        star(ctx, W * (0.37 - (cols - 1 - c) * 0.042), H * (0.08 + r * 0.08), H * 0.026, -Math.PI / 2, '#FFFFFF');
      }
    }
  } else if (f.t === 'uae') {
    ctx.fillStyle = '#00732F'; ctx.fillRect(0, 0, W, H / 3 + 1);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, H / 3, W, H / 3 + 1);
    ctx.fillStyle = '#000000'; ctx.fillRect(0, (2 * H) / 3, W, H / 3 + 1);
    ctx.fillStyle = '#FF0000'; ctx.fillRect(0, 0, W * 0.25, H);
  } else if (f.t === 'kuwait') {
    ctx.fillStyle = '#007A3D'; ctx.fillRect(0, 0, W, H / 3 + 1);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, H / 3, W, H / 3 + 1);
    ctx.fillStyle = '#CE1126'; ctx.fillRect(0, (2 * H) / 3, W, H / 3 + 1);
    ctx.fillStyle = '#000000';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.25, H / 3); ctx.lineTo(W * 0.25, (2 * H) / 3); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  } else if (f.t === 'jordan') {
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H / 3 + 1);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, H / 3, W, H / 3 + 1);
    ctx.fillStyle = '#007A3D'; ctx.fillRect(0, (2 * H) / 3, W, H / 3 + 1);
    ctx.fillStyle = '#CE1126';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.48, H * 0.5); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    star(ctx, W * 0.16, H * 0.5, H * 0.08, -Math.PI / 2, '#FFFFFF', 7, 0.45);
  } else if (f.t === 'serrated') {
    ctx.fillStyle = f.bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FFFFFF';
    const x0 = W * 0.26, x1 = W * 0.38, n = f.teeth;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(x0, 0);
    for (let i = 0; i < n; i++) {
      ctx.lineTo(x1, ((i + 0.5) / n) * H);
      ctx.lineTo(x0, ((i + 1) / n) * H);
    }
    ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  } else if (f.t === 'southafrica') {
    ctx.fillStyle = '#DE3831'; ctx.fillRect(0, 0, W, H * 0.5);
    ctx.fillStyle = '#002395'; ctx.fillRect(0, H * 0.5, W, H * 0.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(W * 0.20, 0); ctx.lineTo(W * 0.50, H * 0.36); ctx.lineTo(W, H * 0.36);
    ctx.lineTo(W, H * 0.64); ctx.lineTo(W * 0.50, H * 0.64); ctx.lineTo(W * 0.20, H); ctx.lineTo(0, H);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#007A4D';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(W * 0.13, 0); ctx.lineTo(W * 0.47, H * 0.41); ctx.lineTo(W, H * 0.41);
    ctx.lineTo(W, H * 0.59); ctx.lineTo(W * 0.47, H * 0.59); ctx.lineTo(W * 0.13, H); ctx.lineTo(0, H);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFB612';
    ctx.beginPath(); ctx.moveTo(0, H * 0.12); ctx.lineTo(W * 0.33, H * 0.5); ctx.lineTo(0, H * 0.88); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#000000';
    ctx.beginPath(); ctx.moveTo(0, H * 0.21); ctx.lineTo(W * 0.25, H * 0.5); ctx.lineTo(0, H * 0.79); ctx.closePath(); ctx.fill();
  } else if (f.t === 'india') {
    ctx.fillStyle = '#FF9933'; ctx.fillRect(0, 0, W, H / 3 + 1);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, H / 3, W, H / 3 + 1);
    ctx.fillStyle = '#138808'; ctx.fillRect(0, (2 * H) / 3, W, H / 3 + 1);
    const cx = W * 0.5, cy = H * 0.5, r = H * 0.125;
    ctx.strokeStyle = '#000080'; ctx.lineWidth = H * 0.012;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI * 2) / 24;
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    ctx.stroke();
    ctx.fillStyle = '#000080';
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.14, 0, Math.PI * 2); ctx.fill();
  } else if (f.t === 'argentina') {
    ctx.fillStyle = '#74ACDF'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, H / 3, W, H / 3 + 1);
    const cx = W * 0.5, cy = H * 0.5, r = H * 0.075;
    ctx.strokeStyle = '#F6B40E'; ctx.lineWidth = H * 0.008;
    ctx.beginPath();
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI * 2) / 32;
      ctx.moveTo(cx + Math.cos(a) * r * 1.05, cy + Math.sin(a) * r * 1.05);
      ctx.lineTo(cx + Math.cos(a) * r * (i % 2 ? 1.55 : 1.8), cy + Math.sin(a) * r * (i % 2 ? 1.55 : 1.8));
    }
    ctx.stroke();
    ctx.fillStyle = '#F6B40E';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  } else if (f.t === 'chile') {
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H * 0.5);
    ctx.fillStyle = '#D52B1E'; ctx.fillRect(0, H * 0.5, W, H * 0.5);
    ctx.fillStyle = '#0039A6'; ctx.fillRect(0, 0, W / 3, H * 0.5);
    star(ctx, W / 6, H * 0.25, H * 0.135, -Math.PI / 2, '#FFFFFF');
  } else if (f.t === 'cuba') {
    const sh = H / 5;
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#002A8F' : '#FFFFFF';
      ctx.fillRect(0, i * sh, W, sh + 1);
    }
    ctx.fillStyle = '#CF142B';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.44, H * 0.5); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    star(ctx, W * 0.15, H * 0.5, H * 0.145, -Math.PI / 2, '#FFFFFF');
  } else if (f.t === 'panama') {
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#D21034'; ctx.fillRect(W * 0.5, 0, W * 0.5, H * 0.5);
    ctx.fillStyle = '#005293'; ctx.fillRect(0, H * 0.5, W * 0.5, H * 0.5);
    star(ctx, W * 0.25, H * 0.25, H * 0.13, -Math.PI / 2, '#005293');
    star(ctx, W * 0.75, H * 0.75, H * 0.13, -Math.PI / 2, '#D21034');
  } else if (f.t === 'jamaica') {
    ctx.fillStyle = '#009B3A'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#000000';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.5, H * 0.5); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W * 0.5, H * 0.5); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#FED100'; ctx.lineWidth = H * 0.18;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, H); ctx.moveTo(W, 0); ctx.lineTo(0, H); ctx.stroke();
  } else if (f.t === 'bahamas') {
    ctx.fillStyle = '#00778B'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FFC72C'; ctx.fillRect(0, H / 3, W, H / 3);
    ctx.fillStyle = '#000000';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.44, H * 0.5); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  } else if (f.t === 'australia') {
    ctx.fillStyle = '#012169'; ctx.fillRect(0, 0, W, H);
    drawMiniUnionJack(ctx, 0, 0, W * 0.5, H * 0.5);
    star(ctx, W * 0.25, H * 0.75, H * 0.135, -Math.PI / 2, '#FFFFFF', 7, 0.44);
    for (const [sx, sy, r, pts] of [[0.75, 0.18, 0.068, 7], [0.63, 0.44, 0.068, 7], [0.86, 0.37, 0.068, 7], [0.75, 0.82, 0.068, 7], [0.80, 0.55, 0.042, 5]]) {
      star(ctx, W * sx, H * sy, H * r, -Math.PI / 2, '#FFFFFF', pts, 0.44);
    }
  } else if (f.t === 'newzealand') {
    ctx.fillStyle = '#012169'; ctx.fillRect(0, 0, W, H);
    drawMiniUnionJack(ctx, 0, 0, W * 0.5, H * 0.5);
    for (const [sx, sy, r] of [[0.76, 0.20, 0.068], [0.65, 0.42, 0.062], [0.86, 0.38, 0.056], [0.76, 0.80, 0.074]]) {
      star(ctx, W * sx, H * sy, H * (r + 0.022), -Math.PI / 2, '#FFFFFF');
      star(ctx, W * sx, H * sy, H * r, -Math.PI / 2, '#CC142B');
    }
  }
}

// Fast equirectangular 256x128 wrap for NPC countryballs (keeps boot snappy even with 48 NPCs)
export function drawExtraBallTexture(ctx, W, H, code) {
  const fw = 256, fh = 170;
  const fc = document.createElement('canvas');
  fc.width = fw; fc.height = fh;
  drawExtraFlag(fc.getContext('2d'), fw, fh, code);
  const src = fc.getContext('2d').getImageData(0, 0, fw, fh).data;
  const img = ctx.createImageData(W, H);
  const out = img.data;
  const LON = 1.22;
  const LAT = 0.80;
  for (let py = 0; py < H; py++) {
    const lat = (0.5 - py / (H - 1)) * Math.PI;
    const fv = Math.max(0, Math.min(1, 0.5 - lat / (2 * LAT)));
    const sy = Math.min(fh - 1, Math.floor(fv * (fh - 1)));
    for (let px = 0; px < W; px++) {
      const lon = (px / (W - 1) - 0.5) * Math.PI * 2;
      const fu = Math.max(0, Math.min(1, 0.5 + lon / (2 * LON)));
      const sx = Math.min(fw - 1, Math.floor(fu * (fw - 1)));
      const si = (sy * fw + sx) * 4;
      const di = (py * W + px) * 4;
      out[di] = src[si]; out[di + 1] = src[si + 1]; out[di + 2] = src[si + 2]; out[di + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}
