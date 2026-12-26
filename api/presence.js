// Vercel Serverless Function: Real-time lightweight multiplayer presence & chat sync.
// Uses optional Upstash Redis / Vercel KV (KV_REST_API_URL or UPSTASH_REDIS_REST_URL)
// and falls back seamlessly to warm-instance in-memory state with zero external deps.

const TTL_MS = 18000;
const MAX_CHAT = 24;
const VALID_EU = new Set(['PL', 'DE', 'CZ', 'FR', 'UA', 'GB', 'IT', 'SE', 'LT']);
const VALID_EXPR = new Set(['Happy', 'Joy', 'Neutral', 'Angry', 'Sad', 'Shocked', 'Wink', 'Sleepy']);
const VALID_ACC = new Set(['', 'hussar', 'rogat', 'plunger', 'pickel', 'beret', 'tophat', 'crown']);

const memPlayers = new Map();
let memChat = [];

function getKvConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

async function kvCmd(kv, cmd) {
  const res = await fetch(kv.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(cmd)
  });
  if (!res.ok) throw new Error(`KV HTTP ${res.status}`);
  const data = await res.json();
  return data.result;
}

function cleanText(v, maxLen) {
  return String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, maxLen);
}

function num(v, min, max) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(min, Math.min(max, n));
}

function pruneMemory(now) {
  for (const [id, p] of memPlayers.entries()) {
    if (now - p.ts > TTL_MS) memPlayers.delete(id);
  }
  if (memChat.length > MAX_CHAT) memChat = memChat.slice(-MAX_CHAT);
}

async function readRoomState(now) {
  const kv = getKvConfig();
  if (kv) {
    try {
      const [rawPlayers, rawChat] = await Promise.all([
        kvCmd(kv, ['HGETALL', 'pb:players']),
        kvCmd(kv, ['LRANGE', 'pb:chat', -MAX_CHAT, -1])
      ]);
      const players = [];
      if (Array.isArray(rawPlayers)) {
        for (let i = 0; i < rawPlayers.length; i += 2) {
          try {
            const p = JSON.parse(rawPlayers[i + 1]);
            if (now - p.ts <= TTL_MS) players.push(p);
            else kvCmd(kv, ['HDEL', 'pb:players', rawPlayers[i]]).catch(() => {});
          } catch {}
        }
      }
      const chat = Array.isArray(rawChat)
        ? rawChat.map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean)
        : [];
      return { players, chat, mode: 'kv' };
    } catch {}
  }
  pruneMemory(now);
  return { players: Array.from(memPlayers.values()), chat: memChat, mode: 'memory' };
}

async function writePlayer(player, chatMsg) {
  const kv = getKvConfig();
  if (kv) {
    try {
      await kvCmd(kv, ['HSET', 'pb:players', player.id, JSON.stringify(player)]);
      await kvCmd(kv, ['EXPIRE', 'pb:players', 120]);
      if (chatMsg) {
        await kvCmd(kv, ['RPUSH', 'pb:chat', JSON.stringify(chatMsg)]);
        await kvCmd(kv, ['LTRIM', 'pb:chat', -MAX_CHAT, -1]);
        await kvCmd(kv, ['EXPIRE', 'pb:chat', 3600]);
      }
      return;
    } catch {}
  }
  memPlayers.set(player.id, player);
  if (chatMsg) memChat.push(chatMsg);
  pruneMemory(player.ts);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const now = Date.now();
  if (req.method === 'GET') {
    const state = await readRoomState(now);
    return res.status(200).json({ ok: true, now, ...state });
  }

  if (req.method === 'POST') {
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch { return res.status(400).json({ ok: false }); }
    }
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ ok: false });
    }

    const id = cleanText(body.id, 48);
    if (!id) return res.status(400).json({ ok: false });

    const country = VALID_EU.has(body.country) ? body.country : 'PL';
    const nick = cleanText(body.nick, 18) || 'Poland';
    const expr = VALID_EXPR.has(body.expr) ? body.expr : 'Happy';
    const acc = VALID_ACC.has(body.acc || '') ? (body.acc || '') : '';
    const activity = cleanText(body.activity || '', 20);
    const ridingId = cleanText(body.ridingId || '', 24);

    const player = {
      id,
      nick,
      country,
      x: num(body.x, -90, 90),
      y: num(body.y, -2, 30),
      z: num(body.z, -80, 120),
      yaw: num(body.yaw, -100, 100),
      expr,
      acc,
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

    await writePlayer(player, chatMsg);
    const state = await readRoomState(now);
    return res.status(200).json({ ok: true, now, ...state });
  }

  return res.status(405).json({ ok: false });
}
