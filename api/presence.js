// Vercel Serverless Function: Real-time lightweight multiplayer presence & chat sync.
// Supports optional Upstash Redis / Vercel KV (KV_REST_API_URL or UPSTASH_REDIS_REST_URL)
// with seamless warm-instance in-memory room fallback.

const TTL_MS = 18000;
const MAX_CHAT = 24;
const VALID_COUNTRIES = new Set(['PL', 'CH', 'UN', 'KR', 'US', 'GB', 'FR', 'DE', 'JP', 'CZ', 'IT', 'UA', 'SE', 'CA', 'BR', 'ES']);
const VALID_EXPR = new Set(['Happy', 'Joy', 'Neutral', 'Angry', 'Sad', 'Shocked', 'Wink', 'Sleepy']);
const VALID_PROPS = new Set(['', 'tophat_monocle', 'tophat', 'monocle', 'sunglasses', 'baguette', 'plunger', 'beret', 'santa']);

const memRooms = new Map(); // roomId -> { players: Map, chat: Array }

function getRoom(roomId) {
  let rm = memRooms.get(roomId);
  if (!rm) {
    rm = { players: new Map(), chat: [] };
    memRooms.set(roomId, rm);
  }
  return rm;
}

function getKvConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

async function kvCmd(kv, cmd) {
  const res = await fetch(kv.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${kv.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd)
  });
  if (!res.ok) throw new Error(`KV HTTP ${res.status}`);
  const data = await res.json();
  return data.result;
}

function cleanText(v, maxLen) {
  return String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, maxLen);
}

function cleanRoom(v) {
  return String(v ?? '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'geneva-plaza-v5';
}

function num(v, min, max) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(min, Math.min(max, n));
}

function pruneMemory(rm, now) {
  for (const [id, p] of rm.players.entries()) {
    if (now - p.ts > TTL_MS) rm.players.delete(id);
  }
  if (rm.chat.length > MAX_CHAT) rm.chat = rm.chat.slice(-MAX_CHAT);
}

async function readRoomState(roomId, now) {
  const kv = getKvConfig();
  if (kv) {
    try {
      const pKey = `pb:${roomId}:players`;
      const cKey = `pb:${roomId}:chat`;
      const [rawPlayers, rawChat] = await Promise.all([
        kvCmd(kv, ['HGETALL', pKey]),
        kvCmd(kv, ['LRANGE', cKey, -MAX_CHAT, -1])
      ]);
      const players = [];
      if (Array.isArray(rawPlayers)) {
        for (let i = 0; i < rawPlayers.length; i += 2) {
          try {
            const p = JSON.parse(rawPlayers[i + 1]);
            if (now - p.ts <= TTL_MS) players.push(p);
            else kvCmd(kv, ['HDEL', pKey, rawPlayers[i]]).catch(() => {});
          } catch {}
        }
      }
      const chat = Array.isArray(rawChat)
        ? rawChat.map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean)
        : [];
      return { room: roomId, players, chat, mode: 'kv' };
    } catch {}
  }
  const rm = getRoom(roomId);
  pruneMemory(rm, now);
  return { room: roomId, players: Array.from(rm.players.values()), chat: rm.chat, mode: 'memory' };
}

async function writePlayer(roomId, player, chatMsg) {
  const kv = getKvConfig();
  if (kv) {
    try {
      const pKey = `pb:${roomId}:players`;
      const cKey = `pb:${roomId}:chat`;
      await kvCmd(kv, ['HSET', pKey, player.id, JSON.stringify(player)]);
      await kvCmd(kv, ['EXPIRE', pKey, 120]);
      if (chatMsg) {
        await kvCmd(kv, ['RPUSH', cKey, JSON.stringify(chatMsg)]);
        await kvCmd(kv, ['LTRIM', cKey, -MAX_CHAT, -1]);
        await kvCmd(kv, ['EXPIRE', cKey, 3600]);
      }
      return;
    } catch {}
  }
  const rm = getRoom(roomId);
  rm.players.set(player.id, player);
  if (chatMsg) rm.chat.push(chatMsg);
  pruneMemory(rm, player.ts);
}

async function removePlayer(roomId, playerId) {
  const kv = getKvConfig();
  if (kv) {
    try {
      await kvCmd(kv, ['HDEL', `pb:${roomId}:players`, playerId]);
      return;
    } catch {}
  }
  const rm = getRoom(roomId);
  rm.players.delete(playerId);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();

  const now = Date.now();
  if (req.method === 'GET') {
    const roomId = cleanRoom(req.query?.room);
    const state = await readRoomState(roomId, now);
    return res.status(200).json({ ok: true, now, ...state });
  }

  if (req.method === 'POST') {
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch { return res.status(400).json({ ok: false }); }
    }
    if (!body || typeof body !== 'object') return res.status(400).json({ ok: false });

    const id = cleanText(body.id, 48);
    if (!id) return res.status(400).json({ ok: false });

    const roomId = cleanRoom(body.room || req.query?.room);
    if (body.bye) {
      await removePlayer(roomId, id);
      return res.status(200).json({ ok: true, now, room: roomId });
    }

    const country = VALID_COUNTRIES.has(body.country) ? body.country : 'PL';
    const nick = cleanText(body.nick, 18) || '폴란드';
    const expr = VALID_EXPR.has(body.expr) ? body.expr : 'Happy';
    const prop = VALID_PROPS.has(body.prop) ? body.prop : '';
    const activity = cleanText(body.activity || '', 20);
    const ridingId = cleanText(body.ridingId || '', 24);

    const player = {
      id,
      nick,
      country,
      x: num(body.x, -120, 120),
      y: num(body.y, -2, 45),
      z: num(body.z, -120, 120),
      yaw: num(body.yaw, -100, 100),
      expr,
      prop,
      activity,
      ridingId,
      ts: now
    };

    let chatMsg = null;
    if (body.chat && typeof body.chat === 'string') {
      const text = cleanText(body.chat, 80);
      if (text) {
        chatMsg = {
          msgId: cleanText(body.chatId, 48) || `${id}_${now}`,
          id,
          nick,
          country,
          text,
          ts: now
        };
      }
    }

    await writePlayer(roomId, player, chatMsg);
    const state = await readRoomState(roomId, now);
    return res.status(200).json({ ok: true, now, ...state });
  }

  return res.status(405).json({ ok: false });
}
