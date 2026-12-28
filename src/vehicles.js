import * as THREE from 'three';
import { buildCarMesh } from './models.js';
import { ROAD_Y, PLAZA_Y } from './world.js';

// Outer stone promenade loop for the Geneva Tourist Trolley Bus
const RING_MIN_X = -32.0;
const RING_MAX_X =  32.0;
const RING_MIN_Z = -28.0;
const RING_MAX_Z =  26.0;

function sampleRingLoop(s) {
  const lenEW = RING_MAX_X - RING_MIN_X;
  const lenNS = RING_MAX_Z - RING_MIN_Z;
  const perim = (lenEW + lenNS) * 2;
  let d = ((s % perim) + perim) % perim;
  if (d < lenEW) return { x: RING_MIN_X + d, z: RING_MIN_Z, yaw: Math.PI * 0.5 };
  d -= lenEW;
  if (d < lenNS) return { x: RING_MAX_X, z: RING_MIN_Z + d, yaw: 0 };
  d -= lenNS;
  if (d < lenEW) return { x: RING_MAX_X - d, z: RING_MAX_Z, yaw: -Math.PI * 0.5 };
  d -= lenEW;
  return { x: RING_MIN_X, z: RING_MAX_Z - d, yaw: Math.PI };
}

function shortestAngleDiff(a, b) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function createVehicles(scene) {
  const specs = [
    // 3 drivable open-top stylized hero vehicles parked cleanly at Garage apron & Plaza corner
    {
      id: 'hatchback', type: 'car', kind: 'hatchback',
      x: 42.0, y: ROAD_Y, z: 30.8, yaw: Math.PI * 0.5,
      spawn: { x: 42.0, y: ROAD_Y, z: 30.8, yaw: Math.PI * 0.5 },
      maxSpeed: 19.0, seatY: 0.56, seatZ: -0.18, colR: 1.5, mapCol: '#d52b1e', r: 2.0, auto: null
    },
    {
      id: 'sedanSports', type: 'car', kind: 'sedanSports',
      x: 51.0, y: ROAD_Y, z: 30.8, yaw: -Math.PI * 0.5,
      spawn: { x: 51.0, y: ROAD_Y, z: 30.8, yaw: -Math.PI * 0.5 },
      maxSpeed: 22.5, seatY: 0.52, seatZ: -0.18, colR: 1.55, mapCol: '#3b82f6', r: 2.2, auto: null
    },
    {
      id: 'kart', type: 'car', kind: 'kart',
      x: 13.5, y: PLAZA_Y, z: 9.5, yaw: -Math.PI * 0.65,
      spawn: { x: 13.5, y: PLAZA_Y, z: 9.5, yaw: -Math.PI * 0.65 },
      maxSpeed: 19.5, seatY: 0.42, seatZ: -0.16, colR: 1.2, mapCol: '#d52b1e', r: 1.6, auto: null
    },
    // Single boardable Geneva Tourist Shuttle synchronized by UTC wall-clock AND live multiplayer driver state!
    {
      id: 'bus', type: 'bus', kind: 'bus',
      x: -18, y: ROAD_Y, z: RING_MIN_Z, yaw: Math.PI * 0.5,
      maxSpeed: 14.5, seatY: 2.65, seatZ: 0.5, colR: 2.0, mapCol: '#d52b1e', r: 3.1,
      auto: { speed: 5.8 }
    }
  ];

  const list = specs.map((sp) => {
    const mesh = buildCarMesh(sp.kind);
    if (sp.auto) {
      const p = sampleRingLoop(Date.now() * 0.001 * sp.auto.speed);
      sp.x = p.x; sp.z = p.z; sp.yaw = p.yaw;
    }
    mesh.position.set(sp.x, sp.y, sp.z);
    mesh.rotation.y = sp.yaw;
    scene.add(mesh);
    return {
      ...sp,
      mesh,
      speed: 0,
      pitch: 0,
      tx: sp.x,
      ty: sp.y,
      tz: sp.z,
      tyaw: sp.yaw,
      driverId: '',
      busOffset: 0,
      customParked: false,
      lastSyncTs: 0
    };
  });

  function serializeVehicle(v, driverId = '') {
    return {
      id: v.id,
      x: Number(v.x.toFixed(2)),
      y: Number(v.y.toFixed(2)),
      z: Number(v.z.toFixed(2)),
      yaw: Number(v.yaw.toFixed(3)),
      driverId: driverId || '',
      busOffset: Number((v.busOffset || 0).toFixed(2)),
      ts: Date.now()
    };
  }

  function applyRemoteVehicles(vehMap, localRiding, snapImmediate = false) {
    if (!vehMap || typeof vehMap !== 'object') return;
    for (const [vid, data] of Object.entries(vehMap)) {
      if (!data || typeof data !== 'object') continue;
      const v = list.find((c) => c.id === vid);
      if (!v || v === localRiding) continue;
      const ts = Number(data.ts) || 0;
      if (ts < v.lastSyncTs) continue;
      v.lastSyncTs = ts;
      v.tx = Number(data.x) || v.x;
      v.ty = Number(data.y) || v.y;
      v.tz = Number(data.z) || v.z;
      v.tyaw = Number(data.yaw) || v.yaw;
      v.driverId = data.driverId || '';
      if (Number.isFinite(Number(data.busOffset))) v.busOffset = Number(data.busOffset);
      if (v.type === 'bus') {
        // While driven, position comes from the driver; otherwise everyone follows the shared UTC route + busOffset
        v.customParked = Boolean(v.driverId);
      }
      if (snapImmediate) {
        v.x = v.tx; v.y = v.ty; v.z = v.tz; v.yaw = v.tyaw;
        v.mesh.position.set(v.x, v.y, v.z);
        v.mesh.rotation.set(0, v.yaw, 0, 'YXZ');
      }
    }
  }

  function update(dt, riding, remotePlayers, worldData) {
    // 1) Directly track any vehicle currently driven by a live remote player (guarantees bus & cars are ALWAYS visible!)
    const remoteDriven = new Set();
    if (remotePlayers) {
      for (const r of remotePlayers.values()) {
        if (!r.ridingId) continue;
        const v = list.find((c) => c.id === r.ridingId);
        if (!v || v === riding) continue;
        remoteDriven.add(v.id);
        v.driverId = r.id;
        const targetX = r.x - Math.sin(r.yaw) * v.seatZ;
        const targetZ = r.z - Math.cos(r.yaw) * v.seatZ;
        const targetY = worldData ? worldData.getGroundY(targetX, targetZ) : ROAD_Y;
        const alpha = Math.min(1, dt * 12);
        const jumpDist = Math.hypot(targetX - v.x, targetZ - v.z);
        if (jumpDist > 18) {
          v.x = targetX; v.y = targetY; v.z = targetZ; v.yaw = r.yaw;
        } else {
          v.x += (targetX - v.x) * alpha;
          v.z += (targetZ - v.z) * alpha;
          v.y += (targetY - v.y) * alpha;
          v.yaw += shortestAngleDiff(v.yaw, r.yaw) * alpha;
        }
        v.tx = v.x; v.ty = v.y; v.tz = v.z; v.tyaw = v.yaw;
        v.pitch = 0;
        v.mesh.position.set(v.x, v.y, v.z);
        v.mesh.rotation.set(0, v.yaw, 0, 'YXZ');
      }
    }

    // 2) Non-driven vehicles: smooth lerp to synced position OR deterministic UTC Tourist Bus promenade loop
    const nowSec = Date.now() * 0.001;
    for (const v of list) {
      if (v.auto && v.customParked && v !== riding && !remoteDriven.has(v.id) && Date.now() - v.lastSyncTs > 4000) {
        v.customParked = false; v.driverId = '';
      }
    }
    for (const v of list) {
      if (v === riding || remoteDriven.has(v.id)) continue;
      if (v.auto && !v.customParked) {
        const p = sampleRingLoop(nowSec * v.auto.speed + (v.busOffset || 0));
        const dist = Math.hypot(p.x - v.x, p.z - v.z);
        const alpha = Math.min(1, dt * 7);
        if (dist > 14) {
          v.x = p.x; v.z = p.z; v.yaw = p.yaw;
        } else {
          v.x += (p.x - v.x) * alpha;
          v.z += (p.z - v.z) * alpha;
          v.yaw += shortestAngleDiff(v.yaw, p.yaw) * alpha;
        }
        v.y = ROAD_Y;
        v.pitch = 0;
        v.mesh.position.set(v.x, v.y, v.z);
        v.mesh.rotation.set(0, v.yaw, 0, 'YXZ');
      } else if (v.lastSyncTs > 0) {
        const alpha = Math.min(1, dt * 9);
        const dist = Math.hypot(v.tx - v.x, v.tz - v.z);
        if (dist > 18) {
          v.x = v.tx; v.y = v.ty; v.z = v.tz; v.yaw = v.tyaw;
        } else if (dist > 0.01 || Math.abs(shortestAngleDiff(v.yaw, v.tyaw)) > 0.005) {
          v.x += (v.tx - v.x) * alpha;
          v.y += (v.ty - v.y) * alpha;
          v.z += (v.tz - v.z) * alpha;
          v.yaw += shortestAngleDiff(v.yaw, v.tyaw) * alpha;
        }
        v.mesh.position.set(v.x, v.y, v.z);
        v.mesh.rotation.set(0, v.yaw, 0, 'YXZ');
      }
    }
  }

  function syncRidingMesh(riding) {
    if (!riding) return;
    riding.tx = riding.x; riding.ty = riding.y; riding.tz = riding.z; riding.tyaw = riding.yaw;
    riding.mesh.position.set(riding.x, riding.y, riding.z);
    riding.mesh.rotation.set(riding.pitch || 0, riding.yaw, 0, 'YXZ');
  }

  // After a player leaves the bus: re-join the shared UTC promenade route at the nearest point so everyone agrees.
  function snapBusToRing(v) {
    if (!v || !v.auto) return;
    const perim = ((RING_MAX_X - RING_MIN_X) + (RING_MAX_Z - RING_MIN_Z)) * 2;
    let bestS = 0, bestD = Infinity;
    for (let s = 0; s < perim; s += 0.5) {
      const p = sampleRingLoop(s);
      const d = Math.hypot(p.x - v.x, p.z - v.z);
      if (d < bestD) { bestD = d; bestS = s; }
    }
    const base = Date.now() * 0.001 * v.auto.speed;
    v.busOffset = ((bestS - base) % perim + perim) % perim;
    v.customParked = false;
    v.driverId = '';
    v.speed = 0;
  }

  function resetParkedVehicles(riding) {
    const out = {};
    for (const v of list) {
      if (v === riding) continue;
      if (v.auto) {
        v.customParked = false;
        v.busOffset = 0;
        const p = sampleRingLoop(Date.now() * 0.001 * v.auto.speed);
        v.x = p.x; v.y = ROAD_Y; v.z = p.z; v.yaw = p.yaw; v.speed = 0;
      } else if (v.spawn) {
        v.x = v.spawn.x; v.y = v.spawn.y; v.z = v.spawn.z; v.yaw = v.spawn.yaw; v.speed = 0;
      }
      v.tx = v.x; v.ty = v.y; v.tz = v.z; v.tyaw = v.yaw; v.driverId = '';
      v.mesh.position.set(v.x, v.y, v.z);
      v.mesh.rotation.set(0, v.yaw, 0, 'YXZ');
      out[v.id] = serializeVehicle(v, '');
    }
    return out;
  }

  function summonVehicle(player, worldData) {
    const candidates = list.filter((v) => v.type !== 'bus' && v !== player.riding);
    if (!candidates.length) return null;
    candidates.sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z));
    const v = candidates[0];
    const sideX = Math.cos(player.yaw || 0) * 3.4;
    const sideZ = -Math.sin(player.yaw || 0) * 3.4;
    const [rx, rz] = worldData.resolveMove(player.x + sideX, player.z + sideZ, v.colR, false);
    v.x = rx;
    v.z = rz;
    v.y = worldData.getGroundY(rx, rz);
    v.yaw = player.yaw || 0;
    v.tx = v.x; v.ty = v.y; v.tz = v.z; v.tyaw = v.yaw;
    v.speed = 0;
    v.pitch = 0;
    v.driverId = '';
    v.mesh.position.set(v.x, v.y, v.z);
    v.mesh.rotation.set(0, v.yaw, 0, 'YXZ');
    return v;
  }

  return {
    list,
    update,
    syncRidingMesh,
    resetParkedVehicles,
    summonVehicle,
    serializeVehicle,
    applyRemoteVehicles,
    snapBusToRing
  };
}
