import * as THREE from 'three';
import { buildCarMesh } from './models.js';
import { ROAD_Y, PLAZA_Y } from './world.js';

// Wide Outer Ring Boulevard (generous spacing, never blocks any building doorway!)
const RING_MIN_X = -32.0;
const RING_MAX_X =  32.0;
const RING_MIN_Z = -28.0;
const RING_MAX_Z =  26.0;

function sampleRingLoop(s, laneOffset = 0) {
  const x0 = RING_MIN_X - laneOffset;
  const x1 = RING_MAX_X + laneOffset;
  const z0 = RING_MIN_Z - laneOffset;
  const z1 = RING_MAX_Z + laneOffset;
  const lenEW = x1 - x0;
  const lenNS = z1 - z0;
  const perim = (lenEW + lenNS) * 2;
  let d = ((s % perim) + perim) % perim;

  if (d < lenEW) {
    return { x: x0 + d, z: z0, yaw: Math.PI * 0.5 };
  }
  d -= lenEW;
  if (d < lenNS) {
    return { x: x1, z: z0 + d, yaw: 0 };
  }
  d -= lenNS;
  if (d < lenEW) {
    return { x: x1 - d, z: z1, yaw: -Math.PI * 0.5 };
  }
  d -= lenEW;
  return { x: x0, z: z1 - d, yaw: Math.PI };
}

export function createVehicles(scene) {
  const specs = [
    // 3 drivable open-top stylized hero vehicles (Polandball sits cleanly inside cockpit!)
    {
      id: 'hatchback', type: 'car', kind: 'hatchback',
      x: 41.5, y: ROAD_Y, z: 30.8, yaw: Math.PI * 0.5,
      spawn: { x: 41.5, y: ROAD_Y, z: 30.8, yaw: Math.PI * 0.5 },
      maxSpeed: 18.0, seatY: 0.56, seatZ: -0.18, colR: 1.5, mapCol: '#d92d3a', r: 2.0, auto: null
    },
    {
      id: 'sedanSports', type: 'car', kind: 'sedanSports',
      x: 50.5, y: ROAD_Y, z: 30.8, yaw: -Math.PI * 0.5,
      spawn: { x: 50.5, y: ROAD_Y, z: 30.8, yaw: -Math.PI * 0.5 },
      maxSpeed: 21.5, seatY: 0.52, seatZ: -0.18, colR: 1.55, mapCol: '#3b82f6', r: 2.2, auto: null
    },
    {
      id: 'kart', type: 'car', kind: 'kart',
      x: 13.5, y: PLAZA_Y, z: 9.5, yaw: -Math.PI * 0.65,
      spawn: { x: 13.5, y: PLAZA_Y, z: 9.5, yaw: -Math.PI * 0.65 },
      maxSpeed: 18.5, seatY: 0.42, seatZ: -0.16, colR: 1.2, mapCol: '#d92d3a', r: 1.6, auto: null
    },
    // 3 autonomous boardable stylized boulevard traffic vehicles
    {
      id: 'bus', type: 'bus', kind: 'bus',
      x: -18, y: ROAD_Y, z: RING_MIN_Z, yaw: Math.PI * 0.5,
      maxSpeed: 14.5, seatY: 2.65, seatZ: 0.5, colR: 2.0, mapCol: '#d92d3a', r: 3.1,
      auto: { s: 14, speed: 7.4, lane: 1.55, dir: 1 }
    },
    {
      id: 'taxi', type: 'car', kind: 'taxi',
      x: 32.0, y: ROAD_Y, z: 4, yaw: 0,
      maxSpeed: 17.5, seatY: 1.44, seatZ: -0.05, colR: 1.45, mapCol: '#e5b832', r: 2.0,
      auto: { s: 96, speed: 8.8, lane: -1.55, dir: -1 }
    },
    {
      id: 'sedan', type: 'car', kind: 'sedan',
      x: -32.0, y: ROAD_Y, z: -6, yaw: Math.PI,
      maxSpeed: 17.5, seatY: 1.40, seatZ: -0.05, colR: 1.45, mapCol: '#64748b', r: 2.0,
      auto: { s: 175, speed: 8.2, lane: 1.55, dir: 1 }
    }
  ];

  const list = specs.map((sp) => {
    const mesh = buildCarMesh(sp.kind);
    if (sp.auto) {
      const p = sampleRingLoop(sp.auto.s, sp.auto.lane);
      sp.x = p.x;
      sp.z = p.z;
      sp.yaw = sp.auto.dir > 0 ? p.yaw : p.yaw + Math.PI;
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
        if (dist < (v.type === 'bus' ? 6.4 : 4.6)) {
          const fx = Math.sin(v.yaw);
          const fz = Math.cos(v.yaw);
          if ((dx * fx + dz * fz) / Math.max(0.01, dist) > 0.55) blocked = true;
        }
      }
      if (!blocked) {
        v.auto.s += v.auto.dir * v.auto.speed * dt;
      }
      const p = sampleRingLoop(v.auto.s, v.auto.lane);
      v.x = p.x;
      v.z = p.z;
      v.y = ROAD_Y;
      v.yaw = v.auto.dir > 0 ? p.yaw : p.yaw + Math.PI;
      v.pitch = 0;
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
      v.x = v.spawn.x;
      v.y = v.spawn.y;
      v.z = v.spawn.z;
      v.yaw = v.spawn.yaw;
      v.speed = 0;
      v.mesh.position.set(v.x, v.y, v.z);
      v.mesh.rotation.set(0, v.yaw, 0, 'YXZ');
    }
  }

  return { list, update, syncRidingMesh, resetParkedVehicles };
}
