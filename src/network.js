// Unified Global Lobby Metaverse Sync:
// 1) Trystero WebRTC P2P (real-time players, chat, incremental world ops & peer-to-peer world snapshot hydration)
// 2) BroadcastChannel (instant same-browser multi-tab sync)
// 3) Vercel /api/presence (persistent lobby state & world delta sync)
// 4) LocalStorage world cache (preserves museum canvas & plaza paint across reloads even without KV)

import { joinRoom } from 'trystero';
import { COUNTRY_LIST } from './polandball.js';

export const LOBBY_ID = 'geneva-lobby';

const STORAGE_ID = 'pb_mv_id_v2';
const STORAGE_NICK = 'pb_mv_nick_v2';
const STORAGE_COUNTRY = 'pb_mv_country_v2';
const STORAGE_PROP = 'pb_mv_prop_v3';
const STORAGE_WORLD = 'pb_mv_world_v6';

export const EU_COUNTRIES = COUNTRY_LIST;
const VALID_PROPS = new Set(['', 'tophat_monocle', 'tophat', 'monocle', 'sunglasses', 'baguette', 'plunger', 'beret', 'santa']);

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

export function loadCachedWorldOps() {
  try {
    const raw = localStorage.getItem(STORAGE_WORLD);
    if (!raw) return { doodleOps: [], plazaOps: [] };
    const parsed = JSON.parse(raw);
    return {
      doodleOps: Array.isArray(parsed?.doodleOps) ? parsed.doodleOps.slice(-900) : [],
      plazaOps: Array.isArray(parsed?.plazaOps) ? parsed.plazaOps.slice(-1200) : []
    };
  } catch {
    return { doodleOps: [], plazaOps: [] };
  }
}

function saveCachedWorldOps(doodleOps, plazaOps) {
  try {
    localStorage.setItem(
      STORAGE_WORLD,
      JSON.stringify({
        doodleOps: doodleOps.slice(-900),
        plazaOps: plazaOps.slice(-1200)
      })
    );
  } catch {}
}

export function createNetwork({ profile, onChatMessage, onRemoteUpdate, onStatusChange, onWorldOp, onWorldSnapshot }) {
  const roomId = LOBBY_ID;
  const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes idle -> auto disconnect
  const REMOTE_STALE_MS = 14000;
  const remotePlayers = new Map();
  const peerIdToPlayerId = new Map();
  let lastActivityAt = Date.now();
  let isIdleAway = false;
  let lastTrackedX = null;
  let lastTrackedZ = null;

  function markUserActive() {
    lastActivityAt = Date.now();
    if (isIdleAway) {
      isIdleAway = false;
      byeSent = false;
      emitUpdate();
    }
  }
  if (typeof window !== 'undefined') {
    for (const evName of ['pointerdown', 'keydown', 'touchstart', 'wheel']) {
      window.addEventListener(evName, markUserActive, { passive: true });
    }
  }
  const seenChatIds = new Set();
  const seenOpIds = new Set();
  const isLocalHost = /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);

  // Local mirror of persistent canvas & plaza ops for P2P peer hydration + localStorage durability
  const cached = loadCachedWorldOps();
  let localDoodleOps = cached.doodleOps.slice();
  let localPlazaOps = cached.plazaOps.slice();
  let lastVehiclesState = {};
  let lastBallState = null;
  let lastScoreState = null;
  let lastJukeboxState = { playing: false, ts: 0 };

  let serverDoodleSeq = 0;
  let serverPlazaSeq = 0;
  let pendingWorldOps = [];
  let saveTimer = null;

  let apiEnabled = !isLocalHost;
  let apiBackoffMs = 600;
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

  function scheduleSaveWorld() {
    if (saveTimer) return;
    saveTimer = setTimeout(() => {
      saveTimer = null;
      saveCachedWorldOps(localDoodleOps, localPlazaOps);
    }, 450);
  }

  function rememberOpId(opId) {
    if (!opId) return true;
    if (seenOpIds.has(opId)) return false;
    seenOpIds.add(opId);
    if (seenOpIds.size > 2000) {
      const first = seenOpIds.values().next().value;
      seenOpIds.delete(first);
    }
    return true;
  }

  function recordPersistentOp(op) {
    if (!op) return;
    if (op.type === 'doodle') {
      if (op.t === 'clear') localDoodleOps = [op];
      else {
        localDoodleOps.push(op);
        if (localDoodleOps.length > 900) localDoodleOps = localDoodleOps.slice(-900);
      }
      scheduleSaveWorld();
    } else if (op.type === 'plaza') {
      if (op.t === 'clear') localPlazaOps = [op];
      else {
        localPlazaOps.push(op);
        if (localPlazaOps.length > 1200) localPlazaOps = localPlazaOps.slice(-1200);
      }
      scheduleSaveWorld();
    } else if (op.type === 'vehicle' && op.vid) {
      lastVehiclesState[op.vid] = op;
    } else if (op.type === 'ball') {
      lastBallState = op;
    } else if (op.type === 'score') {
      lastScoreState = op;
    } else if (op.type === 'jukebox') {
      lastJukeboxState = { playing: Boolean(op.playing), ts: Date.now() };
    }
  }

  function handleIncomingWorldOp(op, fromSelf = false) {
    if (!op || typeof op !== 'object') return;
    if (!fromSelf && op.senderId && op.senderId === profile.id) return;
    if (op.opId && !rememberOpId(op.opId)) return;
    recordPersistentOp(op);
    if (!fromSelf) onWorldOp?.(op);
  }

  function getStatusMode() {
    if (p2pReady && remotePlayers.size > 0) return 'p2p';
    if (apiHealthy || p2pReady) return 'online';
    if (isLocalHost) return 'local';
    return 'connecting';
  }

  function emitUpdate() {
    onRemoteUpdate?.(remotePlayers);
    onStatusChange?.({ peerCount: isIdleAway ? remotePlayers.size : remotePlayers.size + 1, mode: getStatusMode(), roomId });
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
    const now = Date.now();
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

  // 1) Trystero Serverless WebRTC P2P Global Lobby
  let room = null;
  let userState = null;
  let posAction = null;
  let chatAction = null;
  let worldAction = null;
  let worldSnapAction = null;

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

      room.onError?.(() => {});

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

      posAction = room.makeAction('pos');
      posAction.onMessage((data, ctx) => {
        if (data && data.id !== profile.id) upsertRemote(data, ctx?.peerId || null);
      });

      chatAction = room.makeAction('chat');
      chatAction.onMessage((data) => {
        if (data && data.id !== profile.id) deliverChat(data);
      });

      worldAction = room.makeAction('world');
      worldAction.onMessage((op) => {
        handleIncomingWorldOp(op, false);
      });

      worldSnapAction = room.makeAction('wsnap');
      worldSnapAction.onMessage((snap) => {
        if (!snap || typeof snap !== 'object') return;
        const freshDoodle = [];
        if (Array.isArray(snap.doodleOps)) {
          for (const op of snap.doodleOps) {
            if (op && (!op.opId || rememberOpId(op.opId))) {
              freshDoodle.push(op);
              recordPersistentOp({ ...op, type: 'doodle' });
            }
          }
        }
        const freshPlaza = [];
        if (Array.isArray(snap.plazaOps)) {
          for (const op of snap.plazaOps) {
            if (op && (!op.opId || rememberOpId(op.opId))) {
              freshPlaza.push(op);
              recordPersistentOp({ ...op, type: 'plaza' });
            }
          }
        }
        onWorldSnapshot?.({
          doodleOps: freshDoodle,
          plazaOps: freshPlaza,
          vehicles: snap.vehicles || {},
          ball: snap.ball || null,
          score: snap.score || null,
          jukebox: snap.jukebox || null,
          catchmind: snap.catchmind || null
        });
      });

      room.onPeerJoin?.((arg) => {
        const peerId = typeof arg === 'string' ? arg : arg?.peerId;
        if (!peerId) return;
        p2pReady = true;
        if (!isIdleAway) {
          try { posAction?.send(lastLocalPayload, { target: peerId })?.catch?.(() => {}); } catch {}
        }
        // Hydrate newly joined peer with our current canvas, plaza paint, vehicles, ball & jukebox!
        if (localDoodleOps.length > 0 || localPlazaOps.length > 0 || Object.keys(lastVehiclesState).length > 0 || lastBallState) {
          try {
            worldSnapAction?.send({
              doodleOps: localDoodleOps.slice(-450),
              plazaOps: localPlazaOps.slice(-600),
              vehicles: lastVehiclesState,
              ball: lastBallState,
              score: lastScoreState,
              jukebox: lastJukeboxState
            }, { target: peerId })?.catch?.(() => {});
          } catch {}
        }
        emitUpdate();
      }, { replay: true });

      room.onPeerLeave?.((arg) => {
        const peerId = typeof arg === 'string' ? arg : arg?.peerId;
        if (!peerId) return;
        const uid = peerIdToPlayerId.get(peerId);
        peerIdToPlayerId.delete(peerId);
        if (uid) removeRemoteById(uid);
        else {
          for (const [id, r] of remotePlayers.entries()) {
            if (r.peerId === peerId) {
              remotePlayers.delete(id);
              break;
            }
          }
          emitUpdate();
        }
      });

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

  // 2) Instant same-browser BroadcastChannel sync
  let bc = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(`polandball-metaverse-${roomId}`);
      bc.onmessage = (ev) => {
        const msg = ev.data;
        if (!msg || msg.id === profile.id) return;
        if (msg.type === 'state') upsertRemote(msg.payload);
        else if (msg.type === 'chat' && msg.payload) deliverChat(msg.payload);
        else if (msg.type === 'world' && msg.payload) handleIncomingWorldOp(msg.payload, false);
        else if (msg.type === 'bye') removeRemoteById(msg.id);
      };
    }
  } catch {}

  function sendChat(text) {
    markUserActive();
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

  function emitWorldOp(rawOp) {
    markUserActive();
    if (!rawOp || !rawOp.type) return;
    const opId = rawOp.opId || `${profile.id}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const op = { ...rawOp, opId, senderId: profile.id };
    rememberOpId(opId);
    recordPersistentOp(op);

    try { bc?.postMessage({ type: 'world', id: profile.id, payload: op }); } catch {}
    try { worldAction?.send(op)?.catch?.(() => {}); } catch {}

    // Coalesce high-frequency vehicle/ball updates in the API queue
    if (op.type === 'vehicle') {
      const idx = pendingWorldOps.findIndex((o) => o.type === 'vehicle' && o.vid === op.vid);
      if (idx >= 0) pendingWorldOps[idx] = op;
      else pendingWorldOps.push(op);
    } else if (op.type === 'ball') {
      const idx = pendingWorldOps.findIndex((o) => o.type === 'ball');
      if (idx >= 0) pendingWorldOps[idx] = op;
      else pendingWorldOps.push(op);
    } else {
      pendingWorldOps.push(op);
      if (pendingWorldOps.length > 360) pendingWorldOps = pendingWorldOps.slice(-360);
    }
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
    }

    const nowEpoch = Date.now();
    if (lastTrackedX === null || Math.hypot(payload.x - lastTrackedX, payload.z - lastTrackedZ) > 0.08) {
      lastTrackedX = payload.x;
      lastTrackedZ = payload.z;
      lastActivityAt = nowEpoch;
      if (isIdleAway) {
        isIdleAway = false;
        byeSent = false;
      }
    }

    const idleMs = nowEpoch - lastActivityAt;
    if (idleMs >= IDLE_TIMEOUT_MS) {
      if (!isIdleAway) {
        isIdleAway = true;
        try { bc?.postMessage({ type: 'bye', id: profile.id }); } catch {}
        if (apiEnabled) {
          fetch('/api/presence', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: profile.id, bye: true })
          }).catch(() => {});
        }
        emitUpdate();
      }
      let idlePruned = false;
      for (const [id, r] of remotePlayers.entries()) {
        if (nowEpoch - r.lastSeen > REMOTE_STALE_MS) {
          remotePlayers.delete(id);
          idlePruned = true;
        }
      }
      if (idlePruned) emitUpdate();
      return;
    }

    let pruned = false;
    for (const [id, r] of remotePlayers.entries()) {
      if (nowEpoch - r.lastSeen > REMOTE_STALE_MS) {
        remotePlayers.delete(id);
        pruned = true;
      }
    }
    if (pruned) emitUpdate();

    if (!apiEnabled || apiInFlight) return;
    const hasUrgent = Boolean(pendingChat) || pendingWorldOps.length > 0;
    if (!hasUrgent && nowMs - lastApiMs < apiBackoffMs) return;
    if (hasUrgent && nowMs - lastApiMs < 220) return;

    lastApiMs = nowMs;
    apiInFlight = true;

    const chatToSend = pendingChat;
    pendingChat = null;
    const opsToSend = pendingWorldOps.splice(0, 140);

    try {
      const reqBody = {
        ...payload,
        idleMs: Math.max(0, Date.now() - lastActivityAt),
        sinceDoodleSeq: serverDoodleSeq,
        sincePlazaSeq: serverPlazaSeq
      };
      if (chatToSend) {
        reqBody.chat = chatToSend.text;
        reqBody.chatId = chatToSend.chatId;
      }
      if (opsToSend.length > 0) reqBody.worldOps = opsToSend;

      const res = await fetch('/api/presence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reqBody)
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
      apiBackoffMs = 600;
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
      const pruneNow = Date.now();
      let dropped = false;
      for (const [id, r] of remotePlayers.entries()) {
        if (!serverIds.has(id) && pruneNow - r.lastSeen > 5500) {
          remotePlayers.delete(id);
          dropped = true;
        }
      }
      if (dropped) emitUpdate();
      else onStatusChange?.({ peerCount: isIdleAway ? remotePlayers.size : remotePlayers.size + 1, mode: getStatusMode(), roomId });

      if (Array.isArray(data.chat)) {
        for (const c of data.chat) deliverChat(c);
      }

      // Apply persistent & real-time world delta from server
      if (data.world && typeof data.world === 'object') {
        const w = data.world;
        if (typeof w.doodleSeq === 'number' && w.doodleSeq > serverDoodleSeq) {
          serverDoodleSeq = w.doodleSeq;
        }
        if (typeof w.plazaSeq === 'number' && w.plazaSeq > serverPlazaSeq) {
          serverPlazaSeq = w.plazaSeq;
        }
        const freshDoodle = [];
        if (Array.isArray(w.doodleOps)) {
          for (const op of w.doodleOps) {
            if (!op) continue;
            const full = { ...op, type: 'doodle' };
            if (full.opId && !rememberOpId(full.opId)) continue;
            recordPersistentOp(full);
            freshDoodle.push(full);
          }
        }
        const freshPlaza = [];
        if (Array.isArray(w.plazaOps)) {
          for (const op of w.plazaOps) {
            if (!op) continue;
            const full = { ...op, type: 'plaza' };
            if (full.opId && !rememberOpId(full.opId)) continue;
            recordPersistentOp(full);
            freshPlaza.push(full);
          }
        }
        if (freshDoodle.length > 0 || freshPlaza.length > 0 || w.vehicles || w.ball || w.jukebox) {
          onWorldSnapshot?.({
            doodleOps: freshDoodle,
            plazaOps: freshPlaza,
            vehicles: w.vehicles || {},
            ball: w.ball || null,
            score: w.score || null,
            jukebox: w.jukebox || null,
            catchmind: w.catchmind || null
          });
        }
        if (Array.isArray(w.events)) {
          for (const ev of w.events) {
            if (!ev || !ev.id || ev.by === profile.id) continue;
            if (!rememberOpId(ev.id)) continue;
            onWorldOp?.({ type: 'event', kind: ev.kind, x: ev.x, y: ev.y, z: ev.z, opId: ev.id });
          }
        }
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
    saveCachedWorldOps(localDoodleOps, localPlazaOps);
    try { bc?.postMessage({ type: 'bye', id: profile.id }); } catch {}
    try { room?.leave?.(); } catch {}
    if (apiEnabled && typeof navigator !== 'undefined' && navigator.sendBeacon) {
      try {
        const blob = new Blob([JSON.stringify({ id: profile.id, bye: true })], { type: 'application/json' });
        navigator.sendBeacon('/api/presence', blob);
      } catch {}
    }
  }
  window.addEventListener('pagehide', sendBye);
  window.addEventListener('beforeunload', sendBye);

  // Keep presence alive while tab is briefly hidden, but auto-disconnect once 30 minutes idle
  setInterval(() => {
    if (!document.hidden || !apiEnabled) return;
    const idleMs = Date.now() - lastActivityAt;
    if (idleMs >= IDLE_TIMEOUT_MS) {
      if (!isIdleAway) {
        isIdleAway = true;
        try { bc?.postMessage({ type: 'bye', id: profile.id }); } catch {}
        fetch('/api/presence', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: profile.id, bye: true })
        }).catch(() => {});
        emitUpdate();
      }
      return;
    }
    if (!apiInFlight && lastLocalPayload) {
      fetch('/api/presence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...lastLocalPayload, idleMs })
      }).catch(() => {});
    }
  }, 6000);

  return {
    roomId,
    remotePlayers,
    getPeerCount: () => (isIdleAway ? remotePlayers.size : remotePlayers.size + 1),
    getStatusMode,
    getInitialWorldOps: () => ({ doodleOps: localDoodleOps.slice(), plazaOps: localPlazaOps.slice() }),
    emitWorldOp,
    sync,
    sendChat
  };
}
