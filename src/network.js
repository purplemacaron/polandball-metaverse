// Real-player-only metaverse presence & chat sync (BroadcastChannel + Vercel /api/presence).
// NPCs NEVER use this channel and NEVER emit chat messages.

const STORAGE_ID = 'pb_mv_id_v1';
const STORAGE_NICK = 'pb_mv_nick_v1';
const STORAGE_COUNTRY = 'pb_mv_country_v1';
export const EU_COUNTRIES = ['PL', 'DE', 'CZ', 'FR', 'UA', 'GB', 'IT', 'SE', 'LT'];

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
  let nick = 'Poland';
  let country = 'PL';
  try {
    const sn = localStorage.getItem(STORAGE_NICK);
    const sc = localStorage.getItem(STORAGE_COUNTRY);
    if (sn && sn.trim()) nick = sn.trim().slice(0, 18);
    if (sc && EU_COUNTRIES.includes(sc)) country = sc;
  } catch {}
  return { id: getOrCreateId(), nick, country };
}

export function saveLocalProfile(nick, country) {
  try {
    localStorage.setItem(STORAGE_NICK, nick);
    localStorage.setItem(STORAGE_COUNTRY, country);
  } catch {}
}

export function createNetwork({ profile, onChatMessage, onRemoteUpdate }) {
  const remotePlayers = new Map(); // id -> state + interpolation targets
  const seenChatIds = new Set();
  let apiEnabled = true;
  let apiFailures = 0;
  let lastSyncMs = 0;
  let pendingChat = null;

  let bc = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('polandball-metaverse');
      bc.onmessage = (ev) => {
        const msg = ev.data;
        if (!msg || msg.id === profile.id) return;
        if (msg.type === 'state') {
          upsertRemote(msg.payload);
        } else if (msg.type === 'chat' && msg.payload) {
          deliverChat(msg.payload);
        } else if (msg.type === 'bye') {
          remotePlayers.delete(msg.id);
          onRemoteUpdate?.(remotePlayers);
        }
      };
    }
  } catch {}

  function deliverChat(c) {
    if (!c || !c.msgId || seenChatIds.has(c.msgId)) return;
    seenChatIds.add(c.msgId);
    if (seenChatIds.size > 120) {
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
      existing.tx = p.x;
      existing.ty = p.y;
      existing.tz = p.z;
      existing.tyaw = p.yaw;
      existing.nick = p.nick || existing.nick;
      existing.country = EU_COUNTRIES.includes(p.country) ? p.country : existing.country;
      existing.expr = p.expr || 'Happy';
      existing.acc = p.acc || '';
      existing.activity = p.activity || '';
      existing.ridingId = p.ridingId || '';
      existing.lastSeen = now;
    } else {
      remotePlayers.set(p.id, {
        id: p.id,
        nick: p.nick || 'Poland',
        country: EU_COUNTRIES.includes(p.country) ? p.country : 'PL',
        x: p.x,
        y: p.y,
        z: p.z,
        yaw: p.yaw,
        tx: p.x,
        ty: p.y,
        tz: p.z,
        tyaw: p.yaw,
        expr: p.expr || 'Happy',
        acc: p.acc || '',
        activity: p.activity || '',
        ridingId: p.ridingId || '',
        lastSeen: now,
        bubbleText: '',
        bubbleTimer: 0,
        hopPhase: 0,
        squash: 0,
        lean: 0,
        blinkT: 0,
        nextBlink: 2.5
      });
    }
    onRemoteUpdate?.(remotePlayers);
  }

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
    try {
      bc?.postMessage({ type: 'chat', id: profile.id, payload });
    } catch {}
    pendingChat = { text: clean, chatId: msgId };
    return payload;
  }

  async function sync(localState, nowMs) {
    const payload = {
      id: profile.id,
      nick: profile.nick,
      country: profile.country,
      x: Number(localState.x.toFixed(2)),
      y: Number(localState.y.toFixed(2)),
      z: Number(localState.z.toFixed(2)),
      yaw: Number(localState.yaw.toFixed(2)),
      expr: localState.expr,
      acc: localState.acc || '',
      activity: localState.activity || '',
      ridingId: localState.ridingId || ''
    };

    // Instant cross-tab BroadcastChannel sync every ~100ms
    try {
      bc?.postMessage({ type: 'state', id: profile.id, payload });
    } catch {}

    // Prune stale remote players (15s timeout)
    let pruned = false;
    for (const [id, r] of remotePlayers.entries()) {
      if (nowMs - r.lastSeen > 15000) {
        remotePlayers.delete(id);
        pruned = true;
      }
    }
    if (pruned) onRemoteUpdate?.(remotePlayers);

    // Serverless Vercel /api/presence polling (~480ms, silent fallback if static host)
    if (!apiEnabled) return;
    if (!pendingChat && nowMs - lastSyncMs < 480) return;
    lastSyncMs = nowMs;

    const chatToSend = pendingChat;
    pendingChat = null;
    try {
      const res = await fetch('/api/presence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          chatToSend ? { ...payload, chat: chatToSend.text, chatId: chatToSend.chatId } : payload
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
  });

  return { remotePlayers, sync, sendChat };
}
