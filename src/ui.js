import { EXPR_LIST } from './polandball.js';
import { EU_COUNTRIES } from './network.js';

let faceSvgSeq = 0;

export function makeFaceSVG(expr) {
  let eyes = '';
  if (expr === 'Happy') {
    eyes = `<path d="M13 25 C13 17 26 17 26 25 Q19.5 22.8 13 25Z" fill="#fff" stroke="#16181f" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M30 25 C30 17 43 17 43 25 Q36.5 22.8 30 25Z" fill="#fff" stroke="#16181f" stroke-width="2.6" stroke-linejoin="round"/>`;
  } else if (expr === 'Joy') {
    eyes = `<path d="M13 24 Q19.5 16 26 24" fill="none" stroke="#16181f" stroke-width="3.6" stroke-linecap="round"/>
            <path d="M30 24 Q36.5 16 43 24" fill="none" stroke="#16181f" stroke-width="3.6" stroke-linecap="round"/>`;
  } else if (expr === 'Neutral') {
    eyes = `<ellipse cx="19.5" cy="23.5" rx="6.0" ry="7.2" fill="#fff" stroke="#16181f" stroke-width="2.6"/>
            <ellipse cx="36.5" cy="23.5" rx="6.0" ry="7.2" fill="#fff" stroke="#16181f" stroke-width="2.6"/>`;
  } else if (expr === 'Angry') {
    eyes = `<path d="M13 18.5 L26 24 C25.5 29 14.5 29 13 18.5Z" fill="#fff" stroke="#16181f" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M43 18.5 L30 24 C30.5 29 41.5 29 43 18.5Z" fill="#fff" stroke="#16181f" stroke-width="2.6" stroke-linejoin="round"/>`;
  } else if (expr === 'Sad') {
    eyes = `<path d="M13 24 L26 18.5 C26.5 27.5 14 29 13 24Z" fill="#fff" stroke="#16181f" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M43 24 L30 18.5 C29.5 27.5 42 29 43 24Z" fill="#fff" stroke="#16181f" stroke-width="2.6" stroke-linejoin="round"/>`;
  } else if (expr === 'Shocked') {
    eyes = `<circle cx="20" cy="24" r="3.4" fill="#fff" stroke="#16181f" stroke-width="2.2"/>
            <circle cx="36" cy="24" r="3.4" fill="#fff" stroke="#16181f" stroke-width="2.2"/>`;
  } else if (expr === 'Wink') {
    eyes = `<path d="M13 25 C13 17 26 17 26 25 Q19.5 22.8 13 25Z" fill="#fff" stroke="#16181f" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M30 23 Q36.5 16.5 43 23" fill="none" stroke="#16181f" stroke-width="3.6" stroke-linecap="round"/>`;
  } else {
    eyes = `<path d="M13 22 L26 22 C26 27.5 13 27.5 13 22Z" fill="#fff" stroke="#16181f" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M30 22 L43 22 C43 27.5 30 27.5 30 22Z" fill="#fff" stroke="#16181f" stroke-width="2.6" stroke-linejoin="round"/>`;
  }
  const uid = `pb_${expr}_${++faceSvgSeq}`;
  return `<svg viewBox="0 0 56 56" width="100%" height="100%" style="display:block">
    <defs><clipPath id="${uid}"><path d="M4 31 C4 12 13 6 28 6 C43 6 52 12 52 31 C52 45 43 50 28 50 C13 50 4 45 4 31Z"/></clipPath></defs>
    <g clip-path="url(#${uid})">
      <rect x="0" y="0" width="56" height="31" fill="#da1638"/>
      <rect x="0" y="31" width="56" height="25" fill="#fafafa"/>
      <ellipse cx="19" cy="13" rx="10" ry="4.5" fill="#fff" opacity="0.22" transform="rotate(-14 19 13)"/>
    </g>
    <path d="M4 31 C4 12 13 6 28 6 C43 6 52 12 52 31 C52 45 43 50 28 50 C13 50 4 45 4 31Z" fill="none" stroke="#16181f" stroke-width="3.0"/>
    ${eyes}
  </svg>`;
}

export function makeMiniFlagSVG(code) {
  let inner = '';
  if (code === 'PL') inner = `<rect width="20" height="11" fill="#da1638"/><rect y="11" width="20" height="9" fill="#fff"/>`;
  else if (code === 'DE') inner = `<rect width="20" height="7" fill="#18181b"/><rect y="7" width="20" height="6" fill="#d61822"/><rect y="13" width="20" height="7" fill="#f8c81c"/>`;
  else if (code === 'CZ') inner = `<rect width="20" height="11" fill="#fff"/><rect y="11" width="20" height="9" fill="#d7141a"/><polygon points="0,0 11,11 0,20" fill="#11457e"/>`;
  else if (code === 'FR') inner = `<rect width="7" height="20" fill="#0055a4"/><rect x="7" width="6" height="20" fill="#fff"/><rect x="13" width="7" height="20" fill="#eb3e34"/>`;
  else if (code === 'UA') inner = `<rect width="20" height="11" fill="#005bbb"/><rect y="11" width="20" height="9" fill="#ffd500"/>`;
  else if (code === 'LT') inner = `<rect width="20" height="7" fill="#fdb913"/><rect y="7" width="20" height="6" fill="#006a44"/><rect y="13" width="20" height="7" fill="#c1272d"/>`;
  else if (code === 'GB') inner = `<rect width="20" height="20" fill="#012169"/><path d="M0 0L20 20M20 0L0 20" stroke="#fff" stroke-width="3"/><path d="M10 0V20M0 10H20" stroke="#fff" stroke-width="4.5"/><path d="M10 0V20M0 10H20" stroke="#c8102e" stroke-width="2.5"/>`;
  else if (code === 'IT') inner = `<rect width="7" height="20" fill="#009246"/><rect x="7" width="6" height="20" fill="#fff"/><rect x="13" width="7" height="20" fill="#ce2b37"/>`;
  else if (code === 'SE') inner = `<rect width="20" height="20" fill="#006aa7"/><rect x="6" width="3.5" height="20" fill="#fecc02"/><rect y="8.25" width="20" height="3.5" fill="#fecc02"/>`;
  const cid = `fl_${code}_${Math.floor(Math.random() * 1e7)}`;
  return `<svg class="mini-flag" viewBox="0 0 20 20"><defs><clipPath id="${cid}"><circle cx="10" cy="10" r="9"/></clipPath></defs><g clip-path="url(#${cid})">${inner}</g><circle cx="10" cy="10" r="9" fill="none" stroke="rgba(22,24,31,0.65)" stroke-width="1.2"/></svg>`;
}

export const ACTION_SVGS = {
  car:     `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2l.6-2.4A2 2 0 0 0 19.7 12H4.3a2 2 0 0 0-1.9 2.6L3 17h2"/><path d="M5 12l1.8-4.5A2 2 0 0 1 8.7 6h6.6a2 2 0 0 1 1.9 1.5L19 12"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/></svg>`,
  exit:    `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  coffee:  `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
  music:   `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  pc:      `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  gallery: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2Z"/></svg>`,
  sit:     `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v5"/><path d="M4 13h16v4H4z"/><path d="M6 17v4M18 17v4"/></svg>`,
  sparkle: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2Z"/></svg>`
};

export function createUI({ profile, roomId, onExprChange, onChatSubmit, onProfileChange, onToggleOverview, onToggleMapZoom, onPianoNote }) {
  const hubDrawer = document.getElementById('hub-drawer');
  const btnHub = document.getElementById('btn-hub');
  const paneEmote = document.getElementById('pane-emote');
  const paneChat = document.getElementById('pane-chat');
  const paneProfile = document.getElementById('pane-profile');
  const curFaceEl = document.getElementById('current-face-icon');
  const chatLog = document.getElementById('chat-log');
  const chatInput = document.getElementById('chat-input');
  const nickInput = document.getElementById('nick-input');
  const btnNickSave = document.getElementById('btn-nick-save');
  const btnShareRoom = document.getElementById('btn-share-room');
  const flagPreview = document.getElementById('profile-flag-preview');
  const countryGrid = document.getElementById('country-grid');
  const iconMapZoom = document.getElementById('icon-map-zoom');
  const btnAction = document.getElementById('btn-action');
  const nameLayer = document.getElementById('name-layer');
  const bubbleLayer = document.getElementById('bubble-layer');
  const pianoBar = document.getElementById('piano-bar');

  const tabs = {
    emote: document.getElementById('tab-emote'),
    chat: document.getElementById('tab-chat'),
    profile: document.getElementById('tab-profile')
  };

  let hubOpen = false;
  let hubTab = 'emote';
  let lastActionIcon = '';
  let nickComposing = false;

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
    paneEmote.appendChild(btn);
  });

  function setExprUI(expr) {
    curFaceEl.innerHTML = makeFaceSVG(expr);
    paneEmote.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.expr === expr));
  }

  // Country flag selector + Korean IME-friendly nickname editor
  nickInput.value = profile.nick;
  flagPreview.innerHTML = makeMiniFlagSVG(profile.country);
  EU_COUNTRIES.forEach((code) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.country = code;
    b.className = 'country-chip' + (code === profile.country ? ' active' : '');
    b.innerHTML = makeMiniFlagSVG(code);
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      flagPreview.innerHTML = makeMiniFlagSVG(code);
      countryGrid.querySelectorAll('button').forEach((el) => el.classList.toggle('active', el.dataset.country === code));
      const cleanNick = nickInput.value.trim().slice(0, 18) || 'Poland';
      onProfileChange(cleanNick, code);
    });
    countryGrid.appendChild(b);
  });

  function commitNick(applyFallback = false) {
    const raw = nickInput.value.trim().slice(0, 18);
    if (!raw && !applyFallback) return;
    const nextNick = raw || 'Poland';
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
    url.searchParams.set('room', roomId || 'warsaw-plaza-v2');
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

  function updateAction(act) {
    const key = act ? act.icon : '';
    if (key === lastActionIcon) return;
    lastActionIcon = key;
    if (act) {
      btnAction.innerHTML = `${ACTION_SVGS[act.icon] || ACTION_SVGS.sparkle}<span class="action-key-badge">E</span>`;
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
      head.y += p.scale * 2.26;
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
    isHubOpen: () => hubOpen,
    isTyping: () => document.activeElement === chatInput || document.activeElement === nickInput,
    setExprUI,
    addChatMessage,
    updateAction,
    initPianoBar,
    updateOverlays
  };
}
