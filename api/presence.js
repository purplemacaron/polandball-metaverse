// Vercel Serverless Function: Single Global Lobby multiplayer presence, chat & persistent world state sync.
// Persists full world state (vehicles, soccer ball, jukebox, Museum shared canvas, Plaza paint/water, events)
// to Upstash Redis / Vercel KV when configured, with /tmp disk + warm-instance memory fallback.

import fs from 'node:fs';

const LOBBY_ID = 'geneva-lobby';
const TMP_STATE_PATH = '/tmp/geneva-lobby-world-v8.json';
const TTL_MS = 18000;
const MAX_CHAT = 24;
const MAX_EVENTS = 16;
const MAX_GALLERY_STROKES = 450;
const MAX_PLAZA_STROKES = 500;
const VALID_COUNTRIES = new Set(['PL', 'CH', 'UN', 'KR', 'US', 'GB', 'FR', 'DE', 'JP', 'CZ', 'IT', 'UA', 'SE', 'CA', 'BR', 'ES']);
const VALID_EXPR = new Set(['Happy', 'Joy', 'Neutral', 'Angry', 'Sad', 'Shocked', 'Wink', 'Sleepy']);
const VALID_PROPS = new Set(['', 'tophat_monocle', 'tophat', 'monocle', 'sunglasses', 'baguette', 'plunger', 'beret', 'santa']);
const VALID_VEHICLES = new Set(['hatchback', 'sedanSports', 'kart', 'bus']);

const lobbyMem = {
  players: new Map(),
  chat: [],
  events: [],
  world: {
    vehicles: {},
    ball: null,
    jukebox: { playing: false, ts: 0 },
    galleryClearTs: 0,
    plazaClearTs: 0
  },
  galleryStrokes: [],
  plazaStrokes: [],
  loadedFromDisk: false
};

function loadDiskBackupOnce() {
  if (lobbyMem.loadedFromDisk) return;
  lobbyMem.loadedFromDisk = true;
  try {
    if (!fs.existsSync(TMP_STATE_PATH)) return;
    const raw = JSON.parse(fs.readFileSync(TMP_STATE_PATH, 'utf8'));
    if (raw && typeof raw === 'object') {
      if (Array.isArray(raw.chat)) lobbyMem.chat = raw.chat.slice(-MAX_CHAT);
      if (raw.world && typeof raw.world === 'object') {
        lobbyMem.world = { ...lobbyMem.world, ...raw.world };
      }
      if (Array.isArray(raw.galleryStrokes)) lobbyMem.galleryStrokes = raw.galleryStrokes.slice(-MAX_GALLERY_STROKES);
      if (Array.isArray(raw.plazaStrokes)) lobbyMem.plazaStrokes = raw.plazaStrokes.slice(-MAX_PLAZA_STROKES);
    }
  } catch {}
}

let lastDiskWriteMs = 0;
function saveDiskBackup(now, force = false) {
  if (!force && now - lastDiskWriteMs < 1200) return;
  lastDiskWriteMs = now;
  try {
    fs.writeFileSync(
      TMP_STATE_PATH,
      JSON.stringify({
        chat: lobbyMem.chat,
        world: lobbyMem.world,
        galleryStrokes: lobbyMem.galleryStrokes,
        plazaStrokes: lobbyMem.plazaStrokes
      }),
      'utf8'
    );
  } catch {}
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

function num(v, min, max) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(min, Math.min(max, n));
}

function cleanColor(v) {
  const s = String(v ?? '').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : '#d52b1e';
}

function sanitizeStroke(raw, playerId, now) {
  if (!raw || typeof raw !== 'object') return null;
  const target = raw.target === 'plaza' ? 'plaza' : raw.target === 'gallery' ? 'gallery' : '';
  if (!target) return null;
  const op = raw.op === 'erase' ? 'erase' : raw.op === 'clear' ? 'clear' : 'draw';
  const sid = cleanText(raw.sid, 56) || `${playerId}_${now}_${Math.random().toString(36).slice(2, 6)}`;
  const ts = Number.isFinite(Number(raw.ts)) && Number(raw.ts) > 0 ? Math.min(now + 5000, Number(raw.ts)) : now;
  if (op === 'clear') {
    return { sid, target, op, id: playerId, ts };
  }
  const maxCoord = target === 'plaza' ? 1024 : 768;
  return {
    sid,
    target,
    op,
    id: playerId,
    x0: num(raw.x0, 0, maxCoord),
    y0: num(raw.y0, 0, maxCoord),
    x1: num(raw.x1, 0, maxCoord),
    y1: num(raw.y1, 0, maxCoord),
    color: cleanColor(raw.color),
    size: num(raw.size, 2, 120),
    ts
  };
}

function sanitizeVehiclePatch(raw, now) {
  if (!raw || typeof raw !== 'object') return null;
  const out = {};
  for (const [vid, v] of Object.entries(raw)) {
    if (!VALID_VEHICLES.has(vid) || !v || typeof v !== 'object') continue;
    const ts = Number.isFinite(Number(v.ts)) ? Math.min(now + 5000, Number(v.ts)) : now;
    out[vid] = {
      id: vid,
      x: num(v.x, -120, 120),
      y: num(v.y, -2, 20),
      z: num(v.z, -120, 120),
      yaw: num(v.yaw, -100, 100),
      driverId: cleanText(v.driverId || '', 48),
      busOffset: Number.isFinite(Number(v.busOffset)) ? num(v.busOffset, -100000, 100000) : 0,
      ts
    };
  }
  return Object.keys(out).length ? out : null;
}

function sanitizeBallPatch(raw, now) {
  if (!raw || typeof raw !== 'object') return null;
  const ts = Number.isFinite(Number(raw.ts)) ? Math.min(now + 5000, Number(raw.ts)) : now;
  return {
    x: num(raw.x, -110, 110),
    y: num(raw.y, 0, 30),
    z: num(raw.z, -110, 110),
    vx: num(raw.vx, -30, 30),
    vy: num(raw.vy, -30, 30),
    vz: num(raw.vz, -30, 30),
    ts
  };
}

function sanitizeWorldEvent(raw, playerId, now) {
  if (!raw || typeof raw !== 'object') return null;
  const kind = cleanText(raw.kind, 24);
  if (!kind) return null;
  return {
    eid: cleanText(raw.eid, 56) || `${playerId}_${now}_${Math.random().toString(36).slice(2, 5)}`,
    id: playerId,
    kind,
    x: num(raw.x, -120, 120),
    y: num(raw.y, -2, 45),
    z: num(raw.z, -120, 120),
    ts: now
  };
}

function mergeWorldObject(base, patch, now) {
  const next = {
    vehicles: { ...(base.vehicles || {}) },
    ball: base.ball ? { ...base.ball } : null,
    jukebox: base.jukebox ? { ...base.jukebox } : { playing: false, ts: 0 },
    galleryClearTs: Number(base.galleryClearTs) || 0,
    plazaClearTs: Number(base.plazaClearTs) || 0
  };
  let changed = false;

  if (patch?.vehicles) {
    for (const [vid, v] of Object.entries(patch.vehicles)) {
      const cur = next.vehicles[vid];
      if (!cur || (v.ts || 0) >= (cur.ts || 0)) {
        next.vehicles[vid] = v;
        changed = true;
      }
    }
  }
  if (patch?.ball) {
    if (!next.ball || (patch.ball.ts || 0) >= (next.ball.ts || 0)) {
      next.ball = patch.ball;
      changed = true;
    }
  }
  if (patch?.jukebox && typeof patch.jukebox === 'object') {
    const jts = Number.isFinite(Number(patch.jukebox.ts)) ? Math.min(now + 5000, Number(patch.jukebox.ts)) : now;
    if (jts >= (next.jukebox.ts || 0)) {
      next.jukebox = { playing: Boolean(patch.jukebox.playing), ts: jts };
      changed = true;
    }
  }
  return { next, changed };
}

function mergeStrokeList(list, clearTs, incoming, maxLen) {
  let nextClearTs = clearTs || 0;
  const byId = new Map();
  for (const s of list) {
    if (s && s.sid) byId.set(s.sid, s);
  }
  let changed = false;
  for (const st of incoming) {
    if (st.op === 'clear') {
      if (st.ts > nextClearTs) {
        nextClearTs = st.ts;
        for (const [sid, existing] of byId.entries()) {
          if ((existing.ts || 0) <= nextClearTs) byId.delete(sid);
        }
        changed = true;
      }
      continue;
    }
    if ((st.ts || 0) <= nextClearTs) continue;
    if (!byId.has(st.sid)) {
      byId.set(st.sid, st);
      changed = true;
    }
  }
  const merged = Array.from(byId.values()).sort((a, b) => (a.ts || 0) - (b.ts || 0)).slice(-maxLen);
  return { list: merged, clearTs: nextClearTs, changed };
}

function pruneMemory(now) {
  for (const [id, p] of lobbyMem.players.entries()) {
    if (now - p.ts > TTL_MS) lobbyMem.players.delete(id);
  }
  // Release any vehicle driver lock if that player is no longer online
  for (const v of Object.values(lobbyMem.world.vehicles || {})) {
    if (v.driverId && !lobbyMem.players.has(v.driverId)) {
      v.driverId = '';
    }
  }
  if (lobbyMem.chat.length > MAX_CHAT) lobbyMem.chat = lobbyMem.chat.slice(-MAX_CHAT);
  lobbyMem.events = lobbyMem.events.filter((e) => now - e.ts < 12000).slice(-MAX_EVENTS);
  if (lobbyMem.galleryStrokes.length > MAX_GALLERY_STROKES) {
    lobbyMem.galleryStrokes = lobbyMem.galleryStrokes.slice(-MAX_GALLERY_STROKES);
  }
  if (lobbyMem.plazaStrokes.length > MAX_PLAZA_STROKES) {
    lobbyMem.plazaStrokes = lobbyMem.plazaStrokes.slice(-MAX_PLAZA_STROKES);
  }
}

async function readLobbyState(now) {
  loadDiskBackupOnce();
  const kv = getKvConfig();
  if (kv) {
    try {
      const pKey = `pb:${LOBBY_ID}:players`;
      const cKey = `pb:${LOBBY_ID}:chat`;
      const wKey = `pb:${LOBBY_ID}:world`;
      const gKey = `pb:${LOBBY_ID}:gallery`;
      const zKey = `pb:${LOBBY_ID}:plaza`;
      const eKey = `pb:${LOBBY_ID}:events`;
      const [rawPlayers, rawChat, rawWorld, rawGal, rawPlz, rawEv] = await Promise.all([
        kvCmd(kv, ['HGETALL', pKey]),
        kvCmd(kv, ['LRANGE', cKey, -MAX_CHAT, -1]),
        kvCmd(kv, ['GET', wKey]),
        kvCmd(kv, ['GET', gKey]),
        kvCmd(kv, ['GET', zKey]),
        kvCmd(kv, ['LRANGE', eKey, -MAX_EVENTS, -1])
      ]);
      const players = [];
      const activeIds = new Set();
      if (Array.isArray(rawPlayers)) {
        for (let i = 0; i < rawPlayers.length; i += 2) {
          try {
            const p = JSON.parse(rawPlayers[i + 1]);
            if (now - p.ts <= TTL_MS) {
              players.push(p);
              activeIds.add(p.id);
            } else {
              kvCmd(kv, ['HDEL', pKey, rawPlayers[i]]).catch(() => {});
            }
          } catch {}
        }
      }
      const parseList = (arr) =>
        Array.isArray(arr)
          ? arr.map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean)
          : [];
      const world = rawWorld ? JSON.parse(rawWorld) : { ...lobbyMem.world };
      for (const v of Object.values(world.vehicles || {})) {
        if (v.driverId && !activeIds.has(v.driverId)) v.driverId = '';
      }
      const galleryStrokes = rawGal ? JSON.parse(rawGal) : [];
      const plazaStrokes = rawPlz ? JSON.parse(rawPlz) : [];
      const events = parseList(rawEv).filter((e) => now - e.ts < 12000);
      return {
        room: LOBBY_ID,
        players,
        chat: parseList(rawChat),
        world,
        galleryStrokes: Array.isArray(galleryStrokes) ? galleryStrokes : [],
        plazaStrokes: Array.isArray(plazaStrokes) ? plazaStrokes : [],
        events,
        mode: 'kv'
      };
    } catch {}
  }
  pruneMemory(now);
  return {
    room: LOBBY_ID,
    players: Array.from(lobbyMem.players.values()),
    chat: lobbyMem.chat,
    world: lobbyMem.world,
    galleryStrokes: lobbyMem.galleryStrokes,
    plazaStrokes: lobbyMem.plazaStrokes,
    events: lobbyMem.events,
    mode: 'memory'
  };
}

async function writeLobbyUpdate(player, chatMsg, strokes, worldPatch, events, now) {
  loadDiskBackupOnce();
  const galIn = strokes.filter((s) => s.target === 'gallery');
  const plzIn = strokes.filter((s) => s.target === 'plaza');

  const kv = getKvConfig();
  if (kv) {
    try {
      const pKey = `pb:${LOBBY_ID}:players`;
      const cKey = `pb:${LOBBY_ID}:chat`;
      const wKey = `pb:${LOBBY_ID}:world`;
      const gKey = `pb:${LOBBY_ID}:gallery`;
      const zKey = `pb:${LOBBY_ID}:plaza`;
      const eKey = `pb:${LOBBY_ID}:events`;

      await kvCmd(kv, ['HSET', pKey, player.id, JSON.stringify(player)]);
      await kvCmd(kv, ['EXPIRE', pKey, 120]);
      if (chatMsg) {
        await kvCmd(kv, ['RPUSH', cKey, JSON.stringify(chatMsg)]);
        await kvCmd(kv, ['LTRIM', cKey, -MAX_CHAT, -1]);
        await kvCmd(kv, ['EXPIRE', cKey, 86400]);
      }
      for (const ev of events) {
        await kvCmd(kv, ['RPUSH', eKey, JSON.stringify(ev)]);
        await kvCmd(kv, ['LTRIM', eKey, -MAX_EVENTS, -1]);
        await kvCmd(kv, ['EXPIRE', eKey, 120]);
      }

      if (worldPatch || galIn.length || plzIn.length) {
        const [rawWorld, rawGal, rawPlz] = await Promise.all([
          kvCmd(kv, ['GET', wKey]),
          galIn.length ? kvCmd(kv, ['GET', gKey]) : null,
          plzIn.length ? kvCmd(kv, ['GET', zKey]) : null
        ]);
        const curWorld = rawWorld ? JSON.parse(rawWorld) : { ...lobbyMem.world };
        const mergedW = mergeWorldObject(curWorld, worldPatch, now);
        let worldDirty = mergedW.changed;

        if (galIn.length) {
          const curGal = rawGal ? JSON.parse(rawGal) : [];
          const mg = mergeStrokeList(curGal, mergedW.next.galleryClearTs, galIn, MAX_GALLERY_STROKES);
          if (mg.clearTs !== mergedW.next.galleryClearTs) {
            mergedW.next.galleryClearTs = mg.clearTs;
            worldDirty = true;
          }
          if (mg.changed) {
            await kvCmd(kv, ['SET', gKey, JSON.stringify(mg.list)]);
          }
        }
        if (plzIn.length) {
          const curPlz = rawPlz ? JSON.parse(rawPlz) : [];
          const mp = mergeStrokeList(curPlz, mergedW.next.plazaClearTs, plzIn, MAX_PLAZA_STROKES);
          if (mp.clearTs !== mergedW.next.plazaClearTs) {
            mergedW.next.plazaClearTs = mp.clearTs;
            worldDirty = true;
          }
          if (mp.changed) {
            await kvCmd(kv, ['SET', zKey, JSON.stringify(mp.list)]);
          }
        }
        if (worldDirty) {
          await kvCmd(kv, ['SET', wKey, JSON.stringify(mergedW.next)]);
        }
      }
      return;
    } catch {}
  }

  lobbyMem.players.set(player.id, player);
  if (chatMsg) lobbyMem.chat.push(chatMsg);
  for (const ev of events) lobbyMem.events.push(ev);

  let dirty = Boolean(chatMsg);
  if (worldPatch) {
    const mergedW = mergeWorldObject(lobbyMem.world, worldPatch, now);
    lobbyMem.world = mergedW.next;
    if (mergedW.changed) dirty = true;
  }
  if (galIn.length) {
    const mg = mergeStrokeList(lobbyMem.galleryStrokes, lobbyMem.world.galleryClearTs, galIn, MAX_GALLERY_STROKES);
    lobbyMem.galleryStrokes = mg.list;
    lobbyMem.world.galleryClearTs = mg.clearTs;
    if (mg.changed) dirty = true;
  }
  if (plzIn.length) {
    const mp = mergeStrokeList(lobbyMem.plazaStrokes, lobbyMem.world.plazaClearTs, plzIn, MAX_PLAZA_STROKES);
    lobbyMem.plazaStrokes = mp.list;
    lobbyMem.world.plazaClearTs = mp.clearTs;
    if (mp.changed) dirty = true;
  }

  pruneMemory(now);
  if (dirty) saveDiskBackup(now, galIn.length > 0 || plzIn.length > 0);
}

async function removePlayer(playerId) {
  loadDiskBackupOnce();
  const kv = getKvConfig();
  if (kv) {
    try {
      await kvCmd(kv, ['HDEL', `pb:${LOBBY_ID}:players`, playerId]);
      return;
    } catch {}
  }
  lobbyMem.players.delete(playerId);
  for (const v of Object.values(lobbyMem.world.vehicles || {})) {
    if (v.driverId === playerId) v.driverId = '';
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();

  const now = Date.now();
  if (req.method === 'GET') {
    const state = await readLobbyState(now);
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

    if (body.bye) {
      await removePlayer(id);
      return res.status(200).json({ ok: true, now, room: LOBBY_ID });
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

    const strokes = [];
    if (Array.isArray(body.strokes)) {
      for (const raw of body.strokes.slice(0, 60)) {
        const clean = sanitizeStroke(raw, id, now);
        if (clean) strokes.push(clean);
      }
    }

    const worldPatch = body.world && typeof body.world === 'object'
      ? {
          vehicles: sanitizeVehiclePatch(body.world.vehicles, now),
          ball: sanitizeBallPatch(body.world.ball, now),
          jukebox: body.world.jukebox && typeof body.world.jukebox === 'object' ? body.world.jukebox : null
        }
      : null;

    const events = [];
    if (Array.isArray(body.events)) {
      for (const raw of body.events.slice(0, 8)) {
        const clean = sanitizeWorldEvent(raw, id, now);
        if (clean) events.push(clean);
      }
    }

    await writeLobbyUpdate(player, chatMsg, strokes, worldPatch, events, now);
    const state = await readLobbyState(now);
    return res.status(200).json({ ok: true, now, ...state });
  }

  return res.status(405).json({ ok: false });
}
