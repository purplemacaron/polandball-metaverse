// Real-player-only cross-device metaverse sync:
// 1) Trystero WebRTC P2P (Nostr relays + STUN NAT traversal + onPeerJoin/Leave + pos heartbeat + userState)
// 2) BroadcastChannel (instant same-browser multi-tab sync)
// 3) Vercel /api/presence (resilient serverless relay with backoff recovery + instant sendBeacon bye)

import { joinRoom } from 'trystero';
import { COUNTRY_LIST } from './polandball.js';

const STORAGE_ID = 'pb_mv_id_v2';
const STORAGE_NICK = 'pb_mv_nick_v2';
const STORAGE_COUNTRY = 'pb_mv_country_v2';
const STORAGE_PROP = 'pb_mv_prop_v3';
export const EU_COUNTRIES = COUNTRY_LIST;
const VALID_PROPS = new Set(['', 'tophat_monocle', 'tophat', 'monocle', 'sunglasses', 'baguette', 'plunger', 'beret', 'santa']);

export function normalizeRoomId(raw) {
  return String(raw ?? '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'geneva-plaza-v5';
}

function getRoomId() {
  try {
    const sp = new URLSearchParams(window.location.search);
    return normalizeRoomId(sp.get('room'));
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

export function createNetwork({ profile, onChatMessage, onRemoteUpdate, onStatusChange }) {
  const roomId = getRoomId();
  const remotePlayers = new Map();
  const peerIdToPlayerId = new Map();
  const seenChatIds = new Set();
  const isLocalHost = /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);

  let apiEnabled = !isLocalHost;
  let apiBackoffMs = 650;
  let apiHealthy = false;
  let p2pReady = false;
  let lastApiMs = -9999;
  let lastP2PMs = 0;
  let lastPosBeatMs = 0;
  let pendingChat = null;
  let lastLocalPayload = {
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
  };

  function getStatusMode() {
    if (p2pReady && remotePlayers.size > 0) return 'p2p';
    if (apiHealthy || p2pReady) return 'online';
    if (isLocalHost) return 'local';
    return 'connecting';
  }

  function emitUpdate() {
    onRemoteUpdate?.(remotePlayers);
    onStatusChange?.({ peerCount: remotePlayers.size + 1, mode: getStatusMode(), roomId });
  }

  function deliverChat(c) {
    if (!c || !c.msgId || seenChatIds.has(c.msgId)) return;
    seenChatIds.add(c.msgId);
    if (seenChatIds.size > 160) {
      const first = seenChatIds.values().next().value;
      seenChatIds.delete(first);
    }
    onChatMessage?.(c);
  }

  function removeRemoteById(playerId) {
    if (!playerId || !remotePlayers.has(playerId)) return;
    remotePlayers.delete(playerId);
    for (const [pid, uid] of peerIdToPlayerId.entries()) {
      if (uid === playerId) peerIdToPlayerId.delete(pid);
    }
    emitUpdate();
  }

  function upsertRemote(p, sourcePeerId = null) {
    if (!p || !p.id || p.id === profile.id) return;
    const now = performance.now();
    if (sourcePeerId) peerIdToPlayerId.set(sourcePeerId, p.id);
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
      if (sourcePeerId) existing.peerId = sourcePeerId;
      existing.lastSeen = now;
    } else {
      remotePlayers.set(p.id, {
        id: p.id,
        peerId: sourcePeerId || null,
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
    emitUpdate();
  }

  // 1) Trystero Serverless WebRTC P2P Room (Nostr default relays + public STUN for mobile NAT traversal)
  let room = null;
  let userState = null;
  let posAction = null;
  let chatAction = null;
  if (!isLocalHost) {
    try {
      room = joinRoom({
        appId: 'purplemacaron/polandball-metaverse',
        identity: 'none',
        relayConfig: { redundancy: 5 },
        rtcConfig: {
          iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
            { urls: 'stun:stun.cloudflare.com:3478' }
          ]
        }
      }, roomId);

      room.ready?.then?.(() => {
        p2pReady = true;
        emitUpdate();
      })?.catch?.(() => {});

      room.onError?.(() => {
        // Keep API fallback running smoothly even if a single relay drops
      });

      userState = room.makeUserState('player', lastLocalPayload);
      userState.onChange((val, ctx) => {
        if (ctx?.self) return;
        if (ctx?.removed || ctx?.online === false || !val) {
          const dropId = val?.id || ctx?.prev?.id || peerIdToPlayerId.get(ctx?.peerId);
          removeRemoteById(dropId);
          return;
        }
        upsertRemote(val, ctx?.peerId || null);
      }, { replay: true });

      // Direct fast position & heartbeat action (prevents idle connected peers from ever timing out!)
      posAction = room.makeAction('pos');
      posAction.onMessage((data, ctx) => {
        if (data && data.id !== profile.id) upsertRemote(data, ctx?.peerId || null);
      });

      chatAction = room.makeAction('chat');
      chatAction.onMessage((data) => {
        if (data && data.id !== profile.id) deliverChat(data);
      });

      room.onPeerJoin?.(({ peerId }) => {
        p2pReady = true;
        try { posAction?.send(lastLocalPayload, { target: peerId })?.catch?.(() => {}); } catch {}
        emitUpdate();
      }, { replay: true });

      room.onPeerLeave?.(({ peerId }) => {
        const uid = peerIdToPlayerId.get(peerId);
        peerIdToPlayerId.delete(peerId);
        if (uid) removeRemoteById(uid);
        else emitUpdate();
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
        else if (msg.type === 'bye') removeRemoteById(msg.id);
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

  let apiInFlight = false;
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
    lastLocalPayload = payload;

    try { bc?.postMessage({ type: 'state', id: profile.id, payload }); } catch {}

    if (room) {
      if (userState && nowMs - lastP2PMs >= 150) {
        lastP2PMs = nowMs;
        try { userState.set(payload)?.catch?.(() => {}); } catch {}
      }
      if (posAction && nowMs - lastPosBeatMs >= 2500) {
        lastPosBeatMs = nowMs;
        try { posAction.send(payload)?.catch?.(() => {}); } catch {}
      }
      // Keep live connected WebRTC peers fresh even while standing still!
      try {
        const livePeers = room.getPeers?.() || {};
        for (const r of remotePlayers.values()) {
          if (r.peerId && livePeers[r.peerId]) r.lastSeen = nowMs;
        }
      } catch {}
    }

    let pruned = false;
    for (const [id, r] of remotePlayers.entries()) {
      if (nowMs - r.lastSeen > 18000) {
        remotePlayers.delete(id);
        pruned = true;
      }
    }
    if (pruned) emitUpdate();

    if (!apiEnabled || apiInFlight) return;
    if (!pendingChat && nowMs - lastApiMs < apiBackoffMs) return;
    lastApiMs = nowMs;
    apiInFlight = true;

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
      if (res.status === 404) {
        apiEnabled = false;
        apiHealthy = false;
        return;
      }
      if (!res.ok) {
        apiHealthy = false;
        apiBackoffMs = Math.min(8000, apiBackoffMs * 2);
        emitUpdate();
        return;
      }
      apiHealthy = true;
      apiBackoffMs = 650;
      const data = await res.json();
      const serverIds = new Set();
      if (Array.isArray(data.players)) {
        for (const p of data.players) {
          if (p && p.id && p.id !== profile.id) {
            serverIds.add(p.id);
            upsertRemote(p);
          }
        }
      }
      // Remove stale API-only peers that disappeared from server room (keep active P2P peers!)
      const liveP2P = room?.getPeers?.() || {};
      let dropped = false;
      for (const [id, r] of remotePlayers.entries()) {
        const isLiveP2P = r.peerId && liveP2P[r.peerId];
        if (!isLiveP2P && !serverIds.has(id) && nowMs - r.lastSeen > 5000) {
          remotePlayers.delete(id);
          dropped = true;
        }
      }
      if (dropped) emitUpdate();
      else onStatusChange?.({ peerCount: remotePlayers.size + 1, mode: getStatusMode(), roomId });

      if (Array.isArray(data.chat)) {
        for (const c of data.chat) deliverChat(c);
      }
    } catch {
      apiHealthy = false;
      apiBackoffMs = Math.min(8000, apiBackoffMs * 2);
      emitUpdate();
    } finally {
      apiInFlight = false;
    }
  }

  let byeSent = false;
  function sendBye() {
    if (byeSent) return;
    byeSent = true;
    try { bc?.postMessage({ type: 'bye', id: profile.id }); } catch {}
    try { room?.leave?.(); } catch {}
    if (apiEnabled && typeof navigator !== 'undefined' && navigator.sendBeacon) {
      try {
        const blob = new Blob([JSON.stringify({ id: profile.id, room: roomId, bye: true })], { type: 'application/json' });
        navigator.sendBeacon('/api/presence', blob);
      } catch {}
    }
  }
  window.addEventListener('pagehide', sendBye);
  window.addEventListener('beforeunload', sendBye);

  return {
    roomId,
    remotePlayers,
    getPeerCount: () => remotePlayers.size + 1,
    getStatusMode,
    sync,
    sendChat
  };
}
