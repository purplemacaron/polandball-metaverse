import * as THREE from 'three';
import { getWoodTex } from './textures.js';

export const EXPR_LIST = ['Happy', 'Joy', 'Neutral', 'Angry', 'Sad', 'Shocked', 'Wink', 'Sleepy'];

export const COUNTRY_LIST = [
  'PL', 'CH', 'UN', 'KR', 'US', 'GB', 'FR', 'DE',
  'JP', 'CZ', 'IT', 'UA', 'SE', 'CA', 'BR', 'ES'
];

// Pure official country names ONLY (ZERO ~공, ZERO ~볼!)
export const COUNTRY_NAMES = {
  PL: '폴란드',
  CH: '스위스',
  UN: '유엔',
  KR: '대한민국',
  US: '미국',
  GB: '영국',
  FR: '프랑스',
  DE: '독일',
  JP: '일본',
  CZ: '체코',
  IT: '이탈리아',
  UA: '우크라이나',
  SE: '스웨덴',
  CA: '캐나다',
  BR: '브라질',
  ES: '스페인'
};

export const NPC_DIALOGUES = {
  PL: [
    '제네바 광장 공기가 정말 상쾌하네요! 팔레 데 나시옹에서 2023~2025 세계지도 합작도 꼭 보고 가세요.',
    '우주 진출은 아직 준비 중이지만, 제네바 국제회의에는 빠지지 않고 참석하고 있어요!',
    '카페 뒤 부르드푸르에 가면 따뜻한 피에로기랑 에스프레소가 준비되어 있답니다.'
  ],
  CH: [
    '제네바에 오신 걸 환영합니다! 어떤 분쟁이 있든 여기서는 언제나 중립과 평화가 원칙이에요.',
    '남쪽 레만 호수에서 140미터 높이로 치솟는 제트 도 분수와 꽃시계는 꼭 들러보셔야 해요.',
    '시계처럼 정확한 일정으로 국제회의가 진행 중입니다. 호반 산책로도 천천히 걸어보세요.'
  ],
  UN: [
    '제네바 팔레 데 나시옹 광장에 모인 세계 각국 대표들을 환영합니다.',
    '레만 작업실의 국기 퀴즈 단말기에서 세계 각국 국기 상식을 겨뤄볼 수 있어요.',
    '다양한 나라가 한 광장에 모여 대화하고 음악을 나누는 것이 바로 제네바의 정신이죠.'
  ],
  KR: [
    '안녕하세요! 제네바까지 오느라 비행기 오래 탔는데 레만 호수 풍경 보니 피로가 싹 풀리네요.',
    '생피에르 아틀리에에 가면 원하는 국가 외형과 소품으로 자유롭게 갈아입을 수 있어요!',
    '카페 게임 테이블에서 국기 카드 짝맞추기 한 판 해보셨나요? 은근 중독성 있더라고요.'
  ],
  US: [
    '제네바 회의 잠깐 쉬는 시간에 선글라스 쓰고 광장 산책 중이야. 날씨 끝내주네!',
    '제네바 차고 앞 스타트 게이트에서 호반 체크포인트 타임어택 레이스에 도전해봐!',
    '오픈톱 스포츠카로 석조 산책로 한 바퀴 돌면 기분이 확 트인다고.'
  ],
  GB: [
    '실크헷과 단안경을 갖춰 입어야 비로소 외교 무대에 설 자격이 생기는 법이지요.',
    '차 한 잔의 여유가 필요하다면 남서쪽 카페 뒤 부르드푸르를 추천합니다.',
    '생피에르 아틀리에에서 다양한 모자와 소품을 직접 착용해 보실 수 있습니다.'
  ],
  FR: [
    '제네바는 프랑스 국경 바로 옆이라 걸어서도 금방이지요. 바게트 향기가 여기까지 나는 것 같아요.',
    '빅토리아 홀 무대에서 그랜드 피아노를 직접 연주해 보셨나요? 음향이 아주 훌륭하답니다.',
    '유럽풍 석조 거리를 거닐며 미술관 합작 작품을 감상하는 오후가 제일 좋아요.'
  ],
  DE: [
    '모든 건물과 석조 보행로가 깔끔하게 정돈되어 있군요. 제네바의 질서는 마음에 듭니다.',
    '기록관에서 규정과 연표를 읽고 나면 이 광장의 역사를 한눈에 알 수 있습니다.',
    '차고 앞 정비 콘솔에서 차량 클락션 튜닝과 위치 초기화도 가능합니다.'
  ],
  JP: [
    '알프스 설산과 레만 호수가 어우러진 풍경이 정말 평화롭네요.',
    '작업실 이젤에 직접 손그림을 그려두면 건물 안 벽면에 실시간으로 전시돼요!',
    '남쪽 꽃시계 앞에 서서 E 키를 누르면 맑은 차임벨 소리가 울려 퍼집니다.'
  ],
  CZ: [
    '제네바 광장 벤치에 앉아서 분수 구경하는 게 최고예요. 옆자리 비어 있으니 잠깐 쉬어가세요.',
    '남쪽 잔디밭 미니 축구장에서 공을 골대 안으로 차 넣으면 축하 폭죽이 터져요!',
    '미술관에 걸린 3년 치 세계지도 합작은 확대해서 구석구석 보면 숨은 디테일이 엄청 많아요.'
  ],
  IT: [
    '이탈리아에서 알프스만 넘으면 바로 제네바예요! 에스프레소 향기가 나를 부르네요.',
    '빅토리아 홀의 주크박스를 켜면 신나는 멜로디와 무대 조명이 함께 켜집니다.',
    '남쪽 다리를 건너면 레만 호수와 알프스를 한눈에 보는 전망대 정자가 나와요.'
  ],
  UA: [
    '푸른 하늘과 황금빛 햇살이 레만 호수에 반사되는 모습이 참 아름답네요.',
    '제네바 광장 국기 가로수길을 걸으며 세계 각국 친구들과 인사를 나누고 있어요.',
    '기록관에 들러 연표를 읽어보고, 미술관에서 역대 합작도 감상해 보세요.'
  ],
  SE: [
    '알프스 바람이 북유럽만큼이나 청량하네요. 산책하기 딱 좋은 날이에요.',
    '아틀리에에서 산타 모자나 베레모를 쓰고 호반을 달리면 분위기가 확 달라져요.',
    '다른 유저가 같은 방에 접속하면 실시간으로 채팅하고 함께 돌아다닐 수 있어요!'
  ],
  CA: [
    '안녕! 제네바의 눈 덮인 산봉우리를 보니 고향 로키산맥이 떠오르네.',
    '카페에서 따뜻한 음료 한 잔 마시고 호반 산책로 따라 쭉 걸어보는 걸 추천해!',
    '혹시 국기 퀴즈 만점 도전해봤어? 레만 작업실 앞에서 바로 시작할 수 있어.'
  ],
  BR: [
    '남쪽 잔디밭에 미니 축구장 있는 거 봤어?! 당장 공 차러 가자고!',
    '빅토리아 홀 무대 연단에서 E 키를 누르면 화려한 축하 콘페티가 쏟아져 나와!',
    '제네바가 이렇게 활기찬 도시인 줄 몰랐어. 오늘 하루 종일 놀아야지!'
  ],
  ES: [
    '제네바의 햇살 아래 유럽풍 광장을 걷는 기분이 정말 근사하네요.',
    '오픈톱 카브리올레를 타고 동쪽 다리를 건너 호반 전망대까지 드라이브해 보세요!',
    '팔레 데 나시옹 미술관 안 명예의 전당 트로피 앞에서 E 키를 눌러보세요.'
  ]
};

export const PROP_LIST = [
  '',
  'tophat_monocle',
  'tophat',
  'monocle',
  'sunglasses',
  'baguette',
  'plunger',
  'beret',
  'santa'
];

export const PROP_META = {
  '':               { label: '없음',              short: '없음',   emoji: '○' },
  tophat_monocle:   { label: '실크헷+단안경',      short: '실크헷+단안경', emoji: '🎩' },
  tophat:           { label: '실크헷',            short: '실크헷', emoji: '🎩' },
  monocle:          { label: '단안경',            short: '단안경', emoji: '🧐' },
  sunglasses:       { label: '선글라스',          short: '선글라스', emoji: '😎' },
  baguette:         { label: '바게트',            short: '바게트', emoji: '🥖' },
  plunger:          { label: '뚫어뻥',            short: '뚫어뻥', emoji: '🪠' },
  beret:            { label: '베레모',            short: '베레모', emoji: '🎨' },
  santa:            { label: '크리스마스 모자',    short: '산타모', emoji: '🎅' }
};

export const FLAG_DOT = {
  PL: ['#d92038', '#f8f9fb'],
  CH: ['#d52b1e', '#ffffff'],
  UN: ['#4b92db', '#ffffff'],
  KR: ['#ffffff', '#cd2e3a'],
  US: ['#b22234', '#3c3b6e'],
  GB: ['#012169', '#c8102e'],
  FR: ['#0055a4', '#ef4135'],
  DE: ['#18181b', '#d61822'],
  JP: ['#ffffff', '#bc002d'],
  CZ: ['#11457e', '#d7141a'],
  IT: ['#009246', '#ce2b37'],
  UA: ['#005bbb', '#ffd500'],
  SE: ['#006aa7', '#fecc02'],
  CA: ['#d80621', '#ffffff'],
  BR: ['#009c3b', '#ffdf00'],
  ES: ['#aa151b', '#f1bf00']
};

let sharedBallGeo = null;
let sharedShadowGeo = null;
let sharedShadowMat = null;
const flagTexCache = new Map();
const eyeGroupCache = new Map();

function getBallGeometry() {
  if (sharedBallGeo) return sharedBallGeo;
  const clean = new THREE.SphereGeometry(1.0, 64, 48);
  clean.rotateY(-Math.PI * 0.5);
  const cp = clean.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i);
    const y = cp.getY(i);
    const z = cp.getZ(i);
    const widen = y < 0 ? 1.0 + Math.pow(-y, 1.45) * 0.08 : 1.0 - Math.pow(y, 1.9) * 0.025;
    const sy = y < 0 ? y * 0.84 : y * 0.96;
    cp.setXYZ(i, x * 1.03 * widen, sy + 0.84, z * 1.01 * widen);
  }
  clean.computeVertexNormals();
  sharedBallGeo = clean;
  return sharedBallGeo;
}

function getContactShadowResources() {
  if (sharedShadowGeo) return { geo: sharedShadowGeo, mat: sharedShadowMat };
  sharedShadowGeo = new THREE.CircleGeometry(1.02, 24);
  sharedShadowGeo.rotateX(-Math.PI * 0.5);
  sharedShadowMat = new THREE.MeshBasicMaterial({
    color: 0x10141c,
    transparent: true,
    opacity: 0.24,
    depthWrite: false
  });
  return { geo: sharedShadowGeo, mat: sharedShadowMat };
}

function clamp01(t) {
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

function smoothstep(e0, e1, v) {
  const t = clamp01((v - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function mixRGB(a, b, t) {
  const k = clamp01(t);
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k
  ];
}

// Crisp, zero-gradient-bleed seamless 360-degree 3D flag texture generator for all 16 Geneva nations (1024x512)
export function getFlagTexture(code) {
  if (flagTexCache.has(code)) return flagTexCache.get(code);
  const W = 1024;
  const H = 512;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(W, H);
  const data = img.data;

  const WHITE  = [248, 249, 252];
  const RED_PL = [217, 32, 56];
  const RED_CH = [213, 43, 30];
  const BLU_UN = [75, 146, 219];
  const RED_KR = [205, 46, 58];
  const BLU_KR = [0, 71, 160];
  const BLK    = [22, 24, 30];
  const RED_US = [184, 32, 48];
  const BLU_US = [38, 56, 108];
  const BLU_GB = [1, 33, 105];
  const RED_GB = [200, 16, 46];
  const BLU_FR = [0, 85, 164];
  const RED_FR = [235, 62, 52];
  const RED_DE = [214, 24, 34];
  const GLD_DE = [248, 200, 28];
  const RED_JP = [188, 0, 45];
  const BLU_CZ = [17, 69, 126];
  const RED_CZ = [215, 20, 26];
  const GRN_IT = [0, 146, 70];
  const RED_IT = [206, 43, 55];
  const BLU_UA = [0, 91, 187];
  const YEL_UA = [255, 213, 0];
  const BLU_SE = [0, 106, 167];
  const YEL_SE = [254, 204, 2];
  const RED_CA = [216, 16, 36];
  const GRN_BR = [0, 156, 59];
  const YEL_BR = [255, 223, 0];
  const BLU_BR = [0, 39, 118];
  const RED_ES = [170, 21, 27];
  const YEL_ES = [241, 191, 0];

  const aa = 0.004; // Razor-crisp edge anti-aliasing, ZERO visible color gradient bleed
  const invDiagNorm = 1 / Math.hypot(1, 0.72);

  for (let py = 0; py < H; py++) {
    const v = 1 - py / (H - 1);
    const lat = (v - 0.5) * Math.PI;
    const cl = Math.cos(lat);
    const y = Math.sin(lat);
    for (let px = 0; px < W; px++) {
      const u = px / (W - 1);
      const lon = (u - 0.5) * Math.PI * 2;
      const x = Math.sin(lon) * cl;
      const z = Math.cos(lon) * cl;

      let rgb = RED_PL;
      if (code === 'PL') {
        rgb = mixRGB(WHITE, RED_PL, smoothstep(-aa, aa, y));
      } else if (code === 'CH') {
        const ax = Math.abs(x), ay = Math.abs(y);
        const vBar = smoothstep(0.145 + aa, 0.145 - aa, ax) * smoothstep(0.42 + aa, 0.42 - aa, ay);
        const hBar = smoothstep(0.42 + aa, 0.42 - aa, ax) * smoothstep(0.145 + aa, 0.145 - aa, ay);
        rgb = mixRGB(RED_CH, WHITE, Math.max(vBar, hBar));
      } else if (code === 'UN') {
        const r = Math.hypot(x, y);
        const outerRing = smoothstep(0.46 + aa, 0.46 - aa, r) * smoothstep(0.39 - aa, 0.39 + aa, r) * smoothstep(-0.32, -0.28, y);
        const globeRing = smoothstep(0.32 + aa, 0.32 - aa, r) * smoothstep(0.28 - aa, 0.28 + aa, r);
        const innerRing = smoothstep(0.18 + aa, 0.18 - aa, r) * smoothstep(0.15 - aa, 0.15 + aa, r);
        const axes = (smoothstep(0.018 + aa, 0.018 - aa, Math.abs(x)) + smoothstep(0.018 + aa, 0.018 - aa, Math.abs(y))) * smoothstep(0.31 + aa, 0.31 - aa, r);
        const diagAxes = (smoothstep(0.016 + aa, 0.016 - aa, Math.abs(x - y) * 0.707) + smoothstep(0.016 + aa, 0.016 - aa, Math.abs(x + y) * 0.707)) * smoothstep(0.31 + aa, 0.31 - aa, r);
        rgb = mixRGB(BLU_UN, WHITE, Math.min(1, Math.max(outerRing, globeRing, innerRing, axes, diagAxes)));
      } else if (code === 'KR') {
        rgb = WHITE;
        const r = Math.hypot(x, y);
        if (r < 0.34 + aa) {
          const inDisc = smoothstep(0.32 + aa, 0.32 - aa, r);
          // Taegeuk S-curve split
          const sCurve = y - Math.sin((x / 0.32) * Math.PI) * 0.095;
          const isRed = smoothstep(-aa, aa, sCurve);
          const tCol = mixRGB(BLU_KR, RED_KR, isRed);
          rgb = mixRGB(WHITE, tCol, inDisc);
        } else {
          // Clean 4 corner trigrams (Geon, Gon, Gam, Ri)
          const ax = Math.abs(x), ay = Math.abs(y);
          const diag = (ax + ay) * 0.7071;
          const perp = Math.abs(ax - ay) * 0.7071;
          if (perp < 0.13 && diag > 0.45 && diag < 0.66) {
            const bar = ((diag - 0.45) / 0.07) % 1;
            const onBar = bar < 0.56 ? 1 : 0;
            const splitGap = (x > 0 && y < 0) || (x < 0 && y < 0 && Math.floor((diag - 0.45) / 0.07) === 1) || (x > 0 && y > 0 && Math.floor((diag - 0.45) / 0.07) !== 1);
            const inGap = splitGap && perp < 0.022;
            if (onBar && !inGap) rgb = BLK;
          }
        }
      } else if (code === 'US') {
        const stripe = Math.floor((y + 1.0) * 6.5);
        rgb = stripe % 2 === 0 ? RED_US : WHITE;
        const inCanton = x < 0.04 && y > 0.02 && z > -0.25;
        if (inCanton) {
          rgb = BLU_US;
          const gx = ((x + 1.0) * 6.5) % 1;
          const gy = ((y + 1.0) * 6.5) % 1;
          if (Math.hypot(gx - 0.5, gy - 0.5) < 0.18) rgb = WHITE;
        }
      } else if (code === 'DE') {
        rgb = mixRGB(GLD_DE, RED_DE, smoothstep(-0.31 - aa, -0.31 + aa, y));
        rgb = mixRGB(rgb, BLK, smoothstep(0.31 - aa, 0.31 + aa, y));
      } else if (code === 'JP') {
        const r = Math.hypot(x, y);
        rgb = mixRGB(WHITE, RED_JP, smoothstep(0.38 + aa, 0.38 - aa, r));
      } else if (code === 'UA') {
        rgb = mixRGB(YEL_UA, BLU_UA, smoothstep(-aa, aa, y));
      } else if (code === 'CZ') {
        const base = mixRGB(RED_CZ, WHITE, smoothstep(-aa, aa, y));
        const triDist = (0.06 - x) - Math.abs(y) * 1.08;
        rgb = mixRGB(base, BLU_CZ, smoothstep(-aa * 1.4, aa * 1.4, triDist));
      } else if (code === 'FR') {
        rgb = mixRGB(WHITE, BLU_FR, smoothstep(-0.32 + aa, -0.32 - aa, x));
        rgb = mixRGB(rgb, RED_FR, smoothstep(0.32 - aa, 0.32 + aa, x));
      } else if (code === 'IT') {
        rgb = mixRGB(WHITE, GRN_IT, smoothstep(-0.32 + aa, -0.32 - aa, x));
        rgb = mixRGB(rgb, RED_IT, smoothstep(0.32 - aa, 0.32 + aa, x));
      } else if (code === 'SE') {
        const hBar = smoothstep(0.165 + aa, 0.165 - aa, Math.abs(y));
        const vBar = smoothstep(0.165 + aa, 0.165 - aa, Math.abs(x + 0.16));
        rgb = mixRGB(BLU_SE, YEL_SE, Math.max(hBar, vBar));
      } else if (code === 'CA') {
        rgb = mixRGB(WHITE, RED_CA, smoothstep(-0.42 + aa, -0.42 - aa, x));
        rgb = mixRGB(rgb, RED_CA, smoothstep(0.42 - aa, 0.42 + aa, x));
        // Stylized Canadian maple leaf center
        const ax = Math.abs(x);
        const leafCore = (ax < 0.18 && y > -0.14 && y < 0.24 && (ax + Math.max(0, y - 0.04) * 0.72 < 0.24));
        const leafTop = (ax < 0.09 && y >= 0.14 && y < 0.34 && ax < (0.34 - y) * 0.6);
        const stem = (ax < 0.025 && y <= -0.12 && y > -0.28);
        if (leafCore || leafTop || stem) rgb = RED_CA;
      } else if (code === 'BR') {
        rgb = GRN_BR;
        const diamond = Math.abs(x) * 1.25 + Math.abs(y) * 1.65;
        rgb = mixRGB(rgb, YEL_BR, smoothstep(0.84 + aa, 0.84 - aa, diamond));
        const r = Math.hypot(x, y);
        const inGlobe = smoothstep(0.31 + aa, 0.31 - aa, r);
        const band = smoothstep(0.045 + aa, 0.045 - aa, Math.abs(y + x * 0.22 - 0.02));
        const gCol = mixRGB(BLU_BR, WHITE, band);
        rgb = mixRGB(rgb, gCol, inGlobe);
      } else if (code === 'ES') {
        rgb = mixRGB(RED_ES, YEL_ES, smoothstep(-0.44 - aa, -0.44 + aa, y) * smoothstep(0.44 + aa, 0.44 - aa, y));
        // Minimalist Spanish coat of arms crest on left
        const ex = x + 0.24, ey = y;
        if (Math.abs(ex) < 0.10 && Math.abs(ey) < 0.14) {
          rgb = ey > 0.08 ? [210, 152, 24] : RED_ES;
        }
      } else if (code === 'GB') {
        const s1 = (y - 0.72 * x) * invDiagNorm;
        const s2 = (y + 0.72 * x) * invDiagNorm;
        const diagW = Math.max(
          smoothstep(0.135 + aa, 0.135 - aa, Math.abs(s1)),
          smoothstep(0.135 + aa, 0.135 - aa, Math.abs(s2))
        );
        const pat1AA = x >= 0
          ? smoothstep(-0.068 - aa, -0.068 + aa, s1) * smoothstep(aa, -aa, s1)
          : smoothstep(-aa, aa, s1) * smoothstep(0.068 + aa, 0.068 - aa, s1);
        const pat2AA = x < 0
          ? smoothstep(-0.068 - aa, -0.068 + aa, s2) * smoothstep(aa, -aa, s2)
          : smoothstep(-aa, aa, s2) * smoothstep(0.068 + aa, 0.068 - aa, s2);
        const diagR = Math.max(pat1AA, pat2AA);

        const crossW = Math.max(
          smoothstep(0.205 + aa, 0.205 - aa, Math.abs(x)),
          smoothstep(0.205 + aa, 0.205 - aa, Math.abs(y))
        );
        const crossR = Math.max(
          smoothstep(0.122 + aa, 0.122 - aa, Math.abs(x)),
          smoothstep(0.122 + aa, 0.122 - aa, Math.abs(y))
        );
        rgb = mixRGB(BLU_GB, WHITE, diagW);
        rgb = mixRGB(rgb, RED_GB, diagR);
        rgb = mixRGB(rgb, WHITE, crossW);
        rgb = mixRGB(rgb, RED_GB, crossR);
      }

      const idx = (py * W + px) * 4;
      data[idx] = Math.round(rgb[0]);
      data[idx + 1] = Math.round(rgb[1]);
      data[idx + 2] = Math.round(rgb[2]);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  flagTexCache.set(code, tex);
  return tex;
}

// Pure 3D eye-only shapes projected cleanly onto the front face (+Z) of the sphere.
function makeEyeShape(expr, side) {
  const s = side;
  const sh = new THREE.Shape();
  if (expr === 'Blink') {
    sh.moveTo(-0.18, 0.02);
    sh.quadraticCurveTo(0, -0.05, 0.18, 0.02);
    sh.quadraticCurveTo(0, -0.01, -0.18, 0.02);
    return { white: null, stroke: sh };
  }
  if (expr === 'Joy' || (expr === 'Wink' && s === 1)) {
    sh.moveTo(-0.17, -0.04);
    sh.quadraticCurveTo(0, 0.18, 0.17, -0.04);
    return { white: null, stroke: sh };
  }
  if (expr === 'Happy' || (expr === 'Wink' && s === -1)) {
    sh.moveTo(-0.18, -0.06);
    sh.bezierCurveTo(-0.18, 0.21, 0.18, 0.21, 0.18, -0.06);
    sh.quadraticCurveTo(0, 0.01, -0.18, -0.06);
  } else if (expr === 'Neutral') {
    sh.absellipse(0, 0.01, 0.165, 0.205, 0, Math.PI * 2, false, 0);
  } else if (expr === 'Angry') {
    if (s === -1) {
      sh.moveTo(-0.18, 0.13);
      sh.lineTo(0.18, -0.01);
      sh.bezierCurveTo(0.17, -0.16, -0.14, -0.16, -0.18, 0.13);
    } else {
      sh.moveTo(0.18, 0.13);
      sh.lineTo(-0.18, -0.01);
      sh.bezierCurveTo(-0.17, -0.16, 0.14, -0.16, 0.18, 0.13);
    }
  } else if (expr === 'Sad') {
    if (s === -1) {
      sh.moveTo(-0.18, -0.02);
      sh.lineTo(0.18, 0.12);
      sh.bezierCurveTo(0.19, -0.14, -0.14, -0.16, -0.18, -0.02);
    } else {
      sh.moveTo(0.18, -0.02);
      sh.lineTo(-0.18, 0.12);
      sh.bezierCurveTo(-0.19, -0.14, 0.14, -0.16, 0.18, -0.02);
    }
  } else if (expr === 'Shocked') {
    sh.absellipse(0, 0.02, 0.095, 0.095, 0, Math.PI * 2, false, 0);
  } else {
    sh.moveTo(-0.18, 0.06);
    sh.lineTo(0.18, 0.06);
    sh.bezierCurveTo(0.17, -0.11, -0.17, -0.11, -0.18, 0.06);
  }
  return { white: sh, stroke: null };
}

function projectToBallSurface(geo, offsetX, offsetY, lift = 0.03) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + offsetX;
    const y = pos.getY(i) + offsetY;
    const r2 = Math.min(0.86, x * x + y * y);
    const zBase = Math.sqrt(Math.max(0.05, 1.0 - r2)) * 1.01 + lift;
    pos.setXYZ(i, x, y * 0.96 + 0.90, zBase + pos.getZ(i));
  }
  geo.computeVertexNormals();
}

const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.0, side: THREE.DoubleSide });
const eyeInkMat = new THREE.MeshBasicMaterial({ color: 0x16181f, side: THREE.DoubleSide });

function getEyeGroup(expr) {
  if (eyeGroupCache.has(expr)) return eyeGroupCache.get(expr).clone(true);
  const grp = new THREE.Group();
  for (const side of [-1, 1]) {
    const def = makeEyeShape(expr, side);
    const ox = side * 0.255;
    const oy = expr === 'Shocked' ? 0.14 : 0.12;
    if (def.white) {
      const wGeo = new THREE.ShapeGeometry(def.white, 22);
      projectToBallSurface(wGeo, ox, oy, 0.034);
      grp.add(new THREE.Mesh(wGeo, eyeWhiteMat));

      const pts = def.white.getSpacedPoints(40);
      const curvePts = pts.map((p) => {
        const x = p.x + ox;
        const y = p.y + oy;
        const z = Math.sqrt(Math.max(0.05, 1.0 - Math.min(0.86, x * x + y * y))) * 1.01 + 0.044;
        return new THREE.Vector3(x, y * 0.96 + 0.90, z);
      });
      const curve = new THREE.CatmullRomCurve3(curvePts, true);
      const tube = new THREE.TubeGeometry(curve, 40, 0.018, 6, true);
      grp.add(new THREE.Mesh(tube, eyeInkMat));
    } else if (def.stroke) {
      const pts = def.stroke.getSpacedPoints(24);
      const curvePts = pts.map((p) => {
        const x = p.x + ox;
        const y = p.y + oy;
        const z = Math.sqrt(Math.max(0.05, 1.0 - Math.min(0.86, x * x + y * y))) * 1.01 + 0.046;
        return new THREE.Vector3(x, y * 0.96 + 0.90, z);
      });
      const curve = new THREE.CatmullRomCurve3(curvePts, false);
      const tube = new THREE.TubeGeometry(curve, 24, 0.026, 6, false);
      grp.add(new THREE.Mesh(tube, eyeInkMat));
    }
  }
  eyeGroupCache.set(expr, grp);
  return grp.clone(true);
}

let baguetteTexCache = null;
function getBaguetteTex() {
  if (baguetteTexCache) return baguetteTexCache;
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#da9842';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#f6d595';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const x = 22 + i * 40;
    ctx.beginPath();
    ctx.moveTo(x - 10, 26);
    ctx.quadraticCurveTo(x + 6, 64, x - 4, 102);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  baguetteTexCache = tex;
  return tex;
}

function buildTopHatPart() {
  const hat = new THREE.Group();
  const silkMat = new THREE.MeshStandardMaterial({ color: 0x181a20, roughness: 0.44, metalness: 0.12 });
  const brimMat = new THREE.MeshStandardMaterial({ color: 0x12141a, roughness: 0.50, metalness: 0.10 });
  const bandMat = new THREE.MeshStandardMaterial({ color: 0xb82434, roughness: 0.46, metalness: 0.06 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe8b943, roughness: 0.30, metalness: 0.72 });

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.06, 28), brimMat);
  brim.castShadow = true;
  hat.add(brim);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.41, 0.66, 28), silkMat);
  crown.position.y = 0.35;
  crown.castShadow = true;
  hat.add(crown);

  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.452, 0.452, 0.03, 28), silkMat);
  topCap.position.y = 0.68;
  hat.add(topCap);

  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.422, 0.415, 0.13, 28), bandMat);
  band.position.y = 0.11;
  hat.add(band);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.05), goldMat);
  buckle.position.set(0, 0.11, 0.42);
  hat.add(buckle);

  hat.position.set(0.06, 1.66, -0.02);
  hat.rotation.set(-0.08, 0, -0.14);
  return hat;
}

function buildMonoclePart() {
  const m = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe8be46, roughness: 0.25, metalness: 0.8 });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff4ff,
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    metalness: 0.05,
    depthWrite: false
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 12, 28), brassMat);
  m.add(ring);

  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.225, 24), lensMat);
  m.add(lens);

  const chainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.24, -0.02, -0.01),
    new THREE.Vector3(0.35, -0.26, -0.05),
    new THREE.Vector3(0.42, -0.52, -0.16),
    new THREE.Vector3(0.38, -0.66, -0.28)
  ]);
  const chain = new THREE.Mesh(new THREE.TubeGeometry(chainCurve, 18, 0.012, 6, false), brassMat);
  m.add(chain);

  m.position.set(0.275, 1.04, 1.04);
  m.rotation.y = 0.22;
  return m;
}

export function buildPropMesh(propId) {
  const g = new THREE.Group();
  if (!propId) return g;

  if (propId === 'tophat') {
    g.add(buildTopHatPart());
  } else if (propId === 'monocle') {
    g.add(buildMonoclePart());
  } else if (propId === 'tophat_monocle') {
    g.add(buildTopHatPart());
    g.add(buildMonoclePart());
  } else if (propId === 'sunglasses') {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x161820, roughness: 0.28, metalness: 0.45 });
    const lensMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.14, metalness: 0.65 });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.42 });

    for (const side of [-1, 1]) {
      const lx = side * 0.265;
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.23, 0.05), lensMat);
      lens.position.set(lx, 1.04, 1.045);
      lens.rotation.y = side * 0.22;
      g.add(lens);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.265, 0.036), frameMat);
      frame.position.set(lx, 1.04, 1.032);
      frame.rotation.y = side * 0.22;
      g.add(frame);

      const glint = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.01), glintMat);
      glint.position.set(lx - 0.08, 1.04, 1.074);
      glint.rotation.set(0, side * 0.22, -0.35);
      g.add(glint);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.44), frameMat);
      arm.position.set(side * 0.48, 1.08, 0.85);
      arm.rotation.y = side * -0.18;
      g.add(arm);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.045), frameMat);
    bridge.position.set(0, 1.09, 1.06);
    g.add(bridge);
  } else if (propId === 'baguette') {
    const breadMat = new THREE.MeshStandardMaterial({ map: getBaguetteTex(), roughness: 0.78, metalness: 0.0 });
    const loaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 1.12, 10, 18), breadMat);
    loaf.castShadow = true;
    loaf.position.set(0.95, 0.92, 0.22);
    loaf.rotation.set(0.18, -0.25, -0.32);
    g.add(loaf);
  } else if (propId === 'plunger') {
    const handleMat = new THREE.MeshStandardMaterial({ map: getWoodTex('oak', 1, 2), roughness: 0.72, metalness: 0.0 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0xc24136, roughness: 0.62, metalness: 0.04 });
    const holder = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 1.26, 14), handleMat);
    stick.position.y = 0.63;
    stick.castShadow = true;
    holder.add(stick);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), handleMat);
    knob.position.y = 1.26;
    holder.add(knob);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.23, 0.24, 18), rubberMat);
    cup.position.y = 0.02;
    cup.castShadow = true;
    holder.add(cup);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 10, 20), rubberMat);
    lip.rotation.x = Math.PI * 0.5;
    lip.position.y = -0.09;
    holder.add(lip);
    holder.position.set(-0.98, 0.36, 0.24);
    holder.rotation.set(0.12, 0.22, 0.28);
    g.add(holder);
  } else if (propId === 'beret') {
    const woolMat = new THREE.MeshStandardMaterial({ color: 0x263252, roughness: 0.9, metalness: 0.0 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x1a2238, roughness: 0.92, metalness: 0.0 });
    const disc = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16), woolMat);
    disc.scale.set(1.06, 0.32, 1.0);
    disc.castShadow = true;
    disc.position.set(-0.1, 1.72, -0.02);
    disc.rotation.set(-0.08, 0.08, 0.22);
    g.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 10, 24), rimMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.set(-0.08, 1.62, -0.01);
    rim.rotation.y = 0.22;
    g.add(rim);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.034, 0.14, 10), rimMat);
    stem.position.set(-0.13, 1.92, -0.02);
    stem.rotation.z = 0.24;
    g.add(stem);
  } else if (propId === 'santa') {
    const redMat = new THREE.MeshStandardMaterial({ color: 0xd92038, roughness: 0.85, metalness: 0.0 });
    const furMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.94, metalness: 0.0 });
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.135, 14, 28), furMat);
    trim.rotation.x = Math.PI * 0.5;
    trim.position.set(0.0, 1.56, -0.02);
    trim.castShadow = true;
    g.add(trim);
    const coneCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 1.56, -0.02),
      new THREE.Vector3(0.06, 1.92, -0.06),
      new THREE.Vector3(0.28, 2.18, -0.18),
      new THREE.Vector3(0.58, 2.02, -0.24),
      new THREE.Vector3(0.72, 1.76, -0.16)
    ]);
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const p = coneCurve.getPoint(t);
      const r = 0.52 * (1 - t * 0.82);
      const blob = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), redMat);
      blob.position.copy(p);
      blob.castShadow = true;
      g.add(blob);
    }
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), furMat);
    pom.position.set(0.74, 1.72, -0.14);
    pom.castShadow = true;
    g.add(pom);
  }

  return g;
}

/**
 * Clean, outline-free stylized 3D country avatar with expressive 3D eyes & optional classic props.
 */
export function createCountryball(country = 'PL', expr = 'Happy', prop = undefined) {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);

  const bodyGeo = getBallGeometry();
  const bodyMat = new THREE.MeshStandardMaterial({
    map: getFlagTexture(country),
    roughness: 0.54,
    metalness: 0.0,
    envMapIntensity: 0.35
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  pivot.add(bodyMesh);

  // NO black cartoon BackSide outline (clean pure 3D game character!)
  const eyeHolder = new THREE.Group();
  pivot.add(eyeHolder);

  const propHolder = new THREE.Group();
  pivot.add(propHolder);

  const { geo: sGeo, mat: sMat } = getContactShadowResources();
  const shadowDisc = new THREE.Mesh(sGeo, sMat);
  shadowDisc.position.y = 0.02;
  root.add(shadowDisc);

  let curCountry = '';
  let curExpr = '';
  let curProp = '__unset__';

  function setCountry(c) {
    if (c === curCountry) return;
    curCountry = c;
    bodyMat.map = getFlagTexture(c);
    bodyMat.needsUpdate = true;
  }

  function setExpr(e) {
    if (e === curExpr) return;
    curExpr = e;
    while (eyeHolder.children.length) eyeHolder.remove(eyeHolder.children[0]);
    eyeHolder.add(getEyeGroup(e));
  }

  function setProp(p) {
    const clean = PROP_LIST.includes(p) ? p : '';
    if (clean === curProp) return;
    curProp = clean;
    while (propHolder.children.length) propHolder.remove(propHolder.children[0]);
    if (clean) propHolder.add(buildPropMesh(clean));
  }

  const defaultProp = country === 'GB' ? 'tophat_monocle' : country === 'US' ? 'sunglasses' : '';
  const initialProp = prop === undefined ? defaultProp : prop;
  setCountry(country);
  setExpr(expr);
  setProp(initialProp);

  return {
    root,
    pivot,
    shadowDisc,
    setCountry,
    setExpr,
    setProp,
    getProp: () => (curProp === '__unset__' ? '' : curProp)
  };
}
