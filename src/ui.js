import {
  EXPR_LIST,
  PROP_LIST,
  PROP_META,
  COUNTRY_LIST,
  COUNTRY_NAMES,
  NPC_DIALOGUES,
  GENEVA_COMMON_DIALOGUES
} from './polandball.js';
import { COLLAB_ARTWORKS } from './world.js';
import { getNationalFlagTex } from './textures.js';

let faceSvgSeq = 0;
let flagSvgSeq = 0;

export function makeFaceSVG(expr) {
  let eyes = '';
  if (expr === 'Happy') {
    eyes = `<path d="M13 25 C13 17 26 17 26 25 Q19.5 22.8 13 25Z" fill="#fff" stroke="#16181f" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M30 25 C30 17 43 17 43 25 Q36.5 22.8 30 25Z" fill="#fff" stroke="#16181f" stroke-width="2.4" stroke-linejoin="round"/>`;
  } else if (expr === 'Joy') {
    eyes = `<path d="M13 24 Q19.5 16 26 24" fill="none" stroke="#16181f" stroke-width="3.4" stroke-linecap="round"/>
            <path d="M30 24 Q36.5 16 43 24" fill="none" stroke="#16181f" stroke-width="3.4" stroke-linecap="round"/>`;
  } else if (expr === 'Neutral') {
    eyes = `<ellipse cx="19.5" cy="23.5" rx="6.0" ry="7.2" fill="#fff" stroke="#16181f" stroke-width="2.4"/>
            <ellipse cx="36.5" cy="23.5" rx="6.0" ry="7.2" fill="#fff" stroke="#16181f" stroke-width="2.4"/>`;
  } else if (expr === 'Angry') {
    eyes = `<path d="M13 18.5 L26 24 C25.5 29 14.5 29 13 18.5Z" fill="#fff" stroke="#16181f" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M43 18.5 L30 24 C30.5 29 41.5 29 43 18.5Z" fill="#fff" stroke="#16181f" stroke-width="2.4" stroke-linejoin="round"/>`;
  } else if (expr === 'Sad') {
    eyes = `<path d="M13 24 L26 18.5 C26.5 27.5 14 29 13 24Z" fill="#fff" stroke="#16181f" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M43 24 L30 18.5 C29.5 27.5 42 29 43 24Z" fill="#fff" stroke="#16181f" stroke-width="2.4" stroke-linejoin="round"/>`;
  } else if (expr === 'Shocked') {
    eyes = `<circle cx="20" cy="24" r="3.4" fill="#fff" stroke="#16181f" stroke-width="2.1"/>
            <circle cx="36" cy="24" r="3.4" fill="#fff" stroke="#16181f" stroke-width="2.1"/>`;
  } else if (expr === 'Wink') {
    eyes = `<path d="M13 25 C13 17 26 17 26 25 Q19.5 22.8 13 25Z" fill="#fff" stroke="#16181f" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M30 23 Q36.5 16.5 43 23" fill="none" stroke="#16181f" stroke-width="3.4" stroke-linecap="round"/>`;
  } else {
    eyes = `<path d="M13 22 L26 22 C26 27.5 13 27.5 13 22Z" fill="#fff" stroke="#16181f" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M30 22 L43 22 C43 27.5 30 27.5 30 22Z" fill="#fff" stroke="#16181f" stroke-width="2.4" stroke-linejoin="round"/>`;
  }
  const uid = `pb_${expr}_${++faceSvgSeq}`;
  return `<svg viewBox="0 0 56 56" width="100%" height="100%" style="display:block">
    <defs><clipPath id="${uid}"><circle cx="28" cy="28" r="23"/></clipPath></defs>
    <g clip-path="url(#${uid})">
      <rect x="0" y="0" width="56" height="29" fill="#d52b1e"/>
      <rect x="0" y="29" width="56" height="27" fill="#f7f7f7"/>
      <ellipse cx="19" cy="13" rx="9" ry="4" fill="#fff" opacity="0.22" transform="rotate(-14 19 13)"/>
    </g>
    ${eyes}
  </svg>`;
}

// 16 Geneva International Flag SVGs — crisp, outline-free circular badges
export function makeMiniFlagSVG(code) {
  let inner = '';
  if (code === 'PL') {
    inner = `<rect width="20" height="10.5" fill="#d52b1e"/><rect y="10.5" width="20" height="9.5" fill="#f8fafc"/>`;
  } else if (code === 'CH') {
    inner = `<rect width="20" height="20" fill="#d52b1e"/><rect x="8" y="4.2" width="4" height="11.6" fill="#fff"/><rect x="4.2" y="8" width="11.6" height="4" fill="#fff"/>`;
  } else if (code === 'UN') {
    inner = `<rect width="20" height="20" fill="#5b92e5"/>
      <circle cx="10" cy="9.4" r="4.6" fill="none" stroke="#fff" stroke-width="0.65"/>
      <circle cx="10" cy="9.4" r="2.4" fill="none" stroke="#fff" stroke-width="0.55"/>
      <line x1="10" y1="4.8" x2="10" y2="14.0" stroke="#fff" stroke-width="0.5"/>
      <line x1="5.4" y1="9.4" x2="14.6" y2="9.4" stroke="#fff" stroke-width="0.5"/>
      <path d="M7.2 7.4 L9.0 6.8 L9.6 8.2 L7.8 9.0 Z M10.6 7.0 L13.4 7.8 L13.2 10.6 L11.0 10.8 Z M9.6 10.8 L11.4 11.2 L10.8 13.4 L9.6 12.8 Z" fill="#fff"/>
      <path d="M5.4 6.4 A6.6 6.6 0 1 0 14.6 6.4" fill="none" stroke="#fff" stroke-width="1.35" stroke-dasharray="1.4 0.7" stroke-linecap="round"/>`;
  } else if (code === 'KR') {
    inner = `<rect width="20" height="20" fill="#fff"/>
      <g transform="translate(10 10) rotate(33.7)">
        <path d="M-3.8 0 A3.8 3.8 0 0 1 3.8 0 Z" fill="#cd2e3a"/>
        <path d="M-3.8 0 A3.8 3.8 0 0 0 3.8 0 Z" fill="#0047a0"/>
        <circle cx="-1.9" cy="0" r="1.9" fill="#cd2e3a"/>
        <circle cx="1.9" cy="0" r="1.9" fill="#0047a0"/>
      </g>
      <g fill="#111318">
        <g transform="translate(4.8 6.5) rotate(-56.3)">
          <rect x="-2.0" y="-1.3" width="4.0" height="0.62"/><rect x="-2.0" y="-0.31" width="4.0" height="0.62"/><rect x="-2.0" y="0.68" width="4.0" height="0.62"/>
        </g>
        <g transform="translate(15.2 13.5) rotate(-56.3)">
          <rect x="-2.0" y="-1.3" width="1.75" height="0.62"/><rect x="0.25" y="-1.3" width="1.75" height="0.62"/>
          <rect x="-2.0" y="-0.31" width="1.75" height="0.62"/><rect x="0.25" y="-0.31" width="1.75" height="0.62"/>
          <rect x="-2.0" y="0.68" width="1.75" height="0.62"/><rect x="0.25" y="0.68" width="1.75" height="0.62"/>
        </g>
        <g transform="translate(15.2 6.5) rotate(56.3)">
          <rect x="-2.0" y="-1.3" width="1.75" height="0.62"/><rect x="0.25" y="-1.3" width="1.75" height="0.62"/>
          <rect x="-2.0" y="-0.31" width="4.0" height="0.62"/>
          <rect x="-2.0" y="0.68" width="1.75" height="0.62"/><rect x="0.25" y="0.68" width="1.75" height="0.62"/>
        </g>
        <g transform="translate(4.8 13.5) rotate(56.3)">
          <rect x="-2.0" y="-1.3" width="4.0" height="0.62"/>
          <rect x="-2.0" y="-0.31" width="1.75" height="0.62"/><rect x="0.25" y="-0.31" width="1.75" height="0.62"/>
          <rect x="-2.0" y="0.68" width="4.0" height="0.62"/>
        </g>
      </g>`;
  } else if (code === 'US') {
    inner = `<rect width="20" height="20" fill="#fff"/>
      <rect y="0" width="20" height="2.2" fill="#b22234"/>
      <rect y="4.2" width="20" height="2.2" fill="#b22234"/>
      <rect y="8.4" width="20" height="2.2" fill="#b22234"/>
      <rect y="12.6" width="20" height="2.2" fill="#b22234"/>
      <rect y="16.8" width="20" height="2.4" fill="#b22234"/>
      <rect width="10.2" height="10.6" fill="#3c3b6e"/>
      <circle cx="3.2" cy="3.3" r="0.8" fill="#fff"/><circle cx="6.8" cy="3.3" r="0.8" fill="#fff"/>
      <circle cx="5.0" cy="5.5" r="0.8" fill="#fff"/>
      <circle cx="3.2" cy="7.7" r="0.8" fill="#fff"/><circle cx="6.8" cy="7.7" r="0.8" fill="#fff"/>`;
  } else if (code === 'GB') {
    inner = `<rect width="20" height="20" fill="#012169"/>
      <path d="M0 0L20 20M20 0L0 20" stroke="#fff" stroke-width="3.2"/>
      <path d="M0 0L20 20M20 0L0 20" stroke="#c8102e" stroke-width="1.2"/>
      <path d="M10 0V20M0 10H20" stroke="#fff" stroke-width="4.6"/>
      <path d="M10 0V20M0 10H20" stroke="#c8102e" stroke-width="2.6"/>`;
  } else if (code === 'FR') {
    inner = `<rect width="6.7" height="20" fill="#0055a4"/><rect x="6.7" width="6.6" height="20" fill="#fff"/><rect x="13.3" width="6.7" height="20" fill="#ef4135"/>`;
  } else if (code === 'DE') {
    inner = `<rect width="20" height="6.7" fill="#18181b"/><rect y="6.7" width="20" height="6.6" fill="#dd0000"/><rect y="13.3" width="20" height="6.7" fill="#ffce00"/>`;
  } else if (code === 'JP') {
    inner = `<rect width="20" height="20" fill="#fff"/><circle cx="10" cy="10" r="4.6" fill="#bc002d"/>`;
  } else if (code === 'CZ') {
    inner = `<rect width="20" height="10" fill="#fff"/><rect y="10" width="20" height="10" fill="#d7141a"/><polygon points="0,0 10.5,10 0,20" fill="#11457e"/>`;
  } else if (code === 'IT') {
    inner = `<rect width="6.7" height="20" fill="#009246"/><rect x="6.7" width="6.6" height="20" fill="#fff"/><rect x="13.3" width="6.7" height="20" fill="#ce2b37"/>`;
  } else if (code === 'UA') {
    inner = `<rect width="20" height="10" fill="#005bbb"/><rect y="10" width="20" height="10" fill="#ffd500"/>`;
  } else if (code === 'SE') {
    inner = `<rect width="20" height="20" fill="#006aa7"/><rect x="6" width="3.5" height="20" fill="#fecc02"/><rect y="8.25" width="20" height="3.5" fill="#fecc02"/>`;
  } else if (code === 'CA') {
    inner = `<rect width="5.2" height="20" fill="#d80621"/><rect x="5.2" width="9.6" height="20" fill="#fff"/><rect x="14.8" width="5.2" height="20" fill="#d80621"/>
      <polygon points="10,5.2 11.1,8.2 13.4,7.6 12.2,10.2 13.5,11.6 10.7,11.6 10.7,14.5 9.3,14.5 9.3,11.6 6.5,11.6 7.8,10.2 6.6,7.6 8.9,8.2" fill="#d80621"/>`;
  } else if (code === 'BR') {
    inner = `<rect width="20" height="20" fill="#009c3b"/><polygon points="10,3.2 17.6,10 10,16.8 2.4,10" fill="#ffdf00"/><circle cx="10" cy="10" r="3.4" fill="#002776"/><path d="M7.0 9.4 Q10 8.5 13.0 10.7" fill="none" stroke="#fff" stroke-width="0.9"/>`;
  } else if (code === 'ES') {
    inner = `<rect width="20" height="5" fill="#aa151b"/><rect y="5" width="20" height="10" fill="#f1bf00"/><rect y="15" width="20" height="5" fill="#aa151b"/><rect x="5.2" y="7.5" width="2.8" height="4.8" rx="0.8" fill="#aa151b"/>`;
  } else {
    inner = `<rect width="20" height="10.5" fill="#d52b1e"/><rect y="10.5" width="20" height="9.5" fill="#f8fafc"/>`;
  }
  const cid = `fl_${code}_${++flagSvgSeq}`;
  return `<svg class="mini-flag" viewBox="0 0 20 20"><defs><clipPath id="${cid}"><circle cx="10" cy="10" r="9.5"/></clipPath></defs><g clip-path="url(#${cid})">${inner}</g></svg>`;
}

export const ACTION_SVGS = {
  car:      `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2l.6-2.4A2 2 0 0 0 19.7 12H4.3a2 2 0 0 0-1.9 2.6L3 17h2"/><path d="M5 12l1.8-4.5A2 2 0 0 1 8.7 6h6.6a2 2 0 0 1 1.9 1.5L19 12"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/></svg>`,
  exit:     `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  talk:     `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="13" y2="13"/></svg>`,
  game:     `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4"/><circle cx="15.5" cy="11" r="1"/><circle cx="18" cy="13" r="1"/></svg>`,
  race:     `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`,
  coffee:   `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
  music:    `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  piano:    `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  jukebox:  `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="8"/><circle cx="12" cy="13" r="3.5"/></svg>`,
  stage:    `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1"/><line x1="12" y1="18" x2="12" y2="22"/></svg>`,
  pc:       `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  art:      `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>`,
  lore:     `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>`,
  prop:     `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17h16M7 17V9a5 5 0 0 1 10 0v8"/></svg>`,
  doodle:   `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  trophy:   `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4a2 2 0 0 1 0-4h2M18 9h2a2 2 0 0 0 0-4h-2"/><path d="M6 4h12v6a6 6 0 0 1-12 0V4Z"/><path d="M12 16v4M8 20h8"/></svg>`,
  garage:   `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94Z"/></svg>`,
  seat:     `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v5"/><path d="M4 13h16v4H4z"/><path d="M6 17v4M18 17v4"/></svg>`,
  fountain: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2Z"/></svg>`
};

const LORE_RULES = [
  {
    badge: '절대 규칙',
    title: '1. 폴란드는 우주에 갈 수 없다 & 폴란드 역국기',
    text: '가장 기본적이고 절대적인 규칙입니다. 폴란드는 항상 빨간색이 위, 흰색이 아래인 역국기로 그리며 우주에 갈 수 없습니다.'
  },
  {
    badge: '창작 작화',
    title: '2. 모양 툴·국기 복붙·색 구분선 금지',
    text: '원형·사각형·직선·곡선 등 모든 모양 툴과 국기 사진 복붙·변형은 금지됩니다. 미국 성조기의 "★50" 같은 생략도 금지되며, 채우기 툴 사용 후 색 구분선을 지우고 정확한 국기색을 사용합니다.'
  },
  {
    badge: '창작 금기',
    title: '3. 신체 부위 & 컨트리휴먼 절대 금지',
    text: '컨트리볼은 순수한 공이므로 팔·다리·입·눈썹·홍채·홍조 등 신체 부위를 추가할 수 없습니다. 컨트리휴먼(컨휴) 게시는 강력 제재(갱차) 대상입니다.'
  },
  {
    badge: '고증·소품',
    title: '4. 비원형 볼 · 정석 장신구 · 당구공 규정',
    text: '이스라엘(정육면체)·네팔·카자흐스탄 등 비원형 고증을 따르고, 영국 단안경+실크헷·미국 선글라스 등 지정 장신구에 유의합니다. 당구공은 1번(동아시아인)·6번(외계인)·7번(아메리카 원주민)·8번(흑인)만 허용됩니다.'
  },
  {
    badge: '허용·금지',
    title: '5. 지자체·미승인국 허용 / 자작국·실사·트레이싱 금지',
    text: '미승인국과 광역·기초 지자체(시·군·구·읍·면·동·리) 창작이 가능하며, 마이크로네이션은 시랜드 공국만 허용됩니다. 친목 방지를 위해 자작국·자캐볼과 타 작품 트레이싱, 실사 사진 삽입은 금지됩니다.'
  },
  {
    badge: '작화 권장',
    title: '6. 안티에일리어싱 끄기 · PNG 저장 · 뉴비존 2주',
    text: '채우기 번짐 방지를 위해 안티에일리어싱을 끄고 PNG 저장을 권장하며 에어브러시는 자제합니다. 뉴비는 첫 2주간 추천·비추천이 꺼진 뉴비존 탭을 이용합니다.'
  },
  {
    badge: '친목·닉언',
    title: '7. 친목질 · 닉언 · 신상 공개 엄금',
    text: '외부 오픈톡·디스코드 친목 유입, 닉언(인기글·대회 결과 발표 및 멘션 제외), 유저 네임드화, 나이·학교·연락처·얼굴 등 신상 공개는 엄격히 금지됩니다.'
  },
  {
    badge: '일반 규정',
    title: '8. 국내 정치·선정물·도배·분탕 금지 & 과몰입 금지',
    text: '국내 정치 떡밥, 선정물·혐오물, 도배, 지역비하·인종차별, 타 채널 갈등 유발, 반달·테러, 차단 회피는 엄벌하며 모든 창작물은 풍자와 재미로 즐깁니다.'
  }
];

const LORE_CHRONICLES = [
  {
    badge: '2019.10.23',
    title: '채널 창설 & 초대 주딱 SGSG',
    text: '아카라이브 직영·이주 채널을 제외하면 세 번째로 오래된 창작 채널로 개설되었습니다. 최초 게시글은 「최고의 공산국가 동독」이며, 이틀 뒤 최초의 규정이 작성되었습니다.'
  },
  {
    badge: '2021.03–07',
    title: '임시 완장 체제 & 채널위키 규정 v1',
    text: '2021년 3월 25일 초대 주딱 SGSG의 잠수로 bruh·유럽연합이 임시 운영을 맡았고, 2021년 7월 31일 Eleftheria가 컨트리볼 채널 위키 규정 v1을 배포했습니다.'
  },
  {
    badge: '2021.12–2022.02',
    title: '첫 유저 설문조사 · 3대 주딱 구스타프 · 최고 추천수 경신',
    text: '2021년 12월 16일 파딱 화이트초콜릿의 유저 설문조사에 이어 2022년 1월 24일 3대 주딱 구스타프가 취임해 규정을 대폭 정비했고, 2월 8일 최고 추천수 50+ 기록을 경신했습니다.'
  },
  {
    badge: '매년 11.11',
    title: '폴란드 독립기념일 광고 & 새해 세계지도 합작 전통',
    text: '챈주 폴란드의 독립기념일인 매년 11월 11일마다 채널 광고를 집행해 대규모 유입을 이끄는 전통과 함께, 2022년부터 2026년까지 매년 유저들이 국가를 나눠 그리는 세계지도 합작과 1주1국이 정착했습니다.'
  },
  {
    badge: '2024.01–02',
    title: 'Eleftheria 체제 & 통합 규정 개편',
    text: '2024년 1월 주딱 교체 후 2024년 2월 23일 창작·번역 규정, 2월 26일 「[필독] 컨트리볼 채널 통합 규정」이 공포되어 현재 채널 규정의 기준이 되었습니다.'
  },
  {
    badge: '대표 대회',
    title: 'SHOW ME THE BALL 1~9 & 명예의 전당',
    text: '1회부터 9회 및 스페셜 이벤트까지 이어진 채널 대표 창작·풍자 토너먼트 SHOW ME THE BALL과 2주 단위 인기작을 선정하는 명예의 전당이 채널의 핵심 축제로 자리 잡았습니다.'
  },
  {
    badge: '생태계',
    title: '7개 산하 채널 & 채널위키 7,300+ 문서',
    text: '폴란드볼 번역 채널(건의·신고·소명 창구), 컨트리볼 국정원·게임·폴망호·지자체볼·관리·지리그림 등 산하 채널과 7,300여 개의 채널위키 문서가 축적되었습니다.'
  },
  {
    badge: '2025–2026',
    title: '사도세자 체제 & 구독자 2,400명 돌파',
    text: '구독자 수가 2025년 7월 2,382명에서 2026년 5월 2,400명을 돌파해 2,460명 규모로 성장했으며, 신문고 개설과 2026 세계지도 합작이 활발히 이어지고 있습니다.'
  }
];

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createUI({
  profile,
  worldData,
  onExprChange,
  onChatSubmit,
  onProfileChange,
  onPropChange,
  onToggleOverview,
  onToggleMapZoom,
  onToggleBgm,
  onPianoNote,
  onCancelRace,
  onSandboxAction,
  onGalleryStroke,
  onPlazaToolChange,
  onPlazaClear,
  onSound
}) {
  const hubDrawer = document.getElementById('hub-drawer');
  const btnHub = document.getElementById('btn-hub');
  const btnBgm = document.getElementById('btn-bgm');
  const iconBgm = document.getElementById('icon-bgm');
  const paneEmote = document.getElementById('pane-emote');
  const emoteGrid = document.getElementById('emote-grid');
  const sandboxStrip = document.getElementById('sandbox-strip');
  const paneChat = document.getElementById('pane-chat');
  const paneProfile = document.getElementById('pane-profile');
  const curFaceEl = document.getElementById('current-face-icon');
  const chatLog = document.getElementById('chat-log');
  const chatInput = document.getElementById('chat-input');
  const nickInput = document.getElementById('nick-input');
  const btnNickSave = document.getElementById('btn-nick-save');
  const btnShareRoom = document.getElementById('btn-share-room');
  const flagPreview = document.getElementById('profile-flag-preview');
  const peerCountLabel = document.getElementById('peer-count-label');
  const syncStatusLabel = document.getElementById('sync-status-label');
  const iconMapZoom = document.getElementById('icon-map-zoom');
  const btnAction = document.getElementById('btn-action');
  const btnPaintTool = document.getElementById('btn-paint-tool');
  const paintDotIndicator = document.getElementById('paint-dot-indicator');
  const plazaPaintBar = document.getElementById('plaza-paint-bar');
  const btnPlazaPaint = document.getElementById('btn-plaza-paint');
  const btnPlazaWater = document.getElementById('btn-plaza-water');
  const btnPlazaWashAll = document.getElementById('btn-plaza-wash-all');
  const btnPlazaClose = document.getElementById('btn-plaza-close');
  const plazaColors = document.getElementById('plaza-colors');
  const plazaSizes = document.getElementById('plaza-sizes');
  const nameLayer = document.getElementById('name-layer');
  const bubbleLayer = document.getElementById('bubble-layer');
  const pianoBar = document.getElementById('piano-bar');

  // Race HUD
  const raceHud = document.getElementById('race-hud');
  const raceStatus = document.getElementById('race-status');
  const raceTimer = document.getElementById('race-timer');
  const btnRaceCancel = document.getElementById('btn-race-cancel');

  // NPC Dialogue Bar
  const npcDlg = document.getElementById('npc-dialogue');
  const npcDlgFlag = document.getElementById('npc-dlg-flag');
  const npcDlgName = document.getElementById('npc-dlg-name');
  const npcDlgText = document.getElementById('npc-dlg-text');
  const npcDlgNext = document.getElementById('npc-dlg-next');
  const npcDlgClose = document.getElementById('npc-dlg-close');

  // Modals
  const artViewer = document.getElementById('art-viewer');
  const artTabs = document.getElementById('art-tabs');
  const artStage = document.getElementById('art-stage');
  const artImg = document.getElementById('art-img');
  const artTitle = document.getElementById('art-title');
  const artDesc = document.getElementById('art-desc');

  const loreModal = document.getElementById('lore-modal');
  const loreTabRules = document.getElementById('lore-tab-rules');
  const loreTabChron = document.getElementById('lore-tab-chronicles');
  const loreBody = document.getElementById('lore-body');

  const doodleModal = document.getElementById('doodle-modal');
  const doodlePad = document.getElementById('doodle-pad');
  const doodleColors = document.getElementById('doodle-colors');
  const doodleSize = document.getElementById('doodle-size');
  const doodleBrushBtn = document.getElementById('doodle-brush');
  const doodleEraserBtn = document.getElementById('doodle-eraser');
  const doodleDownloadBtn = document.getElementById('doodle-download');
  const doodleClear = document.getElementById('doodle-clear');

  const atelierModal = document.getElementById('atelier-modal');
  const atelierCountryGrid = document.getElementById('atelier-country-grid');
  const atelierPropGrid = document.getElementById('atelier-prop-grid');

  const quizModal = document.getElementById('quiz-modal');
  const quizProgress = document.getElementById('quiz-progress');
  const quizScoreEl = document.getElementById('quiz-score');
  const quizFlagBox = document.getElementById('quiz-flag-box');
  const quizFeedback = document.getElementById('quiz-feedback');
  const quizOptions = document.getElementById('quiz-options');

  const memoryModal = document.getElementById('memory-modal');
  const memMovesEl = document.getElementById('mem-moves');
  const memBestEl = document.getElementById('mem-best');
  const memGrid = document.getElementById('memory-grid');

  const tabs = {
    emote: document.getElementById('tab-emote'),
    chat: document.getElementById('tab-chat'),
    profile: document.getElementById('tab-profile')
  };

  let hubOpen = false;
  let hubTab = 'emote';
  let lastActionKey = '';
  let nickComposing = false;
  let activeNpc = null;

  // --- Plaza Floor Paint & Water Wash Toolbar ---
  const PLAZA_PALETTE = ['#d52b1e', '#2563eb', '#facc15', '#16a34a', '#9333ea', '#f97316', '#ffffff', '#18181b'];
  const plazaTool = { mode: 'off', color: PLAZA_PALETTE[0], size: 30 };

  function syncPlazaToolUI() {
    const active = plazaTool.mode !== 'off';
    plazaPaintBar?.classList.toggle('hidden', !active);
    document.body.classList.toggle('plaza-tool-active', active);
    btnPaintTool?.classList.toggle('active', plazaTool.mode === 'paint');
    btnPaintTool?.classList.toggle('water-active', plazaTool.mode === 'water');
    btnPlazaPaint?.classList.toggle('active', plazaTool.mode === 'paint');
    btnPlazaWater?.classList.toggle('water-active', plazaTool.mode === 'water');
    if (paintDotIndicator) {
      paintDotIndicator.classList.toggle('hidden', !active);
      paintDotIndicator.style.background = plazaTool.mode === 'water' ? '#38bdf8' : plazaTool.color;
    }
    onPlazaToolChange?.({ ...plazaTool });
  }

  function setPlazaMode(mode) {
    plazaTool.mode = mode;
    if (mode !== 'off') {
      closeHub();
      closeNpcDialogue();
    }
    syncPlazaToolUI();
  }

  PLAZA_PALETTE.forEach((col, i) => {
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'plaza-swatch' + (i === 0 ? ' active' : '');
    sw.style.background = col;
    sw.addEventListener('click', (e) => {
      e.stopPropagation();
      plazaTool.color = col;
      plazaTool.mode = 'paint';
      plazaColors.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === sw));
      syncPlazaToolUI();
    });
    plazaColors?.appendChild(sw);
  });

  plazaSizes?.querySelectorAll('[data-size]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      plazaTool.size = Number(btn.dataset.size) || 30;
      plazaSizes.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
      syncPlazaToolUI();
    });
  });

  btnPaintTool?.addEventListener('click', (e) => {
    e.stopPropagation();
    setPlazaMode(plazaTool.mode === 'off' ? 'paint' : 'off');
  });
  btnPlazaPaint?.addEventListener('click', (e) => {
    e.stopPropagation();
    setPlazaMode('paint');
  });
  btnPlazaWater?.addEventListener('click', (e) => {
    e.stopPropagation();
    setPlazaMode('water');
  });
  btnPlazaWashAll?.addEventListener('click', (e) => {
    e.stopPropagation();
    onPlazaClear?.();
  });
  btnPlazaClose?.addEventListener('click', (e) => {
    e.stopPropagation();
    setPlazaMode('off');
  });

  // --- BGM Mute Icon Button ---
  function setBgmMutedUI(muted) {
    btnBgm.classList.toggle('muted', muted);
    iconBgm.innerHTML = muted
      ? `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>`
      : `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>`;
  }
  btnBgm.addEventListener('click', (e) => {
    e.stopPropagation();
    const muted = onToggleBgm?.();
    setBgmMutedUI(Boolean(muted));
  });

  // --- Pure Eye-Only Expressions ---
  curFaceEl.innerHTML = makeFaceSVG('Happy');
  EXPR_LIST.forEach((expr, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.expr = expr;
    btn.className = 'face-tile' + (idx === 0 ? ' active' : '');
    btn.innerHTML = makeFaceSVG(expr);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setExprUI(expr);
      onExprChange(expr);
      closeHub();
    });
    emoteGrid.appendChild(btn);
  });

  sandboxStrip?.querySelectorAll('[data-sandbox]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onSandboxAction?.(btn.dataset.sandbox);
      closeHub();
    });
  });

  function setExprUI(expr) {
    curFaceEl.innerHTML = makeFaceSVG(expr);
    emoteGrid.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.expr === expr));
  }

  // --- Minimalist Global Lobby Settings Tab (Nickname, View, Map Zoom, Share, Peer Count) ---
  nickInput.value = profile.nick;
  flagPreview.innerHTML = makeMiniFlagSVG(profile.country);

  function setCountryUI(code) {
    flagPreview.innerHTML = makeMiniFlagSVG(code);
    atelierCountryGrid.querySelectorAll('button').forEach((el) => {
      el.classList.toggle('active', el.dataset.country === code);
    });
  }

  function setPropUI(propId) {
    atelierPropGrid.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('active', b.dataset.prop === (propId || ''));
    });
  }

  let lastPeerMode = '';
  function setPeerCount(n, mode) {
    if (mode !== undefined) lastPeerMode = mode;
    const count = Math.max(1, Number(n) || 1);
    if (peerCountLabel) peerCountLabel.textContent = `${count}명`;
    if (syncStatusLabel) {
      syncStatusLabel.textContent =
        lastPeerMode === 'p2p' ? '로비 · P2P' :
        lastPeerMode === 'online' ? '로비 · 온라인' :
        lastPeerMode === 'connecting' ? '로비 · 연결 중' : '로비 · 동기화';
    }
  }

  function commitNick(applyFallback = false) {
    const raw = nickInput.value.trim().slice(0, 18);
    if (!raw && !applyFallback) return;
    const nextNick = raw || COUNTRY_NAMES[profile.country] || '폴란드';
    if (applyFallback && !raw) nickInput.value = nextNick;
    onProfileChange(nextNick, profile.country);
    btnNickSave.classList.add('saved');
    setTimeout(() => btnNickSave.classList.remove('saved'), 900);
  }
  nickInput.addEventListener('compositionstart', () => { nickComposing = true; });
  nickInput.addEventListener('compositionend', () => { nickComposing = false; commitNick(false); });
  nickInput.addEventListener('input', () => { if (!nickComposing) commitNick(false); });
  nickInput.addEventListener('blur', () => commitNick(true));
  nickInput.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) || e.key === 'Escape') {
      commitNick(true);
      nickInput.blur();
    }
  });
  btnNickSave.addEventListener('click', (e) => {
    e.stopPropagation();
    commitNick(true);
    nickInput.blur();
  });

  btnShareRoom.addEventListener('click', (e) => {
    e.stopPropagation();
    const url = new URL(window.location.href);
    url.searchParams.delete('room');
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    btnShareRoom.classList.add('copied');
    setTimeout(() => btnShareRoom.classList.remove('copied'), 1200);
  });

  function setHubTab(tab) {
    hubTab = tab;
    Object.entries(tabs).forEach(([k, el]) => el.classList.toggle('active', k === tab));
    paneEmote.classList.toggle('hidden', tab !== 'emote');
    paneChat.classList.toggle('hidden', tab !== 'chat');
    paneProfile.classList.toggle('hidden', tab !== 'profile');
    if (tab === 'chat') {
      chatLog.scrollTop = chatLog.scrollHeight;
      setTimeout(() => chatInput.focus(), 20);
    } else if (tab === 'profile') {
      setTimeout(() => { nickInput.focus(); nickInput.select(); }, 20);
    }
  }

  function openHub(tab) {
    setHubTab(tab || hubTab);
    hubOpen = true;
    hubDrawer.classList.add('open');
    hubDrawer.classList.remove('closed');
  }

  function closeHub() {
    hubOpen = false;
    hubDrawer.classList.remove('open');
    hubDrawer.classList.add('closed');
    if (document.activeElement === chatInput) chatInput.blur();
    if (document.activeElement === nickInput) { commitNick(true); nickInput.blur(); }
  }

  btnHub.addEventListener('click', (e) => {
    e.stopPropagation();
    if (hubOpen) closeHub();
    else openHub(hubTab);
  });
  Object.entries(tabs).forEach(([k, el]) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      setHubTab(k);
    });
  });

  function sendChat() {
    const txt = chatInput.value.trim();
    chatInput.value = '';
    closeHub();
    if (txt) onChatSubmit(txt);
  }
  document.getElementById('btn-chat-send').addEventListener('click', (e) => {
    e.stopPropagation();
    sendChat();
  });
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      sendChat();
    } else if (e.key === 'Escape') {
      closeHub();
    }
  });

  function addChatMessage(country, nick, text) {
    const row = document.createElement('div');
    row.className = 'chat-row';
    const flag = document.createElement('span');
    flag.innerHTML = makeMiniFlagSVG(country);
    const nEl = document.createElement('span');
    nEl.className = 'chat-row-nick';
    nEl.textContent = nick;
    const tEl = document.createElement('span');
    tEl.className = 'chat-row-msg';
    tEl.textContent = text;
    row.append(flag, nEl, tEl);
    chatLog.appendChild(row);
    while (chatLog.children.length > 22) chatLog.removeChild(chatLog.firstChild);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  document.getElementById('btn-cam-view').addEventListener('click', (e) => {
    e.stopPropagation();
    onToggleOverview();
    closeHub();
  });
  document.getElementById('btn-map-zoom').addEventListener('click', (e) => {
    e.stopPropagation();
    const zoomed = onToggleMapZoom();
    iconMapZoom.innerHTML = zoomed
      ? `<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M8 11h6"/>`
      : `<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M11 8v6M8 11h6"/>`;
  });

  // --- Race HUD ---
  btnRaceCancel.addEventListener('click', (e) => {
    e.stopPropagation();
    onCancelRace?.();
  });
  function updateRaceHud(rs) {
    if (!rs) return;
    if (rs.active) {
      raceHud.classList.remove('hidden');
      raceStatus.textContent = `체크포인트 ${rs.idx}/${rs.total}`;
      raceTimer.textContent = `${rs.elapsed.toFixed(1)}s`;
      btnRaceCancel.style.display = 'inline-flex';
    } else if (rs.finishFlash > 0) {
      raceHud.classList.remove('hidden');
      const bestStr = rs.best ? ` · 최고 ${rs.best.toFixed(1)}s` : '';
      raceStatus.textContent = `완주!${bestStr}`;
      raceTimer.textContent = `${rs.lastFinish.toFixed(1)}s`;
      btnRaceCancel.style.display = 'none';
    } else {
      raceHud.classList.add('hidden');
    }
  }

  // --- NPC Dialogue Bar (Pure Country Names ONLY — Randomized across 112+ lines!) ---
  let activeDlgQueue = [];
  let lastSpokenLine = '';

  function buildRandomNpcQueue(country) {
    const own = shuffle(NPC_DIALOGUES[country] || ['제네바 광장에서 만나 반가워요!']);
    const common = shuffle(GENEVA_COMMON_DIALOGUES);
    // Mix 3 nation-specific lines + 3 random Geneva plaza lines, never repeating the last shown line first
    const mixed = shuffle([...own.slice(0, 3), ...common.slice(0, 3)]);
    if (mixed.length > 1 && mixed[0] === lastSpokenLine) {
      [mixed[0], mixed[1]] = [mixed[1], mixed[0]];
    }
    return mixed;
  }

  function renderNpcLine() {
    if (!activeNpc) return;
    const idx = activeNpc.dlgIdx || 0;
    const line = activeDlgQueue[idx] || '제네바 광장에서 만나 반가워요!';
    lastSpokenLine = line;
    npcDlgFlag.innerHTML = makeMiniFlagSVG(activeNpc.country);
    npcDlgName.textContent = COUNTRY_NAMES[activeNpc.country] || activeNpc.country;
    npcDlgText.textContent = line;
    const nextLabel = idx + 1 < activeDlgQueue.length ? '다음 대화 (E)' : '대화 마치기 (E)';
    npcDlgNext.setAttribute('aria-label', nextLabel);
    npcDlgNext.title = nextLabel;
  }
  function openNpcDialogue(npc) {
    closeHub();
    closeModals();
    activeNpc = npc;
    activeDlgQueue = buildRandomNpcQueue(npc.country);
    activeNpc.dlgIdx = 0;
    activeNpc.talkFreeze = 8.0;
    renderNpcLine();
    npcDlg.classList.remove('hidden');
    onSound?.(523.25, 0.14);
  }
  function advanceNpcDialogue() {
    if (!activeNpc) return;
    activeNpc.dlgIdx = (activeNpc.dlgIdx || 0) + 1;
    if (activeNpc.dlgIdx >= activeDlgQueue.length) {
      closeNpcDialogue();
      return;
    }
    activeNpc.talkFreeze = 8.0;
    renderNpcLine();
    onSound?.(587.33, 0.12);
  }
  function closeNpcDialogue() {
    if (activeNpc) activeNpc.talkFreeze = 0.6;
    activeNpc = null;
    npcDlg.classList.add('hidden');
  }
  function isDialogueOpen() {
    return !npcDlg.classList.contains('hidden');
  }
  npcDlgNext.addEventListener('click', (e) => { e.stopPropagation(); advanceNpcDialogue(); });
  npcDlgClose.addEventListener('click', (e) => { e.stopPropagation(); closeNpcDialogue(); });

  // --- Modal 1: Precision Full-Viewport World Map Collaboration Lightbox ---
  const artZoomPct = document.getElementById('art-zoom-pct');
  let artScale = 1, artPanX = 0, artPanY = 0;
  const artPointers = new Map();
  let artPinchDist = 0;

  function clampArtPan() {
    const stageRect = artStage.getBoundingClientRect();
    const baseW = artImg.offsetWidth || stageRect.width;
    const baseH = artImg.offsetHeight || stageRect.height;
    const maxX = Math.max(0, (baseW * artScale - stageRect.width) * 0.5 + 32);
    const maxY = Math.max(0, (baseH * artScale - stageRect.height) * 0.5 + 32);
    if (artScale <= 1.01) {
      artPanX = 0;
      artPanY = 0;
    } else {
      artPanX = Math.max(-maxX, Math.min(maxX, artPanX));
      artPanY = Math.max(-maxY, Math.min(maxY, artPanY));
    }
  }

  function applyArtTransform() {
    clampArtPan();
    artImg.style.transform = `translate3d(${artPanX.toFixed(1)}px, ${artPanY.toFixed(1)}px, 0) scale(${artScale.toFixed(3)})`;
    if (artZoomPct) artZoomPct.textContent = `${Math.round(artScale * 100)}%`;
  }

  function zoomArtAt(nextScale, clientX = null, clientY = null) {
    const clamped = Math.max(1.0, Math.min(5.0, nextScale));
    const ratio = clamped / artScale;
    if (clientX != null && clientY != null && ratio !== 1) {
      const r = artStage.getBoundingClientRect();
      const ox = clientX - (r.left + r.width * 0.5);
      const oy = clientY - (r.top + r.height * 0.5);
      artPanX = ox - (ox - artPanX) * ratio;
      artPanY = oy - (oy - artPanY) * ratio;
    }
    artScale = clamped;
    applyArtTransform();
  }

  function selectArt(artId) {
    const art = COLLAB_ARTWORKS.find((a) => a.id === artId) || COLLAB_ARTWORKS[2];
    artImg.src = art.url;
    artTitle.textContent = art.title;
    artDesc.textContent = art.desc;
    artScale = 1; artPanX = 0; artPanY = 0;
    applyArtTransform();
    artTabs.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.art === art.id));
  }
  function openArtViewer(artId = '2025') {
    closeHub();
    closeNpcDialogue();
    selectArt(artId);
    artViewer.classList.remove('hidden');
  }
  artTabs.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => selectArt(b.dataset.art)));
  document.getElementById('art-zoom-in').addEventListener('click', () => zoomArtAt(artScale * 1.4));
  document.getElementById('art-zoom-out').addEventListener('click', () => zoomArtAt(artScale / 1.4));
  document.getElementById('art-zoom-reset').addEventListener('click', () => { artScale = 1; artPanX = 0; artPanY = 0; applyArtTransform(); });
  document.getElementById('art-close').addEventListener('click', () => artViewer.classList.add('hidden'));
  artViewer.addEventListener('click', (e) => { if (e.target === artViewer) artViewer.classList.add('hidden'); });

  artStage.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomArtAt(artScale * (e.deltaY < 0 ? 1.2 : 0.84), e.clientX, e.clientY);
  }, { passive: false });

  artStage.addEventListener('dblclick', (e) => {
    e.preventDefault();
    if (artScale > 1.25) {
      artScale = 1; artPanX = 0; artPanY = 0;
      applyArtTransform();
    } else {
      zoomArtAt(2.6, e.clientX, e.clientY);
    }
  });

  artStage.addEventListener('pointerdown', (e) => {
    artPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    artStage.setPointerCapture(e.pointerId);
    if (artPointers.size === 2) {
      const [a, b] = Array.from(artPointers.values());
      artPinchDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
  });
  artStage.addEventListener('pointermove', (e) => {
    const prev = artPointers.get(e.pointerId);
    if (!prev) return;
    if (artPointers.size === 1) {
      if (artScale > 1.01) {
        artPanX += e.clientX - prev.x;
        artPanY += e.clientY - prev.y;
        applyArtTransform();
      }
      prev.x = e.clientX; prev.y = e.clientY;
    } else if (artPointers.size >= 2) {
      prev.x = e.clientX; prev.y = e.clientY;
      const [a, b] = Array.from(artPointers.values());
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (artPinchDist > 8) {
        zoomArtAt(artScale * (d / artPinchDist), (a.x + b.x) * 0.5, (a.y + b.y) * 0.5);
      }
      artPinchDist = d;
    }
  });
  const endArtPtr = (e) => {
    artPointers.delete(e.pointerId);
    if (artPointers.size < 2) artPinchDist = 0;
  };
  artStage.addEventListener('pointerup', endArtPtr);
  artStage.addEventListener('pointercancel', endArtPtr);

  // --- Modal 2: Geneva Archives Rules & Chronicles ---
  function renderLore(tab = 'rules') {
    loreTabRules.classList.toggle('active', tab === 'rules');
    loreTabChron.classList.toggle('active', tab === 'chronicles');
    const items = tab === 'rules' ? LORE_RULES : LORE_CHRONICLES;
    loreBody.innerHTML = items
      .map(
        (it) => `<div class="lore-item"><div class="lore-item-head"><span class="lore-badge">${it.badge}</span><span>${it.title}</span></div><p>${it.text}</p></div>`
      )
      .join('');
  }
  function openLoreModal(tab = 'rules') {
    closeHub();
    closeNpcDialogue();
    renderLore(tab);
    loreModal.classList.remove('hidden');
  }
  loreTabRules.addEventListener('click', () => renderLore('rules'));
  loreTabChron.addEventListener('click', () => renderLore('chronicles'));
  document.getElementById('lore-close').addEventListener('click', () => loreModal.classList.add('hidden'));
  loreModal.addEventListener('click', (e) => { if (e.target === loreModal) loreModal.classList.add('hidden'); });

  // --- Modal 3: Museum Shared Collaborative Canvas (768x540, Live Global Lobby Sync!) ---
  const padCtx = doodlePad.getContext('2d');
  const palette = ['#18181b', '#d52b1e', '#2563eb', '#facc15', '#16a34a', '#9333ea', '#f97316', '#0ea5e9', '#ec4899', '#faf7f0'];
  let brushCol = palette[0];
  let doodleMode = 'draw';
  let drawing = false, lastDX = 0, lastDY = 0;

  function setDoodleMode(mode) {
    doodleMode = mode;
    doodleBrushBtn?.classList.toggle('active', mode === 'draw');
    doodleEraserBtn?.classList.toggle('active', mode === 'erase');
  }
  doodleBrushBtn?.addEventListener('click', () => setDoodleMode('draw'));
  doodleEraserBtn?.addEventListener('click', () => setDoodleMode('erase'));

  palette.forEach((col, i) => {
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'doodle-swatch' + (i === 0 ? ' active' : '');
    sw.style.background = col;
    sw.addEventListener('click', () => {
      brushCol = col;
      setDoodleMode('draw');
      doodleColors.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === sw));
    });
    doodleColors.appendChild(sw);
  });

  function syncPadFromWorld() {
    if (!worldData?.doodleCanvas) return;
    padCtx.clearRect(0, 0, doodlePad.width, doodlePad.height);
    padCtx.drawImage(worldData.doodleCanvas, 0, 0, doodlePad.width, doodlePad.height);
  }
  function getPadCoords(e) {
    const r = doodlePad.getBoundingClientRect();
    return [
      ((e.clientX - r.left) / r.width) * doodlePad.width,
      ((e.clientY - r.top) / r.height) * doodlePad.height
    ];
  }
  doodlePad.addEventListener('pointerdown', (e) => {
    drawing = true;
    [lastDX, lastDY] = getPadCoords(e);
    doodlePad.setPointerCapture(e.pointerId);
    const sz = Number(doodleSize.value) || 10;
    const st = {
      target: 'gallery',
      op: doodleMode === 'erase' ? 'erase' : 'draw',
      x0: +lastDX.toFixed(1),
      y0: +lastDY.toFixed(1),
      x1: +(lastDX + 0.4).toFixed(1),
      y1: +(lastDY + 0.4).toFixed(1),
      color: brushCol,
      size: sz
    };
    worldData.applyGalleryStroke(st);
    syncPadFromWorld();
    onGalleryStroke?.(st);
  });
  doodlePad.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const [nx, ny] = getPadCoords(e);
    if (Math.hypot(nx - lastDX, ny - lastDY) < 1.5) return;
    const sz = Number(doodleSize.value) || 10;
    const st = {
      target: 'gallery',
      op: doodleMode === 'erase' ? 'erase' : 'draw',
      x0: +lastDX.toFixed(1),
      y0: +lastDY.toFixed(1),
      x1: +nx.toFixed(1),
      y1: +ny.toFixed(1),
      color: brushCol,
      size: sz
    };
    lastDX = nx; lastDY = ny;
    worldData.applyGalleryStroke(st);
    syncPadFromWorld();
    onGalleryStroke?.(st);
  });
  const endDoodle = () => { drawing = false; };
  doodlePad.addEventListener('pointerup', endDoodle);
  doodlePad.addEventListener('pointercancel', endDoodle);

  doodleClear.addEventListener('click', () => {
    const st = { target: 'gallery', op: 'clear' };
    worldData.applyGalleryStroke(st);
    syncPadFromWorld();
    onGalleryStroke?.(st);
  });
  doodleDownloadBtn?.addEventListener('click', () => {
    try {
      const a = document.createElement('a');
      a.download = 'geneva-museum-canvas.png';
      a.href = worldData.doodleCanvas.toDataURL('image/png');
      a.click();
    } catch {}
  });
  document.getElementById('doodle-close').addEventListener('click', () => doodleModal.classList.add('hidden'));
  doodleModal.addEventListener('click', (e) => { if (e.target === doodleModal) doodleModal.classList.add('hidden'); });
  function openDoodleModal() {
    closeHub();
    closeNpcDialogue();
    syncPadFromWorld();
    doodleModal.classList.remove('hidden');
  }
  function refreshDoodlePad() {
    if (!doodleModal.classList.contains('hidden')) syncPadFromWorld();
  }

  // --- Modal 4: Saint-Pierre Atelier Country & Costume Fitting Room ---
  COUNTRY_LIST.forEach((code) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.country = code;
    b.className = 'atelier-choice' + (code === profile.country ? ' active' : '');
    b.innerHTML = `${makeMiniFlagSVG(code)}<span>${COUNTRY_NAMES[code]}</span>`;
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      setCountryUI(code);
      const cleanNick = nickInput.value.trim().slice(0, 18) || COUNTRY_NAMES[code];
      onProfileChange(cleanNick, code);
      // Authentic UK canon: auto-equip top hat + monocle if currently wearing no prop
      if (code === 'GB' && !profile.prop) {
        setPropUI('tophat_monocle');
        onPropChange?.('tophat_monocle');
      }
      onSound?.(659.25, 0.14);
    });
    atelierCountryGrid.appendChild(b);
  });

  PROP_LIST.forEach((propId) => {
    const meta = PROP_META[propId];
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.prop = propId;
    b.className = 'atelier-choice' + ((profile.prop || '') === propId ? ' active' : '');
    b.innerHTML = `<span>${meta.emoji}</span><span>${meta.label}</span>`;
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      setPropUI(propId);
      onPropChange?.(propId);
      onSound?.(783.99, 0.14);
    });
    atelierPropGrid.appendChild(b);
  });

  function openAtelierModal() {
    closeHub();
    closeNpcDialogue();
    setCountryUI(profile.country);
    setPropUI(profile.prop);
    atelierModal.classList.remove('hidden');
  }
  document.getElementById('atelier-close').addEventListener('click', () => atelierModal.classList.add('hidden'));
  atelierModal.addEventListener('click', (e) => { if (e.target === atelierModal) atelierModal.classList.add('hidden'); });

  // --- Modal 5: Mini-Game 1 — World Flag Quiz (10 Rounds) ---
  let quizOrder = [];
  let quizRound = 0;
  let quizScore = 0;
  let quizLocked = false;

  function startQuizGame() {
    quizOrder = shuffle(COUNTRY_LIST).slice(0, 10);
    quizRound = 0;
    quizScore = 0;
    quizLocked = false;
    renderQuizRound();
  }

  function renderQuizFlag(code) {
    quizFlagBox.innerHTML = '';
    const tex = getNationalFlagTex(code);
    const img = document.createElement('img');
    img.src = tex.image.toDataURL('image/png');
    img.alt = COUNTRY_NAMES[code] || code;
    img.style.width = '156px';
    img.style.height = '104px';
    img.style.borderRadius = '8px';
    img.style.objectFit = 'cover';
    quizFlagBox.appendChild(img);
  }

  function renderQuizRound() {
    if (quizRound >= quizOrder.length) {
      quizProgress.textContent = `완료`;
      quizScoreEl.textContent = `점수 ${quizScore} / ${quizOrder.length}`;
      renderQuizFlag('UN');
      quizFeedback.textContent = quizScore >= 9
        ? `완벽해요! ${quizScore}/${quizOrder.length}점 · 제네바 외교관 등급`
        : `퀴즈 종료! ${quizScore}/${quizOrder.length}점을 기록했습니다.`;
      quizOptions.innerHTML = '';
      const again = document.createElement('button');
      again.type = 'button';
      again.className = 'quiz-opt-btn';
      again.style.gridColumn = 'span 2';
      again.textContent = '다시 도전하기';
      again.addEventListener('click', () => startQuizGame());
      quizOptions.appendChild(again);
      return;
    }
    quizLocked = false;
    const answer = quizOrder[quizRound];
    quizProgress.textContent = `${quizRound + 1} / ${quizOrder.length}`;
    quizScoreEl.textContent = `점수 ${quizScore}`;
    renderQuizFlag(answer);
    quizFeedback.textContent = '이 국기의 국가 이름을 선택하세요';

    const distractors = shuffle(COUNTRY_LIST.filter((c) => c !== answer)).slice(0, 3);
    const choices = shuffle([answer, ...distractors]);
    quizOptions.innerHTML = '';
    choices.forEach((code) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt-btn';
      btn.textContent = COUNTRY_NAMES[code];
      btn.addEventListener('click', () => {
        if (quizLocked) return;
        quizLocked = true;
        if (code === answer) {
          quizScore++;
          btn.classList.add('correct');
          quizFeedback.textContent = `정답! ${COUNTRY_NAMES[answer]}`;
          onSound?.(783.99, 0.18);
        } else {
          btn.classList.add('wrong');
          quizOptions.querySelectorAll('button').forEach((b) => {
            if (b.textContent === COUNTRY_NAMES[answer]) b.classList.add('correct');
          });
          quizFeedback.textContent = `아쉬워요! 정답은 ${COUNTRY_NAMES[answer]}`;
          onSound?.(220, 0.22);
        }
        quizScoreEl.textContent = `점수 ${quizScore}`;
        setTimeout(() => {
          quizRound++;
          renderQuizRound();
        }, 780);
      });
      quizOptions.appendChild(btn);
    });
  }

  function openQuizModal() {
    closeHub();
    closeNpcDialogue();
    startQuizGame();
    quizModal.classList.remove('hidden');
  }
  document.getElementById('quiz-close').addEventListener('click', () => quizModal.classList.add('hidden'));
  quizModal.addEventListener('click', (e) => { if (e.target === quizModal) quizModal.classList.add('hidden'); });

  // --- Modal 6: Mini-Game 2 — Flag Memory Card Match (6 Pairs / 12 Cards) ---
  const MEM_BEST_KEY = 'pb_mv_mem_best_v5';
  let memBest = 0;
  try { memBest = Number(localStorage.getItem(MEM_BEST_KEY)) || 0; } catch {}
  let memDeck = [];
  let memFlipped = [];
  let memMoves = 0;
  let memMatched = 0;
  let memBusy = false;

  function updateMemStats() {
    memMovesEl.textContent = `시도 ${memMoves}`;
    memBestEl.textContent = memBest ? `최고 ${memBest}회` : '최고 -';
  }

  function startMemoryGame() {
    const picks = shuffle(COUNTRY_LIST).slice(0, 6);
    memDeck = shuffle([...picks, ...picks]).map((code, idx) => ({ idx, code, flipped: false, matched: false }));
    memFlipped = [];
    memMoves = 0;
    memMatched = 0;
    memBusy = false;
    updateMemStats();
    renderMemoryGrid();
  }

  function renderMemoryGrid() {
    memGrid.innerHTML = '';
    memDeck.forEach((card) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mem-card' + (card.matched ? ' matched' : card.flipped ? ' flipped' : '');
      if (card.flipped || card.matched) {
        btn.innerHTML = `${makeMiniFlagSVG(card.code)}<span>${COUNTRY_NAMES[card.code]}</span>`;
      } else {
        btn.innerHTML = `<span style="font-size:18px;opacity:0.45">?</span>`;
      }
      btn.addEventListener('click', () => {
        if (memBusy || card.flipped || card.matched) return;
        card.flipped = true;
        memFlipped.push(card);
        onSound?.(523.25, 0.10);
        renderMemoryGrid();
        if (memFlipped.length === 2) {
          memMoves++;
          const [a, b] = memFlipped;
          if (a.code === b.code) {
            a.matched = true;
            b.matched = true;
            memFlipped = [];
            memMatched++;
            onSound?.(783.99, 0.18);
            if (memMatched === 6) {
              if (!memBest || memMoves < memBest) {
                memBest = memMoves;
                try { localStorage.setItem(MEM_BEST_KEY, String(memBest)); } catch {}
              }
              setTimeout(() => onSound?.(1046.5, 0.35), 140);
            }
            updateMemStats();
            renderMemoryGrid();
          } else {
            memBusy = true;
            updateMemStats();
            setTimeout(() => {
              a.flipped = false;
              b.flipped = false;
              memFlipped = [];
              memBusy = false;
              renderMemoryGrid();
            }, 640);
          }
        }
      });
      memGrid.appendChild(btn);
    });
  }

  function openMemoryModal() {
    closeHub();
    closeNpcDialogue();
    startMemoryGame();
    memoryModal.classList.remove('hidden');
  }
  document.getElementById('mem-restart').addEventListener('click', () => startMemoryGame());
  document.getElementById('memory-close').addEventListener('click', () => memoryModal.classList.add('hidden'));
  memoryModal.addEventListener('click', (e) => { if (e.target === memoryModal) memoryModal.classList.add('hidden'); });

  function closeModals() {
    artViewer.classList.add('hidden');
    loreModal.classList.add('hidden');
    doodleModal.classList.add('hidden');
    atelierModal.classList.add('hidden');
    quizModal.classList.add('hidden');
    memoryModal.classList.add('hidden');
  }
  function isModalOpen() {
    return (
      !artViewer.classList.contains('hidden') ||
      !loreModal.classList.contains('hidden') ||
      !doodleModal.classList.contains('hidden') ||
      !atelierModal.classList.contains('hidden') ||
      !quizModal.classList.contains('hidden') ||
      !memoryModal.classList.contains('hidden')
    );
  }

  function updateAction(act) {
    const key = act ? `${act.icon}:${act.label || ''}` : '';
    if (key === lastActionKey) return;
    lastActionKey = key;
    if (act) {
      btnAction.title = act.label || '';
      btnAction.setAttribute('aria-label', act.label || '상호작용 (E)');
      btnAction.innerHTML = `${ACTION_SVGS[act.icon] || ACTION_SVGS.fountain}<span class="action-key-badge">E</span>`;
      btnAction.classList.remove('hidden');
    } else {
      btnAction.classList.add('hidden');
    }
  }

  function initPianoBar(notes) {
    pianoBar.innerHTML = '';
    notes.forEach((n, idx) => {
      const k = document.createElement('button');
      k.type = 'button';
      k.className = 'piano-key';
      k.textContent = n.label;
      k.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        k.classList.add('pressed');
        onPianoNote(idx);
        setTimeout(() => k.classList.remove('pressed'), 160);
      });
      pianoBar.appendChild(k);
    });
  }

  // Real-Player-Only Borderless Projected Overhead Nicknames & Stacked Speech Bubbles
  const namePool = new Map();
  const bubblePool = new Map();

  function updateOverlays(realPlayers, camera, width, height) {
    const activeNames = new Set();
    const activeBubbles = new Set();

    for (const p of realPlayers) {
      const head = p.worldPos.clone();
      const tallHat = p.prop === 'tophat' || p.prop === 'tophat_monocle' || p.prop === 'santa';
      head.y += p.scale * (tallHat ? 2.95 : 2.40);
      head.project(camera);
      if (head.z > 1 || head.z < -1 || Math.abs(head.x) > 1.1 || Math.abs(head.y) > 1.1) continue;

      const sx = (head.x * 0.5 + 0.5) * width;
      const sy = (-head.y * 0.5 + 0.5) * height;

      activeNames.add(p.id);
      let nEl = namePool.get(p.id);
      if (!nEl) {
        const el = document.createElement('div');
        el.className = 'player-name-pill' + (p.isSelf ? ' is-self' : '');
        if (p.isSelf) {
          el.addEventListener('click', (e) => {
            e.stopPropagation();
            openHub('profile');
          });
        }
        const f = document.createElement('span');
        const t = document.createElement('span');
        el.append(f, t);
        nameLayer.appendChild(el);
        namePool.set(p.id, { el, f, t, country: '', nick: '' });
        nEl = namePool.get(p.id);
      }
      if (nEl.country !== p.country) {
        nEl.country = p.country;
        nEl.f.innerHTML = makeMiniFlagSVG(p.country);
      }
      if (nEl.nick !== p.nick) {
        nEl.nick = p.nick;
        nEl.t.textContent = p.nick;
      }
      nEl.el.style.display = 'inline-flex';
      nEl.el.style.left = `${sx.toFixed(1)}px`;
      nEl.el.style.top = `${sy.toFixed(1)}px`;

      if (p.bubbleText && p.bubbleTimer > 0) {
        activeBubbles.add(p.id);
        let bEl = bubblePool.get(p.id);
        if (!bEl) {
          bEl = document.createElement('div');
          bEl.className = 'chat-bubble-3d';
          bubbleLayer.appendChild(bEl);
          bubblePool.set(p.id, bEl);
        }
        if (bEl.textContent !== p.bubbleText) bEl.textContent = p.bubbleText;
        bEl.style.display = 'block';
        bEl.style.left = `${sx.toFixed(1)}px`;
        bEl.style.top = `${(sy - 26).toFixed(1)}px`;
        bEl.style.opacity = Math.min(1, p.bubbleTimer * 1.5).toFixed(2);
      }
    }

    for (const [id, rec] of namePool.entries()) {
      if (!activeNames.has(id)) rec.el.style.display = 'none';
    }
    for (const [id, el] of bubblePool.entries()) {
      if (!activeBubbles.has(id)) el.style.display = 'none';
    }
  }

  return {
    btnAction,
    chatInput,
    nickInput,
    openHub,
    closeHub,
    openArtViewer,
    openLoreModal,
    openDoodleModal,
    openAtelierModal,
    openQuizModal,
    openMemoryModal,
    openNpcDialogue,
    advanceNpcDialogue,
    closeNpcDialogue,
    isDialogueOpen,
    closeModals,
    isModalOpen,
    isHubOpen: () => hubOpen,
    isTyping: () => document.activeElement === chatInput || document.activeElement === nickInput,
    getPlazaTool: () => ({ ...plazaTool }),
    setPlazaMode,
    refreshDoodlePad,
    setExprUI,
    setCountryUI,
    setPropUI,
    setPeerCount,
    setBgmMutedUI,
    updateRaceHud,
    addChatMessage,
    updateAction,
    initPianoBar,
    updateOverlays
  };
}
