import * as THREE from 'three';
import {
  getWoodTex,
  drawTaegeukgi,
  drawUNEmblem,
  drawMapleLeaf,
  drawBrazilEmblem,
  drawSpainCrest,
  drawFiveStar
} from './textures.js';
import { EXTRA_COUNTRIES, EXTRA_CODES, extraNpcLines, drawExtraBallTexture } from './worldFlags.js';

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

// Extra world delegates (NPC-only skins): names, flags and lines come from worldFlags.js
for (const code of EXTRA_CODES) COUNTRY_NAMES[code] = EXTRA_COUNTRIES[code].name;
export const ALL_FLAG_CODES = [...COUNTRY_LIST, ...EXTRA_CODES];

// 32 shared Geneva international plaza banter lines mixed randomly with nation-specific lines (112+ total!)
export const GENEVA_COMMON_DIALOGUES = [
  '알프스 설산이 이렇게 가까이 보이다니, 제네바 날씨는 언제 와도 그림 같네요!',
  '남쪽 레만 호수에서 치솟는 제트 도 분수 물줄기 보셨어요? 가까이 가면 엄청 시원해요.',
  '아스팔트 대신 유럽풍 석조 산책로만 깔려 있어서 걷기만 해도 기분이 좋아져요.',
  '팔레 데 나시옹 안쪽에 2023년부터 2025년까지의 세계지도 합작이 크게 전시되어 있대요!',
  '생피에르 아틀리에 거울 앞에서 E 키를 누르면 16개국 외형이랑 9가지 소품을 다 바꿔볼 수 있어요.',
  '레만 작업실에 가면 이젤에 직접 손그림을 그릴 수도 있고, 세계 국기 퀴즈도 풀 수 있답니다.',
  '카페 뒤 부르드푸르 안쪽 게임 테이블에서 국기 카드 짝맞추기 최고 기록에 도전해 보세요!',
  '제네바 차고 앞 빨간 체크 아치에서 E 키를 누르면 호반 7개 체크포인트 타임어택 레이스가 시작돼요!',
  '빅토리아 홀 무대 위에 그랜드 피아노랑 주크박스가 있어요. 직접 연주해 보셨나요?',
  '남쪽 잔디밭 미니 축구장에서 공을 골대 안으로 차 넣으면 축하 폭죽이 터진대요!',
  '남쪽 꽃시계 앞에서 E 키를 누르면 맑은 오르골 차임벨 멜로디가 울려 퍼져요.',
  '다른 친구한테 초대 링크를 보내면 같은 제네바 광장에서 실시간으로 만나 채팅할 수 있어요!',
  '제네바 기록관에는 오래된 규정과 연표가 정리되어 있어요. 시계탑이 멋지죠?',
  '오픈톱 스포츠카나 카트를 타고 석조 아치 다리를 건너 호반 전망대까지 달려보세요!',
  '우측 상단 원형 미니맵에서 가고 싶은 건물을 클릭하면 바로 순간이동할 수 있다는 거 알고 계셨나요?',
  '광장 분수 앞에서 E 키를 누르면 반짝이는 물보라가 튀어 올라요. 소원 하나 빌어보세요!',
  '유럽풍 2층 발코니에 핀 붉은 제라늄 꽃들이 제네바 거리 분위기랑 너무 잘 어울려요.',
  '오늘 국제회의 안건이 뭐였더라... 아, 일단 카페에서 에스프레소부터 한 잔 마시고 생각하죠!',
  '각 나라 대표들이 한 광장에 모여 자유롭게 어울리는 풍경이 참 평화롭네요.',
  '잠시 다리 아프면 광장 벤치나 호반 정자 옆 의자에 앉아서 설산을 감상해 보세요.',
  'M 키를 누르거나 미니맵 아래 스피커 버튼으로 배경음악을 켜고 끌 수 있어요.',
  '숫자 키 1번부터 8번을 누르면 표정을 바로바로 바꿀 수 있대요! 윙크 한 번 해보세요.',
  'V 키를 누르면 제네바 광장 전체를 한눈에 내려다보는 항공 시점으로 전환돼요.',
  '다리가 세 개나 놓여 있어서 서쪽, 중앙, 동쪽 어느 길로 가도 호반 산책로가 끊기지 않아요.',
  '저기 셔틀버스가 광장 주변을 천천히 순환하고 있네요. 올라타고 제네바 투어도 가능해요!',
  '기록관 시계탑이 보이는 각도에서 스크린샷 찍으면 진짜 유럽 엽서처럼 예쁘게 나와요.',
  '국기 가로수길 아래를 걷다 보면 전 세계가 한 동네 이웃처럼 느껴져서 좋아요.',
  '오늘 저녁에는 빅토리아 홀에서 즉흥 피아노 연주회를 열어볼까 봐요!',
  '제네바는 어느 골목으로 들어가도 건물이 다 열려 있어서 구경하는 재미가 쏠쏠하네요.',
  '스위스 국기와 유엔 국기가 나란히 휘날리는 모습이 제네바 광장의 상징이죠!',
  '차고 안 정비 콘솔에서 E 키를 누르면 차량 경적 소리를 바꾸고 주차 위치를 정리할 수 있어요.',
  '잠깐 쉬어가는 여행자도, 오래 머무는 단골도 모두 환영받는 곳이 바로 제네바 광장이에요.'
];

export const NPC_DIALOGUES = {
  PL: [
    '제네바 광장 공기가 정말 상쾌하네요! 팔레 데 나시옹에서 2023~2025 세계지도 합작도 꼭 보고 가세요.',
    '우주 진출은 아직 준비 중이지만, 제네바 국제회의에는 빠지지 않고 참석하고 있어요!',
    '카페 뒤 부르드푸르에 가면 따뜻한 피에로기랑 에스프레소가 준비되어 있답니다.',
    '아틀리에에 가면 전통 뚫어뻥 소품도 있어요. 농담 아니고 은근 잘 어울린다니까요!',
    '빨강이 위, 흰색이 아래! 저랑 헷갈리지 않게 국기 방향 잘 기억해 주세요.'
  ],
  CH: [
    '제네바에 오신 걸 환영합니다! 어떤 분쟁이 있든 여기서는 언제나 중립과 평화가 원칙이에요.',
    '남쪽 레만 호수에서 140미터 높이로 치솟는 제트 도 분수와 꽃시계는 꼭 들러보셔야 해요.',
    '시계처럼 정확한 일정으로 국제회의가 진행 중입니다. 호반 산책로도 천천히 걸어보세요.',
    '알프스 치즈 퐁듀 한 냄비 생각나는 오후네요. 제네바에서는 시간 약속이 생명이랍니다!',
    '저희 스위스 국기는 정사각형 비율의 십자가가 자부심이죠. 광장 중앙에서 멋지게 휘날리고 있어요.'
  ],
  UN: [
    '제네바 팔레 데 나시옹 광장에 모인 세계 각국 대표들을 환영합니다.',
    '레만 작업실의 국기 퀴즈 단말기에서 세계 각국 국기 상식을 겨뤄볼 수 있어요.',
    '다양한 나라가 한 광장에 모여 대화하고 음악을 나누는 것이 바로 제네바의 정신이죠.',
    '제 깃발 속 북극 중심 세계지도와 올리브 가지는 전 세계의 평화와 연대를 상징합니다.',
    '오늘도 각국 대표들이 분쟁 없이 미니 축구와 피아노로 화합하는 모습이 보기 좋군요.'
  ],
  KR: [
    '안녕하세요! 제네바까지 오느라 비행기 오래 탔는데 레만 호수 풍경 보니 피로가 싹 풀리네요.',
    '생피에르 아틀리에에 가면 원하는 국가 외형과 소품으로 자유롭게 갈아입을 수 있어요!',
    '카페 게임 테이블에서 국기 카드 짝맞추기 한 판 해보셨나요? 은근 중독성 있더라고요.',
    '태극기의 건·곤·감·리 사괘와 기울어진 태극 문양까지 깔끔하게 그려지니 정말 뿌듯하네요!',
    '제네바 광장 구경하다가 배고프면 따뜻한 커피 한 잔 마시며 여유를 즐겨보세요.'
  ],
  US: [
    '제네바 회의 잠깐 쉬는 시간에 선글라스 쓰고 광장 산책 중이야. 날씨 끝내주네!',
    '제네바 차고 앞 스타트 게이트에서 호반 체크포인트 타임어택 레이스에 도전해봐!',
    '오픈톱 스포츠카로 석조 산책로 한 바퀴 돌면 기분이 확 트인다고.',
    '별 50개랑 줄무늬 13개 다 잘 보이지? 오늘 제네바 하늘 아래서 유독 선명하네!',
    '선글라스는 실내에서도 벗지 않는 게 멋이지. 아틀리에 가면 너도 하나 맞춰봐!'
  ],
  GB: [
    '실크헷과 단안경을 갖춰 입어야 비로소 외교 무대에 설 자격이 생기는 법이지요.',
    '차 한 잔의 여유가 필요하다면 남서쪽 카페 뒤 부르드푸르를 추천합니다.',
    '생피에르 아틀리에에서 다양한 모자와 소품을 직접 착용해 보실 수 있습니다.',
    '비 오는 런던보다 햇살 가득한 제네바 호반에서 마시는 홍차가 한층 더 우아하군요.',
    '영국으로 갈아입으면 실크헷과 단안경이 자동으로 착장되는 품격, 확인해 보셨나요?'
  ],
  FR: [
    '제네바는 프랑스 국경 바로 옆이라 걸어서도 금방이지요. 바게트 향기가 여기까지 나는 것 같아요.',
    '빅토리아 홀 무대에서 그랜드 피아노를 직접 연주해 보셨나요? 음향이 아주 훌륭하답니다.',
    '유럽풍 석조 거리를 거닐며 미술관 합작 작품을 감상하는 오후가 제일 좋아요.',
    '베레모에 바게트까지 갖추면 완벽한 파리지앵 스타일이지요. 아틀리에에 둘 다 있어요!',
    '몽블랑 설산이 저 너머로 보이네요. 제네바와 프랑스를 잇는 가장 아름다운 배경이죠.'
  ],
  DE: [
    '모든 건물과 석조 보행로가 깔끔하게 정돈되어 있군요. 제네바의 질서는 마음에 듭니다.',
    '기록관에서 규정과 연표를 읽고 나면 이 광장의 역사를 한눈에 알 수 있습니다.',
    '차고 앞 정비 콘솔에서 차량 클락션 튜닝과 위치 초기화도 가능합니다.',
    '체크포인트 타임어택 레이스의 코너링 효율을 계산해 봤는데, 동쪽 다리 진입이 핵심이더군요.',
    '일정표대로 오전에는 회의, 오후에는 미술관 관람, 저녁에는 피아노 감상을 진행 중입니다.'
  ],
  JP: [
    '알프스 설산과 레만 호수가 어우러진 풍경이 정말 평화롭네요.',
    '작업실 이젤에 직접 손그림을 그려두면 건물 안 벽면에 실시간으로 전시돼요!',
    '남쪽 꽃시계 앞에 서서 E 키를 누르면 맑은 차임벨 소리가 울려 퍼집니다.',
    '제네바 호반의 고요한 물결을 보고 있으니 마음까지 차분해지는 기분이에요.',
    '미술관에 전시된 세계지도 합작들을 확대해 보면 디테일이 정말 섬세하더라고요!'
  ],
  CZ: [
    '제네바 광장 벤치에 앉아서 분수 구경하는 게 최고예요. 옆자리 비어 있으니 잠깐 쉬어가세요.',
    '남쪽 잔디밭 미니 축구장에서 공을 골대 안으로 차 넣으면 축하 폭죽이 터져요!',
    '미술관에 걸린 3년 치 세계지도 합작은 확대해서 구석구석 보면 숨은 디테일이 엄청 많아요.',
    '프라하 못지않게 제네바의 석조 건축물과 지붕 색감도 참 아늑하네요.',
    '오늘 카페에서 시원한 음료 한 잔 마시고 호반 정자까지 산책 갈 계획이에요.'
  ],
  IT: [
    '이탈리아에서 알프스만 넘으면 바로 제네바예요! 에스프레소 향기가 나를 부르네요.',
    '빅토리아 홀의 주크박스를 켜면 신나는 멜로디와 무대 조명이 함께 켜집니다.',
    '남쪽 다리를 건너면 레만 호수와 알프스를 한눈에 보는 전망대 정자가 나와요.',
    '오픈톱 빨간 로드스터를 보니 이탈리아 스포츠카 감성이 살아나네요! 한 번 몰아보세요.',
    '따뜻한 햇살, 예쁜 석조 광장, 맛있는 커피까지 완벽한 오후로군요!'
  ],
  UA: [
    '푸른 하늘과 황금빛 햇살이 레만 호수에 반사되는 모습이 참 아름답네요.',
    '제네바 광장 국기 가로수길을 걸으며 세계 각국 친구들과 인사를 나누고 있어요.',
    '기록관에 들러 연표를 읽어보고, 미술관에서 역대 합작도 감상해 보세요.',
    '푸른 하늘과 황금 들판처럼 제네바의 풍경도 밝고 희망차서 기분이 좋아집니다.',
    '호반 산책로를 따라 들꽃이 피어 있는 걸 보니 봄바람이 불어오는 것 같아요.'
  ],
  SE: [
    '알프스 바람이 북유럽만큼이나 청량하네요. 산책하기 딱 좋은 날이에요.',
    '아틀리에에서 산타 모자나 베레모를 쓰고 호반을 달리면 분위기가 확 달라져요.',
    '다른 유저가 같은 방에 접속하면 실시간으로 채팅하고 함께 돌아다닐 수 있어요!',
    '카페 뒤 부르드푸르에서 따뜻한 커피와 함께 잠시 피카(Fika) 타임을 가져볼까요?',
    '미니멀하고 반투명한 화면 덕분에 설산과 호수 풍경이 가려지지 않아 참 좋아요.'
  ],
  CA: [
    '안녕! 제네바의 눈 덮인 산봉우리를 보니 고향 로키산맥이 떠오르네.',
    '카페에서 따뜻한 음료 한 잔 마시고 호반 산책로 따라 쭉 걸어보는 걸 추천해!',
    '혹시 국기 퀴즈 만점 도전해봤어? 레만 작업실 앞에서 바로 시작할 수 있어.',
    '내 단풍잎 문양 어때? 11개 꼭짓점까지 선명하게 그려져서 아주 마음에 들어!',
    '길에서 누구랑 마주쳐도 편하게 E 키로 말 걸어줘, 언제든 반갑게 인사할게!'
  ],
  BR: [
    '남쪽 잔디밭에 미니 축구장 있는 거 봤어?! 당장 공 차러 가자고!',
    '빅토리아 홀 무대 연단에서 E 키를 누르면 화려한 축하 콘페티가 쏟아져 나와!',
    '제네바가 이렇게 활기찬 도시인 줄 몰랐어. 오늘 하루 종일 놀아야지!',
    '주크박스 켜고 리듬에 맞춰 점프하면 광장 분위기가 완전히 카니발이라니까!',
    '내 국기 안쪽 남십자성 별자리까지 제대로 찍혔어! 자세히 한번 봐봐!'
  ],
  ES: [
    '제네바의 햇살 아래 유럽풍 광장을 걷는 기분이 정말 근사하네요.',
    '오픈톱 카브리올레를 타고 동쪽 다리를 건너 호반 전망대까지 드라이브해 보세요!',
    '팔레 데 나시옹 미술관 안 명예의 전당 트로피 앞에서 E 키를 눌러보세요.',
    '유럽풍 발코니와 석조 아치 다리가 어우러져 걷기만 해도 축제가 열린 기분이에요!',
    '조금 이따가 카페에서 쉬면서 카드 짝맞추기 한 판 겨뤄볼까요?'
  ]
};

for (const code of EXTRA_CODES) NPC_DIALOGUES[code] = extraNpcLines(code);

// Reactions when a delegate gets punched (random pick, 36 lines)
export const NPC_HIT_LINES = [
  '아야!', '으악! 왜 때려요?!', '외교 문제로 번질 수 있어요!', '이건 국제법 위반이에요!', '살려주세요~!',
  '헉, 갑자기 이러기예요?', '으앗, 별이 보여...', '유엔에 신고할 거예요!', '아프잖아요오!', '제네바 협약 제1조 위반!',
  '그만요, 저 둥글어서 더 아파요!', '으아아아!', '평화롭게 해결해요, 네?', '내 국기가 구겨졌잖아!', '이거 기록에 남을 거예요!',
  '때리지 마세요! 저 대표예요!', '아... 어지러워...', '악, 눈앞이 빙글빙글!', '폭력 반대! 평화 찬성!', '꾸엑!',
  '다시는 안 봐요!', '이럴 수가...', '국제 사회가 지켜보고 있어요!', '으으, 내 볼...', '펀치가 왜 이렇게 매워요!',
  '앗! 내 모자!', '하늘이 노랗네요...', '제가 뭘 잘못했죠?!', '도망가자!', '이건 선전포고인가요?!',
  '아파요 ㅠㅠ', '왜요오오오!', '악! 그래도 용서해 드릴게요...', '얼얼하네요!', '잠깐, 대화로 풀어요!', '으아앙!'
];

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
  if (EXTRA_COUNTRIES[code]) {
    const ecv = document.createElement('canvas');
    ecv.width = 256;
    ecv.height = 128;
    drawExtraBallTexture(ecv.getContext('2d'), 256, 128, code);
    const etex = new THREE.CanvasTexture(ecv);
    etex.colorSpace = THREE.SRGBColorSpace;
    etex.anisotropy = 4;
    flagTexCache.set(code, etex);
    return etex;
  }
  const W = 1024;
  const H = 512;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');

  // Vector-rendered front-emblem countries: paint crisp seamless 360° field + exact official Canvas2D emblem centered on +Z front face (512, 256)!
  const vectorEmblemCountries = new Set(['KR', 'UN', 'CH', 'JP', 'CA', 'BR', 'ES', 'US']);
  if (vectorEmblemCountries.has(code)) {
    const cx = W * 0.5;
    const cy = H * 0.5;
    if (code === 'KR') {
      ctx.fillStyle = '#f8f9fc';
      ctx.fillRect(0, 0, W, H);
      // Official tilted Taegeuk + exact 건·곤·감·리 trigrams cleanly framed on front face
      drawTaegeukgi(ctx, cx, cy + 4, 62);
    } else if (code === 'UN') {
      ctx.fillStyle = '#4b92db';
      ctx.fillRect(0, 0, W, H);
      // Official North-Pole World Map + Twin Symmetrical 13-pair Olive Leaf Wreath!
      drawUNEmblem(ctx, cx, cy + 8, 128);
    } else if (code === 'CH') {
      ctx.fillStyle = '#da291c';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffffff';
      const arm = 178, thick = 56;
      ctx.fillRect(cx - thick * 0.5, cy - arm * 0.5, thick, arm);
      ctx.fillRect(cx - arm * 0.5, cy - thick * 0.5, arm, thick);
    } else if (code === 'JP') {
      ctx.fillStyle = '#f8f9fc';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#bc002d';
      ctx.beginPath();
      ctx.arc(cx, cy, 86, 0, Math.PI * 2);
      ctx.fill();
    } else if (code === 'CA') {
      // Seamless red sides + wide crisp white front & back center with official 11-point maple leaf
      ctx.fillStyle = '#d80621';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f8f9fc';
      ctx.fillRect(cx - 148, 0, 296, H);
      drawMapleLeaf(ctx, cx, cy + 6, 102);
    } else if (code === 'BR') {
      ctx.fillStyle = '#009c3b';
      ctx.fillRect(0, 0, W, H);
      drawBrazilEmblem(ctx, cx, cy + 4, 380, 250);
    } else if (code === 'ES') {
      ctx.fillStyle = '#aa151b';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f1bf00';
      ctx.fillRect(0, H * 0.25, W, H * 0.50);
      drawSpainCrest(ctx, cx - 72, cy + 4, 72);
    } else if (code === 'US') {
      // Exact 13 horizontal stripes wrapping 360° + official blue canton & crisp 5-point stars on upper-left front
      const topY = H * 0.08;
      const botY = H * 0.92;
      const sh = (botY - topY) / 13;
      ctx.fillStyle = '#b22234';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 13; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#b22234' : '#f8f9fc';
        ctx.fillRect(0, topY + i * sh, W, sh + 1);
      }
      const cX = cx - 220;
      const cY = topY;
      const cW = 224;
      const cH = sh * 7;
      ctx.fillStyle = '#3c3b6e';
      ctx.fillRect(cX, cY, cW, cH);
      ctx.fillStyle = '#ffffff';
      for (let row = 0; row < 9; row++) {
        const cols = row % 2 === 0 ? 6 : 5;
        const sy = cY + ((row + 1) / 10) * cH;
        for (let col = 0; col < cols; col++) {
          const sx = cX + ((col * 2 + (row % 2 === 0 ? 1 : 2)) / 12) * cW;
          drawFiveStar(ctx, sx, sy, 6.2);
        }
      }
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    flagTexCache.set(code, tex);
    return tex;
  }

  // Seamless spherical pixel-exact shader for full-wrap bands, crosses & Union Jack (PL, DE, UA, CZ, FR, IT, SE, GB)
  const img = ctx.createImageData(W, H);
  const data = img.data;

  const WHITE  = [248, 249, 252];
  const RED_PL = [217, 32, 56];
  const BLK    = [22, 24, 30];
  const BLU_GB = [1, 33, 105];
  const RED_GB = [200, 16, 46];
  const BLU_FR = [0, 85, 164];
  const RED_FR = [235, 62, 52];
  const RED_DE = [214, 24, 34];
  const GLD_DE = [248, 200, 28];
  const BLU_CZ = [17, 69, 126];
  const RED_CZ = [215, 20, 26];
  const GRN_IT = [0, 146, 70];
  const RED_IT = [206, 43, 55];
  const BLU_UA = [0, 91, 187];
  const YEL_UA = [255, 213, 0];
  const BLU_SE = [0, 106, 167];
  const YEL_SE = [254, 204, 2];

  const aa = 0.004;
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

      let rgb = RED_PL;
      if (code === 'PL') {
        rgb = mixRGB(WHITE, RED_PL, smoothstep(-aa, aa, y));
      } else if (code === 'DE') {
        rgb = mixRGB(GLD_DE, RED_DE, smoothstep(-0.31 - aa, -0.31 + aa, y));
        rgb = mixRGB(rgb, BLK, smoothstep(0.31 - aa, 0.31 + aa, y));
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
