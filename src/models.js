import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  getWoodTex,
  getStoneTex,
  getStoneBumpTex,
  getRoofTileTex,
  getRoofBumpTex,
  getBarkTex,
  getFoliageTex,
  getWaterTex
} from './textures.js';

// Shared cohesive textured stylized game-art materials
const matRubber = new THREE.MeshStandardMaterial({ color: 0x252830, roughness: 0.88, metalness: 0.05 });
const matRim = new THREE.MeshStandardMaterial({ color: 0xdce2eb, roughness: 0.25, metalness: 0.82 });
const matChrome = new THREE.MeshStandardMaterial({ color: 0xeef2f7, roughness: 0.16, metalness: 0.92 });
const matDarkMetal = new THREE.MeshStandardMaterial({ color: 0x2c323d, roughness: 0.44, metalness: 0.65 });
const matCarGlass = new THREE.MeshPhysicalMaterial({
  color: 0x3a6a92,
  roughness: 0.08,
  metalness: 0.18,
  clearcoat: 0.95,
  clearcoatRoughness: 0.06,
  envMapIntensity: 1.25
});
const matHeadlight = new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xffe8a3, emissiveIntensity: 1.35, roughness: 0.2 });
const matTaillight = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.15, roughness: 0.25 });
const matPlate = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.45 });
const matOak = new THREE.MeshStandardMaterial({ map: getWoodTex('oak', 1, 1), roughness: 0.70, metalness: 0.02 });
const matDarkOak = new THREE.MeshStandardMaterial({ map: getWoodTex('dark', 1, 1), roughness: 0.64, metalness: 0.04 });
const matStone = new THREE.MeshStandardMaterial({
  map: getStoneTex('ashlar', 2, 2),
  bumpMap: getStoneBumpTex('ashlar', 2, 2),
  bumpScale: 0.08,
  roughness: 0.82,
  metalness: 0.02
});
const matStoneTrim = new THREE.MeshStandardMaterial({
  map: getStoneTex('sidewalk', 2, 2),
  bumpMap: getStoneBumpTex('plaza', 2, 2),
  bumpScale: 0.06,
  color: 0xece3d3,
  roughness: 0.76
});
const matBrass = new THREE.MeshStandardMaterial({ color: 0xe2b44c, roughness: 0.24, metalness: 0.86 });

function setShadow(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

function buildWheel(r = 0.36, w = 0.24) {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 20), matRubber);
  tire.rotation.z = Math.PI * 0.5;
  g.add(tire);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.62, w + 0.02, 16), matRim);
  rim.rotation.z = Math.PI * 0.5;
  g.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.22, r * 0.22, w + 0.04, 12), matDarkMetal);
  hub.rotation.z = Math.PI * 0.5;
  g.add(hub);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, r * 0.54, 0.045), matDarkMetal);
    sp.position.set(0, Math.cos(a) * r * 0.28, Math.sin(a) * r * 0.28);
    sp.rotation.x = a;
    g.add(sp);
  }
  return g;
}

function makeCarPaint(hex) {
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    roughness: 0.24,
    metalness: 0.16,
    clearcoat: 0.88,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.95
  });
}

function buildBeveledExtrude(points, width, bevel = 0.08, mat) {
  const sh = new THREE.Shape();
  sh.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) sh.lineTo(points[i][0], points[i][1]);
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3
  });
  // Center along Z, then rotate so profile (x=length, y=height) maps to +Z forward!
  geo.translate(0, 0, -width * 0.5);
  geo.rotateY(-Math.PI * 0.5);
  return new THREE.Mesh(geo, mat);
}

/**
 * Stylized cohesive game-art vehicles facing +Z, grounded cleanly at y = 0.
 */
export function buildCarMesh(kind = 'hatchback') {
  const root = new THREE.Group();
  root.name = `veh_${kind}`;

  if (kind === 'kart') {
    const redMat = makeCarPaint(0xd92638);
    const whiteMat = makeCarPaint(0xf6f6f2);
    // Low chassis tub
    const tub = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.22, 2.38, 3, 0.08), matDarkMetal);
    tub.position.set(0, 0.26, 0);
    root.add(tub);
    // Nose cone (sloped racing fairing)
    const nose = buildBeveledExtrude(
      [[-0.35, 0.18], [0.85, 0.16], [1.45, 0.20], [1.38, 0.42], [0.55, 0.62], [-0.35, 0.52]],
      0.72, 0.07, redMat
    );
    nose.position.set(0, 0.05, 0);
    root.add(nose);
    // White racing stripe on nose
    const stripe = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.08, 0.96, 2, 0.02), whiteMat);
    stripe.position.set(0, 0.56, 0.88);
    stripe.rotation.x = 0.22;
    root.add(stripe);
    // Side pods
    for (const s of [-1, 1]) {
      const pod = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.28, 1.32, 3, 0.07), whiteMat);
      pod.position.set(s * 0.68, 0.34, -0.05);
      root.add(pod);
      const trim = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.10, 0.95, 2, 0.03), redMat);
      trim.position.set(s * 0.68, 0.34, -0.05);
      root.add(trim);
    }
    // Front bumper bar & rear bumper bar
    const fBump = new THREE.Mesh(new RoundedBoxGeometry(1.62, 0.14, 0.22, 3, 0.06), whiteMat);
    fBump.position.set(0, 0.22, 1.34);
    root.add(fBump);
    const rBump = new THREE.Mesh(new RoundedBoxGeometry(1.66, 0.16, 0.20, 3, 0.06), matDarkMetal);
    rBump.position.set(0, 0.24, -1.28);
    root.add(rBump);
    // Bucket seat (NO driver mesh — Polandball sits cleanly inside!)
    const seatBase = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.12, 0.72, 2, 0.04), matRubber);
    seatBase.position.set(0, 0.40, -0.22);
    root.add(seatBase);
    const seatBack = new THREE.Mesh(new RoundedBoxGeometry(0.82, 0.48, 0.14, 2, 0.05), matRubber);
    seatBack.position.set(0, 0.64, -0.58);
    seatBack.rotation.x = -0.22;
    root.add(seatBack);
    // Steering column + wheel
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.56, 8), matDarkMetal);
    col.position.set(0, 0.62, 0.52);
    col.rotation.x = 0.78;
    root.add(col);
    const sw = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 8, 18), matRubber);
    sw.position.set(0, 0.80, 0.30);
    sw.rotation.x = -0.68;
    root.add(sw);
    // Rear engine block & dual exhausts
    const eng = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.36, 0.46, 2, 0.05), matChrome);
    eng.position.set(0, 0.46, -0.96);
    root.add(eng);
    for (const s of [-1, 1]) {
      const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 10), matDarkMetal);
      ex.rotation.x = Math.PI * 0.5 - 0.15;
      ex.position.set(s * 0.38, 0.50, -1.16);
      root.add(ex);
    }
    // Headlights
    for (const s of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), matHeadlight);
      hl.position.set(s * 0.34, 0.42, 1.32);
      root.add(hl);
    }
    // Chunky slick kart wheels
    for (const [wx, wz, wr, ww] of [[-0.82, 0.88, 0.27, 0.26], [0.82, 0.88, 0.27, 0.26], [-0.88, -0.84, 0.31, 0.32], [0.88, -0.84, 0.31, 0.32]]) {
      const w = buildWheel(wr, ww);
      w.position.set(wx, wr, wz);
      root.add(w);
    }
    return setShadow(root);
  }

  if (kind === 'bus') {
    const cream = makeCarPaint(0xf5f0e4);
    const red = makeCarPaint(0xd42636);
    const body = new THREE.Mesh(new RoundedBoxGeometry(2.42, 2.38, 6.84, 4, 0.20), cream);
    body.position.set(0, 1.56, 0);
    root.add(body);
    const band = new THREE.Mesh(new RoundedBoxGeometry(2.46, 0.72, 6.88, 2, 0.06), red);
    band.position.set(0, 0.86, 0);
    root.add(band);
    // Panoramic tinted windows
    const sideWin = new THREE.Mesh(new RoundedBoxGeometry(2.45, 0.94, 5.95, 2, 0.08), matCarGlass);
    sideWin.position.set(0, 1.92, -0.05);
    root.add(sideWin);
    const frontWin = new THREE.Mesh(new RoundedBoxGeometry(2.16, 1.18, 0.12, 2, 0.04), matCarGlass);
    frontWin.position.set(0, 1.82, 3.39);
    root.add(frontWin);
    const rearWin = new THREE.Mesh(new RoundedBoxGeometry(2.06, 0.92, 0.12, 2, 0.04), matCarGlass);
    rearWin.position.set(0, 1.94, -3.39);
    root.add(rearWin);
    // Roof AC pods
    for (const az of [-1.45, 1.35]) {
      const ac = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.22, 1.25, 2, 0.07), matPlate);
      ac.position.set(0, 2.82, az);
      root.add(ac);
    }
    // Lights & bumpers
    const bump = new THREE.Mesh(new RoundedBoxGeometry(2.48, 0.24, 0.22, 2, 0.06), matDarkMetal);
    bump.position.set(0, 0.46, 3.38);
    root.add(bump);
    const rBump = bump.clone();
    rBump.position.z = -3.38;
    root.add(rBump);
    for (const s of [-1, 1]) {
      const hl = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.16, 0.08, 2, 0.02), matHeadlight);
      hl.position.set(s * 0.84, 0.74, 3.42);
      root.add(hl);
      const tl = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.22, 0.08, 2, 0.02), matTaillight);
      tl.position.set(s * 0.90, 0.80, -3.42);
      root.add(tl);
    }
    for (const [wx, wz] of [[-1.14, 2.18], [1.14, 2.18], [-1.14, -1.98], [1.14, -1.98]]) {
      const w = buildWheel(0.46, 0.30);
      w.position.set(wx, 0.46, wz);
      root.add(w);
    }
    return setShadow(root);
  }

  // Stylized Passenger Cars (open-top cabriolet/roadster for drivable hero cars so Polandball sits cleanly inside!)
  const configs = {
    hatchback:   { color: 0xd92638, openTop: true, stripe: 0xfaf8f4, len: 3.86, wid: 1.94, bodyH: 0.72, wheelR: 0.36, wb: 1.24 },
    sedanSports: { color: 0x2563eb, openTop: true, stripe: 0xfaf8f4, len: 4.24, wid: 2.02, bodyH: 0.64, wheelR: 0.37, wb: 1.36 },
    taxi:        { color: 0xebb126, openTop: false, len: 3.92, wid: 1.82, bodyH: 0.68, wheelR: 0.35, wb: 1.26, cabinPts: [[-1.36, 0.88], [-0.94, 1.48], [0.34, 1.48], [0.98, 0.90]] },
    sedan:       { color: 0x45759c, openTop: false, len: 3.90, wid: 1.80, bodyH: 0.66, wheelR: 0.35, wb: 1.26, cabinPts: [[-1.34, 0.86], [-0.92, 1.44], [0.32, 1.44], [0.96, 0.88]] }
  };
  const cfg = configs[kind] || configs.hatchback;
  const paint = makeCarPaint(cfg.color);

  const fz = cfg.len * 0.5;
  const hy = cfg.wheelR + cfg.bodyH * 0.44;

  if (cfg.openTop) {
    // Sculpted open-top roadster / cabriolet body (front hood + rear deck + side doors + recessed interior cockpit!)
    const floorPan = new THREE.Mesh(new RoundedBoxGeometry(cfg.wid - 0.16, 0.24, cfg.len - 0.14, 3, 0.08), matDarkMetal);
    floorPan.position.set(0, cfg.wheelR + 0.08, 0);
    root.add(floorPan);

    // Front hood
    const hood = new THREE.Mesh(new RoundedBoxGeometry(cfg.wid, cfg.bodyH, cfg.len * 0.34, 4, 0.14), paint);
    hood.position.set(0, cfg.wheelR + cfg.bodyH * 0.46, fz - cfg.len * 0.17);
    root.add(hood);

    // Rear trunk deck
    const trunk = new THREE.Mesh(new RoundedBoxGeometry(cfg.wid, cfg.bodyH, cfg.len * 0.28, 4, 0.14), paint);
    trunk.position.set(0, cfg.wheelR + cfg.bodyH * 0.46, -fz + cfg.len * 0.14);
    root.add(trunk);

    // Sculpted side doors enclosing cockpit cleanly
    for (const s of [-1, 1]) {
      const door = new THREE.Mesh(new RoundedBoxGeometry(0.24, cfg.bodyH * 0.94, cfg.len * 0.48, 3, 0.08), paint);
      door.position.set(s * (cfg.wid * 0.5 - 0.12), cfg.wheelR + cfg.bodyH * 0.44, -0.06);
      root.add(door);
      const mir = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.11, 0.14, 2, 0.03), paint);
      mir.position.set(s * (cfg.wid * 0.52), cfg.wheelR + cfg.bodyH + 0.06, 0.58);
      root.add(mir);
    }

    // Center racing stripe on hood & trunk
    if (cfg.stripe) {
      const stripeMat = makeCarPaint(cfg.stripe);
      const hStripe = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.03, cfg.len * 0.31, 2, 0.01), stripeMat);
      hStripe.position.set(0, cfg.wheelR + cfg.bodyH - 0.02, fz - cfg.len * 0.17);
      root.add(hStripe);
      const tStripe = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.03, cfg.len * 0.25, 2, 0.01), stripeMat);
      tStripe.position.set(0, cfg.wheelR + cfg.bodyH - 0.02, -fz + cfg.len * 0.14);
      root.add(tStripe);
    }

    // Crisp sloped glass windshield with chrome surround frame
    const wsGroup = new THREE.Group();
    wsGroup.position.set(0, cfg.wheelR + cfg.bodyH + 0.24, 0.62);
    wsGroup.rotation.x = -0.44;
    const wsGlass = new THREE.Mesh(new RoundedBoxGeometry(cfg.wid * 0.80, 0.56, 0.05, 2, 0.02), matCarGlass);
    wsGroup.add(wsGlass);
    const wsTop = new THREE.Mesh(new RoundedBoxGeometry(cfg.wid * 0.84, 0.06, 0.07, 2, 0.02), matChrome);
    wsTop.position.y = 0.29;
    wsGroup.add(wsTop);
    for (const s of [-1, 1]) {
      const pillar = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.60, 0.07, 2, 0.02), matChrome);
      pillar.position.x = s * (cfg.wid * 0.41);
      wsGroup.add(pillar);
    }
    root.add(wsGroup);

    // Dashboard, steering wheel & leather bench seat
    const dash = new THREE.Mesh(new RoundedBoxGeometry(cfg.wid - 0.44, 0.22, 0.34, 2, 0.05), matRubber);
    dash.position.set(0, cfg.wheelR + cfg.bodyH - 0.06, 0.54);
    root.add(dash);
    const sw = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 18), matRubber);
    sw.position.set(0, cfg.wheelR + cfg.bodyH + 0.04, 0.30);
    sw.rotation.x = -0.58;
    root.add(sw);
    const seatBase = new THREE.Mesh(new RoundedBoxGeometry(cfg.wid - 0.52, 0.18, 0.86, 2, 0.06), matDarkOak);
    seatBase.position.set(0, cfg.wheelR + 0.22, -0.22);
    root.add(seatBase);
    const seatBack = new THREE.Mesh(new RoundedBoxGeometry(cfg.wid - 0.52, 0.56, 0.18, 2, 0.06), matDarkOak);
    seatBack.position.set(0, cfg.wheelR + 0.56, -0.66);
    seatBack.rotation.x = -0.18;
    root.add(seatBack);

    // Rear spoiler on sports roadster
    if (kind === 'sedanSports') {
      const sp = new THREE.Mesh(new RoundedBoxGeometry(cfg.wid * 0.84, 0.08, 0.28, 2, 0.03), matDarkMetal);
      sp.position.set(0, cfg.wheelR + cfg.bodyH + 0.18, -fz + 0.24);
      root.add(sp);
      for (const s of [-0.52, 0.52]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.20, 0.18), matDarkMetal);
        leg.position.set(s, cfg.wheelR + cfg.bodyH + 0.06, -fz + 0.24);
        root.add(leg);
      }
    }
  } else {
    // Closed cabin for autonomous city taxi & sedan
    const lower = new THREE.Mesh(new RoundedBoxGeometry(cfg.wid, cfg.bodyH, cfg.len, 4, 0.16), paint);
    lower.position.set(0, cfg.wheelR + cfg.bodyH * 0.42, 0);
    root.add(lower);
    const cabin = buildBeveledExtrude(cfg.cabinPts, cfg.wid * 0.78, 0.08, paint);
    root.add(cabin);
    const [p0, p1, p2, p3] = cfg.cabinPts;
    const sidePts = [
      [p0[0] + 0.14, p0[1] + 0.08],
      [p1[0] + 0.14, p1[1] - 0.10],
      [p2[0] - 0.12, p2[1] - 0.10],
      [p3[0] - 0.18, p3[1] + 0.08]
    ];
    root.add(buildBeveledExtrude(sidePts, cfg.wid * 0.85, 0.03, matCarGlass));
    const fWinMidX = (p2[0] + p3[0]) * 0.5, fWinMidY = (p2[1] + p3[1]) * 0.5;
    const fWinLen = Math.hypot(p3[0] - p2[0], p3[1] - p2[1]);
    const fWinAng = Math.atan2(p2[1] - p3[1], p3[0] - p2[0]);
    const fWin = new THREE.Mesh(new RoundedBoxGeometry(cfg.wid * 0.74, fWinLen * 0.84, 0.08, 2, 0.02), matCarGlass);
    fWin.position.set(0, fWinMidY + 0.02, fWinMidX + 0.06);
    fWin.rotation.x = -(Math.PI * 0.5 - fWinAng);
    root.add(fWin);
    const rWinMidX = (p0[0] + p1[0]) * 0.5, rWinMidY = (p0[1] + p1[1]) * 0.5;
    const rWinLen = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const rWinAng = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
    const rWin = new THREE.Mesh(new RoundedBoxGeometry(cfg.wid * 0.72, rWinLen * 0.84, 0.08, 2, 0.02), matCarGlass);
    rWin.position.set(0, rWinMidY + 0.02, rWinMidX - 0.06);
    rWin.rotation.x = Math.PI * 0.5 - rWinAng;
    root.add(rWin);
    if (kind === 'taxi') {
      const taxiSign = new THREE.Mesh(
        new RoundedBoxGeometry(0.68, 0.20, 0.28, 2, 0.05),
        new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xfacc15, emissiveIntensity: 0.9, roughness: 0.25 })
      );
      taxiSign.position.set(0, cfg.cabinPts[1][1] + 0.18, -0.15);
      root.add(taxiSign);
    }
  }

  // Lower rocker skirt, bumpers, grille, headlights & taillights
  const skirt = new THREE.Mesh(new RoundedBoxGeometry(cfg.wid + 0.04, 0.16, cfg.len - 0.10, 2, 0.05), matDarkMetal);
  skirt.position.set(0, cfg.wheelR + 0.04, 0);
  root.add(skirt);

  const grille = new THREE.Mesh(new RoundedBoxGeometry(cfg.wid * 0.44, 0.18, 0.08, 2, 0.03), matDarkMetal);
  grille.position.set(0, hy - 0.06, fz - 0.01);
  root.add(grille);
  const fPlate = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.12, 0.04, 1, 0.01), matPlate);
  fPlate.position.set(0, cfg.wheelR + 0.09, fz + 0.02);
  root.add(fPlate);
  const rPlate = fPlate.clone();
  rPlate.position.z = -fz - 0.02;
  root.add(rPlate);

  for (const s of [-1, 1]) {
    const hl = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.14, 0.08, 2, 0.03), matHeadlight);
    hl.position.set(s * (cfg.wid * 0.34), hy + 0.02, fz - 0.02);
    root.add(hl);
    const tl = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.14, 0.08, 2, 0.03), matTaillight);
    tl.position.set(s * (cfg.wid * 0.34), hy + 0.04, -fz + 0.02);
    root.add(tl);
  }

  // Four alloy wheels
  for (const [wx, wz] of [[-cfg.wid * 0.48, cfg.wb], [cfg.wid * 0.48, cfg.wb], [-cfg.wid * 0.48, -cfg.wb], [cfg.wid * 0.48, -cfg.wb]]) {
    const w = buildWheel(cfg.wheelR, 0.24);
    w.position.set(wx, cfg.wheelR, wz);
    root.add(w);
  }

  return setShadow(root);
}

/**
 * Modern articulated Warsaw Tram (Pesa Swing inspired, yellow + crimson + pantograph).
 */
export function buildTramMesh() {
  const root = new THREE.Group();
  root.name = 'veh_tram';
  const yellow = makeCarPaint(0xf5b81d);
  const red = makeCarPaint(0xcf1b32);

  for (const segZ of [-2.45, 2.45]) {
    const car = new THREE.Mesh(new RoundedBoxGeometry(2.26, 2.45, 4.18, 4, 0.18), yellow);
    car.position.set(0, 1.62, segZ);
    root.add(car);
    const band = new THREE.Mesh(new RoundedBoxGeometry(2.30, 0.52, 4.20, 2, 0.04), red);
    band.position.set(0, 0.94, segZ);
    root.add(band);
    const glass = new THREE.Mesh(new RoundedBoxGeometry(2.29, 1.05, 3.65, 2, 0.08), matCarGlass);
    glass.position.set(0, 1.86, segZ);
    root.add(glass);
  }
  // Articulated bellows joint
  const joint = new THREE.Mesh(new RoundedBoxGeometry(2.04, 2.34, 1.08, 2, 0.06), matRubber);
  joint.position.set(0, 1.60, 0);
  root.add(joint);

  // Windshields & glowing LED headlamps both ends
  for (const s of [-1, 1]) {
    const ws = new THREE.Mesh(new RoundedBoxGeometry(1.94, 1.24, 0.12, 2, 0.04), matCarGlass);
    ws.position.set(0, 1.84, s * 4.52);
    root.add(ws);
    for (const hs of [-1, 1]) {
      const hl = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.14, 0.08, 2, 0.02), matHeadlight);
      hl.position.set(hs * 0.72, 0.80, s * 4.54);
      root.add(hl);
    }
  }
  // Roof pantograph
  const pBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 1.2), matDarkMetal);
  pBase.position.set(0, 2.90, 0);
  root.add(pBase);
  const pArm1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.08), matDarkMetal);
  pArm1.position.set(0, 3.30, 0.25);
  pArm1.rotation.x = 0.55;
  root.add(pArm1);
  const pBar = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.07, 0.09), matChrome);
  pBar.position.set(0, 3.68, 0.0);
  root.add(pBar);

  // Rail bogie wheels
  for (const wz of [-3.3, -1.6, 1.6, 3.3]) {
    for (const s of [-1, 1]) {
      const rw = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 14), matDarkMetal);
      rw.rotation.z = Math.PI * 0.5;
      rw.position.set(s * 0.76, 0.32, wz);
      root.add(rw);
    }
  }
  return setShadow(root);
}

/**
 * Lush textured stylized game-art trees (painterly bark + layered foliage textures, ZERO plastic cones!).
 */
const barkTex = getBarkTex(2, 3);
const oakLeafTex = getFoliageTex('oak');
const pineLeafTex = getFoliageTex('pine');
const hedgeLeafTex = getFoliageTex('hedge');

const sharedBarkMat = new THREE.MeshStandardMaterial({
  map: barkTex,
  roughness: 0.90
});
const oakFoliageMats = [
  new THREE.MeshStandardMaterial({ map: oakLeafTex, color: 0xdcf4d4, roughness: 0.80 }),
  new THREE.MeshStandardMaterial({ map: oakLeafTex, color: 0xeafae0, roughness: 0.78 }),
  new THREE.MeshStandardMaterial({ map: oakLeafTex, color: 0xf4ffe6, roughness: 0.75 }),
  new THREE.MeshStandardMaterial({ map: oakLeafTex, color: 0xfffce0, roughness: 0.72 })
];
const pineFoliageMats = [
  new THREE.MeshStandardMaterial({ map: pineLeafTex, color: 0xcbe8d6, roughness: 0.84 }),
  new THREE.MeshStandardMaterial({ map: pineLeafTex, color: 0xdcf2e4, roughness: 0.82 }),
  new THREE.MeshStandardMaterial({ map: pineLeafTex, color: 0xeaf8ef, roughness: 0.78 }),
  new THREE.MeshStandardMaterial({ map: pineLeafTex, color: 0xf4fff7, roughness: 0.75 })
];
const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94, metalness: 0.0 });
const hedgeMat = new THREE.MeshStandardMaterial({
  map: hedgeLeafTex,
  roughness: 0.85
});

export function buildStylizedTree(kind = 'oak', seed = 0, castShadow = true) {
  const g = new THREE.Group();

  if (kind === 'pine') {
    // Mobile-friendly organic Alpine spruce with painterly evergreen foliage texture (ZERO rigid Roblox cones!)
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.42, 2.8, 8), sharedBarkMat);
    trunk.position.y = 1.4;
    g.add(trunk);
    const tiers = [
      { y: 2.6,  ringR: 0.92, puffR: 1.05, count: 4, ci: 0 },
      { y: 4.1,  ringR: 0.64, puffR: 0.88, count: 3, ci: 1 },
      { y: 5.5,  ringR: 0.0,  puffR: 0.82, count: 1, ci: 2 },
      { y: 6.45, ringR: 0.0,  puffR: 0.56, count: 1, ci: 3 }
    ];
    tiers.forEach((t, ti) => {
      if (t.count === 1) {
        const top = new THREE.Mesh(new THREE.IcosahedronGeometry(t.puffR, 1), pineFoliageMats[t.ci]);
        top.position.y = t.y;
        top.scale.set(1.0, 1.32, 1.0);
        g.add(top);
      } else {
        for (let k = 0; k < t.count; k++) {
          const a = (k / t.count) * Math.PI * 2 + seed + ti * 0.7;
          const p = new THREE.Mesh(new THREE.IcosahedronGeometry(t.puffR, 1), pineFoliageMats[t.ci]);
          p.position.set(Math.cos(a) * t.ringR, t.y + Math.sin(k * 2.1 + seed) * 0.12, Math.sin(a) * t.ringR);
          p.scale.set(1.22, 0.76, 1.22);
          p.rotation.y = a;
          g.add(p);
        }
      }
    });
    return setShadow(g, castShadow, castShadow);
  }

  // Lush sunlit European linden / chestnut tree with flared textured trunk & rich organic canopy
  const rootFlare = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.64, 0.78, 8), sharedBarkMat);
  rootFlare.position.y = 0.38;
  g.add(rootFlare);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 3.0, 8), sharedBarkMat);
  trunk.position.y = 1.78;
  g.add(trunk);
  for (const [bx, bz, rz, rx] of [[-0.48, 0.22, 0.56, 0.14], [0.50, -0.24, -0.52, -0.15]]) {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.17, 1.45, 6), sharedBarkMat);
    br.position.set(bx, 2.95, bz);
    br.rotation.set(rx, 0, rz);
    g.add(br);
  }
  const puffs = [
    [0.0,   4.35,  0.0,   1.60, 0],
    [-1.22, 3.74,  0.54,  1.18, 1],
    [1.20,  3.70, -0.46,  1.20, 2],
    [0.34,  3.84,  1.16,  1.12, 1],
    [-0.42, 3.82, -1.10,  1.14, 0],
    [0.44,  5.08, -0.30,  1.10, 3],
    [-0.56, 4.90,  0.44,  1.00, 2],
    [0.08,  5.50,  0.10,  0.80, 3]
  ];
  for (const [px, py, pz, pr, ci] of puffs) {
    const sph = new THREE.Mesh(new THREE.IcosahedronGeometry(pr, 1), oakFoliageMats[ci]);
    sph.position.set(px + Math.sin(seed + py) * 0.14, py, pz + Math.cos(seed + px) * 0.14);
    sph.rotation.set(seed + px, seed + pz, 0);
    sph.scale.set(1.08, 0.84, 1.06);
    g.add(sph);
  }
  return setShadow(g, castShadow, castShadow);
}

export function buildHedge(len = 4.0) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(len, 0.92, 0.86, 3, 0.28), hedgeMat);
  body.position.y = 0.46;
  g.add(body);
  return setShadow(g);
}

export function buildGazebo() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.36, 8), matStone);
  base.position.y = 0.18;
  g.add(base);
  const step = new THREE.Mesh(new THREE.CylinderGeometry(4.35, 4.45, 0.16, 8), matStoneTrim);
  step.position.y = 0.08;
  g.add(step);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.1, 10), matStoneTrim);
    col.position.set(Math.cos(a) * 3.25, 1.88, Math.sin(a) * 3.25);
    g.add(col);
  }
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(4.55, 2.15, 8),
    new THREE.MeshStandardMaterial({
      map: getRoofTileTex('#9e4434', 4, 2),
      bumpMap: getRoofBumpTex(4, 2),
      bumpScale: 0.14,
      roughness: 0.72
    })
  );
  roof.position.y = 4.45;
  roof.rotation.y = Math.PI / 8;
  g.add(roof);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), matBrass);
  finial.position.y = 5.62;
  g.add(finial);
  return setShadow(g);
}

export function buildStylizedCloud(scale = 1.0) {
  const g = new THREE.Group();
  const blobs = [
    [0, 0, 0, 3.4], [-2.8, -0.4, 0.3, 2.5], [2.9, -0.35, -0.2, 2.6],
    [-1.4, 1.1, -0.4, 2.2], [1.4, 0.9, 0.4, 2.1]
  ];
  for (const [x, y, z, r] of blobs) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), cloudMat);
    m.position.set(x, y, z);
    m.scale.set(1.2, 0.68, 0.95);
    g.add(m);
  }
  g.scale.setScalar(scale);
  return g;
}

/**
 * Ornate Warsaw wrought-iron double-arm streetlamp.
 */
export function buildStreetLamp() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.65, 10), matDarkMetal);
  base.position.y = 0.325;
  g.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.11, 3.8, 10), matDarkMetal);
  pole.position.y = 2.45;
  g.add(pole);
  const globeMat = new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffd275, emissiveIntensity: 1.35, roughness: 0.2 });
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.038, 6, 14, Math.PI * 0.72), matDarkMetal);
    arm.position.set(s * 0.40, 4.18, 0);
    arm.rotation.z = s > 0 ? Math.PI * 0.18 : Math.PI * 0.82;
    g.add(arm);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.14, 10), matDarkMetal);
    cap.position.set(s * 0.78, 4.56, 0);
    g.add(cap);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), globeMat);
    globe.position.set(s * 0.78, 4.38, 0);
    g.add(globe);
  }
  return setShadow(g);
}

/**
 * Stylized Warsaw park bench (warm oak slats + dark wrought-iron arms).
 */
export function buildParkBench() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const slat = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.07, 0.17, 2, 0.02), matOak);
    slat.position.set(0, 0.46, -0.18 + i * 0.20);
    g.add(slat);
  }
  for (let i = 0; i < 2; i++) {
    const back = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.17, 0.07, 2, 0.02), matOak);
    back.position.set(0, 0.74 + i * 0.21, -0.34 - i * 0.04);
    back.rotation.x = -0.18;
    g.add(back);
  }
  for (const s of [-0.94, 0.94]) {
    const fLeg = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.46, 0.08, 2, 0.02), matDarkMetal);
    fLeg.position.set(s, 0.23, 0.22);
    g.add(fLeg);
    const bLeg = new THREE.Mesh(new RoundedBoxGeometry(0.08, 1.02, 0.08, 2, 0.02), matDarkMetal);
    bLeg.position.set(s, 0.51, -0.31);
    bLeg.rotation.x = -0.12;
    g.add(bLeg);
    const arm = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.07, 0.60, 2, 0.02), matDarkMetal);
    arm.position.set(s, 0.66, -0.02);
    g.add(arm);
  }
  return setShadow(g);
}

/**
 * Beveled limestone flower planter filled with colorful stylized blossoms.
 */
export function buildFlowerPlanter(seed = 0) {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new RoundedBoxGeometry(1.38, 0.54, 1.38, 3, 0.06), matStone);
  box.position.y = 0.27;
  g.add(box);
  const rim = new THREE.Mesh(new RoundedBoxGeometry(1.50, 0.10, 1.50, 2, 0.03), matStoneTrim);
  rim.position.y = 0.54;
  g.add(rim);
  const soil = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 1.18), new THREE.MeshStandardMaterial({ color: 0x4b3626, roughness: 0.95 }));
  soil.position.y = 0.52;
  g.add(soil);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4d9444, roughness: 0.8 });
  const petalCols = [0xf472b6, 0xfacc15, 0xfb7185, 0xa78bfa, 0xfffbeb];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + seed;
    const rad = i === 0 ? 0 : 0.36;
    const px = Math.cos(a) * rad;
    const pz = Math.sin(a) * rad;
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), leafMat);
    bush.position.set(px, 0.68, pz);
    g.add(bush);
    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 6),
      new THREE.MeshStandardMaterial({ color: petalCols[(i + Math.round(seed * 3)) % petalCols.length], roughness: 0.6 })
    );
    fl.position.set(px, 0.86, pz);
    fl.scale.y = 0.65;
    g.add(fl);
  }
  return setShadow(g);
}

/**
 * Multi-tiered sculpted Warsaw central plaza fountain with shimmering water & jets.
 */
export function buildSculptedFountain() {
  const g = new THREE.Group();
  const poolWall = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.35, 0.62, 12), matStone);
  poolWall.position.y = 0.31;
  g.add(poolWall);
  const poolRim = new THREE.Mesh(new THREE.TorusGeometry(3.10, 0.16, 10, 24), matStoneTrim);
  poolRim.rotation.x = Math.PI * 0.5;
  poolRim.position.y = 0.64;
  g.add(poolRim);

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.06,
    metalness: 0.05,
    clearcoat: 0.95,
    transparent: true,
    opacity: 0.88
  });
  const water = new THREE.Mesh(new THREE.CircleGeometry(2.94, 24), waterMat);
  water.rotation.x = -Math.PI * 0.5;
  water.position.y = 0.58;
  g.add(water);

  // Carved tiered pedestal via LatheGeometry
  const pts = [
    new THREE.Vector2(0.88, 0.45),
    new THREE.Vector2(0.62, 0.85),
    new THREE.Vector2(0.46, 1.55),
    new THREE.Vector2(1.52, 1.82),
    new THREE.Vector2(1.60, 2.02),
    new THREE.Vector2(1.38, 2.08),
    new THREE.Vector2(0.36, 1.98),
    new THREE.Vector2(0.32, 2.75),
    new THREE.Vector2(0.88, 3.00),
    new THREE.Vector2(0.92, 3.12),
    new THREE.Vector2(0.22, 3.16),
    new THREE.Vector2(0.18, 3.55),
    new THREE.Vector2(0.02, 3.82)
  ];
  const spire = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), matStone);
  g.add(spire);

  const bowlWater = new THREE.Mesh(new THREE.CircleGeometry(1.36, 20), waterMat);
  bowlWater.rotation.x = -Math.PI * 0.5;
  bowlWater.position.y = 2.05;
  g.add(bowlWater);

  // Arching water jets
  const jetMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0xbae6fd, emissiveIntensity: 0.55, transparent: true, opacity: 0.65 });
  const jets = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(Math.cos(a) * 0.3, 3.25, Math.sin(a) * 0.3),
      new THREE.Vector3(Math.cos(a) * 1.15, 3.95, Math.sin(a) * 1.15),
      new THREE.Vector3(Math.cos(a) * 1.95, 0.62, Math.sin(a) * 1.95)
    );
    const jet = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.045, 6, false), jetMat);
    g.add(jet);
    jets.push(jet);
  }
  setShadow(g);
  return { group: g, water, bowlWater, jets };
}

/**
 * Crisp procedural black-and-white stylized soccer ball.
 */
export function buildSoccerBall(radius = 0.44) {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#18181b';
  const spots = [
    [64, 64], [192, 64], [320, 64], [448, 64],
    [128, 128], [256, 128], [384, 128], [0, 128], [512, 128],
    [64, 192], [192, 192], [320, 192], [448, 192]
  ];
  for (const [cx, cy] of spots) {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI * 0.5;
      const x = cx + Math.cos(a) * 26;
      const y = cy + Math.sin(a) * 22;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 24, 18),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.04 })
  );
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

// --- Open-Plan Interior Stylized Models ---

export function buildCoffeeMachine() {
  const g = new THREE.Group();
  const red = makeCarPaint(0xcf2035);
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.72, 0.62, 3, 0.06), matChrome);
  body.position.y = 0.36;
  g.add(body);
  const hood = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.24, 0.66, 3, 0.05), red);
  hood.position.y = 0.76;
  g.add(hood);
  const tray = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.08, 0.34, 2, 0.02), matDarkMetal);
  tray.position.set(0, 0.04, 0.38);
  g.add(tray);
  for (const sx of [-0.22, 0.22]) {
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.14, 12), matDarkMetal);
    spout.position.set(sx, 0.46, 0.32);
    g.add(spout);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.25 }));
    cup.position.set(sx, 0.15, 0.38);
    g.add(cup);
  }
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 1.5 }));
  led.position.set(0.32, 0.62, 0.32);
  g.add(led);
  return setShadow(g);
}

export function buildPastryTray() {
  const g = new THREE.Group();
  const tray = new THREE.Mesh(new RoundedBoxGeometry(1.75, 0.06, 0.78, 2, 0.02), matOak);
  tray.position.y = 0.03;
  g.add(tray);
  // Pink-glazed Donut
  const dough = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.08, 12, 20), new THREE.MeshStandardMaterial({ color: 0xe3a869, roughness: 0.7 }));
  dough.rotation.x = Math.PI * 0.5;
  dough.position.set(-0.48, 0.14, 0);
  g.add(dough);
  const icing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.068, 10, 20), new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 }));
  icing.rotation.x = Math.PI * 0.5;
  icing.position.set(-0.48, 0.165, 0);
  g.add(icing);
  // Golden Croissant
  const cCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.22, 0.12, 0.08), new THREE.Vector3(0.04, 0.18, -0.18), new THREE.Vector3(0.28, 0.12, 0.08));
  const crois = new THREE.Mesh(new THREE.TubeGeometry(cCurve, 14, 0.095, 10, false), new THREE.MeshStandardMaterial({ color: 0xd99242, roughness: 0.68 }));
  g.add(crois);
  // Polish Pączki
  const pac = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), new THREE.MeshStandardMaterial({ color: 0xcf843a, roughness: 0.72 }));
  pac.scale.y = 0.65;
  pac.position.set(0.55, 0.14, 0);
  g.add(pac);
  const sugar = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.9 }));
  sugar.scale.y = 0.32;
  sugar.position.set(0.55, 0.22, 0);
  g.add(sugar);
  return setShadow(g);
}

export function buildCafeTable() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.07, 16), matDarkMetal);
  base.position.y = 0.035;
  g.add(base);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.72, 12), matDarkMetal);
  leg.position.y = 0.40;
  g.add(leg);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.74, 0.07, 24), matOak);
  top.position.y = 0.78;
  g.add(top);
  // Small porcelain espresso cup on table
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.025, 14), matPlate);
  saucer.position.set(0.22, 0.825, 0.12);
  g.add(saucer);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.11, 12), matPlate);
  cup.position.set(0.22, 0.885, 0.12);
  g.add(cup);
  return setShadow(g);
}

export function buildCafeChair() {
  const g = new THREE.Group();
  const cushMat = new THREE.MeshStandardMaterial({ color: 0xa62639, roughness: 0.82 });
  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.10, 0.58, 2, 0.04), cushMat);
  seat.position.y = 0.46;
  g.add(seat);
  const back = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.46, 0.08, 2, 0.03), matDarkOak);
  back.position.set(0, 0.78, -0.26);
  back.rotation.x = -0.10;
  g.add(back);
  for (const [lx, lz] of [[-0.24, -0.22], [0.24, -0.22], [-0.24, 0.22], [0.24, 0.22]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.44, 8), matDarkOak);
    leg.position.set(lx, 0.22, lz);
    g.add(leg);
  }
  return setShadow(g);
}

function makeScreenTex(variant = 0) {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 160;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = variant === 0 ? '#162848' : '#2a1c4a';
  ctx.fillRect(0, 0, 256, 160);
  ctx.fillStyle = variant === 0 ? '#1e3a6e' : '#4a247a';
  ctx.fillRect(0, 0, 256, 48);
  // Stylized HUD/code windows
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(14, 16, 118, 92);
  ctx.fillRect(142, 16, 100, 118);
  ctx.fillStyle = '#38bdf8';
  for (let i = 0; i < 5; i++) ctx.fillRect(24, 28 + i * 14, 52 + (i % 3) * 18, 6);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(192, 62, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(166, 36, 52, 26);
  ctx.fillStyle = 'rgba(15,23,42,0.75)';
  ctx.fillRect(0, 138, 256, 22);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * High-detail stylized Gaming PC Desk (dual curved monitors, RGB glass PC tower, mech keyboard, mouse).
 */
export function buildGamingDesk(variant = 0) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.09, 0.96, 3, 0.03), matDarkOak);
  top.position.y = 0.80;
  g.add(top);
  const rgbMat = new THREE.MeshStandardMaterial({
    color: variant % 2 === 0 ? 0x38bdf8 : 0xc084fc,
    emissive: variant % 2 === 0 ? 0x0ea5e9 : 0xa855f7,
    emissiveIntensity: 1.5,
    roughness: 0.2
  });
  const strip = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.03, 0.03), rgbMat);
  strip.position.set(0, 0.77, -0.47);
  g.add(strip);
  for (const lx of [-0.94, 0.94]) {
    const frame = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.78, 0.78, 2, 0.02), matDarkMetal);
    frame.position.set(lx, 0.39, 0);
    g.add(frame);
  }
  // Dual curved monitors
  const screenMats = [];
  const tex = makeScreenTex(variant % 2);
  for (const [mx, ry] of [[-0.38, 0.14], [0.36, -0.18]]) {
    const stand = new THREE.Mesh(new RoundedBoxGeometry(0.10, 0.34, 0.08, 2, 0.02), matDarkMetal);
    stand.position.set(mx, 0.98, -0.26);
    g.add(stand);
    const frame = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.46, 0.05, 2, 0.02), matRubber);
    frame.position.set(mx, 1.24, -0.22);
    frame.rotation.y = ry;
    g.add(frame);
    const sMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: 0xffffff,
      emissiveIntensity: 0.95,
      roughness: 0.18
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.70, 0.40), sMat);
    screen.position.set(0, 0, 0.028);
    frame.add(screen);
    screenMats.push(sMat);
  }
  // Desk mat, backlit keyboard & mouse
  const mat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.015, 0.42), matRubber);
  mat.position.set(-0.08, 0.852, 0.20);
  g.add(mat);
  const kb = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.04, 0.20, 2, 0.01), matDarkMetal);
  kb.position.set(-0.18, 0.875, 0.20);
  g.add(kb);
  const kbGlow = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.012, 0.14), rgbMat);
  kbGlow.position.set(-0.18, 0.896, 0.20);
  g.add(kbGlow);
  const mouse = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.04, 0.14, 2, 0.02), matDarkMetal);
  mouse.position.set(0.24, 0.875, 0.20);
  g.add(mouse);
  // RGB tempered-glass PC tower on right side of desk
  const tower = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.62, 0.56, 2, 0.03), matDarkMetal);
  tower.position.set(0.88, 1.15, -0.06);
  g.add(tower);
  const glassSide = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.52),
    new THREE.MeshPhysicalMaterial({ color: 0x1e293b, transparent: true, opacity: 0.48, roughness: 0.08 })
  );
  glassSide.rotation.y = -Math.PI * 0.5;
  glassSide.position.set(0.718, 1.15, -0.06);
  g.add(glassSide);
  for (const fy of [0.99, 1.24]) {
    const fan = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.018, 8, 16), rgbMat);
    fan.rotation.y = Math.PI * 0.5;
    fan.position.set(0.78, fy, 0.06);
    g.add(fan);
  }
  setShadow(g);
  return { group: g, screenMats, rgbMat };
}

export function buildGamingChair(accentHex = 0xd92638) {
  const g = new THREE.Group();
  const accent = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.55 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.34, 8), matDarkMetal);
  base.position.y = 0.22;
  g.add(base);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.05, 0.44, 2, 0.015), matDarkMetal);
    leg.position.set(Math.sin(a) * 0.20, 0.08, Math.cos(a) * 0.20);
    leg.rotation.y = a;
    g.add(leg);
  }
  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.12, 0.64, 3, 0.04), matRubber);
  seat.position.y = 0.44;
  g.add(seat);
  const back = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.92, 0.12, 3, 0.05), matRubber);
  back.position.set(0, 0.96, -0.28);
  back.rotation.x = -0.08;
  g.add(back);
  const stripe = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.78, 0.14, 2, 0.03), accent);
  stripe.position.set(0, 0.96, -0.28);
  stripe.rotation.x = -0.08;
  g.add(stripe);
  return setShadow(g);
}

/**
 * Glossy black lacquer grand piano with propped lid, brass harp & keys.
 */
export function buildGrandPiano() {
  const g = new THREE.Group();
  const lacquer = new THREE.MeshPhysicalMaterial({ color: 0x16181e, roughness: 0.12, metalness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.06 });
  const body = buildBeveledExtrude(
    [[-1.05, 0.76], [1.05, 0.76], [1.05, 1.08], [-1.05, 1.08]],
    1.56, 0.06, lacquer
  );
  body.position.set(0, 0, -0.06);
  g.add(body);
  // Keyboard bed + crisp white/black keys
  const bed = new THREE.Mesh(new RoundedBoxGeometry(1.52, 0.14, 0.44, 2, 0.03), lacquer);
  bed.position.set(0, 0.80, 0.86);
  g.add(bed);
  const wKeys = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.05, 0.24), matPlate);
  wKeys.position.set(0, 0.88, 0.88);
  g.add(wKeys);
  for (let i = -5; i <= 5; i++) {
    if (i === -1 || i === 3) continue;
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.14), matRubber);
    bk.position.set(i * 0.115, 0.915, 0.82);
    g.add(bk);
  }
  // Propped open lid + brass harp plate
  const harp = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 1.72), matBrass);
  harp.position.set(0, 1.08, -0.05);
  g.add(harp);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(1.58, 0.06, 1.98, 2, 0.02), lacquer);
  lid.position.set(-0.24, 1.48, -0.05);
  lid.rotation.z = 0.44;
  g.add(lid);
  const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.82, 8), matBrass);
  prop.position.set(0.46, 1.42, 0.35);
  prop.rotation.z = 0.22;
  g.add(prop);
  // 3 turned legs + pedals
  for (const [lx, lz] of [[-0.64, 0.62], [0.64, 0.62], [0, -0.82]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.78, 12), lacquer);
    leg.position.set(lx, 0.39, lz);
    g.add(leg);
  }
  for (const px of [-0.14, 0, 0.14]) {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.16), matBrass);
    ped.position.set(px, 0.14, 0.56);
    g.add(ped);
  }
  // Matching piano bench
  const bench = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.10, 0.44, 2, 0.03), matRubber);
  bench.position.set(0, 0.52, 1.50);
  g.add(bench);
  for (const [bx, bz] of [[-0.38, 1.36], [0.38, 1.36], [-0.38, 1.64], [0.38, 1.64]]) {
    const bl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.025, 0.48, 8), lacquer);
    bl.position.set(bx, 0.24, bz);
    g.add(bl);
  }
  return setShadow(g);
}

/**
 * Retro mahogany & neon-arch jukebox.
 */
export function buildJukebox() {
  const g = new THREE.Group();
  const mah = new THREE.MeshPhysicalMaterial({ color: 0x6f261e, roughness: 0.34, clearcoat: 0.65 });
  const box = new THREE.Mesh(new RoundedBoxGeometry(1.18, 1.68, 0.76, 3, 0.12), mah);
  box.position.y = 0.84;
  g.add(box);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.59, 0.59, 0.76, 20, 1, false, 0, Math.PI), mah);
  top.rotation.z = Math.PI * 0.5;
  top.rotation.y = Math.PI * 0.5;
  top.position.y = 1.68;
  g.add(top);

  const neonMats = [];
  for (const [r, col] of [[0.58, 0xfbbf24], [0.46, 0x38bdf8]]) {
    const nm = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.45, roughness: 0.2 });
    const arch = new THREE.Mesh(new THREE.TorusGeometry(r, 0.048, 8, 22, Math.PI), nm);
    arch.position.set(0, 1.62, 0.38);
    g.add(arch);
    neonMats.push(nm);
  }
  const grille = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.74, 0.06, 2, 0.04), matBrass);
  grille.position.set(0, 0.66, 0.38);
  g.add(grille);
  const win = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.42, 0.06, 2, 0.03), new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xf59e0b, emissiveIntensity: 0.75 }));
  win.position.set(0, 1.38, 0.38);
  g.add(win);
  setShadow(g);
  return { group: g, neonMats };
}

export function buildLoungeSofa(colorHex = 0x3d5a80) {
  const g = new THREE.Group();
  const fab = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.88 });
  const base = new THREE.Mesh(new RoundedBoxGeometry(2.65, 0.46, 0.96, 3, 0.12), fab);
  base.position.y = 0.28;
  g.add(base);
  const back = new THREE.Mesh(new RoundedBoxGeometry(2.65, 0.62, 0.26, 3, 0.10), fab);
  back.position.set(0, 0.68, -0.36);
  g.add(back);
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.48, 0.96, 3, 0.09), fab);
    arm.position.set(s * 1.24, 0.48, 0);
    g.add(arm);
  }
  return setShadow(g);
}

export function buildFloorLamp() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 0.06, 16), matBrass);
  base.position.y = 0.03;
  g.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 2.05, 10), matBrass);
  pole.position.y = 1.06;
  g.add(pole);
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.38, 0.42, 16),
    new THREE.MeshStandardMaterial({ color: 0xfff3cf, emissive: 0xffd27a, emissiveIntensity: 0.85, roughness: 0.65 })
  );
  shade.position.y = 2.06;
  g.add(shade);
  return setShadow(g);
}

export function buildBookcase() {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new RoundedBoxGeometry(1.85, 2.55, 0.48, 2, 0.03), matDarkOak);
  frame.position.y = 1.275;
  g.add(frame);
  const bookCols = [0xcf263e, 0x2a6f97, 0x3f8859, 0xe8b948, 0x7e5a9b, 0xe76f51];
  for (let row = 0; row < 4; row++) {
    const sy = 0.38 + row * 0.54;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.05, 0.46), matOak);
    shelf.position.set(0, sy, 0.03);
    g.add(shelf);
    for (let b = 0; b < 6; b++) {
      const h = 0.28 + ((row + b) % 3) * 0.07;
      const bk = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, h, 0.30),
        new THREE.MeshStandardMaterial({ color: bookCols[(row * 2 + b) % bookCols.length], roughness: 0.82 })
      );
      bk.position.set(-0.62 + b * 0.24, sy + 0.025 + h * 0.5, 0.08);
      g.add(bk);
    }
  }
  return setShadow(g);
}

export function buildPottedPlant() {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.48, 12), new THREE.MeshStandardMaterial({ color: 0xc26d4a, roughness: 0.8 }));
  pot.position.y = 0.24;
  g.add(pot);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3d8b40, roughness: 0.72 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 1), leafMat);
    lf.scale.set(0.65, 1.45, 0.4);
    lf.position.set(Math.cos(a) * 0.16, 0.82 + (i % 2) * 0.18, Math.sin(a) * 0.16);
    lf.rotation.z = -Math.cos(a) * 0.38;
    lf.rotation.x = Math.sin(a) * 0.38;
    g.add(lf);
  }
  return setShadow(g);
}

function makePaintingTexture(kind = 'pkin') {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 192;
  const ctx = cv.getContext('2d');
  if (kind === 'pkin') {
    ctx.fillStyle = '#7ec8f2';
    ctx.fillRect(0, 0, 256, 112);
    ctx.fillStyle = '#f6d5b0';
    ctx.fillRect(0, 112, 256, 80);
    ctx.fillStyle = '#e7d5b5';
    ctx.fillRect(92, 74, 72, 118);
    ctx.fillRect(108, 42, 40, 150);
    ctx.fillStyle = '#d4b483';
    ctx.fillRect(122, 14, 12, 32);
    ctx.fillStyle = '#e11d48';
    ctx.beginPath(); ctx.arc(196, 138, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(196, 138, 22, 0, Math.PI); ctx.fill();
  } else if (kind === 'bridge') {
    ctx.fillStyle = '#2d5ca8'; ctx.fillRect(0, 0, 256, 86);
    ctx.fillStyle = '#f3a665'; ctx.fillRect(0, 86, 256, 42);
    ctx.fillStyle = '#0ea5e9'; ctx.fillRect(0, 128, 256, 64);
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 120); ctx.lineTo(256, 120); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(128, 28); ctx.lineTo(128, 128); ctx.stroke();
    ctx.lineWidth = 2;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath(); ctx.moveTo(128, 34); ctx.lineTo(128 + i * 26, 120); ctx.stroke();
    }
  } else if (kind === 'oldtown') {
    ctx.fillStyle = '#93c5fd'; ctx.fillRect(0, 0, 256, 192);
    const cols = ['#e07a5f', '#f2cc8f', '#81b29a', '#d9a066', '#c97b84'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = cols[i];
      ctx.fillRect(8 + i * 48, 68 + (i % 2) * 18, 46, 124);
      ctx.fillStyle = '#a43b2c';
      ctx.beginPath(); ctx.moveTo(8 + i * 48, 68 + (i % 2) * 18); ctx.lineTo(31 + i * 48, 40 + (i % 2) * 18); ctx.lineTo(54 + i * 48, 68 + (i % 2) * 18); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#172044'; ctx.fillRect(0, 0, 256, 140);
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(185, 58, 24, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 32; i++) {
      ctx.beginPath(); ctx.arc((i * 73) % 250, (i * 41) % 120, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 140, 256, 52);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildGalleryEasel(paintingKind = 'pkin') {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.95, 0.07), matOak);
    leg.position.set(s * 0.42, 0.96, 0.06);
    leg.rotation.z = s * 0.12;
    leg.rotation.x = -0.10;
    g.add(leg);
  }
  const backLeg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.85, 0.07), matOak);
  backLeg.position.set(0, 0.90, -0.44);
  backLeg.rotation.x = 0.28;
  g.add(backLeg);
  const frame = new THREE.Mesh(new RoundedBoxGeometry(1.48, 1.12, 0.08, 2, 0.02), matBrass);
  frame.position.set(0, 1.48, 0.14);
  frame.rotation.x = -0.10;
  g.add(frame);
  const canvas = new THREE.Mesh(
    new THREE.PlaneGeometry(1.32, 0.96),
    new THREE.MeshStandardMaterial({ map: makePaintingTexture(paintingKind), roughness: 0.45 })
  );
  canvas.position.set(0, 0, 0.044);
  frame.add(canvas);
  return setShadow(g);
}

export function buildChimePedestal() {
  const g = new THREE.Group();
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.64, 1.02, 16), matStone);
  col.position.y = 0.51;
  g.add(col);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.045, 8, 24), matBrass);
  ring.rotation.x = Math.PI * 0.5;
  ring.position.y = 1.04;
  g.add(ring);
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.65,
    roughness: 0.12,
    metalness: 0.4,
    clearcoat: 1.0
  });
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38, 2), orbMat);
  orb.position.y = 1.56;
  g.add(orb);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.03, 8, 28), matBrass);
  halo.position.y = 1.56;
  halo.rotation.x = 0.6;
  g.add(halo);
  setShadow(g);
  return { group: g, orb, halo, orbMat };
}
