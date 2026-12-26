import { buildCarMesh, buildTramMesh } from './models.js';
import { bridgeHeight, ROAD_Y, PLAZA_Y } from './world.js';

// Cohesive stylized land-only vehicles & modern Warsaw Tram (ZERO boats, ZERO mixed GLBs!)
export function createVehicles(scene) {
  const specs = [
    // Parked hero vehicles ready to drive with E key on the central plaza!
    { id: 'hatchback',   type: 'car', kind: 'hatchback',   x: 7.6,   y: PLAZA_Y, z: 20.4, yaw: -Math.PI * 0.68, maxSpeed: 18.5, seatY: 1.48, seatZ: -0.1, colR: 1.5, mapCol: '#d92038', r: 2.0, auto: null },
    { id: 'sedanSports', type: 'car', kind: 'sedanSports', x: 16.0,  y: PLAZA_Y, z: 23.2, yaw: -Math.PI * 0.55, maxSpeed: 21.0, seatY: 1.38, seatZ: -0.1, colR: 1.55, mapCol: '#2563eb', r: 2.2, auto: null },
    { id: 'kart',        type: 'car', kind: 'kart',        x: -7.8,  y: PLAZA_Y, z: 24.4, yaw:  Math.PI * 0.62, maxSpeed: 19.5, seatY: 0.54, seatZ: -0.2, colR: 1.25, mapCol: '#ef4444', r: 1.7, auto: null },
    // Autonomous boardable traffic across the paved Warsaw boulevard network
    { id: 'taxi',        type: 'car', kind: 'taxi',        x: 32.0,  y: ROAD_Y,  z: 34.0, yaw: -Math.PI * 0.5, maxSpeed: 18.0, seatY: 1.52, seatZ: -0.1, colR: 1.5, mapCol: '#f5b81d', r: 2.2, auto: 'taxi' },
    { id: 'bus',         type: 'bus', kind: 'bus',         x: -24.0, y: ROAD_Y,  z: 38.0, yaw:  Math.PI * 0.5, maxSpeed: 14.0, seatY: 2.86, seatZ: 0.6,  colR: 2.1, mapCol: '#eab308', r: 3.2, auto: 'bus' },
    { id: 'sedan',       type: 'car', kind: 'sedan',       x: -44.0, y: ROAD_Y,  z: -15.3, yaw: Math.PI * 0.5, maxSpeed: 18.0, seatY: 1.48, seatZ: -0.1, colR: 1.5, mapCol: '#4a7fa8', r: 2.2, auto: 'sedan' },
    { id: 'suv',         type: 'car', kind: 'suv',         x: -18.2, y: ROAD_Y,  z: 18.0, yaw: 0,               maxSpeed: 18.5, seatY: 1.78, seatZ: -0.1, colR: 1.6, mapCol: '#3f6e78', r: 2.3, auto: 'suv' },
    { id: 'northSedan',  type: 'car', kind: 'sedanSports', x: 18.0,  y: ROAD_Y,  z: -44.3, yaw: -Math.PI * 0.5, maxSpeed: 19.5, seatY: 1.38, seatZ: -0.1, colR: 1.55, mapCol: '#2563eb', r: 2.2, auto: 'north' }
  ];

  const list = specs.map((sp) => {
    const mesh = buildCarMesh(sp.kind);
    mesh.position.set(sp.x, sp.y, sp.z);
    mesh.rotation.y = sp.yaw;
    scene.add(mesh);
    return { ...sp, mesh, speed: 0, pitch: 0, dir: 1 };
  });

  // Rideable articulated Warsaw Tram on East Arch Bridge rails
  const tramMesh = buildTramMesh();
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
    seatY: 2.86,
    seatZ: 1.6,
    auto: true
  };
  tramMesh.position.set(tram.x, tram.y, tram.z);
  scene.add(tramMesh);

  function update(dt, riding) {
    for (const v of list) {
      if (v === riding || !v.auto) continue;
      if (v.auto === 'bus') {
        v.x += 6.8 * dt;
        if (v.x > 68) v.x = -68;
        v.z = 38.0; v.yaw = Math.PI * 0.5; v.y = ROAD_Y; v.pitch = 0;
      } else if (v.auto === 'taxi') {
        v.x -= 9.0 * dt;
        if (v.x < -68) v.x = 68;
        v.z = 34.0; v.yaw = -Math.PI * 0.5; v.y = ROAD_Y; v.pitch = 0;
      } else if (v.auto === 'sedan') {
        v.x += 8.2 * dt;
        if (v.x > 68) v.x = -68;
        v.z = -15.3; v.yaw = Math.PI * 0.5; v.y = ROAD_Y; v.pitch = 0;
      } else if (v.auto === 'north') {
        v.x -= 8.8 * dt;
        if (v.x < -68) v.x = 68;
        v.z = -44.3; v.yaw = -Math.PI * 0.5; v.y = ROAD_Y; v.pitch = 0;
      } else if (v.auto === 'suv') {
        v.z += v.dir * 7.2 * dt;
        if (v.z > 31) { v.z = 31; v.dir = -1; }
        if (v.z < -40) { v.z = -40; v.dir = 1; }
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
