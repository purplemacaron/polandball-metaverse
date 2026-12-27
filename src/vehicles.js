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
    // Single gentle boardable Geneva Tourist Shuttle gliding slowly around the outer promenade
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
    return { ...sp, mesh, speed: 0, pitch: 0 };
  });

  function update(dt, riding, playerPos) {
    for (const v of list) {
      if (v === riding || !v.auto) continue;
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
    for (const v of list) {
      if (!v.spawn || v === riding) continue;
      v.x = v.spawn.x; v.y = v.spawn.y; v.z = v.spawn.z; v.yaw = v.spawn.yaw; v.speed = 0;
      v.mesh.position.set(v.x, v.y, v.z);
      v.mesh.rotation.set(0, v.yaw, 0, 'YXZ');
    }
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
    v.speed = 0;
    v.pitch = 0;
    v.mesh.position.set(v.x, v.y, v.z);
    v.mesh.rotation.set(0, v.yaw, 0, 'YXZ');
    return v;
  }

  return { list, update, syncRidingMesh, resetParkedVehicles, summonVehicle };
}
