import * as THREE from 'three';
import { buildCarMesh } from './models.js';
import { cloneTripoAsset } from './assets.js';
import { ROAD_Y, PLAZA_Y } from './world.js';

// Ring-road corners (clockwise loop for smooth traffic, NO tram/boats/bridges!)
const RING_MIN_X = -16.5;
const RING_MAX_X =  16.5;
const RING_MIN_Z = -15.5;
const RING_MAX_Z =  13.5;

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
    // North edge going East (+X)
    return { x: x0 + d, z: z0, yaw: Math.PI * 0.5 };
  }
  d -= lenEW;
  if (d < lenNS) {
    // East edge going South (+Z)
    return { x: x1, z: z0 + d, yaw: 0 };
  }
  d -= lenNS;
  if (d < lenEW) {
    // South edge going West (-X)
    return { x: x1 - d, z: z1, yaw: -Math.PI * 0.5 };
  }
  d -= lenEW;
  // West edge going North (-Z)
  return { x: x0, z: z1 - d, yaw: Math.PI };
}

function buildTaxiCap() {
  const g = new THREE.Group();
  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.24, 0.34),
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xfacc15,
      emissiveIntensity: 0.45,
      roughness: 0.35
    })
  );
  cap.position.set(0, 1.56, 0);
  g.add(cap);
  return g;
}

export function createVehicles(scene) {
  const specs = [
    // 3 drivable player hero vehicles parked cleanly beside the Plaza & Garage apron
    {
      id: 'hatchback', type: 'car', kind: 'hatchback', tripo: 'car_hatchback',
      x: 23.2, y: ROAD_Y, z: 15.6, yaw: Math.PI * 0.5,
      spawn: { x: 23.2, y: ROAD_Y, z: 15.6, yaw: Math.PI * 0.5 },
      maxSpeed: 15.5, seatY: 1.02, seatZ: -0.05, colR: 1.45, mapCol: '#d92038', r: 2.0, auto: null
    },
    {
      id: 'sedanSports', type: 'car', kind: 'sedanSports', tripo: 'car_sports',
      x: 30.8, y: ROAD_Y, z: 15.6, yaw: -Math.PI * 0.5,
      spawn: { x: 30.8, y: ROAD_Y, z: 15.6, yaw: -Math.PI * 0.5 },
      maxSpeed: 18.5, seatY: 0.96, seatZ: -0.05, colR: 1.5, mapCol: '#2563eb', r: 2.2, auto: null
    },
    {
      id: 'kart', type: 'car', kind: 'kart', tripo: 'car_kart',
      x: 8.2, y: PLAZA_Y, z: 5.4, yaw: -Math.PI * 0.65,
      spawn: { x: 8.2, y: PLAZA_Y, z: 5.4, yaw: -Math.PI * 0.65 },
      maxSpeed: 16.0, seatY: 0.48, seatZ: -0.15, colR: 1.2, mapCol: '#f59e0b', r: 1.6, auto: null
    },
    // 3 autonomous boardable traffic vehicles looping smoothly around the ring road
    {
      id: 'bus', type: 'bus', kind: 'bus', tripo: 'bus_city',
      x: -4, y: ROAD_Y, z: RING_MIN_Z, yaw: Math.PI * 0.5,
      maxSpeed: 13.0, seatY: 2.25, seatZ: 0.5, colR: 2.0, mapCol: '#dc2626', r: 3.1,
      auto: { s: 12, speed: 6.2, lane: 1.15, dir: 1 }
    },
    {
      id: 'taxi', type: 'car', kind: 'taxi', tripo: 'car_hatchback', tintHex: 0xf5b81d, tintStrength: 0.68, taxiCap: true,
      x: 16.5, y: ROAD_Y, z: 2, yaw: 0,
      maxSpeed: 15.5, seatY: 1.02, seatZ: -0.05, colR: 1.45, mapCol: '#facc15', r: 2.0,
      auto: { s: 48, speed: 7.6, lane: -1.15, dir: -1 }
    },
    {
      id: 'sedan', type: 'car', kind: 'sedan', tripo: 'car_hatchback', tintHex: 0x4a7fa8, tintStrength: 0.64,
      x: -16.5, y: ROAD_Y, z: -2, yaw: Math.PI,
      maxSpeed: 16.0, seatY: 1.02, seatZ: -0.05, colR: 1.45, mapCol: '#60a5fa', r: 2.0,
      auto: { s: 90, speed: 7.0, lane: 1.15, dir: 1 }
    }
  ];

  const list = specs.map((sp) => {
    let mesh = cloneTripoAsset(sp.tripo, {
      tintHex: sp.tintHex,
      tintStrength: sp.tintStrength
    });
    if (mesh && sp.taxiCap) mesh.add(buildTaxiCap());
    if (!mesh) mesh = buildCarMesh(sp.kind);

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
      // Gently pause traffic if player is standing right in front of vehicle
      let blocked = false;
      if (playerPos) {
        const dx = playerPos.x - v.x;
        const dz = playerPos.z - v.z;
        const dist = Math.hypot(dx, dz);
        if (dist < (v.type === 'bus' ? 5.8 : 4.2)) {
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
