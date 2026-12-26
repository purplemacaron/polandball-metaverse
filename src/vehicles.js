import { instantiateModel } from './assets.js';
import { bridgeHeight, ROAD_Y, PLAZA_Y } from './world.js';

// Land-only vehicles & Warsaw Modern Tram (ZERO boats!)
export function createVehicles(scene) {
  const specs = [
    // Parked hero vehicles ready to drive on the central plaza!
    { id: 'hatchback',    type: 'car', model: 'car-hatchback',    targetLength: 3.9, x: 7.4,   y: PLAZA_Y, z: 19.6, yaw: -Math.PI * 0.68, maxSpeed: 18.5, seatY: 1.48, seatZ: -0.1, colR: 1.5, mapCol: '#e1123f', r: 2.0, auto: null },
    { id: 'sedanSports',  type: 'car', model: 'car-sedan-sports', targetLength: 4.1, x: 15.8,  y: PLAZA_Y, z: 22.8, yaw: -Math.PI * 0.55, maxSpeed: 21.0, seatY: 1.55, seatZ: -0.1, colR: 1.55, mapCol: '#2563eb', r: 2.2, auto: null },
    { id: 'kart',         type: 'car', model: 'car-kart',         targetLength: 3.1, x: -7.6,  y: PLAZA_Y, z: 24.4, yaw:  Math.PI * 0.62, maxSpeed: 19.5, seatY: 0.72, seatZ: -0.2, colR: 1.25, mapCol: '#f97316', r: 1.7, auto: null },
    // Autonomous boardable road traffic
    { id: 'taxi',         type: 'car', model: 'car-taxi',         targetLength: 3.9, x: 32.0,  y: ROAD_Y,  z: 34.0, yaw: -Math.PI * 0.5, maxSpeed: 18.0, seatY: 1.82, seatZ: -0.1, colR: 1.5, mapCol: '#facc15', r: 2.2, auto: 'taxi' },
    { id: 'bus',          type: 'bus', model: 'bus-city',         targetLength: 6.4, x: -24.0, y: ROAD_Y,  z: 38.0, yaw:  Math.PI * 0.5, maxSpeed: 14.0, seatY: 3.10, seatZ: 0.6,  colR: 2.1, mapCol: '#eab308', r: 3.2, auto: 'bus' },
    { id: 'sedan',        type: 'car', model: 'car-sedan',        targetLength: 3.9, x: -44.0, y: ROAD_Y,  z: -15.3, yaw: Math.PI * 0.5, maxSpeed: 18.0, seatY: 1.72, seatZ: -0.1, colR: 1.5, mapCol: '#3b82f6', r: 2.2, auto: 'sedan' },
    { id: 'suv',          type: 'car', model: 'car-suv',          targetLength: 4.1, x: -18.0, y: ROAD_Y,  z: 18.0, yaw: 0,               maxSpeed: 18.5, seatY: 1.78, seatZ: -0.1, colR: 1.6, mapCol: '#64748b', r: 2.3, auto: 'suv' }
  ];

  const list = specs.map((sp) => {
    const mesh = instantiateModel(sp.model, { targetLength: sp.targetLength, alignZ: true, clearcoat: true });
    mesh.position.set(sp.x, sp.y, sp.z);
    mesh.rotation.y = sp.yaw;
    scene.add(mesh);
    return { ...sp, mesh, speed: 0, pitch: 0 };
  });

  // Rideable Warsaw Modern Tram on East Arch Bridge rails
  const tramMesh = instantiateModel('tram-modern', { targetLength: 8.6, alignZ: true, clearcoat: true });
  const tram = {
    id: 'tram',
    type: 'tram',
    mesh: tramMesh,
    x: 19.6,
    y: bridgeHeight(18, 64),
    z: 64.0,
    yaw: 0,
    pitch: 0,
    speed: 0,
    dir: 1,
    seatY: 2.45,
    seatZ: 1.6,
    auto: true
  };
  tramMesh.position.set(tram.x, tram.y, tram.z);
  scene.add(tramMesh);

  function update(dt, riding, worldData) {
    for (const v of list) {
      if (v === riding || !v.auto) continue;
      if (v.auto === 'bus') {
        v.x += 6.8 * dt;
        if (v.x > 66) v.x = -66;
        v.z = 38.0; v.yaw = Math.PI * 0.5; v.y = ROAD_Y; v.pitch = 0;
      } else if (v.auto === 'taxi') {
        v.x -= 9.2 * dt;
        if (v.x < -66) v.x = 66;
        v.z = 34.0; v.yaw = -Math.PI * 0.5; v.y = ROAD_Y; v.pitch = 0;
      } else if (v.auto === 'sedan') {
        v.x += 8.0 * dt;
        if (v.x > 16) v.x = -68;
        v.z = -15.3; v.yaw = Math.PI * 0.5; v.y = ROAD_Y; v.pitch = 0;
      } else if (v.auto === 'suv') {
        if (v.dir === undefined) v.dir = 1;
        v.z += v.dir * 7.2 * dt;
        if (v.z > 31) { v.z = 31; v.dir = -1; }
        if (v.z < -12) { v.z = -12; v.dir = 1; }
        v.x = v.dir > 0 ? -18.2 : -21.8;
        v.yaw = v.dir > 0 ? 0 : Math.PI;
        v.y = ROAD_Y;
        v.pitch = 0;
      }
      v.mesh.position.set(v.x, v.y, v.z);
      v.mesh.rotation.set(v.pitch, v.yaw, 0, 'YXZ');
    }

    if (riding !== tram && tram.auto) {
      tram.z += tram.dir * 6.5 * dt;
      if (tram.z > 84) { tram.z = 84; tram.dir = -1; }
      if (tram.z < 46) { tram.z = 46; tram.dir = 1; }
    }
    tram.y = bridgeHeight(18, tram.z);
    const tf = bridgeHeight(18, tram.z + 1.0);
    const tb = bridgeHeight(18, tram.z - 1.0);
    tram.pitch = -Math.atan2(tf - tb, 2.0);
    tram.mesh.position.set(tram.x, tram.y, tram.z);
    tram.mesh.rotation.set(tram.pitch, tram.yaw, 0, 'YXZ');
  }

  function syncRidingMesh(riding) {
    if (!riding) return;
    riding.mesh.position.set(riding.x, riding.y, riding.z);
    riding.mesh.rotation.set(riding.pitch || 0, riding.yaw, 0, 'YXZ');
  }

  return { list, tram, update, syncRidingMesh };
}
