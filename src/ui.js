import {
  EXPR_LIST,
  PROP_LIST,
  PROP_META,
  COUNTRY_LIST,
  COUNTRY_NAMES,
  ALL_FLAG_CODES,
  NPC_DIALOGUES,
  GENEVA_COMMON_DIALOGUES
} from './polandball.js';
import { COLLAB_ARTWORKS } from './world.js';
import { getNationalFlagTex } from './textures.js';
import { EXTRA_COUNTRIES, EXTRA_CODES, CORE_META, LOOKALIKE_GROUPS } from './worldFlags.js';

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

export function makeMiniFlagSVG(code) {
  let inner = '';
  if (code === 'PL') {
    inner = `<rect width="20" height="10.5" fill="#d52b1e"/><rect y="10.5" width="20" height="9.5" fill="#f8fafc"/>`;
  } else if (code === 'CH') {
    inner = `<rect width="20" height="20" fill="#da291c"/><rect x="8" y="4.2" width="4" height="11.6" fill="#fff"/><rect x="4.2" y="8" width="11.6" height="4" fill="#fff"/>`;
  } else if (code === 'UN') {
    inner = `<rect width="20" height="20" fill="#4b92db"/>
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
  } else if (EXTRA_COUNTRIES[code]) {
    const url = getNationalFlagTex(code).image.toDataURL('image/png');
    return `<img class="mini-flag" style="border-radius:50%;object-fit:cover;" src="${url}" alt="">`;
  } else {
    inner = `<rect width="20" height="10.5" fill="#d52b1e"/><rect y="10.5" width="20" height="9.5" fill="#f8fafc"/>`;
  }
  const cid = `fl_${code}_${++flagSvgSeq}`;
  return `<svg class="mini-flag" viewBox="0 0 20 20"><defs><clipPath id="${cid}"><circle cx="10" cy="10" r="9.5"/></clipPath></defs><g clip-path="url(#${cid})">${inner}</g></svg>`;
}

const PROP_SVGS = {
  '': `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="12" cy="12" r="9"/><path d="m4.9 4.9 14.2 14.2"/></svg>`,
  tophat_monocle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M3 13h18"/><path d="M7 13V6a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v7"/><circle cx="15" cy="18" r="2.5"/></svg>`,
  tophat: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M3 17h18"/><path d="M7 17V7a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v10"/></svg>`,
  monocle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="10" r="5"/><path d="M12 15v6"/></svg>`,
  sunglasses: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><rect x="2" y="9" width="8" height="6" rx="2"/><rect x="14" y="9" width="8" height="6" rx="2"/><path d="M10 11h4"/></svg>`,
  baguette: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M5 19 19 5a2.8 2.8 0 0 1 0 4L9 19a2.8 2.8 0 0 1-4 0Z"/><path d="m11 9 2 2M14 6l2 2M8 12l2 2"/></svg>`,
  plunger: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 3v11"/><path d="M7 19c0-2.8 2.2-5 5-5s5 2.2 5 5H7Z"/></svg>`,
  beret: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4 16c0-4.5 3.6-8 8-8s8 3.5 8 8H4Z"/><path d="M12 8V5"/></svg>`,
  santa: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4 18h16l-6-13-6 7-4 6Z"/><circle cx="15" cy="5" r="1.5"/></svg>`
};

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
  fountain: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2Z"/></svg>`,
  balloon:  `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a7 7 0 0 0-7 7c0 3.6 3.1 6.6 5 8h4c1.9-1.4 5-4.4 5-8a7 7 0 0 0-7-7Z"/><path d="M10 17v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3"/><path d="M12 2c-2 2.5-2 11.5 0 15"/><path d="M12 2c2 2.5 2 11.5 0 15"/></svg>`,
  capital:  `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/></svg>`,
  catchmind:`<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r="0.5" fill="currentColor"/><circle cx="17.5" cy="10.5" r="0.5" fill="currentColor"/><circle cx="8.5" cy="7.5" r="0.5" fill="currentColor"/><circle cx="6.5" cy="12.5" r="0.5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.5-.68 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c3.31 0 6-2.69 6-6 0-4.96-4.49-9-10-9z"/></svg>`
};

// Accurate Arca.live Countryball Channel Rules (창작 규정 1~18조 + 일반/친목 규정)
const LORE_RULES = [
  {
    badge: '절대 규칙',
    title: '1. 폴란드는 우주에 갈 수 없음 · 역국기 필수',
    text: '폴란드는 우주에 갈 수 없다는 것은 가장 기본적이고 절대적인 규칙입니다. 또한 폴란드는 반드시 위가 빨간색, 아래가 흰색인 역국기로 그려야 합니다.'
  },
  {
    badge: '작화',
    title: '2–3. 모양 툴 금지 & 국기 직접 그리기',
    text: '사각형·원형·곡선·직선 등 모든 모양 툴 사용이 금지됩니다. 인터넷 국기 사진 복사·붙여넣기, 국기 형태 변형, 미국 별을 "50"으로 생략하는 행위도 금지되며 최대한 원형에 가깝게 직접 그립니다.'
  },
  {
    badge: '작화',
    title: '4–5. 신체 부위 및 컨트리휴먼 금지',
    text: '컨트리볼은 공이므로 입·팔·다리·눈썹·홍채·홍조 등을 추가할 수 없으며 순수하게 눈으로만 감정을 표현합니다. 컨트리휴먼 제작 및 게시는 엄격히 금지됩니다.'
  },
  {
    badge: '채색',
    title: '6–7 & 15–17. 색 구분선·안티에일리어싱·PNG·에어브러시',
    text: '채우기 툴을 사용하고 국기 색 구분선은 지워야 하며 정확한 국기색을 사용합니다. 번짐을 막기 위해 안티에일리어싱은 끄고, 에어브러시는 자제(투명도 조절·스프레이 권장)하며 작품은 PNG로 저장합니다.'
  },
  {
    badge: '고증',
    title: '8–14. 비원형·장신구·당구공·미승인국·트레이싱 금지',
    text: '이스라엘(정육면체)·네팔·카자흐스탄 등 비원형 규칙과 영국 단안경·미국 선글라스 등 지정 장신구를 지킵니다. 타 작품 트레이싱과 실사 사진 삽입, 자작국·자캐볼은 금지되며 당구공은 1(동아시아)·6(외계인)·7(아메리카 원주민)·8(흑인)번만 허용되고 마이크로네이션은 시랜드 공국만 가능합니다.'
  },
  {
    badge: '뉴비존',
    title: '18. 뉴비존 2주 이용 & 풍자 존중',
    text: '신규 창작자는 2주간 뉴비존을 이용합니다(실력에 따라 완장 승인 시 조기 졸업 또는 연장). 작품에 국내 정치 성향이나 선정적 장면을 넣지 않으며, 타인의 창작물은 진지하게 과몰입하지 않고 풍자로 즐깁니다.'
  },
  {
    badge: '일반·친목',
    title: '친목·닉언·도배·신상 공개·분란 금지',
    text: '챈 내 친목질, 닉언(인기글·대회 결과 발표 예외), 외부 친목(오픈톡·디스코드 등) 유입, 나이·신상 공개, 도배, 차단 회피, 타 채널 갈등 유발 및 반달 행위는 엄격히 제재됩니다.'
  }
];

// Accurate Arca.live Countryball Channel Chronicles (컨트리볼 채널 실록 2019~2026)
const LORE_CHRONICLES = [
  {
    badge: '2019.10',
    title: '채널 개설 & 제1공화정 (SGSG · 임시 bruh)',
    text: '2019년 10월 23일 초대 주딱 SGSG가 컨트리볼 채널을 개설(최초 글: 「최초의 공산국가 동독」). 2021년 초 SGSG 탈챈 후 bruh가 임시 주딱을 맡으며 제1공화정이 전개되었습니다.'
  },
  {
    badge: '2021–2022.01',
    title: '제1공화정 · Eleftheria 체제 & 첫 1,000명 돌파',
    text: '2021년 3.29 최초 선거로 제2대 주딱 Eleftheria 당선. 11월 11일 폴란드 독립기념일 대규모 광고(약 100만 포인트)로 구독자 1,000명을 조기 돌파했고, 2022 신년 세계지도 합작을 완수했습니다.'
  },
  {
    badge: '2022.01–03',
    title: '제2공화정과 분열기 · 구스타프 체제 & 3.23 사태',
    text: '1.23 사태로 Eleftheria 사임 후 제3대 주딱 구스타프 취임. 베이징 동계올림픽 광고로 반등했으나, 3.23 사태(파딱 돌림판 논란·대량 차단 및 폴란드볼 번역 채널 망명) 끝에 구스타프가 사임했습니다.'
  },
  {
    badge: '2022.03–07',
    title: '제3공화정 · 정상화 (더커진빅파이 · 충청도1인)',
    text: '임시 주딱 더커진빅파이가 차단을 해제하고 채널을 정상화했으며, 4.2 선거로 제4대 충청도1인 주딱이 선출되었습니다. 7.9 마지막 완장 선거에서 아델바이스가 제5대 주딱으로 선출되었습니다.'
  },
  {
    badge: '2022.07–2023.07',
    title: '제4공화정 · 아델바이스 체제 (팍스 컨트리볼)',
    text: '선거제 폐지 후 1주1국, 최초 채널 대회(2022.08), 폴란드 행정구역 합작을 실시했습니다. 11.11 광고와 53명이 참여한 2022 세계지도 합작으로 2023년 3월 구독자 2,000명을 돌파하며 최전성기를 맞았습니다.'
  },
  {
    badge: '2023.07–2024.01',
    title: '제4공화정 · 아이언돔 체제 & 쇼미더볼 출범',
    text: '제6대 주딱 아이언돔 체제에서 SHOW ME THE BALL(쇼미더볼)이 출범했고, 아시아 합작·미승인국 합작·국기색 프로젝트와 대륙별 순서제를 도입한 2023 세계지도 합작이 진행되었습니다.'
  },
  {
    badge: '2024.01–2026.01',
    title: '제4공화정 · Eleftheria 2기 체제',
    text: '제7대 주딱 Eleftheria 복귀 후 쇼미더볼 5~8, 2024·2025 세계지도 합작, 2025 지자체 합작이 이어졌습니다. 2024.11.11 구독자 2,300명을 돌파했고, 2025년 11월 번역 워터마크 규정이 폐지되었습니다.'
  },
  {
    badge: '2026.01–현재',
    title: '제4공화정 · 사도세자 체제 & 구독자 2,400명',
    text: '2026년 1월 15일 제8대 주딱 사도세자 취임. 에어브러시 공지 제정, 아카콘 합작, 위키 문서 집중 보강, 공식 SNS 계정 출범이 이어졌으며 2026년 5월 29일 구독자 2,400명을 돌파했습니다.'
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
  onDoodleOp,
  onPlazaToolChange,
  onPlazaClear,
  onCatchmindOp,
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
  const peerCountNum = document.getElementById('peer-count-num');
  const iconMapZoom = document.getElementById('icon-map-zoom');
  const btnAction = document.getElementById('btn-action');
  const nameLayer = document.getElementById('name-layer');
  const bubbleLayer = document.getElementById('bubble-layer');
  const pianoBar = document.getElementById('piano-bar');

  // Plaza Paint / Water Dock
  const btnToolPaint = document.getElementById('btn-tool-paint');
  const btnToolWater = document.getElementById('btn-tool-water');
  const paintExtras = document.getElementById('paint-extras');
  const plazaColors = document.getElementById('plaza-colors');
  const btnPaintSize = document.getElementById('btn-paint-size');
  const paintSizeDot = document.getElementById('paint-size-dot');
  const btnPlazaClear = document.getElementById('btn-plaza-clear');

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
  const doodleClear = document.getElementById('doodle-clear');
  const doodleBrushBtn = document.getElementById('doodle-brush-btn');
  const doodleEraserBtn = document.getElementById('doodle-eraser-btn');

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

  // --- Plaza Paint & Water Dock ---
  const plazaPalette = ['#d52b1e', '#2563eb', '#facc15', '#16a34a', '#f97316', '#a855f7', '#18181b', '#ffffff'];
  const plazaSizes = [0.65, 1.15, 1.85];
  let plazaTool = 'none';
  let plazaColor = plazaPalette[0];
  let plazaSizeIdx = 1;

  function emitPlazaTool() {
    btnToolPaint?.classList.toggle('active-paint', plazaTool === 'paint');
    btnToolWater?.classList.toggle('active-water', plazaTool === 'water');
    paintExtras?.classList.toggle('hidden', plazaTool === 'none');
    if (paintSizeDot) {
      const px = plazaSizeIdx === 0 ? 7 : plazaSizeIdx === 1 ? 11 : 16;
      paintSizeDot.style.width = `${px}px`;
      paintSizeDot.style.height = `${px}px`;
    }
    const worldCanvas = document.getElementById('world');
    worldCanvas?.classList.toggle('paint-cursor', plazaTool !== 'none');
    onPlazaToolChange?.({ tool: plazaTool, color: plazaColor, size: plazaSizes[plazaSizeIdx] });
  }

  plazaPalette.forEach((col, i) => {
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'plaza-swatch' + (i === 0 ? ' active' : '');
    sw.style.background = col;
    sw.addEventListener('click', (e) => {
      e.stopPropagation();
      plazaColor = col;
      plazaTool = 'paint';
      plazaColors.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === sw));
      emitPlazaTool();
    });
    plazaColors?.appendChild(sw);
  });

  btnToolPaint?.addEventListener('click', (e) => {
    e.stopPropagation();
    plazaTool = plazaTool === 'paint' ? 'none' : 'paint';
    emitPlazaTool();
  });
  btnToolWater?.addEventListener('click', (e) => {
    e.stopPropagation();
    plazaTool = plazaTool === 'water' ? 'none' : 'water';
    emitPlazaTool();
  });
  btnPaintSize?.addEventListener('click', (e) => {
    e.stopPropagation();
    plazaSizeIdx = (plazaSizeIdx + 1) % plazaSizes.length;
    emitPlazaTool();
  });
  btnPlazaClear?.addEventListener('click', (e) => {
    e.stopPropagation();
    onPlazaClear?.();
  });

  function setPlazaTool(nextTool) {
    plazaTool = nextTool;
    emitPlazaTool();
  }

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

  // --- Settings Tab (Unified Lobby: Nickname, View, Map Zoom, Share) ---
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

  function setPeerCount(n, mode) {
    const count = Math.max(1, Number(n) || 1);
    if (peerCountNum) peerCountNum.textContent = String(count);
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
    const cleanUrl = `${window.location.origin}${window.location.pathname}`;
    navigator.clipboard?.writeText(cleanUrl).catch(() => {});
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
      raceStatus.textContent = `${rs.idx}/${rs.total}`;
      raceTimer.textContent = `${rs.elapsed.toFixed(1)}s`;
      btnRaceCancel.style.display = 'inline-flex';
    } else if (rs.finishFlash > 0) {
      raceHud.classList.remove('hidden');
      const bestStr = rs.best ? ` · ${rs.best.toFixed(1)}s` : '';
      raceStatus.textContent = `${rs.total}/${rs.total}${bestStr}`;
      raceTimer.textContent = `${rs.lastFinish.toFixed(1)}s`;
      btnRaceCancel.style.display = 'none';
    } else {
      raceHud.classList.add('hidden');
    }
  }

  // --- NPC Dialogue Bar ---
  let activeDlgQueue = [];
  let lastSpokenLine = '';

  function buildRandomNpcQueue(country) {
    const own = shuffle(NPC_DIALOGUES[country] || ['제네바 광장에서 만나 반가워요!']);
    const common = shuffle(GENEVA_COMMON_DIALOGUES);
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

  // --- Modal 1: World Map Collaboration Lightbox ---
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

  // --- Modal 3: Shared Museum & Studio Drawing Canvas (Synced & Persisted!) ---
  const padCtx = doodlePad.getContext('2d');
  const palette = ['#18181b', '#d52b1e', '#2563eb', '#facc15', '#16a34a', '#f97316', '#a855f7', '#faf7f0'];
  let brushCol = palette[0];
  let doodleMode = 'stroke'; // 'stroke' | 'erase'
  let drawing = false, lastDX = 0, lastDY = 0;

  function setDoodleMode(mode) {
    doodleMode = mode;
    doodleBrushBtn?.classList.toggle('active', mode === 'stroke');
    doodleEraserBtn?.classList.toggle('active', mode === 'erase');
  }
  doodleBrushBtn?.addEventListener('click', () => setDoodleMode('stroke'));
  doodleEraserBtn?.addEventListener('click', () => setDoodleMode('erase'));

  palette.forEach((col, i) => {
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'doodle-swatch' + (i === 0 ? ' active' : '');
    sw.style.background = col;
    sw.addEventListener('click', () => {
      brushCol = col;
      setDoodleMode('stroke');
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
    const sz = Number(doodleSize.value) || 8;
    const op = {
      type: 'doodle',
      t: doodleMode,
      x0: Number(lastDX.toFixed(1)),
      y0: Number(lastDY.toFixed(1)),
      x1: Number((lastDX + 0.1).toFixed(1)),
      y1: Number((lastDY + 0.1).toFixed(1)),
      col: brushCol,
      sz
    };
    worldData.applyDoodleOp(op);
    syncPadFromWorld();
    onDoodleOp?.(op);
  });
  doodlePad.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const [nx, ny] = getPadCoords(e);
    if (Math.hypot(nx - lastDX, ny - lastDY) < 1.5) return;
    const sz = Number(doodleSize.value) || 8;
    const op = {
      type: 'doodle',
      t: doodleMode,
      x0: Number(lastDX.toFixed(1)),
      y0: Number(lastDY.toFixed(1)),
      x1: Number(nx.toFixed(1)),
      y1: Number(ny.toFixed(1)),
      col: brushCol,
      sz
    };
    lastDX = nx; lastDY = ny;
    worldData.applyDoodleOp(op);
    syncPadFromWorld();
    onDoodleOp?.(op);
  });
  doodlePad.addEventListener('pointerup', () => { drawing = false; });
  doodlePad.addEventListener('pointercancel', () => { drawing = false; });
  doodleClear.addEventListener('click', () => {
    const op = { type: 'doodle', t: 'clear' };
    worldData.applyDoodleOp(op);
    syncPadFromWorld();
    onDoodleOp?.(op);
  });
  document.getElementById('doodle-close').addEventListener('click', () => doodleModal.classList.add('hidden'));
  doodleModal.addEventListener('click', (e) => { if (e.target === doodleModal) doodleModal.classList.add('hidden'); });
  function openDoodleModal() {
    closeHub();
    closeNpcDialogue();
    syncPadFromWorld();
    doodleModal.classList.remove('hidden');
  }
  function refreshDoodleModalIfOpen() {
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
    b.innerHTML = `${PROP_SVGS[propId] || PROP_SVGS['']}<span>${meta.short || meta.label}</span>`;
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

  const toastPill = document.getElementById('toast-pill');
  let toastTimer = null;
  function showToast(text, durMs = 2600) {
    if (!toastPill) return;
    toastPill.textContent = text;
    toastPill.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastPill.classList.add('hidden'), durMs);
  }

  // --- Modal 5: World Flag Quiz & World Capital Quiz (HARD: 56 nations, look-alike flags, timer, 3 question types) ---
  const META = { ...CORE_META };
  for (const code of EXTRA_CODES) META[code] = { cap: EXTRA_COUNTRIES[code].cap, reg: EXTRA_COUNTRIES[code].reg };
  const CAPITALS = {};
  for (const [code, m] of Object.entries(META)) CAPITALS[code] = m.cap;
  const CAPITAL_CODES = Object.keys(CAPITALS);
  const FLAG_POOL = ALL_FLAG_CODES.slice();
  const FLAG_SET = new Set(FLAG_POOL);
  const QUIZ_ROUNDS = 15;
  const flagUrlCache = new Map();
  let quizMode = 'flag'; // 'flag' | 'capital'
  let quizOrder = [];
  let quizRound = 0;
  let quizScore = 0;
  let quizStreak = 0;
  let quizBestStreak = 0;
  let quizLocked = false;
  let quizTimerId = null;
  let quizNextTimer = null;
  let quizTimerEnd = 0;
  let quizTimerSpan = 1;

  function flagUrl(code) {
    if (!flagUrlCache.has(code)) flagUrlCache.set(code, getNationalFlagTex(code).image.toDataURL('image/png'));
    return flagUrlCache.get(code);
  }

  function stopQuizTimer() {
    if (quizTimerId) { clearInterval(quizTimerId); quizTimerId = null; }
    if (quizNextTimer) { clearTimeout(quizNextTimer); quizNextTimer = null; }
  }

  function quizTimeLimit(round) {
    return round < 5 ? 9 : round < 10 ? 7 : 5;
  }

  function lookalikesOf(code) {
    const set = new Set();
    for (const g of LOOKALIKE_GROUPS) {
      if (g.includes(code)) g.forEach((c) => { if (c !== code && FLAG_SET.has(c)) set.add(c); });
    }
    return Array.from(set);
  }

  function pickFlagChoices(answer, n = 6) {
    const near = shuffle(lookalikesOf(answer)).slice(0, 3);
    const rest = shuffle(FLAG_POOL.filter((c) => c !== answer && !near.includes(c)));
    return shuffle([answer, ...near, ...rest].slice(0, n));
  }

  function pickCapitalChoices(answer, n = 6) {
    const reg = META[answer].reg;
    const same = shuffle(CAPITAL_CODES.filter((c) => c !== answer && META[c].reg === reg)).slice(0, 4);
    const rest = shuffle(CAPITAL_CODES.filter((c) => c !== answer && !same.includes(c)));
    return shuffle([answer, ...same, ...rest].slice(0, n));
  }

  function startQuizGame(mode = 'flag') {
    stopQuizTimer();
    quizMode = mode;
    quizOrder = shuffle(mode === 'capital' ? CAPITAL_CODES : FLAG_POOL).slice(0, QUIZ_ROUNDS);
    quizRound = 0;
    quizScore = 0;
    quizStreak = 0;
    quizBestStreak = 0;
    quizLocked = false;
    renderQuizRound();
  }

  function renderQuizFlag(code) {
    quizFlagBox.innerHTML = '';
    const img = document.createElement('img');
    img.src = flagUrl(code);
    img.alt = COUNTRY_NAMES[code] || code;
    img.style.width = '156px';
    img.style.height = '104px';
    img.style.borderRadius = '10px';
    img.style.objectFit = 'cover';
    quizFlagBox.appendChild(img);
  }

  function renderQuizText(text) {
    quizFlagBox.innerHTML = '';
    const el = document.createElement('div');
    el.className = 'quiz-big-text';
    el.textContent = text;
    quizFlagBox.appendChild(el);
  }

  function quizGrade(score, total) {
    const r = score / total;
    if (r >= 0.93) return '외교 만렙';
    if (r >= 0.78) return '대사급';
    if (r >= 0.6) return '참사관';
    if (r >= 0.4) return '서기관';
    return '인턴';
  }

  function setQuizTimerBar(frac) {
    const bar = document.getElementById('quiz-timer-bar');
    if (bar) bar.style.transform = `scaleX(${Math.max(0, Math.min(1, frac))})`;
  }

  function finishQuizRound(btn, picked, answer, qtype, timeout = false) {
    if (quizLocked) return;
    quizLocked = true;
    stopQuizTimer();
    const correct = !timeout && picked === answer;
    const answerLabel = qtype === 'c2f' || qtype === 'n2f'
      ? COUNTRY_NAMES[answer]
      : (quizMode === 'capital' ? CAPITALS[answer] : COUNTRY_NAMES[answer]);
    quizOptions.querySelectorAll('button').forEach((b) => {
      if (b.dataset.code === answer) b.classList.add('correct');
    });
    if (correct) {
      quizScore++;
      quizStreak++;
      quizBestStreak = Math.max(quizBestStreak, quizStreak);
      quizFeedback.textContent = quizStreak >= 3 ? `${answerLabel} · 연속 ${quizStreak}` : answerLabel;
      onSound?.(783.99 + Math.min(quizStreak, 6) * 40, 0.18);
    } else {
      quizStreak = 0;
      if (btn) btn.classList.add('wrong');
      quizFeedback.textContent = timeout ? `시간 초과 · ${answerLabel}` : `오답 · ${answerLabel}`;
      onSound?.(220, 0.24);
    }
    quizScoreEl.textContent = `${quizScore}`;
    quizNextTimer = setTimeout(() => {
      quizNextTimer = null;
      quizRound++;
      renderQuizRound();
    }, 1100);
  }

  function renderQuizRound() {
    stopQuizTimer();
    if (quizRound >= quizOrder.length) {
      quizProgress.textContent = `${quizOrder.length} / ${quizOrder.length}`;
      quizScoreEl.textContent = `${quizScore}`;
      renderQuizFlag('UN');
      setQuizTimerBar(0);
      quizFeedback.textContent = `${quizScore} / ${quizOrder.length} · ${quizGrade(quizScore, quizOrder.length)} · 최고 연속 ${quizBestStreak}`;
      quizOptions.innerHTML = '';
      quizOptions.classList.remove('flag-grid');
      const again = document.createElement('button');
      again.type = 'button';
      again.className = 'quiz-opt-btn';
      again.style.gridColumn = 'span 2';
      again.textContent = '다시 도전';
      again.addEventListener('click', () => startQuizGame(quizMode));
      quizOptions.appendChild(again);
      return;
    }
    quizLocked = false;
    const answer = quizOrder[quizRound];
    quizProgress.textContent = `${quizRound + 1} / ${quizOrder.length}`;
    quizScoreEl.textContent = `${quizScore}`;
    quizFeedback.textContent = '';

    // Question types: f2n flag→name | n2f name→flag | n2c name→capital | f2c flag→capital | c2f capital→flag
    let qtype;
    if (quizMode === 'capital') qtype = ['n2c', 'f2c', 'c2f'][quizRound % 3];
    else qtype = quizRound % 4 === 3 ? 'n2f' : 'f2n';

    let choices;
    if (qtype === 'f2n') { renderQuizFlag(answer); choices = pickFlagChoices(answer); }
    else if (qtype === 'n2f') { renderQuizText(COUNTRY_NAMES[answer]); choices = pickFlagChoices(answer); }
    else if (qtype === 'n2c') { renderQuizText(`${COUNTRY_NAMES[answer]}의 수도는?`); choices = pickCapitalChoices(answer); }
    else if (qtype === 'f2c') { renderQuizFlag(answer); quizFeedback.textContent = '이 나라의 수도는?'; choices = pickCapitalChoices(answer); }
    else {
      const cap = CAPITALS[answer];
      const last = cap.charCodeAt(cap.length - 1);
      const josa = last >= 0xac00 && last <= 0xd7a3 && (last - 0xac00) % 28 !== 0 ? '은' : '는';
      renderQuizText(`${cap}${josa} 어느 나라의 수도?`);
      choices = pickFlagChoices(answer);
    }
    if (qtype === 'n2f') quizFeedback.textContent = '이 나라의 국기는?';
    if (qtype === 'c2f') quizFeedback.textContent = '정답 국기를 고르세요';

    const flagOptions = qtype === 'n2f' || qtype === 'c2f';
    quizOptions.classList.toggle('flag-grid', flagOptions);
    quizOptions.innerHTML = '';
    choices.forEach((code) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.code = code;
      btn.className = flagOptions ? 'quiz-opt-btn flag-opt' : 'quiz-opt-btn';
      if (flagOptions) {
        const img = document.createElement('img');
        img.src = flagUrl(code);
        img.alt = '';
        btn.appendChild(img);
      } else {
        btn.textContent = qtype === 'n2c' || qtype === 'f2c' ? CAPITALS[code] : COUNTRY_NAMES[code];
      }
      btn.addEventListener('click', () => finishQuizRound(btn, code, answer, qtype));
      quizOptions.appendChild(btn);
    });

    // Countdown (gets shorter as rounds progress)
    quizTimerSpan = quizTimeLimit(quizRound) * 1000;
    quizTimerEnd = performance.now() + quizTimerSpan;
    setQuizTimerBar(1);
    const myRound = quizRound;
    quizTimerId = setInterval(() => {
      if (quizModal.classList.contains('hidden') || myRound !== quizRound) { stopQuizTimer(); return; }
      const left = quizTimerEnd - performance.now();
      setQuizTimerBar(left / quizTimerSpan);
      if (left <= 0) finishQuizRound(null, null, answer, qtype, true);
    }, 80);
  }

  function openQuizModal() {
    closeHub();
    closeNpcDialogue();
    startQuizGame('flag');
    quizModal.classList.remove('hidden');
  }
  function openCapitalQuizModal() {
    closeHub();
    closeNpcDialogue();
    startQuizGame('capital');
    quizModal.classList.remove('hidden');
  }
  document.getElementById('quiz-close').addEventListener('click', () => { stopQuizTimer(); quizModal.classList.add('hidden'); });
  quizModal.addEventListener('click', (e) => { if (e.target === quizModal) { stopQuizTimer(); quizModal.classList.add('hidden'); } });

  // --- Modal 6: Mini-Game 2 — Flag Memory Card Match ---
  const MEM_BEST_KEY = 'pb_mv_mem_best_v5';
  let memBest = 0;
  try { memBest = Number(localStorage.getItem(MEM_BEST_KEY)) || 0; } catch {}
  let memDeck = [];
  let memFlipped = [];
  let memMoves = 0;
  let memMatched = 0;
  let memBusy = false;

  function updateMemStats() {
    memMovesEl.textContent = String(memMoves);
    memBestEl.textContent = memBest ? `${memBest}` : '';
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
        btn.innerHTML = `<span style="font-size:18px;opacity:0.42">?</span>`;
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


  // --- Modal 7: Unified Lobby 폴치마인드 Studio (Merged Modern & Historical Nations · Circle Progressive Hints · Configurable Time · Anti-Break Pen) ---
  const cmModal = document.getElementById('cm-modal');
  const cmCanvas = document.getElementById('cm-canvas');
  const cmCtx = cmCanvas?.getContext('2d');
  const cmWordDisplay = document.getElementById('cm-word-display');
  const cmTimerBadge = document.getElementById('cm-timer-badge');
  const cmTimerBar = document.getElementById('cm-timer-bar');
  const cmDrawerBadge = document.getElementById('cm-drawer-badge');
  const cmStartBtn = document.getElementById('cm-start-btn');
  const cmModeBtn = document.getElementById('cm-mode-btn');
  const cmTimeTabs = document.getElementById('cm-time-tabs');
  const cmDrawTools = document.getElementById('cm-draw-tools');
  const cmBrushBtn = document.getElementById('cm-brush-btn');
  const cmEraserBtn = document.getElementById('cm-eraser-btn');
  const cmFillBtn = document.getElementById('cm-fill-btn');
  const cmUndoBtn = document.getElementById('cm-undo-btn');
  const cmRerollBtn = document.getElementById('cm-reroll-btn');
  const cmColorsEl = document.getElementById('cm-colors');
  const cmSizesEl = document.getElementById('cm-sizes');
  const cmClearBtn = document.getElementById('cm-clear-btn');
  const cmBanner = document.getElementById('cm-banner');
  const cmBannerText = document.getElementById('cm-banner-text');
  const cmGuessLog = document.getElementById('cm-guess-log');
  const cmGuessWrap = document.getElementById('cm-guess-wrap');
  const cmGuessInput = document.getElementById('cm-guess-input');
  const cmGuessSend = document.getElementById('cm-guess-send');
  const cmScoresEl = document.getElementById('cm-scores');
  const cmResetScoresBtn = document.getElementById('cm-reset-scores-btn');

  const CM_W = 560;
  const CM_H = 380;
  if (cmCtx) {
    cmCtx.setTransform(2, 0, 0, 2, 0, 0);
    cmCtx.imageSmoothingEnabled = true;
    cmCtx.imageSmoothingQuality = 'high';
  }

  // Host Invite Notification Banner (Join / Spectate)
  const cmInviteToast = document.getElementById('cm-invite-toast');
  const cmInviteFlag = document.getElementById('cm-invite-flag');
  const cmInviteText = document.getElementById('cm-invite-text');
  const cmInviteJoin = document.getElementById('cm-invite-join');
  const cmInviteWatch = document.getElementById('cm-invite-watch');
  const cmInviteClose = document.getElementById('cm-invite-close');
  let cmInviteTimer = null;
  let cmNotifiedRounds = new Set();

  // Unified Modern + Historical Nations Pool (138 entries)
  const CM_NATION_WORDS = [
    // Modern Nations (78)
    '대한민국', '폴란드', '스위스', '미국', '영국', '프랑스', '독일', '일본', '이탈리아', '스페인',
    '캐나다', '브라질', '아르헨티나', '멕시코', '스웨덴', '노르웨이', '핀란드', '덴마크', '아이슬란드', '네덜란드',
    '벨기에', '오스트리아', '체코', '헝가리', '그리스', '튀르키예', '우크라이나', '러시아', '중국', '대만',
    '몽골', '인도', '베트남', '태국', '인도네시아', '필리핀', '싱가포르', '말레이시아', '호주', '뉴질랜드',
    '이집트', '남아프리카공화국', '모로코', '나이지리아', '케냐', '에티오피아', '사우디아라비아', '이란', '이스라엘', '이라크',
    '카자흐스탄', '우즈베키스탄', '포르투갈', '아일랜드', '루마니아', '불가리아', '세르비아', '크로아티아', '슬로바키아', '리투아니아',
    '에스토니아', '라트비아', '네팔', '부탄', '파키스탄', '방글라데시', '칠레', '페루', '콜롬비아', '쿠바',
    '자메이카', '바티칸', '모나코', '산마리노', '룩셈부르크', '알바니아', '조지아', '아르메니아',
    // Historical States & Empires (60)
    '로마 제국', '비잔틴 제국', '신성 로마 제국', '오스만 제국', '오스트리아 헝가리', '프로이센', '독일 제국', '폴란드 리투아니아',
    '대영 제국', '프랑스 제1제국', '소련', '러시아 제국', '유고슬라비아', '체코슬로바키아', '동독', '서독',
    '스페인 제국', '포르투갈 제국', '네덜란드 공화국', '베네치아 공화국', '교황령', '카르타고', '페르시아 제국', '아케메네스 제국',
    '알렉산드로스 제국', '몽골 제국', '대청 제국', '명나라', '당나라', '한나라', '송나라', '원나라',
    '고구려', '백제', '신라', '발해', '고려', '조선', '대한제국', '일본 제국',
    '아즈텍 제국', '잉카 제국', '마야 문명', '무굴 제국', '에티오피아 제국', '맘루크 술탄국', '티무르 제국', '사파비 제국',
    '키예프 루스', '모스크바 대공국', '튜턴 기사단', '부르고뉴 공국', '헝가리 왕국', '보헤미아 왕국', '스코틀랜드 왕국', '시랜드 공국',
    '바이마르 공화국', '남베트남', '중화민국', '만주국'
  ];

  const CHOSUNG = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  function getCharChosung(ch) {
    const code = ch.charCodeAt(0) - 0xac00;
    if (code >= 0 && code <= 11171) return CHOSUNG[Math.floor(code / 588)];
    return ch;
  }

  // Render character slots as circles with progressive hints as time passes
  // hintStage: 0 = empty circles, 1 = first (+ middle) chosung, 2 = all chosung, 3 = 1~2 actual chars + chosung
  function renderCircleSlots(word, hintStage, revealAll = false) {
    const chars = Array.from(String(word || ''));
    const nonSpaceIndices = [];
    chars.forEach((ch, idx) => { if (ch !== ' ') nonSpaceIndices.push(idx); });
    const n = nonSpaceIndices.length;
    const midIdx = nonSpaceIndices[Math.floor(n / 2)];
    const firstIdx = nonSpaceIndices[0];
    const lastIdx = nonSpaceIndices[n - 1];

    return chars.map((ch, idx) => {
      if (ch === ' ') return `<span class="cm-char-gap"></span>`;
      if (revealAll) {
        return `<span class="cm-char-circle answer">${ch}</span>`;
      }
      if (hintStage >= 3) {
        const showReal = idx === firstIdx || (n >= 5 && idx === lastIdx);
        if (showReal) return `<span class="cm-char-circle hint-char">${ch}</span>`;
        return `<span class="cm-char-circle hint-cho">${getCharChosung(ch)}</span>`;
      }
      if (hintStage === 2) {
        return `<span class="cm-char-circle hint-cho">${getCharChosung(ch)}</span>`;
      }
      if (hintStage === 1) {
        const showCho = idx === firstIdx || (n >= 5 && idx === midIdx);
        return `<span class="cm-char-circle${showCho ? ' hint-cho' : ''}">${showCho ? getCharChosung(ch) : ''}</span>`;
      }
      return `<span class="cm-char-circle"></span>`;
    }).join('');
  }

  let cmState = {
    roundId: '', drawerId: '', drawerNick: '', drawerCountry: 'PL',
    category: '국가', word: '', startedAt: 0, durationMs: 60000,
    ops: [], guesses: [], scores: {}, winner: null
  };
  let cmDurationSec = 60;
  let cmSpectating = false;
  let cmBrushCol = '#18181b';
  let cmBrushSz = 8;
  let cmTool = 'stroke';
  let cmDrawing = false;
  let cmActivePointerId = null;
  let cmCurStrokeId = '';
  let cmSmoothX = 0, cmSmoothY = 0;
  let cmMidX = 0, cmMidY = 0;
  let cmStrokeHistory = [];

  function clearCmCanvas(bgCol = '#faf7f0') {
    if (!cmCtx) return;
    cmCtx.save();
    cmCtx.setTransform(2, 0, 0, 2, 0, 0);
    cmCtx.fillStyle = bgCol;
    cmCtx.fillRect(0, 0, CM_W, CM_H);
    cmCtx.restore();
  }
  clearCmCanvas();

  let cmMirrorTimer = null;
  let lastCmMirrorMs = 0;
  function flushCmToHallScreen() {
    if (!worldData?.pmScreenCanvas || !worldData?.pmScreenTex || !cmCanvas) return;
    lastCmMirrorMs = performance.now();
    const sc = worldData.pmScreenCanvas.getContext('2d');
    sc.clearRect(0, 0, CM_W, CM_H);
    sc.drawImage(cmCanvas, 0, 0, CM_W, CM_H);
    worldData.pmScreenTex.needsUpdate = true;
  }
  function mirrorCmToHallScreen() {
    if (!worldData?.pmScreenCanvas || !worldData?.pmScreenTex || !cmCanvas) return;
    const now = performance.now();
    if (now - lastCmMirrorMs >= 180) {
      if (cmMirrorTimer) { clearTimeout(cmMirrorTimer); cmMirrorTimer = null; }
      flushCmToHallScreen();
    } else if (!cmMirrorTimer) {
      cmMirrorTimer = setTimeout(() => {
        cmMirrorTimer = null;
        flushCmToHallScreen();
      }, 180);
    }
  }

  function drawCmOpOnCtx(ctx, op) {
    if (!ctx || !op) return;
    if (op.t === 'clear') { clearCmCanvas('#faf7f0'); return; }
    if (op.t === 'fill') { clearCmCanvas(op.col || '#faf7f0'); return; }
    ctx.save();
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.strokeStyle = op.t === 'erase' ? '#faf7f0' : (op.col || '#18181b');
    ctx.lineWidth = Math.max(2, Math.min(42, Number(op.sz) || 8));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const x0 = Number(op.x0) || 0;
    const y0 = Number(op.y0) || 0;
    const cx = op.cx !== undefined ? Number(op.cx) : x0;
    const cy = op.cy !== undefined ? Number(op.cy) : y0;
    const x1 = Number(op.x1) || 0;
    const y1 = Number(op.y1) || 0;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
    ctx.restore();
  }

  function redrawCmCanvas() {
    clearCmCanvas();
    if (Array.isArray(cmState.ops)) {
      for (const op of cmState.ops) drawCmOpOnCtx(cmCtx, op);
    }
    mirrorCmToHallScreen();
  }

  function showCmInviteBanner(drawerNick, drawerCountry, roundId) {
    if (!cmInviteToast || !roundId || cmNotifiedRounds.has(roundId)) return;
    cmNotifiedRounds.add(roundId);
    if (cmInviteFlag) cmInviteFlag.innerHTML = makeMiniFlagSVG(drawerCountry || 'PL');
    if (cmInviteText) cmInviteText.textContent = `${drawerNick} · 폴치마인드 개최`;
    cmInviteToast.classList.remove('hidden');
    onSound?.(659.25, 0.14);
    if (cmInviteTimer) clearTimeout(cmInviteTimer);
    cmInviteTimer = setTimeout(() => cmInviteToast.classList.add('hidden'), 14000);
  }

  cmInviteJoin?.addEventListener('click', (e) => {
    e.stopPropagation();
    cmInviteToast?.classList.add('hidden');
    openCatchmindModal(false);
  });
  cmInviteWatch?.addEventListener('click', (e) => {
    e.stopPropagation();
    cmInviteToast?.classList.add('hidden');
    openCatchmindModal(true);
  });
  cmInviteClose?.addEventListener('click', (e) => {
    e.stopPropagation();
    cmInviteToast?.classList.add('hidden');
  });

  ['#18181b', '#64748b', '#d52b1e', '#f97316', '#facc15', '#16a34a', '#06b6d4', '#2563eb', '#7c3aed', '#ec4899', '#92400e', '#faf7f0'].forEach((col, i) => {
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'doodle-swatch' + (i === 0 ? ' active' : '');
    sw.style.background = col;
    sw.addEventListener('click', () => {
      cmBrushCol = col;
      cmTool = 'stroke';
      cmBrushBtn?.classList.add('active');
      cmEraserBtn?.classList.remove('active');
      cmColorsEl?.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === sw));
    });
    cmColorsEl?.appendChild(sw);
  });

  cmSizesEl?.querySelectorAll('[data-sz]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      cmBrushSz = Number(btn.dataset.sz) || 8;
      cmSizesEl.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  cmBrushBtn?.addEventListener('click', () => {
    cmTool = 'stroke';
    cmBrushBtn.classList.add('active');
    cmEraserBtn?.classList.remove('active');
  });
  cmEraserBtn?.addEventListener('click', () => {
    cmTool = 'erase';
    cmEraserBtn.classList.add('active');
    cmBrushBtn?.classList.remove('active');
  });
  cmFillBtn?.addEventListener('click', () => {
    if (!cmState.roundId || cmState.drawerId !== profile.id || cmState.winner) return;
    const fillOp = { t: 'fill', col: cmBrushCol };
    cmState.ops.push(fillOp);
    drawCmOpOnCtx(cmCtx, fillOp);
    mirrorCmToHallScreen();
    onCatchmindOp?.({ type: 'cm', action: 'fill', roundId: cmState.roundId, col: cmBrushCol });
  });

  function undoCmStroke() {
    if (!cmState.roundId || cmState.drawerId !== profile.id || cmState.winner || !cmState.ops.length) return;
    const lastSid = cmStrokeHistory.pop();
    if (lastSid) {
      cmState.ops = cmState.ops.filter((o) => o.sid !== lastSid);
      redrawCmCanvas();
      onCatchmindOp?.({ type: 'cm', action: 'undo', roundId: cmState.roundId, strokeId: lastSid });
    } else {
      cmState.ops.pop();
      redrawCmCanvas();
      onCatchmindOp?.({ type: 'cm', action: 'undo', roundId: cmState.roundId });
    }
  }
  cmUndoBtn?.addEventListener('click', (e) => { e.stopPropagation(); undoCmStroke(); });
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && cmModal && !cmModal.classList.contains('hidden')) {
      e.preventDefault();
      undoCmStroke();
    }
  });

  cmTimeTabs?.querySelectorAll('[data-sec]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      cmDurationSec = Math.max(20, Math.min(180, Number(btn.dataset.sec) || 60));
      cmTimeTabs.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  cmModeBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    cmSpectating = !cmSpectating;
    renderCmUI();
  });
  cmResetScoresBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    cmState.scores = {};
    renderCmUI();
    onSound?.(440, 0.12);
    onCatchmindOp?.({ type: 'cm', action: 'resetScores', roundId: cmState.roundId });
  });

  function renderCmUI() {
    const t = cmState;
    const isDrawer = Boolean(t.roundId && t.drawerId === profile.id);
    const durMs = Math.max(20000, Number(t.durationMs) || 60000);
    const elapsed = t.startedAt ? Math.max(0, Date.now() - t.startedAt) : 0;
    const remMs = t.roundId && !t.winner ? Math.max(0, durMs - elapsed) : 0;
    const remSec = Math.ceil(remMs / 1000);
    const progress = t.roundId ? Math.min(1, elapsed / durMs) : 0;
    const timeUp = Boolean(t.roundId && !t.winner && remSec <= 0);

    if (cmTimerBar) {
      const pct = t.roundId && !t.winner ? (remMs / durMs) * 100 : 0;
      cmTimerBar.style.width = `${pct.toFixed(1)}%`;
      cmTimerBar.classList.toggle('warn', pct <= 40 && pct > 18);
      cmTimerBar.classList.toggle('danger', pct <= 18 && pct > 0);
    }

    if (cmModeBtn) {
      cmModeBtn.classList.toggle('hidden', isDrawer);
      cmModeBtn.textContent = cmSpectating ? '관전 중' : '참가 중';
      cmModeBtn.classList.toggle('accent-btn', !cmSpectating);
    }

    if (cmTimerBadge) cmTimerBadge.textContent = t.roundId ? `${remSec}초` : `${cmDurationSec}초`;
    if (cmDrawerBadge) cmDrawerBadge.textContent = t.drawerNick ? `출제 ${t.drawerNick}` : '';

    if (!t.roundId) {
      if (cmWordDisplay) cmWordDisplay.textContent = '세계 · 역사 국가';
      cmDrawTools?.classList.add('hidden');
      cmGuessWrap?.classList.add('hidden');
      if (cmBanner && cmBannerText) {
        cmBannerText.textContent = '시간을 선택하고 개최 버튼을 눌러 폴치마인드를 시작하세요';
        cmBanner.classList.remove('hidden');
      }
    } else if (t.winner) {
      if (cmWordDisplay) cmWordDisplay.innerHTML = renderCircleSlots(t.winner.word || t.word, 3, true);
      cmDrawTools?.classList.add('hidden');
      cmGuessWrap?.classList.add('hidden');
      if (cmBanner && cmBannerText) {
        cmBannerText.textContent = `${t.winner.nick} 정답! (${t.winner.word || t.word})`;
        cmBanner.classList.remove('hidden');
      }
    } else if (timeUp) {
      if (cmWordDisplay) cmWordDisplay.innerHTML = renderCircleSlots(t.word, 3, true);
      cmDrawTools?.classList.add('hidden');
      cmGuessWrap?.classList.add('hidden');
      if (cmBanner && cmBannerText) {
        cmBannerText.textContent = `시간 종료 · 정답은 "${t.word}"`;
        cmBanner.classList.remove('hidden');
      }
    } else {
      cmBanner?.classList.add('hidden');
      if (isDrawer) {
        if (cmWordDisplay) cmWordDisplay.innerHTML = renderCircleSlots(t.word, 3, true);
        cmDrawTools?.classList.remove('hidden');
        cmGuessWrap?.classList.add('hidden');
      } else {
        const hintStage = progress >= 0.78 ? 3 : progress >= 0.55 ? 2 : progress >= 0.30 ? 1 : 0;
        if (cmWordDisplay) cmWordDisplay.innerHTML = renderCircleSlots(t.word, hintStage, false);
        cmDrawTools?.classList.add('hidden');
        cmGuessWrap?.classList.toggle('hidden', cmSpectating);
      }
    }

    if (cmGuessLog) {
      const gs = (t.guesses || []).slice(-12);
      const nextGuessHtml = gs.length
        ? gs.map((g) => `<div class="cm-guess-row"><strong>${g.nick}</strong><span>${g.text}</span></div>`).join('')
        : `<div class="muted-stat" style="font-size:11.5px;padding:4px 2px">아직 추측이 없습니다</div>`;
      if (cmGuessLog.dataset.lastHtml !== nextGuessHtml) {
        cmGuessLog.dataset.lastHtml = nextGuessHtml;
        cmGuessLog.innerHTML = nextGuessHtml;
        cmGuessLog.scrollTop = cmGuessLog.scrollHeight;
      }
    }

    if (cmScoresEl) {
      const entries = Object.entries(t.scores || {}).sort((a, b) => b[1] - a[1]).slice(0, 8);
      const nextScoreHtml = entries.length
        ? entries.map(([nick, sc], idx) => `<span class="cm-score-chip">${idx + 1}. ${nick} ${sc}점</span>`).join('')
        : `<span class="muted-stat" style="font-size:11.5px">첫 정답자에게 +10점</span>`;
      if (cmScoresEl.dataset.lastHtml !== nextScoreHtml) {
        cmScoresEl.dataset.lastHtml = nextScoreHtml;
        cmScoresEl.innerHTML = nextScoreHtml;
      }
    }
  }

  setInterval(() => {
    if (cmModal && !cmModal.classList.contains('hidden')) renderCmUI();
  }, 500);

  function startCatchmindRound() {
    const word = CM_NATION_WORDS[Math.floor(Math.random() * CM_NATION_WORDS.length)];
    const durationMs = cmDurationSec * 1000;
    const roundId = `cm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    cmSpectating = false;
    cmDrawing = false;
    cmActivePointerId = null;
    cmStrokeHistory = [];
    cmNotifiedRounds.add(roundId);
    cmState = {
      ...cmState,
      roundId,
      drawerId: profile.id,
      drawerNick: profile.nick,
      drawerCountry: profile.country,
      category: '국가',
      word,
      startedAt: Date.now(),
      durationMs,
      ops: [],
      guesses: [],
      winner: null
    };
    clearCmCanvas();
    mirrorCmToHallScreen();
    renderCmUI();
    onSound?.(587.33, 0.14);
    onCatchmindOp?.({
      type: 'cm',
      action: 'start',
      roundId,
      drawerNick: profile.nick,
      drawerCountry: profile.country,
      category: '국가',
      word,
      durationMs
    });
  }

  cmStartBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    startCatchmindRound();
  });
  cmRerollBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (cmState.drawerId === profile.id) startCatchmindRound();
  });

  function getCmCoords(e) {
    const r = cmCanvas.getBoundingClientRect();
    if (!r.width || !r.height) return [cmSmoothX, cmSmoothY];
    return [
      Math.max(0, Math.min(CM_W, ((e.clientX - r.left) / r.width) * CM_W)),
      Math.max(0, Math.min(CM_H, ((e.clientY - r.top) / r.height) * CM_H))
    ];
  }

  function emitCmSegment(x0, y0, cx, cy, x1, y1) {
    const op = {
      t: cmTool,
      sid: cmCurStrokeId,
      x0: Number(x0.toFixed(1)),
      y0: Number(y0.toFixed(1)),
      cx: Number(cx.toFixed(1)),
      cy: Number(cy.toFixed(1)),
      x1: Number(x1.toFixed(1)),
      y1: Number(y1.toFixed(1)),
      col: cmBrushCol,
      sz: cmBrushSz
    };
    cmState.ops.push(op);
    drawCmOpOnCtx(cmCtx, op);
    mirrorCmToHallScreen();
    onCatchmindOp?.({ type: 'cm', action: cmTool, roundId: cmState.roundId, strokeId: cmCurStrokeId, ...op });
  }

  function pushSmoothSegment(rawX, rawY) {
    const nextX = cmSmoothX * 0.28 + rawX * 0.72;
    const nextY = cmSmoothY * 0.28 + rawY * 0.72;
    if (Math.hypot(nextX - cmSmoothX, nextY - cmSmoothY) < 1.1) return;
    const newMidX = (cmSmoothX + nextX) * 0.5;
    const newMidY = (cmSmoothY + nextY) * 0.5;
    emitCmSegment(cmMidX, cmMidY, cmSmoothX, cmSmoothY, newMidX, newMidY);
    cmSmoothX = nextX;
    cmSmoothY = nextY;
    cmMidX = newMidX;
    cmMidY = newMidY;
  }

  function finishCmStroke(e) {
    if (!cmDrawing) return;
    if (e && cmActivePointerId !== null && e.pointerId !== cmActivePointerId) return;
    // Flush final tail from midpoint to last pointer position so strokes never cut off short
    if (Math.hypot(cmSmoothX - cmMidX, cmSmoothY - cmMidY) >= 0.4) {
      emitCmSegment(cmMidX, cmMidY, cmSmoothX, cmSmoothY, cmSmoothX, cmSmoothY);
    }
    cmDrawing = false;
    cmActivePointerId = null;
  }

  cmCanvas?.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (!cmState.roundId || cmState.drawerId !== profile.id || cmState.winner) return;
    e.preventDefault();
    cmDrawing = true;
    cmActivePointerId = e.pointerId;
    cmCurStrokeId = `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    cmStrokeHistory.push(cmCurStrokeId);
    const [x, y] = getCmCoords(e);
    cmSmoothX = cmMidX = x;
    cmSmoothY = cmMidY = y;
    try { cmCanvas.setPointerCapture(e.pointerId); } catch {}
    emitCmSegment(x, y, x, y, x + 0.1, y + 0.1);
  });

  cmCanvas?.addEventListener('pointermove', (e) => {
    if (!cmDrawing || e.pointerId !== cmActivePointerId) return;
    if (!cmState.roundId || cmState.drawerId !== profile.id || cmState.winner) {
      finishCmStroke(e);
      return;
    }
    e.preventDefault();
    const coalesced = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null;
    const events = coalesced && coalesced.length > 0 ? coalesced : [e];
    for (const ev of events) {
      const [rx, ry] = getCmCoords(ev);
      pushSmoothSegment(rx, ry);
    }
  });
  cmCanvas?.addEventListener('pointerup', finishCmStroke);
  cmCanvas?.addEventListener('pointercancel', finishCmStroke);
  cmCanvas?.addEventListener('lostpointercapture', finishCmStroke);

  cmClearBtn?.addEventListener('click', () => {
    if (!cmState.roundId || cmState.drawerId !== profile.id || cmState.winner) return;
    cmStrokeHistory = [];
    cmState.ops = [{ t: 'clear' }];
    clearCmCanvas();
    mirrorCmToHallScreen();
    onCatchmindOp?.({ type: 'cm', action: 'clear', roundId: cmState.roundId });
  });

  function normalizeAnswer(s) {
    return String(s || '').replace(/\s+/g, '').toLowerCase();
  }

  function submitCmGuess() {
    if (!cmGuessInput || !cmState.roundId || cmState.winner || cmState.drawerId === profile.id || cmSpectating) return;
    const guess = cmGuessInput.value.trim();
    cmGuessInput.value = '';
    if (!guess) return;
    if (normalizeAnswer(guess) === normalizeAnswer(cmState.word)) {
      cmState.winner = { nick: profile.nick, word: cmState.word, ts: Date.now() };
      cmState.scores = { ...(cmState.scores || {}), [profile.nick]: ((cmState.scores || {})[profile.nick] || 0) + 10 };
      renderCmUI();
      onSound?.(783.99, 0.22);
      setTimeout(() => onSound?.(1046.5, 0.30), 110);
      showToast(`폴치마인드 정답! (${cmState.word})`);
      onCatchmindOp?.({ type: 'cm', action: 'win', roundId: cmState.roundId, winnerNick: profile.nick, word: cmState.word });
    } else {
      cmState.guesses = [...(cmState.guesses || []), { nick: profile.nick, text: guess }].slice(-24);
      renderCmUI();
      onSound?.(220, 0.12);
      onCatchmindOp?.({ type: 'cm', action: 'guess', roundId: cmState.roundId, nick: profile.nick, text: guess });
    }
  }
  cmGuessSend?.addEventListener('click', (e) => { e.stopPropagation(); submitCmGuess(); });
  cmGuessInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      submitCmGuess();
    }
  });

  function applyRemoteCatchmindOp(op) {
    if (!op) return;
    if (op.action === 'start') {
      cmDrawing = false;
      cmActivePointerId = null;
      cmState = {
        ...cmState,
        roundId: op.roundId || '',
        drawerId: op.senderId || '',
        drawerNick: op.drawerNick || '플레이어',
        drawerCountry: op.drawerCountry || 'PL',
        category: '국가',
        word: op.word || '',
        startedAt: Date.now(),
        durationMs: Math.max(20000, Math.min(180000, Number(op.durationMs) || 60000)),
        ops: [],
        guesses: [],
        winner: null
      };
      redrawCmCanvas();
      renderCmUI();
      if (op.senderId !== profile.id) {
        showCmInviteBanner(op.drawerNick || '플레이어', op.drawerCountry || 'PL', op.roundId);
      }
    } else if (op.action === 'stroke' || op.action === 'erase' || op.action === 'clear' || op.action === 'fill') {
      if (op.roundId && cmState.roundId && op.roundId !== cmState.roundId) return;
      if (op.senderId === profile.id) return;
      const drawOp = op.action === 'clear'
        ? { t: 'clear', opId: op.opId }
        : op.action === 'fill'
          ? { t: 'fill', opId: op.opId, col: op.col }
          : { t: op.action, opId: op.opId, sid: op.strokeId || op.sid || '', x0: op.x0, y0: op.y0, cx: op.cx ?? op.x0, cy: op.cy ?? op.y0, x1: op.x1, y1: op.y1, col: op.col, sz: op.sz };
      if (op.action === 'clear') cmState.ops = [drawOp];
      else cmState.ops.push(drawOp);
      drawCmOpOnCtx(cmCtx, drawOp);
      mirrorCmToHallScreen();
    } else if (op.action === 'undo') {
      if (op.roundId && cmState.roundId && op.roundId !== cmState.roundId) return;
      if (op.senderId === profile.id) return;
      if (op.strokeId) cmState.ops = cmState.ops.filter((o) => o.sid !== op.strokeId);
      else if (cmState.ops.length) cmState.ops.pop();
      redrawCmCanvas();
    } else if (op.action === 'guess') {
      if (op.roundId && cmState.roundId && op.roundId !== cmState.roundId) return;
      cmState.guesses = [...(cmState.guesses || []), { nick: op.nick || '플레이어', text: op.text || '' }].slice(-24);
      renderCmUI();
    } else if (op.action === 'resetScores') {
      cmState.scores = {};
      renderCmUI();
    } else if (op.action === 'win') {
      if (op.roundId && cmState.roundId && op.roundId !== cmState.roundId) return;
      if (!cmState.winner) {
        const wNick = op.winnerNick || '플레이어';
        cmState.winner = { nick: wNick, word: op.word || cmState.word, ts: Date.now() };
        cmState.scores = { ...(cmState.scores || {}), [wNick]: ((cmState.scores || {})[wNick] || 0) + 10 };
        renderCmUI();
        onSound?.(783.99, 0.20);
      }
    }
  }

  function applyRemoteCatchmindSnapshot(snap) {
    if (!snap || typeof snap !== 'object') return;
    const src = snap.tables ? (snap.tables['1'] || snap) : snap;
    const prev = cmState;
    const isNewRound = Boolean(src.roundId && src.roundId !== prev.roundId);
    const iAmActiveDrawer = Boolean(prev.roundId && src.roundId === prev.roundId && prev.drawerId === profile.id);

    if (iAmActiveDrawer) {
      // NEVER overwrite local drawing ops while I am the active drawer (fixes brush cutting off!)
      cmState = {
        ...prev,
        guesses: Array.isArray(src.guesses) && src.guesses.length >= (prev.guesses?.length || 0) ? src.guesses : prev.guesses,
        winner: src.winner || prev.winner,
        scores: snap.scores || src.scores || prev.scores || {}
      };
      renderCmUI();
      return;
    }

    const srcOpsLen = Array.isArray(src.ops) ? src.ops.length : 0;
    const prevOpsLen = Array.isArray(prev.ops) ? prev.ops.length : 0;
    const opsChanged = isNewRound || srcOpsLen > prevOpsLen;
    cmState = {
      ...prev,
      ...src,
      ops: opsChanged ? (src.ops || []) : prev.ops,
      scores: snap.scores || src.scores || prev.scores || {}
    };
    if (opsChanged) redrawCmCanvas();
    if (isNewRound && src.drawerId && src.drawerId !== profile.id && !src.winner && (Date.now() - (src.startedAt || 0) < (src.durationMs || 60000) - 5000)) {
      showCmInviteBanner(src.drawerNick || '플레이어', src.drawerCountry || 'PL', src.roundId);
    }
    renderCmUI();
  }

  function openCatchmindModal(spectate = false) {
    closeHub();
    closeNpcDialogue();
    cmSpectating = Boolean(spectate);
    redrawCmCanvas();
    renderCmUI();
    cmModal?.classList.remove('hidden');
  }
  document.getElementById('cm-close')?.addEventListener('click', () => cmModal?.classList.add('hidden'));
  cmModal?.addEventListener('click', (e) => { if (e.target === cmModal) cmModal.classList.add('hidden'); });

  function closeModals() {
    stopQuizTimer();
    artViewer.classList.add('hidden');
    loreModal.classList.add('hidden');
    doodleModal.classList.add('hidden');
    atelierModal.classList.add('hidden');
    quizModal.classList.add('hidden');
    memoryModal.classList.add('hidden');
    cmModal?.classList.add('hidden');
  }
  function isModalOpen() {
    return (
      !artViewer.classList.contains('hidden') ||
      !loreModal.classList.contains('hidden') ||
      !doodleModal.classList.contains('hidden') ||
      !atelierModal.classList.contains('hidden') ||
      !quizModal.classList.contains('hidden') ||
      !memoryModal.classList.contains('hidden') ||
      (cmModal && !cmModal.classList.contains('hidden'))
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
    refreshDoodleModalIfOpen,
    openAtelierModal,
    openQuizModal,
    openCapitalQuizModal,
    showToast,
    openMemoryModal,
    openCatchmindModal,
    applyRemoteCatchmindOp,
    applyRemoteCatchmindSnapshot,
    openNpcDialogue,
    advanceNpcDialogue,
    closeNpcDialogue,
    isDialogueOpen,
    closeModals,
    isModalOpen,
    isHubOpen: () => hubOpen,
    isTyping: () => document.activeElement === chatInput || document.activeElement === nickInput || document.activeElement === cmGuessInput,
    setExprUI,
    setCountryUI,
    setPropUI,
    setPeerCount,
    setBgmMutedUI,
    setPlazaTool,
    updateRaceHud,
    addChatMessage,
    updateAction,
    initPianoBar,
    updateOverlays
  };
}
