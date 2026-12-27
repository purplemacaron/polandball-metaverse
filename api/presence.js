// Vercel Serverless Function: Unified global lobby presence, chat & persistent world state sync.
// Supports optional Upstash Redis / Vercel KV (KV_REST_API_URL or UPSTASH_REDIS_REST_URL)
// with seamless warm-instance in-memory lobby fallback.

import fs from 'node:fs/promises';

const LOBBY_ID = 'geneva-lobby';
const TTL_MS = 18000;
const MAX_CHAT = 30;
const MAX_DOODLE_OPS = 1400;
const MAX_PLAZA_OPS = 1800;
const EVENT_TTL_MS = 8000;
const TMP_WORLD_FILE = '/tmp/pb_geneva_lobby_world.json';

// Mini soccer pitch bounds (ball stays permanently inside the pitch)
const PITCH_MIN_X = -22.54;
const PITCH_MAX_X = -9.46;
const PITCH_MIN_Z = 36.96;
const PITCH_MAX_Z = 45.04;

const VALID_COUNTRIES = new Set(['PL', 'CH', 'UN', 'KR', 'US', 'GB', 'FR', 'DE', 'JP', 'CZ', 'IT', 'UA', 'SE', 'CA', 'BR', 'ES']);
const VALID_EXPR = new Set(['Happy', 'Joy', 'Neutral', 'Angry', 'Sad', 'Shocked', 'Wink', 'Sleepy']);
const VALID_PROPS = new Set(['', 'tophat_monocle', 'tophat', 'monocle', 'sunglasses', 'baguette', 'plunger', 'beret', 'santa']);
const VALID_VEHICLES = new Set(['hatchback', 'sedanSports', 'kart', 'bus']);
const VALID_EVENTS = new Set(['fireworks', 'fountain', 'trophy', 'stage', 'flowerClock']);

function createEmptyWorld() {
  return {
    doodleSeq: 0,
    plazaSeq: 0,
    doodleOps: [],
    plazaOps: [],
    vehicles: {},
    ball: null,
    score: { left: 0, right: 0, ts: 0 },
    jukebox: { playing: false, ts: 0 },
    catchmind: {
      tables: {
        '1': { tableId: '1', roundId: '', drawerId: '', drawerNick: '', drawerCountry: 'PL', category: '전체', word: '', startedAt: 0, durationMs: 60000, ops: [], guesses: [], winner: null },
        '2': { tableId: '2', roundId: '', drawerId: '', drawerNick: '', drawerCountry: 'PL', category: '전체', word: '', startedAt: 0, durationMs: 60000, ops: [], guesses: [], winner: null },
        '3': { tableId: '3', roundId: '', drawerId: '', drawerNick: '', drawerCountry: 'PL', category: '전체', word: '', startedAt: 0, durationMs: 60000, ops: [], guesses: [], winner: null }
      },
      scores: {}
    },
    events: []
  };
}

const memLobby = {
  players: new Map(),
  chat: [],
  world: createEmptyWorld()
};

function getKvConfig() {
  const url =
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.REDIS_REST_API_URL ||
    '';
  const token =
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.REDIS_REST_API_TOKEN ||
    '';
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

let tmpLoaded = false;
async function loadTmpWorldIfNeeded(now) {
  if (tmpLoaded) return;
  tmpLoaded = true;
  try {
    const raw = await fs.readFile(TMP_WORLD_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      memLobby.world = { ...createEmptyWorld(), ...parsed };
      pruneWorld(memLobby.world, now);
    }
  } catch {}
}

async function saveTmpWorld(world) {
  try {
    await fs.writeFile(TMP_WORLD_FILE, JSON.stringify(world), 'utf8');
  } catch {}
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

function cleanColor(v) {
  const s = String(v ?? '').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : '#18181b';
}

function num(v, min, max) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(min, Math.min(max, n));
}

function pruneWorld(world, now) {
  if (!Array.isArray(world.doodleOps)) world.doodleOps = [];
  if (!Array.isArray(world.plazaOps)) world.plazaOps = [];
  if (!world.vehicles || typeof world.vehicles !== 'object') world.vehicles = {};
  if (!Array.isArray(world.events)) world.events = [];
  if (!world.jukebox || typeof world.jukebox !== 'object') world.jukebox = { playing: false, ts: 0 };

  if (world.doodleOps.length > MAX_DOODLE_OPS) {
    world.doodleOps = world.doodleOps.slice(-MAX_DOODLE_OPS);
  }
  if (world.plazaOps.length > MAX_PLAZA_OPS) {
    world.plazaOps = world.plazaOps.slice(-MAX_PLAZA_OPS);
  }
  world.events = world.events.filter((ev) => ev && now - (ev.ts || 0) <= EVENT_TTL_MS).slice(-24);
}

function applyWorldOps(world, ops, senderId, now) {
  if (!Array.isArray(ops) || ops.length === 0) return false;
  let dirty = false;
  const maxBatch = Math.min(ops.length, 60);

  for (let i = 0; i < maxBatch; i++) {
    const op = ops[i];
    if (!op || typeof op !== 'object') continue;
    const type = op.type;

    if (type === 'doodle') {
      const mode = op.t === 'clear' ? 'clear' : (op.t === 'erase' ? 'erase' : 'stroke');
      world.doodleSeq = (world.doodleSeq || 0) + 1;
      const entry = mode === 'clear'
        ? { seq: world.doodleSeq, t: 'clear', opId: cleanText(op.opId, 40) }
        : {
            seq: world.doodleSeq,
            t: mode,
            opId: cleanText(op.opId, 40),
            x0: num(op.x0, 0, 640),
            y0: num(op.y0, 0, 480),
            x1: num(op.x1, 0, 640),
            y1: num(op.y1, 0, 480),
            col: cleanColor(op.col),
            sz: num(op.sz, 2, 40)
          };
      if (mode === 'clear') world.doodleOps = [entry];
      else world.doodleOps.push(entry);
      dirty = true;
    } else if (type === 'plaza') {
      const mode = op.t === 'clear' ? 'clear' : (op.t === 'water' ? 'water' : 'paint');
      world.plazaSeq = (world.plazaSeq || 0) + 1;
      const entry = mode === 'clear'
        ? { seq: world.plazaSeq, t: 'clear', opId: cleanText(op.opId, 40) }
        : {
            seq: world.plazaSeq,
            t: mode,
            opId: cleanText(op.opId, 40),
            x0: num(op.x0, -21, 21),
            z0: num(op.z0, -19, 17),
            x1: num(op.x1, -21, 21),
            z1: num(op.z1, -19, 17),
            col: cleanColor(op.col),
            sz: num(op.sz, 0.25, 3.2)
          };
      if (mode === 'clear') world.plazaOps = [entry];
      else world.plazaOps.push(entry);
      dirty = true;
    } else if (type === 'vehicle') {
      const vid = cleanText(op.vid, 24);
      if (!VALID_VEHICLES.has(vid)) continue;
      world.vehicles[vid] = {
        vid,
        x: num(op.x, -110, 110),
        y: num(op.y, -2, 20),
        z: num(op.z, -110, 110),
        yaw: num(op.yaw, -100, 100),
        speed: num(op.speed, -25, 45),
        driverId: cleanText(op.driverId || '', 48),
        ts: now
      };
      dirty = true;
    } else if (type === 'ball') {
      world.ball = {
        x: num(op.x, PITCH_MIN_X, PITCH_MAX_X),
        y: num(op.y, 0.46, 12),
        z: num(op.z, PITCH_MIN_Z, PITCH_MAX_Z),
        vx: num(op.vx, -20, 20),
        vy: num(op.vy, -20, 20),
        vz: num(op.vz, -20, 20),
        kickerId: senderId,
        ts: now
      };
      dirty = true;
    } else if (type === 'score') {
      world.score = {
        left: Math.max(0, Math.min(999, Math.floor(Number(op.left) || 0))),
        right: Math.max(0, Math.min(999, Math.floor(Number(op.right) || 0))),
        ts: now
      };
      dirty = true;
    } else if (type === 'cm') {
      if (!world.catchmind || typeof world.catchmind !== 'object' || !world.catchmind.tables) {
        world.catchmind = {
          tables: {
            '1': { tableId: '1', roundId: '', drawerId: '', drawerNick: '', drawerCountry: 'PL', category: '전체', word: '', startedAt: 0, durationMs: 60000, ops: [], guesses: [], winner: null },
            '2': { tableId: '2', roundId: '', drawerId: '', drawerNick: '', drawerCountry: 'PL', category: '전체', word: '', startedAt: 0, durationMs: 60000, ops: [], guesses: [], winner: null },
            '3': { tableId: '3', roundId: '', drawerId: '', drawerNick: '', drawerCountry: 'PL', category: '전체', word: '', startedAt: 0, durationMs: 60000, ops: [], guesses: [], winner: null }
          },
          scores: {}
        };
      }
      const tid = ['1', '2', '3'].includes(String(op.tableId)) ? String(op.tableId) : '1';
      if (!world.catchmind.tables[tid]) {
        world.catchmind.tables[tid] = { tableId: tid, roundId: '', drawerId: '', drawerNick: '', drawerCountry: 'PL', category: '전체', word: '', startedAt: 0, durationMs: 60000, ops: [], guesses: [], winner: null };
      }
      const cm = world.catchmind.tables[tid];
      const action = cleanText(op.action, 16);
      if (action === 'start') {
        cm.roundId = cleanText(op.roundId, 40) || `cm_${tid}_${now}`;
        cm.drawerId = senderId;
        cm.drawerNick = cleanText(op.drawerNick, 18) || '폴란드';
        cm.drawerCountry = VALID_COUNTRIES.has(op.drawerCountry) ? op.drawerCountry : 'PL';
        cm.category = cleanText(op.category, 16) || '전체';
        cm.word = cleanText(op.word, 24);
        cm.startedAt = now;
        cm.durationMs = 60000;
        cm.ops = [];
        cm.guesses = [];
        cm.winner = null;
        dirty = true;
      } else if (action === 'stroke' || action === 'erase' || action === 'clear' || action === 'fill' || action === 'undo') {
        if (!cm.roundId || (op.roundId && op.roundId !== cm.roundId)) continue;
        if (action === 'clear') {
          cm.ops = [{ t: 'clear', opId: cleanText(op.opId, 40) }];
        } else if (action === 'fill') {
          cm.ops.push({ t: 'fill', opId: cleanText(op.opId, 40), col: cleanColor(op.col) });
        } else if (action === 'undo') {
          const sid = cleanText(op.strokeId, 32);
          if (sid) cm.ops = cm.ops.filter((o) => o.sid !== sid);
          else if (cm.ops.length > 0) cm.ops.pop();
        } else {
          cm.ops.push({
            t: action,
            opId: cleanText(op.opId, 40),
            sid: cleanText(op.strokeId || op.sid || '', 32),
            x0: num(op.x0, 0, 560),
            y0: num(op.y0, 0, 380),
            cx: op.cx !== undefined ? num(op.cx, 0, 560) : num(op.x0, 0, 560),
            cy: op.cy !== undefined ? num(op.cy, 0, 380) : num(op.y0, 0, 380),
            x1: num(op.x1, 0, 560),
            y1: num(op.y1, 0, 380),
            col: cleanColor(op.col),
            sz: num(op.sz, 2, 42)
          });
          if (cm.ops.length > 1200) cm.ops = cm.ops.slice(-1200);
        }
        dirty = true;
      } else if (action === 'guess') {
        if (!cm.roundId || (op.roundId && op.roundId !== cm.roundId)) continue;
        const gText = cleanText(op.text, 24);
        const gNick = cleanText(op.nick, 18) || '플레이어';
        if (gText) {
          if (!Array.isArray(cm.guesses)) cm.guesses = [];
          cm.guesses.push({ id: cleanText(op.opId, 40) || `${senderId}_${now}`, nick: gNick, text: gText, ts: now });
          if (cm.guesses.length > 18) cm.guesses = cm.guesses.slice(-18);
          dirty = true;
        }
      } else if (action === 'win') {
        if (cm.roundId && (!op.roundId || op.roundId === cm.roundId) && !cm.winner) {
          const wNick = cleanText(op.winnerNick, 18) || '플레이어';
          cm.winner = { nick: wNick, word: cm.word || cleanText(op.word, 24), ts: now };
          if (!world.catchmind.scores || typeof world.catchmind.scores !== 'object') world.catchmind.scores = {};
          world.catchmind.scores[wNick] = (world.catchmind.scores[wNick] || 0) + 10;
          if (cm.drawerNick && cm.drawerNick !== wNick) {
            world.catchmind.scores[cm.drawerNick] = (world.catchmind.scores[cm.drawerNick] || 0) + 5;
          }
          dirty = true;
        }
      }
    } else if (type === 'jukebox') {
      world.jukebox = { playing: Boolean(op.playing), ts: now };
      dirty = true;
    } else if (type === 'event') {
      const kind = cleanText(op.kind, 24);
      if (!VALID_EVENTS.has(kind)) continue;
      const evId = cleanText(op.opId, 48) || `${senderId}_${now}_${i}`;
      if (!world.events.some((e) => e.id === evId)) {
        world.events.push({
          id: evId,
          kind,
          x: num(op.x, -110, 110),
          y: num(op.y, -2, 40),
          z: num(op.z, -110, 110),
          by: senderId,
          ts: now
        });
        dirty = true;
      }
    }
  }

  if (dirty) pruneWorld(world, now);
  return dirty;
}

function buildWorldResponse(world, sinceDoodleSeq = 0, sincePlazaSeq = 0) {
  const dSince = Number.isFinite(Number(sinceDoodleSeq)) ? Number(sinceDoodleSeq) : 0;
  const pSince = Number.isFinite(Number(sincePlazaSeq)) ? Number(sincePlazaSeq) : 0;
  return {
    doodleSeq: world.doodleSeq || 0,
    plazaSeq: world.plazaSeq || 0,
    doodleOps: (world.doodleOps || []).filter((o) => (o.seq || 0) > dSince),
    plazaOps: (world.plazaOps || []).filter((o) => (o.seq || 0) > pSince),
    vehicles: world.vehicles || {},
    ball: world.ball || null,
    score: world.score || { left: 0, right: 0, ts: 0 },
    jukebox: world.jukebox || { playing: false, ts: 0 },
    catchmind: world.catchmind || null,
    events: world.events || []
  };
}

function pruneMemory(now) {
  for (const [id, p] of memLobby.players.entries()) {
    if (now - p.ts > TTL_MS) memLobby.players.delete(id);
  }
  if (memLobby.chat.length > MAX_CHAT) memLobby.chat = memLobby.chat.slice(-MAX_CHAT);
  pruneWorld(memLobby.world, now);
}

async function readWorldFromKv(kv, now) {
  const raw = await kvCmd(kv, ['GET', `pb:${LOBBY_ID}:world`]);
  let world = createEmptyWorld();
  if (raw && typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') world = { ...world, ...parsed };
    } catch {}
  }
  pruneWorld(world, now);
  return world;
}

async function writeWorldToKv(kv, world) {
  // Permanent persistence: no TTL expiration on lobby world state (museum canvas, plaza paint, soccer ball, vehicles, jukebox)
  await kvCmd(kv, ['SET', `pb:${LOBBY_ID}:world`, JSON.stringify(world)]);
  await kvCmd(kv, ['PERSIST', `pb:${LOBBY_ID}:world`]).catch(() => {});
}

async function readLobbyState(now, sinceDoodleSeq = 0, sincePlazaSeq = 0) {
  const kv = getKvConfig();
  if (kv) {
    try {
      const pKey = `pb:${LOBBY_ID}:players`;
      const cKey = `pb:${LOBBY_ID}:chat`;
      const [rawPlayers, rawChat, world] = await Promise.all([
        kvCmd(kv, ['HGETALL', pKey]),
        kvCmd(kv, ['LRANGE', cKey, -MAX_CHAT, -1]),
        readWorldFromKv(kv, now)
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
      return {
        room: LOBBY_ID,
        players,
        chat,
        world: buildWorldResponse(world, sinceDoodleSeq, sincePlazaSeq),
        mode: 'kv'
      };
    } catch {}
  }
  await loadTmpWorldIfNeeded(now);
  pruneMemory(now);
  return {
    room: LOBBY_ID,
    players: Array.from(memLobby.players.values()),
    chat: memLobby.chat,
    world: buildWorldResponse(memLobby.world, sinceDoodleSeq, sincePlazaSeq),
    mode: 'memory'
  };
}

async function writePlayerAndWorld(player, chatMsg, worldOps, now) {
  const kv = getKvConfig();
  if (kv) {
    try {
      const pKey = `pb:${LOBBY_ID}:players`;
      const cKey = `pb:${LOBBY_ID}:chat`;
      const tasks = [
        kvCmd(kv, ['HSET', pKey, player.id, JSON.stringify(player)]),
        kvCmd(kv, ['EXPIRE', pKey, 120])
      ];
      if (chatMsg) {
        tasks.push(
          kvCmd(kv, ['RPUSH', cKey, JSON.stringify(chatMsg)]).then(() =>
            Promise.all([
              kvCmd(kv, ['LTRIM', cKey, -MAX_CHAT, -1]),
              kvCmd(kv, ['EXPIRE', cKey, 3600])
            ])
          )
        );
      }
      await Promise.all(tasks);
      if (Array.isArray(worldOps) && worldOps.length > 0) {
        const world = await readWorldFromKv(kv, now);
        if (applyWorldOps(world, worldOps, player.id, now)) {
          await writeWorldToKv(kv, world);
        }
      }
      return;
    } catch {}
  }
  await loadTmpWorldIfNeeded(now);
  memLobby.players.set(player.id, player);
  if (chatMsg) memLobby.chat.push(chatMsg);
  if (Array.isArray(worldOps) && worldOps.length > 0) {
    if (applyWorldOps(memLobby.world, worldOps, player.id, now)) {
      await saveTmpWorld(memLobby.world);
    }
  }
  pruneMemory(now);
}

async function removePlayer(playerId) {
  const kv = getKvConfig();
  if (kv) {
    try {
      await kvCmd(kv, ['HDEL', `pb:${LOBBY_ID}:players`, playerId]);
      return;
    } catch {}
  }
  memLobby.players.delete(playerId);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();

  const now = Date.now();
  if (req.method === 'GET') {
    const sinceD = Number(req.query?.sinceDoodleSeq) || 0;
    const sinceP = Number(req.query?.sincePlazaSeq) || 0;
    const state = await readLobbyState(now, sinceD, sinceP);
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

    await writePlayerAndWorld(player, chatMsg, body.worldOps, now);
    const sinceD = Number(body.sinceDoodleSeq) || 0;
    const sinceP = Number(body.sincePlazaSeq) || 0;
    const state = await readLobbyState(now, sinceD, sinceP);
    return res.status(200).json({ ok: true, now, ...state });
  }

  return res.status(405).json({ ok: false });
}
