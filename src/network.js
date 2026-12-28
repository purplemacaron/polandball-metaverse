// Single Global Lobby cross-device metaverse sync & persistent world-state engine:
// 1) Local persistent cache (localStorage) — survives page reloads immediately & hydrates back to lobby
// 2) Trystero v0.27 WebRTC P2P — makeUserState (players) + makeState (world entities) + makeAction (strokes/events/chat) + onPeerJoin full snapshot sync
// 3) BroadcastChannel — instant same-browser multi-tab sync
// 4) Vercel /api/presence — resilient serverless relay with backoff recovery + KV/disk world persistence + sendBeacon bye

import { joinRoom } from 'trystero';
import { COUNTRY_LIST } from './polandball.js';

export const LOBBY_ID = 'geneva-lobby';

const STORAGE_ID = 'pb_mv_id_v2';
const STORAGE_NICK = 'pb_mv_nick_v2';
const STORAGE_COUNTRY = 'pb_mv_country_v2';
const STORAGE_PROP = 'pb_mv_prop_v3';
const STORAGE_WORLD = 'pb_mv_world_v8';
const STORAGE_POS = 'pb_mv_pos_v8';
const MAX_LOCAL_STROKES = 450;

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

export function loadSavedPlayerPos() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_POS) || 'null');
    if (raw && Number.isFinite(raw.x) && Number.isFinite(raw.z)) {
      return {
        x: Math.max(-90, Math.min(90, Number(raw.x))),
        z: Math.max(-85, Math.min(90, Number(raw.z))),
        yaw: Number.isFinite(raw.yaw) ? Number(raw.yaw) : 0,
        expr: typeof raw.expr === 'string' ? raw.expr : 'Happy'
      };
    }
  } catch {}
  return null;
}

export function savePlayerPos(x, z, yaw, expr) {
  try {
    localStorage.setItem(
      STORAGE_POS,
      JSON.stringify({ x: +x.toFixed(2), z: +z.toFixed(2), yaw: +yaw.toFixed(2), expr })
    );
  } catch {}
}

function loadSavedWorldCache() {
  const empty = {
    vehicles: {},
    ball: null,
    jukebox: { playing: false, ts: 0 },
    galleryClearTs: 0,
    plazaClearTs: 0,
    galleryStrokes: [],
    plazaStrokes: []
  };
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_WORLD) || 'null');
    if (!raw || typeof raw !== 'object') return empty;
    return {
      vehicles: raw.vehicles && typeof raw.vehicles === 'object' ? raw.vehicles : {},
      ball: raw.ball && typeof raw.ball === 'object' ? raw.ball : null,
      jukebox: raw.jukebox && typeof raw.jukebox === 'object' ? raw.jukebox : { playing: false, ts: 0 },
      galleryClearTs: Number(raw.galleryClearTs) || 0,
      plazaClearTs: Number(raw.plazaClearTs) || 0,
      galleryStrokes: Array.isArray(raw.galleryStrokes) ? raw.galleryStrokes.slice(-MAX_LOCAL_STROKES) : [],
      plazaStrokes: Array.isArray(raw.plazaStrokes) ? raw.plazaStrokes.slice(-MAX_LOCAL_STROKES) : []
    };
  } catch {
    return empty;
  }
}

export function createNetwork({
  profile,
  onChatMessage,
  onRemoteUpdate,
  onStatusChange,
  onStroke,
  onWorldPatch,
  onWorldEvent
}) {
  const roomId = LOBBY_ID;
  const remotePlayers = new Map();
  const peerIdToPlayerId = new Map();
  const seenChatIds = new Set();
  const seenStrokeIds = new Set();
  const seenEventIds = new Set();

  // Unified client-side mirror of persistent lobby world state
  const savedWorld = loadSavedWorldCache();
  const worldState = {
    vehicles: { ...savedWorld.vehicles },
    ball: savedWorld.ball ? { ...savedWorld.ball } : null,
    jukebox: { ...savedWorld.jukebox },
    galleryClearTs: savedWorld.galleryClearTs || 0,
    plazaClearTs: savedWorld.plazaClearTs || 0
  };
  let galleryStrokes = savedWorld.galleryStrokes.slice();
  let plazaStrokes = savedWorld.plazaStrokes.slice();
  for (const s of galleryStrokes) if (s?.sid) seenStrokeIds.add(s.sid);
  for (const s of plazaStrokes) if (s?.sid) seenStrokeIds.add(s.sid);

  let pendingChat = null;
  let pendingStrokes = [];
  let pendingWorldPatch = { vehicles: {}, ball: null, jukebox: null };
  let hasPendingWorldPatch = false;
  let pendingEvents = [];

  // Re-upload cached local strokes/world once if server is empty on cold start
  let needsInitialUpload =
    galleryStrokes.length > 0 ||
    plazaStrokes.length > 0 ||
    Object.keys(worldState.vehicles).length > 0 ||
    Boolean(worldState.ball);

  let saveTimer = null;
  function persistWorldLocal(immediate = false) {
    const write = () => {
      saveTimer = null;
      try {
        localStorage.setItem(
          STORAGE_WORLD,
          JSON.stringify({
            vehicles: worldState.vehicles,
            ball: worldState.ball,
            jukebox: worldState.jukebox,
            galleryClearTs: worldState.galleryClearTs,
            plazaClearTs: worldState.plazaClearTs,
            galleryStrokes: galleryStrokes.slice(-MAX_LOCAL_STROKES),
            plazaStrokes: plazaStrokes.slice(-MAX_LOCAL_STROKES)
          })
        );
      } catch {}
    };
    if (immediate) {
      if (saveTimer) clearTimeout(saveTimer);
      write();
    } else if (!saveTimer) {
      saveTimer = setTimeout(write, 350);
    }
  }

  const isLocalHost =
    typeof window !== 'undefined' &&
    /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/.test(window.location.hostname);

  let apiEnabled = !isLocalHost;
  let apiHealthy = false;
  let p2pReady = false;
  let apiBackoffMs = 650;
  let lastApiMs = 0;
  let lastP2PMs = 0;
  let lastPosBeatMs = 0;

  let lastLocalPayload = {
    id: profile.id,
    nick: profile.nick,
    country: profile.country,
    prop: VALID_PROPS.has(profile.prop) ? profile.prop : '',
    x: 0,
    y: 0.08,
    z: 11.5,
    yaw: 0,
    expr: 'Happy',
    activity: '',
    ridingId: ''
  };

  function getStatusMode() {
    if (isLocalHost) return 'local';
    if (p2pReady) return 'p2p';
    if (apiHealthy) return 'online';
    return 'connecting';
  }

  function emitUpdate() {
    onRemoteUpdate?.(remotePlayers);
    onStatusChange?.({
      peerCount: remotePlayers.size + 1,
      mode: getStatusMode(),
      roomId
    });
  }

  function deliverChat(msg) {
    if (!msg || !msg.text) return;
    const key = msg.msgId || `${msg.id}_${msg.ts}_${msg.text}`;
    if (seenChatIds.has(key)) return;
    seenChatIds.add(key);
    if (seenChatIds.size > 200) {
      const first = seenChatIds.values().next().value;
      if (first) seenChatIds.delete(first);
    }
    if (msg.id === profile.id) return;
    onChatMessage?.(msg);
  }

  function applyIncomingStroke(st, fromSelf = false) {
    if (!st || !st.target) return;
    const key = st.sid || `${st.id}_${st.ts}_${st.x0}_${st.y0}_${st.op}`;
    if (!fromSelf && seenStrokeIds.has(key)) return;
    seenStrokeIds.add(key);
    if (seenStrokeIds.size > 3000) {
      const first = seenStrokeIds.values().next().value;
      if (first) seenStrokeIds.delete(first);
    }

    const isPlaza = st.target === 'plaza';
    const curClearTs = isPlaza ? worldState.plazaClearTs : worldState.galleryClearTs;
    const ts = Number(st.ts) || Date.now();

    if (st.op === 'clear') {
      if (ts < curClearTs) return;
      if (isPlaza) {
        worldState.plazaClearTs = ts;
        plazaStrokes = [];
      } else {
        worldState.galleryClearTs = ts;
        galleryStrokes = [];
      }
      persistWorldLocal();
      if (!fromSelf) onStroke?.(st);
      return;
    }

    if (ts < curClearTs) return;
    if (isPlaza) {
      plazaStrokes.push(st);
      if (plazaStrokes.length > MAX_LOCAL_STROKES) plazaStrokes = plazaStrokes.slice(-MAX_LOCAL_STROKES);
    } else {
      galleryStrokes.push(st);
      if (galleryStrokes.length > MAX_LOCAL_STROKES) galleryStrokes = galleryStrokes.slice(-MAX_LOCAL_STROKES);
    }
    persistWorldLocal();
    if (!fromSelf) onStroke?.(st);
  }

  function applyIncomingWorld(patch, fromSelf = false) {
    if (!patch || typeof patch !== 'object') return;
    const applied = {};
    let any = false;

    if (patch.vehicles && typeof patch.vehicles === 'object') {
      for (const [vid, v] of Object.entries(patch.vehicles)) {
        if (!v || typeof v !== 'object') continue;
        const cur = worldState.vehicles[vid];
        if (!cur || (Number(v.ts) || 0) > (Number(cur.ts) || 0)) {
          worldState.vehicles[vid] = { ...v, id: vid };
          applied.vehicles = applied.vehicles || {};
          applied.vehicles[vid] = worldState.vehicles[vid];
          any = true;
        }
      }
    }

    if (patch.ball && typeof patch.ball === 'object') {
      const curTs = Number(worldState.ball?.ts) || 0;
      const nextTs = Number(patch.ball.ts) || 0;
      if (!worldState.ball || nextTs > curTs) {
        worldState.ball = { ...patch.ball };
        applied.ball = worldState.ball;
        any = true;
      }
    }

    if (patch.jukebox && typeof patch.jukebox === 'object') {
      const curTs = Number(worldState.jukebox?.ts) || 0;
      const nextTs = Number(patch.jukebox.ts) || 0;
      if (nextTs > curTs) {
        worldState.jukebox = { playing: Boolean(patch.jukebox.playing), ts: nextTs };
        applied.jukebox = worldState.jukebox;
        any = true;
      }
    }

    if (Number(patch.galleryClearTs) > worldState.galleryClearTs) {
      worldState.galleryClearTs = Number(patch.galleryClearTs);
      galleryStrokes = galleryStrokes.filter((s) => (s.ts || 0) > worldState.galleryClearTs);
      any = true;
      if (!fromSelf) onStroke?.({ target: 'gallery', op: 'clear', ts: worldState.galleryClearTs });
    }
    if (Number(patch.plazaClearTs) > worldState.plazaClearTs) {
      worldState.plazaClearTs = Number(patch.plazaClearTs);
      plazaStrokes = plazaStrokes.filter((s) => (s.ts || 0) > worldState.plazaClearTs);
      any = true;
      if (!fromSelf) onStroke?.({ target: 'plaza', op: 'clear', ts: worldState.plazaClearTs });
    }

    if (any) {
      persistWorldLocal();
      if (!fromSelf) onWorldPatch?.(applied);
    }
  }

  function deliverWorldEvent(ev) {
    if (!ev || !ev.kind) return;
    const key = ev.eid || `${ev.id}_${ev.kind}_${ev.ts}`;
    if (seenEventIds.has(key)) return;
    seenEventIds.add(key);
    if (seenEventIds.size > 120) {
      const first = seenEventIds.values().next().value;
      if (first) seenEventIds.delete(first);
    }
    if (ev.id === profile.id) return;
    onWorldEvent?.(ev);
  }

  function removeRemoteById(playerId) {
    if (!playerId || !remotePlayers.has(playerId)) return;
    remotePlayers.delete(playerId);
    for (const [pid, uid] of peerIdToPlayerId.entries()) {
      if (uid === playerId) peerIdToPlayerId.delete(pid);
    }
    // Release any vehicle lock held by this disconnected peer
    for (const v of Object.values(worldState.vehicles)) {
      if (v.driverId === playerId) {
        v.driverId = '';
        v.ts = Date.now();
      }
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

  function buildFullSnapshot() {
    return {
      world: worldState,
      galleryStrokes: galleryStrokes.slice(-260),
      plazaStrokes: plazaStrokes.slice(-260)
    };
  }

  function ingestSnapshot(snap) {
    if (!snap || typeof snap !== 'object') return;
    if (snap.world) applyIncomingWorld(snap.world, false);
    if (Array.isArray(snap.galleryStrokes)) {
      for (const st of snap.galleryStrokes) applyIncomingStroke(st, false);
    }
    if (Array.isArray(snap.plazaStrokes)) {
      for (const st of snap.plazaStrokes) applyIncomingStroke(st, false);
    }
  }

  // 1) Trystero v0.27 Serverless WebRTC P2P Global Lobby
  let room = null;
  let userState = null;
  let sharedWorld = null;
  let posAction = null;
  let chatAction = null;
  let artAction = null;
  let worldAction = null;
  let snapAction = null;
  let eventAction = null;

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

      // Trystero Shared Room State (anti-entropy automatically syncs latecomers!)
      sharedWorld = room.makeState('world', worldState, { maxBytes: 131072 });
      sharedWorld.onChange((val) => {
        if (val && typeof val === 'object') applyIncomingWorld(val, false);
      }, { replay: true });

      posAction = room.makeAction('pos');
      posAction.onMessage((data, ctx) => {
        if (data && data.id !== profile.id) upsertRemote(data, ctx?.peerId || null);
      });

      chatAction = room.makeAction('chat');
      chatAction.onMessage((data) => {
        if (data && data.id !== profile.id) deliverChat(data);
      });

      artAction = room.makeAction('art');
      artAction.onMessage((data) => {
        if (!data) return;
        if (Array.isArray(data)) {
          for (const st of data) applyIncomingStroke(st, false);
        } else {
          applyIncomingStroke(data, false);
        }
      });

      worldAction = room.makeAction('wstate');
      worldAction.onMessage((data) => {
        if (data && typeof data === 'object') applyIncomingWorld(data, false);
      });

      snapAction = room.makeAction('wsnap');
      snapAction.onMessage((data) => ingestSnapshot(data));

      eventAction = room.makeAction('wevent');
      eventAction.onMessage((data) => deliverWorldEvent(data));

      room.onPeerJoin?.(({ peerId }) => {
        p2pReady = true;
        try { posAction?.send(lastLocalPayload, { target: peerId })?.catch?.(() => {}); } catch {}
        try { snapAction?.send(buildFullSnapshot(), { target: peerId })?.catch?.(() => {}); } catch {}
        emitUpdate();
      }, { replay: true });

      room.onPeerLeave?.(({ peerId }) => {
        const uid = peerIdToPlayerId.get(peerId);
        peerIdToPlayerId.delete(peerId);
        if (uid) removeRemoteById(uid);
        else emitUpdate();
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

  // 2) Instant same-browser BroadcastChannel sync (single global lobby)
  let bc = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(`polandball-metaverse-${roomId}`);
      bc.onmessage = (ev) => {
        const msg = ev.data;
        if (!msg || msg.id === profile.id) return;
        if (msg.type === 'state') upsertRemote(msg.payload);
        else if (msg.type === 'chat' && msg.payload) deliverChat(msg.payload);
        else if (msg.type === 'art' && msg.payload) applyIncomingStroke(msg.payload, false);
        else if (msg.type === 'wstate' && msg.payload) applyIncomingWorld(msg.payload, false);
        else if (msg.type === 'wsnap' && msg.payload) ingestSnapshot(msg.payload);
        else if (msg.type === 'wevent' && msg.payload) deliverWorldEvent(msg.payload);
        else if (msg.type === 'hello') {
          try { bc.postMessage({ type: 'wsnap', id: profile.id, payload: buildFullSnapshot() }); } catch {}
        } else if (msg.type === 'bye') removeRemoteById(msg.id);
      };
      // Request full snapshot from any already-open tab in the same browser
      bc.postMessage({ type: 'hello', id: profile.id });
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

  function sendStroke(stroke) {
    if (!stroke || !stroke.target) return null;
    const sid = `${profile.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const payload = {
      ...stroke,
      sid,
      id: profile.id,
      ts: Date.now()
    };
    applyIncomingStroke(payload, true);
    try { bc?.postMessage({ type: 'art', id: profile.id, payload }); } catch {}
    try { artAction?.send(payload)?.catch?.(() => {}); } catch {}
    pendingStrokes.push(payload);
    if (pendingStrokes.length > 60) pendingStrokes = pendingStrokes.slice(-60);
    return payload;
  }

  let lastSharedSetMs = 0;
  function sendWorldPatch(patch) {
    if (!patch || typeof patch !== 'object') return;
    const now = Date.now();
    const out = {};
    if (patch.vehicles) {
      out.vehicles = {};
      for (const [vid, v] of Object.entries(patch.vehicles)) {
        const entry = { ...v, id: vid, ts: v.ts || now };
        out.vehicles[vid] = entry;
        pendingWorldPatch.vehicles[vid] = entry;
      }
      hasPendingWorldPatch = true;
    }
    if (patch.ball) {
      const entry = { ...patch.ball, ts: patch.ball.ts || now };
      out.ball = entry;
      pendingWorldPatch.ball = entry;
      hasPendingWorldPatch = true;
    }
    if (patch.jukebox) {
      const entry = { playing: Boolean(patch.jukebox.playing), ts: patch.jukebox.ts || now };
      out.jukebox = entry;
      pendingWorldPatch.jukebox = entry;
      hasPendingWorldPatch = true;
    }
    if (!Object.keys(out).length) return;

    applyIncomingWorld(out, true);
    try { bc?.postMessage({ type: 'wstate', id: profile.id, payload: out }); } catch {}
    try { worldAction?.send(out)?.catch?.(() => {}); } catch {}
    if (sharedWorld && now - lastSharedSetMs >= 320) {
      lastSharedSetMs = now;
      try { sharedWorld.set(worldState)?.catch?.(() => {}); } catch {}
    }
  }

  function sendWorldEvent(kind, x = 0, y = 0, z = 0) {
    const eid = `${profile.id}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const payload = {
      eid,
      id: profile.id,
      kind,
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      z: Number(z.toFixed(2)),
      ts: Date.now()
    };
    seenEventIds.add(eid);
    try { bc?.postMessage({ type: 'wevent', id: profile.id, payload }); } catch {}
    try { eventAction?.send(payload)?.catch?.(() => {}); } catch {}
    pendingEvents.push(payload);
    if (pendingEvents.length > 8) pendingEvents = pendingEvents.slice(-8);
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
    const urgent = Boolean(pendingChat || pendingStrokes.length || hasPendingWorldPatch || pendingEvents.length || needsInitialUpload);
    if (!urgent && nowMs - lastApiMs < apiBackoffMs) return;
    if (urgent && nowMs - lastApiMs < 240) return;
    lastApiMs = nowMs;
    apiInFlight = true;

    const chatToSend = pendingChat;
    pendingChat = null;
    const strokesToSend = pendingStrokes.splice(0, 40);
    const eventsToSend = pendingEvents.splice(0, 8);
    let worldToSend = null;
    if (hasPendingWorldPatch) {
      worldToSend = pendingWorldPatch;
      pendingWorldPatch = { vehicles: {}, ball: null, jukebox: null };
      hasPendingWorldPatch = false;
    }

    if (needsInitialUpload) {
      needsInitialUpload = false;
      if (!worldToSend && (Object.keys(worldState.vehicles).length || worldState.ball)) {
        worldToSend = {
          vehicles: worldState.vehicles,
          ball: worldState.ball,
          jukebox: worldState.jukebox
        };
      }
      if (strokesToSend.length === 0) {
        strokesToSend.push(...galleryStrokes.slice(-30), ...plazaStrokes.slice(-30));
      }
    }

    try {
      const bodyObj = { ...payload };
      if (chatToSend) {
        bodyObj.chat = chatToSend.text;
        bodyObj.chatId = chatToSend.chatId;
      }
      if (strokesToSend.length > 0) bodyObj.strokes = strokesToSend;
      if (worldToSend) bodyObj.world = worldToSend;
      if (eventsToSend.length > 0) bodyObj.events = eventsToSend;

      const res = await fetch('/api/presence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyObj)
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
      if (data.world) applyIncomingWorld(data.world, false);
      if (Array.isArray(data.galleryStrokes)) {
        for (const st of data.galleryStrokes) applyIncomingStroke(st, false);
      }
      if (Array.isArray(data.plazaStrokes)) {
        for (const st of data.plazaStrokes) applyIncomingStroke(st, false);
      }
      if (Array.isArray(data.events)) {
        for (const ev of data.events) deliverWorldEvent(ev);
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
    persistWorldLocal(true);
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

  return {
    roomId,
    remotePlayers,
    getSavedWorld: () => ({
      world: worldState,
      galleryStrokes: galleryStrokes.slice(),
      plazaStrokes: plazaStrokes.slice()
    }),
    getPeerCount: () => remotePlayers.size + 1,
    getStatusMode,
    sync,
    sendChat,
    sendStroke,
    sendWorldPatch,
    sendWorldEvent
  };
}
