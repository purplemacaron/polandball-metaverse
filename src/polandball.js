import * as THREE from 'three';
import { getWoodTex } from './textures.js';

export const EXPR_LIST = ['Happy', 'Joy', 'Neutral', 'Angry', 'Sad', 'Shocked', 'Wink', 'Sleepy'];

export const PROP_LIST = [
  '',
  'tophat_monocle',
  'tophat',
  'monocle',
  'sunglasses',
  'baguette',
  'plunger',
  'beret',
  'santa'
];

export const PROP_META = {
  '':               { label: '없음',              short: '없음',   emoji: '○' },
  tophat_monocle:   { label: '실크헷+단안경',      short: '영국 세트', emoji: '🎩' },
  tophat:           { label: '실크헷',            short: '실크헷', emoji: '🎩' },
  monocle:          { label: '단안경',            short: '단안경', emoji: '🧐' },
  sunglasses:       { label: '선글라스',          short: '선글라스', emoji: '😎' },
  baguette:         { label: '바게트',            short: '바게트', emoji: '🥖' },
  plunger:          { label: '뚫어뻥',            short: '뚫어뻥', emoji: '🪠' },
  beret:            { label: '베레모',            short: '베레모', emoji: '🎨' },
  santa:            { label: '크리스마스 모자',    short: '산타모', emoji: '🎅' }
};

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

  // Crisp refined charcoal cartoon outline
  sharedOutlineGeo = clean.clone();
  const op = sharedOutlineGeo.attributes.position;
  const on = sharedOutlineGeo.attributes.normal;
  for (let i = 0; i < op.count; i++) {
    op.setXYZ(
      i,
      op.getX(i) + on.getX(i) * 0.021,
      op.getY(i) + on.getY(i) * 0.021,
      op.getZ(i) + on.getZ(i) * 0.021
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

  const aa = 0.011;
  const invDiagNorm = 1 / Math.hypot(1, 0.72); // slope m = 0.72 for crisp Union Jack diagonals

  for (let py = 0; py < H; py++) {
    const v = 1 - py / (H - 1);
    const lat = (v - 0.5) * Math.PI;
    const cl = Math.cos(lat);
    const y = Math.sin(lat);
    for (let px = 0; px < W; px++) {
      const u = px / (W - 1);
      const lon = (u - 0.5) * Math.PI * 2;
      const x = Math.sin(lon) * cl;

      let rgb = RED_PL;
      if (code === 'PL') {
        // Classic Countryball canon: red top, white bottom
        rgb = mixRGB(WHITE, RED_PL, smoothstep(-aa, aa, y));
      } else if (code === 'DE') {
        rgb = mixRGB(GLD_DE, RED_DE, smoothstep(-0.31 - aa, -0.31 + aa, y));
        rgb = mixRGB(rgb, BLK_DE, smoothstep(0.31 - aa, 0.31 + aa, y));
      } else if (code === 'UA') {
        rgb = mixRGB(YEL_UA, BLU_UA, smoothstep(-aa, aa, y));
      } else if (code === 'LT') {
        rgb = mixRGB(RED_LT, GRN_LT, smoothstep(-0.31 - aa, -0.31 + aa, y));
        rgb = mixRGB(rgb, YEL_LT, smoothstep(0.31 - aa, 0.31 + aa, y));
      } else if (code === 'CZ') {
        // Seamless 3D hoist wedge on left (-X) over crisp white-top / red-bottom
        const base = mixRGB(RED_CZ, WHITE, smoothstep(-aa, aa, y));
        const triDist = (0.06 - x) - Math.abs(y) * 1.08;
        const mask = smoothstep(-aa * 1.4, aa * 1.4, triDist);
        rgb = mixRGB(base, BLU_CZ, mask);
      } else if (code === 'FR') {
        // Seamless 3D vertical planes: blue (-X) | white (center) | red (+X)
        rgb = mixRGB(WHITE, BLU_FR, smoothstep(-0.32 + aa, -0.32 - aa, x));
        rgb = mixRGB(rgb, RED_FR, smoothstep(0.32 - aa, 0.32 + aa, x));
      } else if (code === 'IT') {
        // Seamless 3D vertical planes: green (-X) | white (center) | red (+X)
        rgb = mixRGB(WHITE, GRN_IT, smoothstep(-0.32 + aa, -0.32 - aa, x));
        rgb = mixRGB(rgb, RED_IT, smoothstep(0.32 - aa, 0.32 + aa, x));
      } else if (code === 'SE') {
        // Seamless 3D Nordic cross wrapping cleanly around all 360 degrees
        const hBar = smoothstep(0.165 + aa, 0.165 - aa, Math.abs(y));
        const vBar = smoothstep(0.165 + aa, 0.165 - aa, Math.abs(x + 0.16));
        rgb = mixRGB(BLU_SE, YEL_SE, Math.max(hBar, vBar));
      } else if (code === 'GB') {
        // Accurate, seam-free 3D-projected Union Jack (proper counterchanged saltires + St. George's cross)
        const s1 = (y - 0.72 * x) * invDiagNorm; // signed distance to / diagonal
        const s2 = (y + 0.72 * x) * invDiagNorm; // signed distance to \ diagonal
        const diagW = Math.max(
          smoothstep(0.135 + aa, 0.135 - aa, Math.abs(s1)),
          smoothstep(0.135 + aa, 0.135 - aa, Math.abs(s2))
        );
        // Counterchanged St. Patrick's red half-saltires
        const pat1 = (x >= 0 ? (s1 <= 0 && s1 >= -0.068) : (s1 >= 0 && s1 <= 0.068)) ? 1 : 0;
        const pat2 = (x < 0 ? (s2 <= 0 && s2 >= -0.068) : (s2 >= 0 && s2 <= 0.068)) ? 1 : 0;
        // Soft anti-aliased edge on red saltires
        const pat1AA = x >= 0
          ? smoothstep(-0.068 - aa, -0.068 + aa, s1) * smoothstep(aa, -aa, s1)
          : smoothstep(-aa, aa, s1) * smoothstep(0.068 + aa, 0.068 - aa, s1);
        const pat2AA = x < 0
          ? smoothstep(-0.068 - aa, -0.068 + aa, s2) * smoothstep(aa, -aa, s2)
          : smoothstep(-aa, aa, s2) * smoothstep(0.068 + aa, 0.068 - aa, s2);
        const diagR = Math.max(pat1AA, pat2AA, (pat1 || pat2) * 0.0);

        const crossW = Math.max(
          smoothstep(0.205 + aa, 0.205 - aa, Math.abs(x)),
          smoothstep(0.205 + aa, 0.205 - aa, Math.abs(y))
        );
        const crossR = Math.max(
          smoothstep(0.122 + aa, 0.122 - aa, Math.abs(x)),
          smoothstep(0.122 + aa, 0.122 - aa, Math.abs(y))
        );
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
  tex.anisotropy = 8;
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

let baguetteTexCache = null;
function getBaguetteTex() {
  if (baguetteTexCache) return baguetteTexCache;
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#c98434');
  g.addColorStop(0.5, '#e8a84b');
  g.addColorStop(1, '#a96820');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  // Baked diagonal score marks
  ctx.strokeStyle = '#f6d595';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const x = 22 + i * 40;
    ctx.beginPath();
    ctx.moveTo(x - 10, 26);
    ctx.quadraticCurveTo(x + 6, 64, x - 4, 102);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  baguetteTexCache = tex;
  return tex;
}

function buildTopHatPart() {
  const hat = new THREE.Group();
  const silkMat = new THREE.MeshStandardMaterial({ color: 0x181a20, roughness: 0.42, metalness: 0.12 });
  const brimMat = new THREE.MeshStandardMaterial({ color: 0x12141a, roughness: 0.48, metalness: 0.1 });
  const bandMat = new THREE.MeshStandardMaterial({ color: 0x9b1c2c, roughness: 0.45, metalness: 0.08 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe8b943, roughness: 0.3, metalness: 0.72 });

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.06, 28), brimMat);
  brim.castShadow = true;
  hat.add(brim);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.41, 0.66, 28), silkMat);
  crown.position.y = 0.35;
  crown.castShadow = true;
  hat.add(crown);

  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.452, 0.452, 0.03, 28), silkMat);
  topCap.position.y = 0.68;
  hat.add(topCap);

  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.422, 0.415, 0.13, 28), bandMat);
  band.position.y = 0.11;
  hat.add(band);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.05), goldMat);
  buckle.position.set(0, 0.11, 0.42);
  hat.add(buckle);

  hat.position.set(0.06, 1.66, -0.02);
  hat.rotation.set(-0.08, 0, -0.14);
  return hat;
}

function buildMonoclePart() {
  const m = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe8be46, roughness: 0.25, metalness: 0.8 });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff4ff,
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    metalness: 0.05,
    depthWrite: false
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 12, 28), brassMat);
  m.add(ring);

  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.225, 24), lensMat);
  m.add(lens);

  // Subtle brass chain curving down right cheek
  const chainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.24, -0.02, -0.01),
    new THREE.Vector3(0.35, -0.26, -0.05),
    new THREE.Vector3(0.42, -0.52, -0.16),
    new THREE.Vector3(0.38, -0.66, -0.28)
  ]);
  const chain = new THREE.Mesh(new THREE.TubeGeometry(chainCurve, 18, 0.012, 6, false), brassMat);
  m.add(chain);

  m.position.set(0.275, 1.04, 1.04);
  m.rotation.y = 0.22;
  return m;
}

/**
 * Crisp stylized 3D Countryball props (NO awkward wings!).
 */
export function buildPropMesh(propId) {
  const g = new THREE.Group();
  if (!propId) return g;

  if (propId === 'tophat') {
    g.add(buildTopHatPart());
  } else if (propId === 'monocle') {
    g.add(buildMonoclePart());
  } else if (propId === 'tophat_monocle') {
    g.add(buildTopHatPart());
    g.add(buildMonoclePart());
  } else if (propId === 'sunglasses') {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x161820, roughness: 0.28, metalness: 0.45 });
    const lensMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.14, metalness: 0.65 });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.42 });

    for (const side of [-1, 1]) {
      const lx = side * 0.265;
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.23, 0.05), lensMat);
      lens.position.set(lx, 1.04, 1.045);
      lens.rotation.y = side * 0.22;
      g.add(lens);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.265, 0.036), frameMat);
      frame.position.set(lx, 1.04, 1.032);
      frame.rotation.y = side * 0.22;
      g.add(frame);

      const glint = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.01), glintMat);
      glint.position.set(lx - 0.08, 1.04, 1.074);
      glint.rotation.set(0, side * 0.22, -0.35);
      g.add(glint);

      // Temple arm
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.44), frameMat);
      arm.position.set(side * 0.48, 1.08, 0.85);
      arm.rotation.y = side * -0.18;
      g.add(arm);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.045), frameMat);
    bridge.position.set(0, 1.09, 1.06);
    g.add(bridge);
  } else if (propId === 'baguette') {
    const breadMat = new THREE.MeshStandardMaterial({
      map: getBaguetteTex(),
      roughness: 0.78,
      metalness: 0.0
    });
    const loaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 1.12, 10, 18), breadMat);
    loaf.castShadow = true;
    loaf.position.set(0.95, 0.92, 0.22);
    loaf.rotation.set(0.18, -0.25, -0.32);
    g.add(loaf);
  } else if (propId === 'plunger') {
    const handleMat = new THREE.MeshStandardMaterial({
      map: getWoodTex('oak', 1, 2),
      roughness: 0.72,
      metalness: 0.0
    });
    const rubberMat = new THREE.MeshStandardMaterial({
      color: 0xc24136,
      roughness: 0.62,
      metalness: 0.04
    });
    const holder = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 1.26, 14), handleMat);
    stick.position.y = 0.63;
    stick.castShadow = true;
    holder.add(stick);

    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), handleMat);
    knob.position.y = 1.26;
    holder.add(knob);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.23, 0.24, 18), rubberMat);
    cup.position.y = 0.02;
    cup.castShadow = true;
    holder.add(cup);

    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 10, 20), rubberMat);
    lip.rotation.x = Math.PI * 0.5;
    lip.position.y = -0.09;
    holder.add(lip);

    holder.position.set(-0.98, 0.36, 0.24);
    holder.rotation.set(0.12, 0.22, 0.28);
    g.add(holder);
  } else if (propId === 'beret') {
    const woolMat = new THREE.MeshStandardMaterial({ color: 0x263252, roughness: 0.9, metalness: 0.0 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x1a2238, roughness: 0.92, metalness: 0.0 });
    const disc = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16), woolMat);
    disc.scale.set(1.06, 0.32, 1.0);
    disc.castShadow = true;
    disc.position.set(-0.1, 1.72, -0.02);
    disc.rotation.set(-0.08, 0.08, 0.22);
    g.add(disc);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 10, 24), rimMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.set(-0.08, 1.62, -0.01);
    rim.rotation.y = 0.22;
    g.add(rim);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.034, 0.14, 10), rimMat);
    stem.position.set(-0.13, 1.92, -0.02);
    stem.rotation.z = 0.24;
    g.add(stem);
  } else if (propId === 'santa') {
    const redMat = new THREE.MeshStandardMaterial({ color: 0xd92038, roughness: 0.85, metalness: 0.0 });
    const furMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.94, metalness: 0.0 });

    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.135, 14, 28), furMat);
    trim.rotation.x = Math.PI * 0.5;
    trim.position.set(0.0, 1.56, -0.02);
    trim.castShadow = true;
    g.add(trim);

    const coneCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 1.56, -0.02),
      new THREE.Vector3(0.06, 1.92, -0.06),
      new THREE.Vector3(0.28, 2.18, -0.18),
      new THREE.Vector3(0.58, 2.02, -0.24),
      new THREE.Vector3(0.72, 1.76, -0.16)
    ]);
    // Tapered bent Santa cap built from segmented spheres/cones along the curve
    const segs = 12;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const p = coneCurve.getPoint(t);
      const r = 0.52 * (1 - t * 0.82);
      const blob = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), redMat);
      blob.position.copy(p);
      blob.castShadow = true;
      g.add(blob);
    }

    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), furMat);
    pom.position.set(0.74, 1.72, -0.14);
    pom.castShadow = true;
    g.add(pom);
  }

  return g;
}

/**
 * Stylized 3D Countryball with pure eye-only expressions and optional classic Countryball props.
 * UK ('GB') defaults to 'tophat_monocle' when `prop` is omitted (undefined).
 */
export function createCountryball(country = 'PL', expr = 'Happy', prop = undefined) {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);

  const bodyGeo = getBallGeometry();
  const bodyMat = new THREE.MeshStandardMaterial({
    map: getFlagTexture(country),
    roughness: 0.56,
    metalness: 0.0,
    envMapIntensity: 0.35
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

  const propHolder = new THREE.Group();
  pivot.add(propHolder);

  const { geo: sGeo, mat: sMat } = getContactShadowResources();
  const shadowDisc = new THREE.Mesh(sGeo, sMat);
  shadowDisc.position.y = 0.02;
  root.add(shadowDisc);

  let curCountry = '';
  let curExpr = '';
  let curProp = '__unset__';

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

  function setProp(p) {
    const clean = PROP_LIST.includes(p) ? p : '';
    if (clean === curProp) return;
    curProp = clean;
    while (propHolder.children.length) propHolder.remove(propHolder.children[0]);
    if (clean) propHolder.add(buildPropMesh(clean));
  }

  const initialProp = prop === undefined ? (country === 'GB' ? 'tophat_monocle' : '') : prop;
  setCountry(country);
  setExpr(expr);
  setProp(initialProp);

  return {
    root,
    pivot,
    shadowDisc,
    setCountry,
    setExpr,
    setProp,
    getProp: () => (curProp === '__unset__' ? '' : curProp)
  };
}
