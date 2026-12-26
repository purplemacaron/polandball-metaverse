import * as THREE from 'three';

export const EXPR_LIST = ['Happy', 'Joy', 'Neutral', 'Angry', 'Sad', 'Shocked', 'Wink', 'Sleepy'];
export const ACC_LIST = ['', 'hussar', 'rogat', 'plunger', 'beret', 'tophat', 'pickel', 'crown'];

export const FLAG_DOT = {
  PL: ['#dd0c39', '#fafafa'],
  DE: ['#18181b', '#dd0000'],
  CZ: ['#11457e', '#d7141a'],
  FR: ['#0055a4', '#ef4135'],
  UA: ['#005bbb', '#ffd500'],
  GB: ['#012169', '#c8102e'],
  IT: ['#009246', '#ce2b37'],
  SE: ['#006aa7', '#fecc02'],
  LT: ['#fdb913', '#006a44']
};

// High-tessellation teardrop countryball geometry (authentic soft bottom bulge)
let sharedBallGeo = null;
let sharedOutlineGeo = null;
let sharedShadowGeo = null;
let sharedShadowMat = null;
const flagTexCache = new Map();
const eyeGroupCache = new Map();

function getBallGeometry() {
  if (sharedBallGeo) return sharedBallGeo;
  // Clean SphereGeometry rotated around Y by -PI/2 so the equirectangular seam sits at -Z (back) and front (+Z) maps to u=0.5.
  const clean = new THREE.SphereGeometry(1.0, 48, 36);
  clean.rotateY(-Math.PI * 0.5);
  const cp = clean.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i);
    const y = cp.getY(i);
    const z = cp.getZ(i);
    const widen = y < 0 ? 1.0 + Math.pow(-y, 1.4) * 0.09 : 1.0 - Math.pow(y, 1.8) * 0.03;
    const sy = y < 0 ? y * 0.83 : y * 0.95;
    cp.setXYZ(i, x * 1.04 * widen, sy + 0.83, z * 1.02 * widen);
  }
  clean.computeVertexNormals();
  sharedBallGeo = clean;

  sharedOutlineGeo = clean.clone();
  const op = sharedOutlineGeo.attributes.position;
  const on = sharedOutlineGeo.attributes.normal;
  for (let i = 0; i < op.count; i++) {
    op.setXYZ(
      i,
      op.getX(i) + on.getX(i) * 0.044,
      op.getY(i) + on.getY(i) * 0.044,
      op.getZ(i) + on.getZ(i) * 0.044
    );
  }
  return sharedBallGeo;
}

function getContactShadowResources() {
  if (sharedShadowGeo) return { geo: sharedShadowGeo, mat: sharedShadowMat };
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(10, 12, 18, 0.44)');
  g.addColorStop(0.65, 'rgba(10, 12, 18, 0.16)');
  g.addColorStop(1, 'rgba(10, 12, 18, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv);
  sharedShadowGeo = new THREE.PlaneGeometry(2.3, 2.3);
  sharedShadowGeo.rotateX(-Math.PI * 0.5);
  sharedShadowMat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false
  });
  return { geo: sharedShadowGeo, mat: sharedShadowMat };
}

// Crisp spherical flag generator (1024x512, European-only flags, clean front projection!)
export function getFlagTexture(code) {
  if (flagTexCache.has(code)) return flagTexCache.get(code);
  const W = 1024;
  const H = 512;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(W, H);
  const data = img.data;

  // Map equirectangular (u,v) -> direction (x,y,z) where u=0.5 faces +Z (front)
  for (let py = 0; py < H; py++) {
    const v = 1 - py / (H - 1); // 0=south pole, 1=north pole
    const lat = (v - 0.5) * Math.PI;
    const cl = Math.cos(lat);
    const y = Math.sin(lat);
    for (let px = 0; px < W; px++) {
      const u = px / (W - 1);
      const lon = (u - 0.5) * Math.PI * 2; // 0 = front (+Z)
      const x = Math.sin(lon) * cl;
      const z = Math.cos(lon) * cl;

      let r = 221, g = 12, b = 57;
      if (code === 'PL') {
        // Classic Polandball upside-down flag (red top, white bottom)
        if (y >= 0) { r = 221; g = 12; b = 57; }
        else { r = 250; g = 250; b = 252; }
      } else if (code === 'DE') {
        if (y > 0.30) { r = 24; g = 24; b = 28; }
        else if (y > -0.30) { r = 216; g = 16; b = 20; }
        else { r = 250; g = 204; b = 21; }
      } else if (code === 'UA') {
        if (y >= 0) { r = 0; g = 91; b = 187; }
        else { r = 255; g = 213; b = 0; }
      } else if (code === 'LT') {
        if (y > 0.30) { r = 253; g = 185; b = 19; }
        else if (y > -0.30) { r = 0; g = 106; b = 68; }
        else { r = 193; g = 39; b = 45; }
      } else if (code === 'CZ') {
        // Crisp spherical Czech chevron projecting forward from left (-X)
        const tx = Math.sin(lon);
        const ty = y;
        if (Math.abs(ty) < (tx < 0.05 ? Math.min(1, (0.05 - tx) * 1.15) : -1) && Math.abs(lon) < Math.PI * 0.55) {
          r = 17; g = 69; b = 126;
        } else if (ty >= 0) {
          r = 250; g = 250; b = 252;
        } else {
          r = 215; g = 20; b = 26;
        }
      } else if (code === 'FR') {
        if (x < -0.30 && z > -0.45) { r = 0; g = 85; b = 164; }
        else if (x > 0.30 && z > -0.45) { r = 239; g = 65; b = 53; }
        else if (Math.abs(x) <= 0.30) { r = 250; g = 250; b = 252; }
        else if (x < 0) { r = 0; g = 85; b = 164; }
        else { r = 239; g = 65; b = 53; }
      } else if (code === 'IT') {
        if (x < -0.30 && z > -0.45) { r = 0; g = 146; b = 70; }
        else if (x > 0.30 && z > -0.45) { r = 206; g = 43; b = 55; }
        else if (Math.abs(x) <= 0.30) { r = 250; g = 250; b = 252; }
        else if (x < 0) { r = 0; g = 146; b = 70; }
        else { r = 206; g = 43; b = 55; }
      } else if (code === 'SE') {
        const cx = x + 0.16;
        if (Math.abs(y) < 0.17 || (Math.abs(cx) < 0.17 && z > 0)) {
          r = 254; g = 204; b = 2;
        } else {
          r = 0; g = 106; b = 167;
        }
      } else if (code === 'GB') {
        // Crisp Union Jack projected cleanly around the front hemisphere
        const fx = lon / 1.15;
        const fy = lat / 0.85;
        const d1 = Math.abs(fx - fy * 1.15);
        const d2 = Math.abs(fx + fy * 1.15);
        if (Math.abs(fx) < 0.13 || Math.abs(fy) < 0.15) {
          r = 200; g = 16; b = 46;
        } else if (Math.abs(fx) < 0.22 || Math.abs(fy) < 0.26) {
          r = 250; g = 250; b = 252;
        } else if ((d1 < 0.10 || d2 < 0.10) && Math.abs(lon) < 1.9) {
          r = 200; g = 16; b = 46;
        } else if ((d1 < 0.21 || d2 < 0.21) && Math.abs(lon) < 1.9) {
          r = 250; g = 250; b = 252;
        } else {
          r = 1; g = 33; b = 105;
        }
      }

      const idx = (py * W + px) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  flagTexCache.set(code, tex);
  return tex;
}

// Pure 3D eye-only shapes projected onto the front face (+Z) of the sphere — ZERO FX props!
function makeEyeShape(expr, side) {
  const s = side; // -1 left, +1 right
  const sh = new THREE.Shape();
  if (expr === 'Blink') {
    sh.moveTo(-0.18, 0.02);
    sh.quadraticCurveTo(0, -0.05, 0.18, 0.02);
    sh.quadraticCurveTo(0, -0.01, -0.18, 0.02);
    return { white: null, stroke: sh };
  }
  if (expr === 'Joy' || (expr === 'Wink' && s === 1)) {
    sh.moveTo(-0.17, -0.04);
    sh.quadraticCurveTo(0, 0.18, 0.17, -0.04);
    return { white: null, stroke: sh, arcOnly: true };
  }
  if (expr === 'Happy' || (expr === 'Wink' && s === -1)) {
    sh.moveTo(-0.18, -0.06);
    sh.bezierCurveTo(-0.18, 0.21, 0.18, 0.21, 0.18, -0.06);
    sh.quadraticCurveTo(0, 0.01, -0.18, -0.06);
  } else if (expr === 'Neutral') {
    sh.absellipse(0, 0.01, 0.165, 0.205, 0, Math.PI * 2, false, 0);
  } else if (expr === 'Angry') {
    if (s === -1) {
      sh.moveTo(-0.18, 0.13);
      sh.lineTo(0.18, -0.01);
      sh.bezierCurveTo(0.17, -0.16, -0.14, -0.16, -0.18, 0.13);
    } else {
      sh.moveTo(0.18, 0.13);
      sh.lineTo(-0.18, -0.01);
      sh.bezierCurveTo(-0.17, -0.16, 0.14, -0.16, 0.18, 0.13);
    }
  } else if (expr === 'Sad') {
    if (s === -1) {
      sh.moveTo(-0.18, -0.02);
      sh.lineTo(0.18, 0.12);
      sh.bezierCurveTo(0.19, -0.14, -0.14, -0.16, -0.18, -0.02);
    } else {
      sh.moveTo(0.18, -0.02);
      sh.lineTo(-0.18, 0.12);
      sh.bezierCurveTo(-0.19, -0.14, 0.14, -0.16, 0.18, -0.02);
    }
  } else if (expr === 'Shocked') {
    sh.absellipse(0, 0.02, 0.095, 0.095, 0, Math.PI * 2, false, 0);
  } else {
    // Sleepy
    sh.moveTo(-0.18, 0.06);
    sh.lineTo(0.18, 0.06);
    sh.bezierCurveTo(0.17, -0.11, -0.17, -0.11, -0.18, 0.06);
  }
  return { white: sh, stroke: null };
}

function projectToBallSurface(geo, offsetX, offsetY, lift = 0.03) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + offsetX;
    const y = pos.getY(i) + offsetY;
    // Project smoothly onto the curved teardrop front (+Z)
    const r2 = Math.min(0.86, x * x + y * y);
    const zBase = Math.sqrt(Math.max(0.05, 1.0 - r2)) * 1.02 + lift;
    pos.setXYZ(i, x, y * 0.94 + 0.90, zBase + pos.getZ(i));
  }
  geo.computeVertexNormals();
}

const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.0, side: THREE.DoubleSide });
const eyeInkMat = new THREE.MeshBasicMaterial({ color: 0x111116, side: THREE.DoubleSide });

function getEyeGroup(expr) {
  if (eyeGroupCache.has(expr)) return eyeGroupCache.get(expr).clone(true);
  const grp = new THREE.Group();
  for (const side of [-1, 1]) {
    const def = makeEyeShape(expr, side);
    const ox = side * 0.255;
    const oy = expr === 'Shocked' ? 0.14 : 0.12;
    if (def.white) {
      const wGeo = new THREE.ShapeGeometry(def.white, 20);
      projectToBallSurface(wGeo, ox, oy, 0.042);
      grp.add(new THREE.Mesh(wGeo, eyeWhiteMat));

      const pts = def.white.getSpacedPoints(36);
      const curvePts = pts.map((p) => {
        const x = p.x + ox;
        const y = p.y + oy;
        const z = Math.sqrt(Math.max(0.05, 1.0 - Math.min(0.86, x * x + y * y))) * 1.02 + 0.052;
        return new THREE.Vector3(x, y * 0.94 + 0.90, z);
      });
      const curve = new THREE.CatmullRomCurve3(curvePts, true);
      const tube = new THREE.TubeGeometry(curve, 36, 0.022, 6, true);
      grp.add(new THREE.Mesh(tube, eyeInkMat));
    } else if (def.stroke) {
      const pts = def.stroke.getSpacedPoints(22);
      const curvePts = pts.map((p) => {
        const x = p.x + ox;
        const y = p.y + oy;
        const z = Math.sqrt(Math.max(0.05, 1.0 - Math.min(0.86, x * x + y * y))) * 1.02 + 0.055;
        return new THREE.Vector3(x, y * 0.94 + 0.90, z);
      });
      const curve = new THREE.CatmullRomCurve3(curvePts, false);
      const tube = new THREE.TubeGeometry(curve, 22, 0.030, 6, false);
      grp.add(new THREE.Mesh(tube, eyeInkMat));
    }
  }
  eyeGroupCache.set(expr, grp);
  return grp.clone(true);
}

// 7 Sculpted 3D Countryball Accessories (reused on both player & Boutique pedestals!)
export function buildAccessoryMesh(acc) {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4c430, metalness: 0.86, roughness: 0.22 });
  const inkMat = new THREE.MeshStandardMaterial({ color: 0x1e2026, roughness: 0.65, metalness: 0.15 });
  const whiteFeather = new THREE.MeshStandardMaterial({ color: 0xfbfaf6, roughness: 0.45 });

  if (acc === 'hussar') {
    const featherMat = new THREE.MeshStandardMaterial({ color: 0xf6f3ea, roughness: 0.45, metalness: 0.08 });
    for (const s of [-1, 1]) {
      const wing = new THREE.Group();
      const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.52, 8), goldMat);
      spar.position.set(0, 0.74, 0);
      spar.rotation.z = -s * 0.24;
      wing.add(spar);
      for (let i = 0; i < 6; i++) {
        const len = 0.80 - i * 0.07;
        const f = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, len), featherMat);
        f.position.set(s * i * 0.065, 0.34 + i * 0.20, -len * 0.5 - 0.04);
        f.rotation.x = 0.18;
        wing.add(f);
        const edge = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.04, len + 0.02), goldMat);
        edge.position.set(s * i * 0.065, 0.42 + i * 0.20, -len * 0.5 - 0.04);
        edge.rotation.x = 0.18;
        wing.add(edge);
      }
      wing.position.set(s * 0.52, 0.92, -0.74);
      wing.rotation.y = s * 0.30;
      wing.castShadow = true;
      g.add(wing);
    }
  } else if (acc === 'rogat') {
    const capMat = new THREE.MeshStandardMaterial({ color: 0x3b593c, roughness: 0.78 });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.18, 20), capMat);
    band.position.y = 1.66;
    g.add(band);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.20, 0.92), capMat);
    top.position.set(0, 1.84, -0.02);
    top.rotation.y = Math.PI * 0.25;
    top.rotation.x = -0.14;
    g.add(top);
    const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.04, 16, 1, false, -0.9, 1.8), inkMat);
    visor.position.set(0, 1.56, 0.36);
    visor.rotation.x = 0.28;
    g.add(visor);
    const eagle = new THREE.Mesh(new THREE.OctahedronGeometry(0.075), goldMat);
    eagle.position.set(0, 1.72, 0.55);
    g.add(eagle);
  } else if (acc === 'plunger') {
    const cupMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x450a0a, roughness: 0.65 });
    const stickMat = new THREE.MeshStandardMaterial({ color: 0xa46c3d, roughness: 0.68 });
    const cup = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), cupMat);
    cup.position.y = 1.76;
    g.add(cup);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.04, 8, 20), rimMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = 1.74;
    g.add(rim);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.054, 1.05, 10), stickMat);
    stick.position.y = 2.40;
    g.add(stick);
  } else if (acc === 'beret') {
    const beretMat = new THREE.MeshStandardMaterial({ color: 0x1d2d63, roughness: 0.8 });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.52, 0.16, 24), beretMat);
    disc.position.set(-0.08, 1.66, 0);
    disc.rotation.z = 0.22;
    g.add(disc);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 8), beretMat);
    stem.position.set(-0.14, 1.80, 0);
    g.add(stem);
  } else if (acc === 'tophat') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.07, 24), inkMat);
    brim.position.y = 1.64;
    g.add(brim);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.42, 0.72, 24), inkMat);
    cyl.position.y = 2.02;
    g.add(cyl);
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.43, 0.10, 24), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 }));
    ribbon.position.y = 1.75;
    g.add(ribbon);
    const monocle = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 8, 24), goldMat);
    monocle.position.set(0.255, 1.02, 0.99);
    g.add(monocle);
  } else if (acc === 'pickel') {
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.68, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), inkMat);
    helm.position.y = 1.24;
    g.add(helm);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 0.12, 12), goldMat);
    base.position.y = 1.88;
    g.add(base);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.48, 12), goldMat);
    spike.position.y = 2.16;
    g.add(spike);
  } else if (acc === 'crown') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.46, 0.26, 16), goldMat);
    band.position.y = 1.74;
    g.add(band);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 6), goldMat);
      tip.position.set(Math.cos(a) * 0.44, 1.98, Math.sin(a) * 0.44);
      g.add(tip);
      const gem = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 8, 8),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xe11d48 : 0x2563eb, emissive: i % 2 === 0 ? 0x6b0b24 : 0x0f2d6b, emissiveIntensity: 0.4, roughness: 0.15 })
      );
      gem.position.set(Math.cos(a) * 0.49, 1.76, Math.sin(a) * 0.49);
      g.add(gem);
    }
  }
  return g;
}

function buildCoffeeProp() {
  const g = new THREE.Group();
  const cupMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.25 });
  const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 });
  const lidMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.4 });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.34, 14), cupMat);
  cup.position.y = 0.17;
  g.add(cup);
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.136, 0.15, 14), sleeveMat);
  sleeve.position.y = 0.16;
  g.add(sleeve);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.17, 0.05, 14), lidMat);
  lid.position.y = 0.36;
  g.add(lid);
  g.position.set(0.95, 0.62, 0.48);
  g.rotation.z = -0.14;
  return g;
}

/**
 * Create a complete articulated 3D Countryball entity (body, outline, eyes, accessories, cafe prop, shadow).
 */
export function createCountryball(country = 'PL', expr = 'Happy', acc = '') {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);

  const bodyGeo = getBallGeometry();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    map: getFlagTexture(country),
    roughness: 0.36,
    metalness: 0.02,
    clearcoat: 0.46,
    clearcoatRoughness: 0.24,
    envMapIntensity: 0.72
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  pivot.add(bodyMesh);

  const outlineMat = new THREE.MeshBasicMaterial({ color: 0x111116, side: THREE.BackSide });
  const outlineMesh = new THREE.Mesh(sharedOutlineGeo, outlineMat);
  pivot.add(outlineMesh);

  const eyeHolder = new THREE.Group();
  pivot.add(eyeHolder);

  const accHolder = new THREE.Group();
  pivot.add(accHolder);

  const coffeeProp = buildCoffeeProp();
  coffeeProp.visible = false;
  pivot.add(coffeeProp);

  const { geo: sGeo, mat: sMat } = getContactShadowResources();
  const shadowDisc = new THREE.Mesh(sGeo, sMat);
  shadowDisc.position.y = 0.02;
  root.add(shadowDisc);

  let curCountry = '';
  let curExpr = '';
  let curAcc = null;

  function setCountry(c) {
    if (c === curCountry) return;
    curCountry = c;
    bodyMat.map = getFlagTexture(c);
    bodyMat.needsUpdate = true;
  }

  function setExpr(e) {
    if (e === curExpr) return;
    curExpr = e;
    while (eyeHolder.children.length) eyeHolder.remove(eyeHolder.children[0]);
    eyeHolder.add(getEyeGroup(e));
  }

  function setAcc(a) {
    const val = a || '';
    if (val === curAcc) return;
    curAcc = val;
    while (accHolder.children.length) accHolder.remove(accHolder.children[0]);
    if (val) accHolder.add(buildAccessoryMesh(val));
  }

  function setCoffee(show) {
    coffeeProp.visible = Boolean(show);
  }

  setCountry(country);
  setExpr(expr);
  setAcc(acc);

  return { root, pivot, shadowDisc, setCountry, setExpr, setAcc, setCoffee };
}
