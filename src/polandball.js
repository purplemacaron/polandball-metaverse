import * as THREE from 'three';

export const EXPR_LIST = ['Happy', 'Joy', 'Neutral', 'Angry', 'Sad', 'Shocked', 'Wink', 'Sleepy'];

export const FLAG_DOT = {
  PL: ['#d91438', '#fafafa'],
  DE: ['#18181b', '#d81e28'],
  CZ: ['#11457e', '#d7141a'],
  FR: ['#0055a4', '#ef4135'],
  UA: ['#005bbb', '#ffd500'],
  GB: ['#012169', '#c8102e'],
  IT: ['#009246', '#ce2b37'],
  SE: ['#006aa7', '#fecc02'],
  LT: ['#fdb913', '#006a44']
};

let sharedBallGeo = null;
let sharedOutlineGeo = null;
let sharedShadowGeo = null;
let sharedShadowMat = null;
const flagTexCache = new Map();
const eyeGroupCache = new Map();

function getBallGeometry() {
  if (sharedBallGeo) return sharedBallGeo;
  // High-tessellation teardrop sphere rotated -PI/2 around Y so equirectangular seam sits at -Z (back) and front (+Z) maps to u=0.5.
  const clean = new THREE.SphereGeometry(1.0, 64, 48);
  clean.rotateY(-Math.PI * 0.5);
  const cp = clean.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i);
    const y = cp.getY(i);
    const z = cp.getZ(i);
    const widen = y < 0 ? 1.0 + Math.pow(-y, 1.45) * 0.08 : 1.0 - Math.pow(y, 1.9) * 0.025;
    const sy = y < 0 ? y * 0.84 : y * 0.96;
    cp.setXYZ(i, x * 1.03 * widen, sy + 0.84, z * 1.01 * widen);
  }
  clean.computeVertexNormals();
  sharedBallGeo = clean;

  // Sleek subtle charcoal cartoon outline (thinner & cleaner than before)
  sharedOutlineGeo = clean.clone();
  const op = sharedOutlineGeo.attributes.position;
  const on = sharedOutlineGeo.attributes.normal;
  for (let i = 0; i < op.count; i++) {
    op.setXYZ(
      i,
      op.getX(i) + on.getX(i) * 0.028,
      op.getY(i) + on.getY(i) * 0.028,
      op.getZ(i) + on.getZ(i) * 0.028
    );
  }
  return sharedBallGeo;
}

function getContactShadowResources() {
  if (sharedShadowGeo) return { geo: sharedShadowGeo, mat: sharedShadowMat };
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 58);
  g.addColorStop(0, 'rgba(14, 16, 22, 0.42)');
  g.addColorStop(0.62, 'rgba(14, 16, 22, 0.16)');
  g.addColorStop(1, 'rgba(14, 16, 22, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv);
  sharedShadowGeo = new THREE.PlaneGeometry(2.26, 2.26);
  sharedShadowGeo.rotateX(-Math.PI * 0.5);
  sharedShadowMat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false
  });
  return { geo: sharedShadowGeo, mat: sharedShadowMat };
}

function clamp01(t) {
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

function smoothstep(e0, e1, v) {
  const t = clamp01((v - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function mixRGB(a, b, t) {
  const k = clamp01(t);
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k
  ];
}

// Anti-aliased crisp spherical European-only flag generator (1024x512).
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

  const WHITE = [250, 250, 252];
  const RED_PL = [218, 22, 56];
  const BLK_DE = [24, 24, 28];
  const RED_DE = [214, 24, 34];
  const GLD_DE = [248, 200, 28];
  const BLU_UA = [0, 91, 187];
  const YEL_UA = [255, 213, 0];
  const BLU_CZ = [17, 69, 126];
  const RED_CZ = [215, 20, 26];
  const BLU_FR = [0, 85, 164];
  const RED_FR = [235, 62, 52];
  const GRN_IT = [0, 146, 70];
  const RED_IT = [206, 43, 55];
  const YEL_LT = [253, 185, 19];
  const GRN_LT = [0, 106, 68];
  const RED_LT = [193, 39, 45];
  const BLU_SE = [0, 106, 167];
  const YEL_SE = [254, 204, 2];
  const BLU_GB = [1, 33, 105];
  const RED_GB = [200, 16, 46];

  const aa = 0.012;

  for (let py = 0; py < H; py++) {
    const v = 1 - py / (H - 1);
    const lat = (v - 0.5) * Math.PI;
    const cl = Math.cos(lat);
    const y = Math.sin(lat);
    for (let px = 0; px < W; px++) {
      const u = px / (W - 1);
      const lon = (u - 0.5) * Math.PI * 2;
      const x = Math.sin(lon) * cl;
      const z = Math.cos(lon) * cl;

      let rgb = RED_PL;
      if (code === 'PL') {
        // Classic Polandball upside-down flag (red top, white bottom)
        rgb = mixRGB(WHITE, RED_PL, smoothstep(-aa, aa, y));
      } else if (code === 'DE') {
        rgb = mixRGB(GLD_DE, RED_DE, smoothstep(-0.30 - aa, -0.30 + aa, y));
        rgb = mixRGB(rgb, BLK_DE, smoothstep(0.30 - aa, 0.30 + aa, y));
      } else if (code === 'UA') {
        rgb = mixRGB(YEL_UA, BLU_UA, smoothstep(-aa, aa, y));
      } else if (code === 'LT') {
        rgb = mixRGB(RED_LT, GRN_LT, smoothstep(-0.30 - aa, -0.30 + aa, y));
        rgb = mixRGB(rgb, YEL_LT, smoothstep(0.30 - aa, 0.30 + aa, y));
      } else if (code === 'CZ') {
        const base = mixRGB(RED_CZ, WHITE, smoothstep(-aa, aa, y));
        const tx = Math.sin(lon);
        const triDist = (0.05 - tx) * 1.15 - Math.abs(y);
        const inFront = smoothstep(Math.PI * 0.56, Math.PI * 0.52, Math.abs(lon));
        const mask = smoothstep(-0.02, 0.02, triDist) * inFront;
        rgb = mixRGB(base, BLU_CZ, mask);
      } else if (code === 'FR') {
        if (z > -0.45) {
          rgb = mixRGB(WHITE, BLU_FR, smoothstep(-0.30 + aa, -0.30 - aa, x));
          rgb = mixRGB(rgb, RED_FR, smoothstep(0.30 - aa, 0.30 + aa, x));
        } else {
          rgb = mixRGB(BLU_FR, RED_FR, smoothstep(-aa, aa, x));
        }
      } else if (code === 'IT') {
        if (z > -0.45) {
          rgb = mixRGB(WHITE, GRN_IT, smoothstep(-0.30 + aa, -0.30 - aa, x));
          rgb = mixRGB(rgb, RED_IT, smoothstep(0.30 - aa, 0.30 + aa, x));
        } else {
          rgb = mixRGB(GRN_IT, RED_IT, smoothstep(-aa, aa, x));
        }
      } else if (code === 'SE') {
        const cx = Math.abs(x + 0.16);
        const hBar = smoothstep(0.175, 0.155, Math.abs(y));
        const vBar = smoothstep(0.175, 0.155, cx) * smoothstep(-0.05, 0.05, z);
        rgb = mixRGB(BLU_SE, YEL_SE, Math.max(hBar, vBar));
      } else if (code === 'GB') {
        const fx = lon / 1.15;
        const fy = lat / 0.85;
        const d1 = Math.abs(fx - fy * 1.15);
        const d2 = Math.abs(fx + fy * 1.15);
        const inDiag = smoothstep(1.95, 1.85, Math.abs(lon));
        const diagW = Math.max(smoothstep(0.22, 0.19, d1), smoothstep(0.22, 0.19, d2)) * inDiag;
        const diagR = Math.max(smoothstep(0.11, 0.085, d1), smoothstep(0.11, 0.085, d2)) * inDiag;
        const crossW = Math.max(smoothstep(0.23, 0.20, Math.abs(fx)), smoothstep(0.27, 0.24, Math.abs(fy)));
        const crossR = Math.max(smoothstep(0.14, 0.115, Math.abs(fx)), smoothstep(0.16, 0.135, Math.abs(fy)));
        rgb = mixRGB(BLU_GB, WHITE, diagW);
        rgb = mixRGB(rgb, RED_GB, diagR);
        rgb = mixRGB(rgb, WHITE, crossW);
        rgb = mixRGB(rgb, RED_GB, crossR);
      }

      const idx = (py * W + px) * 4;
      data[idx] = Math.round(rgb[0]);
      data[idx + 1] = Math.round(rgb[1]);
      data[idx + 2] = Math.round(rgb[2]);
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

// Pure 3D eye-only shapes projected smoothly onto the front face (+Z) of the ball.
function makeEyeShape(expr, side) {
  const s = side;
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
    return { white: null, stroke: sh };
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
    const r2 = Math.min(0.86, x * x + y * y);
    const zBase = Math.sqrt(Math.max(0.05, 1.0 - r2)) * 1.01 + lift;
    pos.setXYZ(i, x, y * 0.96 + 0.90, zBase + pos.getZ(i));
  }
  geo.computeVertexNormals();
}

const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.0, side: THREE.DoubleSide });
const eyeInkMat = new THREE.MeshBasicMaterial({ color: 0x16181f, side: THREE.DoubleSide });

function getEyeGroup(expr) {
  if (eyeGroupCache.has(expr)) return eyeGroupCache.get(expr).clone(true);
  const grp = new THREE.Group();
  for (const side of [-1, 1]) {
    const def = makeEyeShape(expr, side);
    const ox = side * 0.255;
    const oy = expr === 'Shocked' ? 0.14 : 0.12;
    if (def.white) {
      const wGeo = new THREE.ShapeGeometry(def.white, 22);
      projectToBallSurface(wGeo, ox, oy, 0.036);
      grp.add(new THREE.Mesh(wGeo, eyeWhiteMat));

      const pts = def.white.getSpacedPoints(40);
      const curvePts = pts.map((p) => {
        const x = p.x + ox;
        const y = p.y + oy;
        const z = Math.sqrt(Math.max(0.05, 1.0 - Math.min(0.86, x * x + y * y))) * 1.01 + 0.046;
        return new THREE.Vector3(x, y * 0.96 + 0.90, z);
      });
      const curve = new THREE.CatmullRomCurve3(curvePts, true);
      const tube = new THREE.TubeGeometry(curve, 40, 0.020, 6, true);
      grp.add(new THREE.Mesh(tube, eyeInkMat));
    } else if (def.stroke) {
      const pts = def.stroke.getSpacedPoints(24);
      const curvePts = pts.map((p) => {
        const x = p.x + ox;
        const y = p.y + oy;
        const z = Math.sqrt(Math.max(0.05, 1.0 - Math.min(0.86, x * x + y * y))) * 1.01 + 0.048;
        return new THREE.Vector3(x, y * 0.96 + 0.90, z);
      });
      const curve = new THREE.CatmullRomCurve3(curvePts, false);
      const tube = new THREE.TubeGeometry(curve, 24, 0.028, 6, false);
      grp.add(new THREE.Mesh(tube, eyeInkMat));
    }
  }
  eyeGroupCache.set(expr, grp);
  return grp.clone(true);
}

/**
 * Pure, natural stylized 3D Countryball (ZERO glued-on wings, hats, or props).
 */
export function createCountryball(country = 'PL', expr = 'Happy') {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);

  const bodyGeo = getBallGeometry();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    map: getFlagTexture(country),
    roughness: 0.34,
    metalness: 0.01,
    clearcoat: 0.36,
    clearcoatRoughness: 0.28,
    envMapIntensity: 0.65
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  pivot.add(bodyMesh);

  const outlineMat = new THREE.MeshBasicMaterial({ color: 0x16181f, side: THREE.BackSide });
  const outlineMesh = new THREE.Mesh(sharedOutlineGeo, outlineMat);
  pivot.add(outlineMesh);

  const eyeHolder = new THREE.Group();
  pivot.add(eyeHolder);

  const { geo: sGeo, mat: sMat } = getContactShadowResources();
  const shadowDisc = new THREE.Mesh(sGeo, sMat);
  shadowDisc.position.y = 0.02;
  root.add(shadowDisc);

  let curCountry = '';
  let curExpr = '';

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

  setCountry(country);
  setExpr(expr);

  return { root, pivot, shadowDisc, setCountry, setExpr };
}
