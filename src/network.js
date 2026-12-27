// Real-player-only cross-device metaverse sync:
// 1) Trystero WebRTC P2P using curated defaultRelayUrls + userState.getAll() hydration
// 2) BroadcastChannel (instant same-browser multi-tab sync)
// 3) Vercel /api/presence (serverless fallback with optional Upstash/KV + chat relay)

import { joinRoom } from 'trystero';
import { COUNTRY_LIST } from './polandball.js';

const STORAGE_ID = 'pb_mv_id_v2';
const STORAGE_NICK = 'pb_mv_nick_v2';
const STORAGE_COUNTRY = 'pb_mv_country_v2';
const STORAGE_PROP = 'pb_mv_prop_v3';
export const EU_COUNTRIES = COUNTRY_LIST; // Re-exported under existing symbol for compatibility
const VALID_PROPS = new Set(['', 'tophat_monocle', 'tophat', 'monocle', 'sunglasses', 'baguette', 'plunger', 'beret', 'santa']);

function getRoomId() {
  try {
    const sp = new URLSearchParams(window.location.search);
    const raw = (sp.get('room') || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
    return raw || 'geneva-plaza-v5';
  } catch {
    return 'geneva-plaza-v5';
  }
}

function getOrCreateId() {
  try {
    let id = sessionStorage.getItem(STORAGE_ID);
    if (!id) {
      id = 'u_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      sessionStorage.setItem(STORAGE_ID, id);
    }
    return id;
  } catch {
    return 'u_' + Math.random().toString(36).slice(2, 10);
  }
}

export function loadLocalProfile() {
  let nick = '폴란드';
  let country = 'PL';
  let prop = '';
  try {
    const sn = localStorage.getItem(STORAGE_NICK);
    const sc = localStorage.getItem(STORAGE_COUNTRY);
    const sp = localStorage.getItem(STORAGE_PROP);
    if (sn && sn.trim()) nick = sn.trim().slice(0, 18);
    if (sc && COUNTRY_LIST.includes(sc)) country = sc;
    if (sp !== null && VALID_PROPS.has(sp)) prop = sp;
    else if (country === 'GB') prop = 'tophat_monocle';
  } catch {}
  return { id: getOrCreateId(), nick, country, prop };
}

export function saveLocalProfile(nick, country, prop = '') {
  try {
    localStorage.setItem(STORAGE_NICK, nick);
    localStorage.setItem(STORAGE_COUNTRY, country);
    localStorage.setItem(STORAGE_PROP, VALID_PROPS.has(prop) ? prop : '');
  } catch {}
}

export function createNetwork({ profile, onChatMessage, onRemoteUpdate }) {
  const roomId = getRoomId();
  const remotePlayers = new Map();
  const seenChatIds = new Set();
  const isLocalHost = /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
  let apiEnabled = !isLocalHost;
  let apiFailures = 0;
  let lastApiMs = 0;
  let lastP2PMs = 0;
  let pendingChat = null;

  function deliverChat(c) {
    if (!c || !c.msgId || seenChatIds.has(c.msgId)) return;
    seenChatIds.add(c.msgId);
    if (seenChatIds.size > 160) {
      const first = seenChatIds.values().next().value;
      seenChatIds.delete(first);
    }
    onChatMessage?.(c);
  }

  function upsertRemote(p) {
    if (!p || !p.id || p.id === profile.id) return;
    const now = performance.now();
    const existing = remotePlayers.get(p.id);
    if (existing) {
      existing.tx = Number(p.x) || 0;
      existing.ty = Number(p.y) || 0;
      existing.tz = Number(p.z) || 0;
      existing.tyaw = Number(p.yaw) || 0;
      existing.nick = String(p.nick || existing.nick).slice(0, 18);
      existing.country = COUNTRY_LIST.includes(p.country) ? p.country : existing.country;
      existing.expr = p.expr || 'Happy';
      existing.prop = VALID_PROPS.has(p.prop) ? p.prop : (existing.prop || '');
      existing.activity = p.activity || '';
      existing.ridingId = p.ridingId || '';
      existing.lastSeen = now;
    } else {
      remotePlayers.set(p.id, {
        id: p.id,
        nick: String(p.nick || '폴란드').slice(0, 18),
        country: COUNTRY_LIST.includes(p.country) ? p.country : 'PL',
        x: Number(p.x) || 0,
        y: Number(p.y) || 0,
        z: Number(p.z) || 0,
        yaw: Number(p.yaw) || 0,
        tx: Number(p.x) || 0,
        ty: Number(p.y) || 0,
        tz: Number(p.z) || 0,
        tyaw: Number(p.yaw) || 0,
        expr: p.expr || 'Happy',
        prop: VALID_PROPS.has(p.prop) ? p.prop : '',
        activity: p.activity || '',
        ridingId: p.ridingId || '',
        lastSeen: now,
        bubbleText: '',
        bubbleTimer: 0,
        hopPhase: 0
      });
    }
    onRemoteUpdate?.(remotePlayers);
  }

  // 1) Trystero Serverless WebRTC P2P Room (uses all 30 healthy built-in defaultRelayUrls!)
  let room = null;
  let userState = null;
  let chatAction = null;
  if (!isLocalHost) {
    try {
      room = joinRoom({
        appId: 'purplemacaron/polandball-metaverse',
        identity: 'none'
      }, roomId);
      userState = room.makeUserState('player', {
        id: profile.id,
        nick: profile.nick,
        country: profile.country,
        prop: profile.prop || '',
        x: 0,
        y: 0.12,
        z: 11.5,
        yaw: 0,
        expr: 'Happy',
        activity: '',
        ridingId: ''
      });
      userState.onChange((val, ctx) => {
        if (ctx?.self) return;
        if (ctx?.removed || !val) {
          if (val?.id) remotePlayers.delete(val.id);
          onRemoteUpdate?.(remotePlayers);
          return;
        }
        upsertRemote(val);
      });
      // Immediately hydrate any already-present peers in the room
      try {
        const all = userState.getAll?.();
        if (all && typeof all === 'object') {
          for (const v of Object.values(all)) {
            if (v && v.id && v.id !== profile.id) upsertRemote(v);
          }
        }
      } catch {}

      chatAction = room.makeAction('chat');
      chatAction.onMessage((data) => {
        if (data && data.id !== profile.id) deliverChat(data);
      });
    } catch {
      room = null;
    }
  }

  // 2) Instant same-browser BroadcastChannel sync (scoped by roomId)
  let bc = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(`polandball-metaverse-${roomId}`);
      bc.onmessage = (ev) => {
        const msg = ev.data;
        if (!msg || msg.id === profile.id) return;
        if (msg.type === 'state') upsertRemote(msg.payload);
        else if (msg.type === 'chat' && msg.payload) deliverChat(msg.payload);
        else if (msg.type === 'bye') {
          remotePlayers.delete(msg.id);
          onRemoteUpdate?.(remotePlayers);
        }
      };
    }
  } catch {}

  function sendChat(text) {
    const clean = String(text || '').trim().slice(0, 80);
    if (!clean) return null;
    const msgId = `${profile.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const payload = {
      msgId,
      id: profile.id,
      nick: profile.nick,
      country: profile.country,
      text: clean,
      ts: Date.now()
    };
    seenChatIds.add(msgId);
    try { bc?.postMessage({ type: 'chat', id: profile.id, payload }); } catch {}
    try { chatAction?.send(payload)?.catch?.(() => {}); } catch {}
    pendingChat = { text: clean, chatId: msgId };
    return payload;
  }

  async function sync(localState, nowMs) {
    const payload = {
      id: profile.id,
      nick: profile.nick,
      country: profile.country,
      prop: VALID_PROPS.has(localState.prop ?? profile.prop) ? (localState.prop ?? profile.prop) : '',
      x: Number(localState.x.toFixed(2)),
      y: Number(localState.y.toFixed(2)),
      z: Number(localState.z.toFixed(2)),
      yaw: Number(localState.yaw.toFixed(2)),
      expr: localState.expr,
      activity: localState.activity || '',
      ridingId: localState.ridingId || ''
    };

    try { bc?.postMessage({ type: 'state', id: profile.id, payload }); } catch {}

    if (userState && nowMs - lastP2PMs >= 140) {
      lastP2PMs = nowMs;
      try { userState.set(payload)?.catch?.(() => {}); } catch {}
    }

    let pruned = false;
    for (const [id, r] of remotePlayers.entries()) {
      if (nowMs - r.lastSeen > 15000) {
        remotePlayers.delete(id);
        pruned = true;
      }
    }
    if (pruned) onRemoteUpdate?.(remotePlayers);

    if (!apiEnabled) return;
    if (!pendingChat && nowMs - lastApiMs < 650) return;
    lastApiMs = nowMs;

    const chatToSend = pendingChat;
    pendingChat = null;
    try {
      const res = await fetch('/api/presence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          chatToSend ? { ...payload, room: roomId, chat: chatToSend.text, chatId: chatToSend.chatId } : { ...payload, room: roomId }
        )
      });
      if (!res.ok) {
        apiFailures++;
        if (res.status === 404 || apiFailures >= 3) apiEnabled = false;
        return;
      }
      apiFailures = 0;
      const data = await res.json();
      if (Array.isArray(data.players)) {
        for (const p of data.players) upsertRemote(p);
      }
      if (Array.isArray(data.chat)) {
        for (const c of data.chat) deliverChat(c);
      }
    } catch {
      apiFailures++;
      if (apiFailures >= 3) apiEnabled = false;
    }
  }

  window.addEventListener('beforeunload', () => {
    try { bc?.postMessage({ type: 'bye', id: profile.id }); } catch {}
    try { room?.leave?.(); } catch {}
  });

  return {
    roomId,
    remotePlayers,
    getPeerCount: () => remotePlayers.size + 1,
    sync,
    sendChat
  };
}
