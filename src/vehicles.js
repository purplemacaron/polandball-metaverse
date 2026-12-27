import * as THREE from 'three';
import { buildCarMesh } from './models.js';
import { ROAD_Y, PLAZA_Y } from './world.js';

// Outer stone promenade loop for the single gentle Geneva Tourist Trolley Bus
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
    {
      id: 'bus', type: 'bus', kind: 'bus',
      x: -18, y: ROAD_Y, z: RING_MIN_Z, yaw: Math.PI * 0.5,
      maxSpeed: 14.5, seatY: 2.65, seatZ: 0.5, colR: 2.0, mapCol: '#d52b1e', r: 3.1,
      auto: { s: 18, speed: 5.8, dir: 1 }
    }
  ];

  const list = specs.map((sp) => {
    const mesh = buildCarMesh(sp.kind);
    if (sp.auto) {
      const p = sampleRingLoop(sp.auto.s);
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
      remoteTarget: null,
      remoteTs: 0
    };
  });

  function applyRemoteVehicle(vState, localRiding) {
    if (!vState || !vState.vid) return;
    const v = list.find((item) => item.id === vState.vid);
    if (!v || v === localRiding) return;
    const ts = Number(vState.ts) || Date.now();
    if (ts < v.remoteTs) return;
    v.remoteTs = ts;
    v.remoteTarget = {
      x: Number(vState.x) || v.x,
      y: Number(vState.y) ?? v.y,
      z: Number(vState.z) || v.z,
      yaw: Number(vState.yaw) || v.yaw,
      speed: Number(vState.speed) || 0,
      driverId: vState.driverId || '',
      receivedAt: performance.now()
    };
  }

  function update(dt, riding, playerPos) {
    const now = performance.now();
    for (const v of list) {
      if (v === riding) continue;

      // Smoothly follow remote vehicle updates when synced from another player or server state
      if (v.remoteTarget) {
        const age = now - v.remoteTarget.receivedAt;
        const activeRemoteDriver = Boolean(v.remoteTarget.driverId) && age < 4500;
        if (activeRemoteDriver || !v.auto) {
          const lerp = Math.min(1, dt * 9.5);
          v.x += (v.remoteTarget.x - v.x) * lerp;
          v.y += (v.remoteTarget.y - v.y) * lerp;
          v.z += (v.remoteTarget.z - v.z) * lerp;
          v.yaw += shortestAngleDiff(v.yaw, v.remoteTarget.yaw) * lerp;
          v.speed = v.remoteTarget.speed;
          v.mesh.position.set(v.x, v.y, v.z);
          v.mesh.rotation.set(0, v.yaw, 0, 'YXZ');
          if (!activeRemoteDriver && Math.hypot(v.remoteTarget.x - v.x, v.remoteTarget.z - v.z) < 0.05) {
            v.remoteTarget = null;
          }
          continue;
        }
        v.remoteTarget = null;
      }

      if (!v.auto) continue;
      let blocked = false;
      if (playerPos) {
        const dx = playerPos.x - v.x;
        const dz = playerPos.z - v.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 6.4) {
          const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw);
          if ((dx * fx + dz * fz) / Math.max(0.01, dist) > 0.55) blocked = true;
        }
      }
      if (!blocked) v.auto.s += v.auto.dir * v.auto.speed * dt;
      const p = sampleRingLoop(v.auto.s);
      v.x = p.x; v.z = p.z; v.y = ROAD_Y; v.yaw = p.yaw; v.pitch = 0;
      v.mesh.position.set(v.x, v.y, v.z);
      v.mesh.rotation.set(0, v.yaw, 0, 'YXZ');
    }
  }

  function syncRidingMesh(riding) {
    if (!riding) return;
    riding.mesh.position.set(riding.x, riding.y, riding.z);
    riding.mesh.rotation.set(riding.pitch || 0, riding.yaw, 0, 'YXZ');
  }

  function resetParkedVehicles(riding) {
    const resetList = [];
    for (const v of list) {
      if (!v.spawn || v === riding) continue;
      v.remoteTarget = null;
      v.x = v.spawn.x; v.y = v.spawn.y; v.z = v.spawn.z; v.yaw = v.spawn.yaw; v.speed = 0;
      v.mesh.position.set(v.x, v.y, v.z);
      v.mesh.rotation.set(0, v.yaw, 0, 'YXZ');
      resetList.push(v);
    }
    return resetList;
  }

  function summonVehicle(player, worldData) {
    const candidates = list.filter((v) => v.type !== 'bus' && v !== player.riding);
    if (!candidates.length) return null;
    candidates.sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z));
    const v = candidates[0];
    const sideX = Math.cos(player.yaw || 0) * 3.4;
    const sideZ = -Math.sin(player.yaw || 0) * 3.4;
    const [rx, rz] = worldData.resolveMove(player.x + sideX, player.z + sideZ, v.colR, false);
    v.remoteTarget = null;
    v.x = rx;
    v.z = rz;
    v.y = worldData.getGroundY(rx, rz);
    v.yaw = player.yaw || 0;
    v.speed = 0;
    v.pitch = 0;
    v.mesh.position.set(v.x, v.y, v.z);
    v.mesh.rotation.set(0, v.yaw, 0, 'YXZ');
    return v;
  }

  return { list, update, syncRidingMesh, resetParkedVehicles, summonVehicle, applyRemoteVehicle };
}
