import * as THREE from 'three';
import { instantiateModel } from './assets.js';
import { buildAccessoryMesh } from './polandball.js';

export const RIVER_Z0 = 48;
export const RIVER_Z1 = 84;
export const ROAD_Y = 0.03;
export const INTER_Y = 0.035;
export const CROSS_Y = 0.042;
export const PATH_Y = 0.055;
export const PLAZA_Y = 0.12;

export const CITY_ROADS = [
  { cx: -2,    cz: 36.0,  len: 148, wid: 8.4, dir: 'EW' }, // Wisłostrada Riverside Ave
  { cx: -26.5, cz: -17.0, len: 96,  wid: 6.6, dir: 'EW' }, // Aleje Jerozolimskie Downtown
  { cx: -20,   cz: 13.5,  len: 61,  wid: 8.2, dir: 'NS' }, // Świętokrzyski Blvd North (clears PKiN & Arcade!)
  { cx: -26,   cz: 98.0,  len: 20,  wid: 8.4, dir: 'NS' }, // South West Blvd
  { cx: 18,    cz: 40.0,  len: 8.0, wid: 8.4, dir: 'NS' }, // East Bridge Approach
  { cx: 18,    cz: 98.0,  len: 20,  wid: 8.4, dir: 'NS' }, // South East Blvd
  { cx: -57,   cz: 10.0,  len: 54,  wid: 6.8, dir: 'NS' }, // Financial District St
  { cx: -6,    cz: 93.0,  len: 112, wid: 7.6, dir: 'EW' }  // Praga South-Bank Ave
];

// [ix, iz, sx, sz, hasLight, arms]
export const INTERSECTIONS = [
  [-20, 36.0,  8.6, 8.8, true,  'NESW'],
  [18,  36.0,  8.8, 8.8, true,  'NESW'],
  [-57, 36.0,  7.2, 8.8, false, 'NEW'],
  [-20, -17.0, 8.6, 7.0, true,  'ESW'],
  [-57, -17.0, 7.2, 7.0, false, 'ESW'],
  [-26, 93.0,  9.0, 8.0, false, 'NESW'],
  [18,  93.0,  9.0, 8.0, false, 'NESW']
];

export const CITY_PATHS = [
  { x0: -48.0, x1: -44.8, z0: -12.5, z1: 31.6 },
  { x0: -52.5, x1: -24.2, z0: 9.2,   z1: 12.2 },
  { x0: 55.5,  x1: 58.8,  z0: 3.0,   z1: 31.6 },
  { x0: -56.0, x1: 46.0,  z0: 85.4,  z1: 88.6 }
];

export const CITY_PLAZAS = [
  { x0: -15.8, x1: 22.0,  z0: -13.5, z1: 31.6 }, // Central PKiN Plaza & Fountain
  { x0: -41.5, x1: -23.0, z0: -12.5, z1: 31.6 }, // West Music Lounge Plaza
  { x0: 22.0,  x1: 54.0,  z0: -12.5, z1: 31.6 }, // East Café & Boutique Square
  { x0: -74.0, x1: 70.0,  z0: 40.3,  z1: 46.8 }  // Vistula Riverside Promenade
];

// 3 Seamless Open-Plan Enterable Shops right on the main Warsaw Square (NO separate rooms / NO teleports!)
export const SHOPS = [
  {
    id: 'cafe',
    x0: 24, x1: 38, z0: -10, z1: 2, h: 5.4,
    door: [31, 2],
    doorSide: 'S',
    mapColor: '#d97757'
  },
  {
    id: 'arcade',
    x0: -38, x1: -24, z0: -10, z1: 2, h: 5.4,
    door: [-31, 2],
    doorSide: 'S',
    mapColor: '#6366f1'
  },
  {
    id: 'boutique',
    x0: 38, x1: 52, z0: 8, z1: 20, h: 5.4,
    door: [38, 14],
    doorSide: 'W',
    mapColor: '#eab308'
  }
];

export const TREE_COORDS = [
  { x: -16, z: -22, kind: 'pine' }, { x: 18, z: -22, kind: 'pine' },
  { x: -45, z: -8, kind: 'oak' },   { x: -45, z: 22, kind: 'oak' },
  { x: -40, z: 28, kind: 'pine' },  { x: -14, z: 42.5, kind: 'oak' },
  { x: -2, z: 42.5, kind: 'oak' },  { x: 9, z: 42.5, kind: 'oak' },
  { x: 29, z: 42.5, kind: 'oak' },  { x: 42, z: 42.5, kind: 'oak' },
  { x: -38, z: 42.5, kind: 'oak' }, { x: -50, z: 42.5, kind: 'pine' },
  { x: 56, z: 14, kind: 'oak' },    { x: 56, z: 26, kind: 'pine' },
  { x: 28, z: 27, kind: 'oak' },    { x: 46, z: 27, kind: 'oak' },
  { x: 11, z: 99, kind: 'oak' },    { x: 29, z: 99, kind: 'pine' },
  { x: -11, z: 99, kind: 'oak' },   { x: -38, z: 99, kind: 'oak' }
];

export function bridgeHeight(x, z) {
  if (x >= -30.5 && x <= -21.5 && z >= 44 && z <= 88) {
    return Math.sin(((z - 44) / 44) * Math.PI) * 2.5;
  }
  if (x >= 13.5 && x <= 22.5 && z >= 44 && z <= 88) {
    return Math.sin(((z - 44) / 44) * Math.PI) * 2.1;
  }
  return 0;
}

function makeCanvasTex(size, drawFn, repeatX = 1, repeatY = 1, isSRGB = true) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  drawFn(cv.getContext('2d'), size);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  if (isSRGB) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function subtractIntervals(a, b, blocks) {
  let segs = [[a, b]];
  for (const [ba, bb] of blocks) {
    const next = [];
    for (const [sa, sb] of segs) {
      if (bb <= sa || ba >= sb) { next.push([sa, sb]); continue; }
      if (sa < ba) next.push([sa, ba]);
      if (bb < sb) next.push([bb, sb]);
    }
    segs = next;
  }
  return segs.filter(([sa, sb]) => sb - sa > 0.6);
}

export function buildWorld(scene) {
  const colliders = [];
  const benches = [];
  const hatPedestals = [];
  const animatedProps = [];
  const shopRoofs = [];
  let fountainWaterMesh = null;
  let arcadeScreenMats = [];
  let jukeboxLight = null;

  const addCol = (x0, z0, x1, z1) => colliders.push({ x0, z0, x1, z1 });

  // Procedural 512x512 PBR Architectural Textures
  const texCobble = makeCanvasTex(512, (ctx, S) => {
    ctx.fillStyle = '#7e705e';
    ctx.fillRect(0, 0, S, S);
    let seed = 77;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const bh = 32, bw = 48;
    for (let r = 0; r < S / bh; r++) {
      const off = (r % 2) * (bw * 0.5);
      for (let c = -1; c < S / bw + 1; c++) {
        const v = Math.floor(156 + rng() * 34);
        ctx.fillStyle = `rgb(${v},${v - 11},${v - 26})`;
        ctx.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
      }
    }
  }, 16, 16);

  const texPath = makeCanvasTex(256, (ctx, S) => {
    ctx.fillStyle = '#d8ccb0';
    ctx.fillRect(0, 0, S, S);
    let seed = 13;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 650; i++) {
      const v = Math.floor(195 + rng() * 35);
      ctx.fillStyle = `rgba(${v},${v - 14},${v - 34},0.35)`;
      ctx.fillRect(rng() * S, rng() * S, 6, 6);
    }
  }, 6, 18);

  const texRoad = makeCanvasTex(512, (ctx, S) => {
    ctx.fillStyle = '#323741';
    ctx.fillRect(0, 0, S, S);
    let seed = 9;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2000; i++) {
      const g = Math.floor(42 + rng() * 24);
      ctx.fillStyle = `rgba(${g},${g + 3},${g + 8},0.35)`;
      ctx.fillRect(rng() * S, rng() * S, 3, 3);
    }
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(8, 0, 10, S);
    ctx.fillRect(S - 18, 0, 10, S);
    ctx.fillStyle = '#f8fafc';
    for (let y = 0; y < S; y += 64) {
      ctx.fillRect(S / 2 - 5, y + 10, 10, 34);
    }
  }, 1, 8);

  const texStone = makeCanvasTex(512, (ctx, S) => {
    ctx.fillStyle = '#c8b698';
    ctx.fillRect(0, 0, S, S);
    let seed = 109;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < S; y += 16) {
      const off = (y / 16) % 2 ? 16 : 0;
      for (let x = -16; x < S; x += 32) {
        const d = Math.floor(-12 + rng() * 22);
        ctx.fillStyle = `rgb(${204 + d},${186 + d},${158 + d})`;
        ctx.fillRect(x + off + 1, y + 1, 30, 14);
      }
    }
    const cols = 8, rows = 8, cw = S / cols, ch = S / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = '#a89477';
      ctx.fillRect(0, r * ch, S, 4);
      for (let c = 0; c < cols; c++) {
        const x = c * cw + 18, y = r * ch + 14, w = cw - 36, h = ch - 26;
        ctx.fillStyle = '#dfd0b8';
        ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
        const lit = rng() > 0.72;
        ctx.fillStyle = lit ? '#ffcb6b' : '#2d3b4d';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#d4c3a7';
        ctx.fillRect(x + w * 0.5 - 1.5, y, 3, h);
        ctx.fillRect(x, y + h * 0.44, w, 2.5);
      }
    }
  }, 2, 2);

  const texGlass = makeCanvasTex(512, (ctx, S) => {
    ctx.fillStyle = '#25394f';
    ctx.fillRect(0, 0, S, S);
    const cols = 16, rows = 24, cw = S / cols, ch = S / rows;
    let seed = 42;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v = rng();
        if (v > 0.84) ctx.fillStyle = '#ffd59a';
        else {
          const b = Math.floor(88 + v * 48);
          ctx.fillStyle = `rgb(${Math.floor(b * 0.58)},${Math.floor(b * 0.78)},${b})`;
        }
        ctx.fillRect(c * cw + 2, r * ch + 2.5, cw - 4, ch - 5);
      }
      ctx.fillStyle = '#1b2735';
      ctx.fillRect(0, r * ch, S, 2.5);
    }
  }, 2, 3);

  const texWood = makeCanvasTex(256, (ctx, S) => {
    ctx.fillStyle = '#6b4528';
    ctx.fillRect(0, 0, S, S);
    let seed = 21;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < S; y += 24) {
      const d = Math.floor(-12 + rng() * 24);
      ctx.fillStyle = `rgb(${112 + d},${74 + Math.floor(d * 0.7)},${44 + Math.floor(d * 0.4)})`;
      ctx.fillRect(0, y + 1, S, 22);
    }
  }, 3, 3);

  const texTerrazzo = makeCanvasTex(256, (ctx, S) => {
    ctx.fillStyle = '#f1e6d2';
    ctx.fillRect(0, 0, S, S);
    const sz = 64;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if ((r + c) % 2 === 0) {
          ctx.fillStyle = '#d9b59c';
          ctx.fillRect(c * sz, r * sz, sz, sz);
        }
      }
    }
  }, 4, 4);

  const texMarble = makeCanvasTex(256, (ctx, S) => {
    ctx.fillStyle = '#f5f1ea';
    ctx.fillRect(0, 0, S, S);
    const sz = 64;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#f6f2ec' : '#dfd7ca';
        ctx.fillRect(c * sz + 1, r * sz + 1, sz - 2, sz - 2);
      }
    }
  }, 4, 4);

  const addBox = (cx, y0, cz, sx, sy, sz, mat, collide = false, parent = scene) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    m.position.set(cx, y0 + sy * 0.5, cz);
    m.castShadow = sy > 0.35;
    m.receiveShadow = true;
    parent.add(m);
    if (collide) addCol(cx - sx * 0.5, cz - sz * 0.5, cx + sx * 0.5, cz + sz * 0.5);
    return m;
  };

  // --- 1. Sky Dome (Golden-Hour Warsaw Atmosphere!) ---
  const skyGeo = new THREE.SphereGeometry(340, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(0.68, 0.38, 0.62).normalize() },
      uTime: { value: 0 }
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vDir;
      uniform vec3 uSunDir;
      uniform float uTime;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
      }
      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 horizon = vec3(1.0, 0.72, 0.44);
        vec3 mid = vec3(0.56, 0.62, 0.78);
        vec3 zenith = vec3(0.18, 0.34, 0.64);
        vec3 col = mix(horizon, mid, smoothstep(0.0, 0.25, h));
        col = mix(col, zenith, smoothstep(0.18, 0.78, h));
        float sd = max(dot(d, normalize(uSunDir)), 0.0);
        col += vec3(1.0, 0.72, 0.38) * pow(sd, 5.0) * 0.45;
        col += vec3(1.6, 1.25, 0.85) * smoothstep(0.9965, 0.9994, sd);
        if (d.y > 0.03) {
          vec2 uv = d.xz / (d.y + 0.14) * 1.15 + vec2(uTime * 0.005, uTime * 0.002);
          float n = noise(uv)*0.55 + noise(uv*2.1+3.2)*0.3 + noise(uv*4.5)*0.15;
          float cm = smoothstep(0.52, 0.80, n) * smoothstep(0.03, 0.20, d.y) * smoothstep(0.92, 0.35, d.y);
          vec3 cCol = mix(vec3(0.94, 0.86, 0.80), vec3(1.18, 0.88, 0.62), pow(sd, 1.8) * 0.75 + 0.25);
          col = mix(col, cCol, cm * 0.56);
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // --- 2. Ground, Stone Embankments & Animated Vistula River (NO piers, NO boats!) ---
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x5c8544, roughness: 0.92 });
  const groundN = new THREE.Mesh(new THREE.BoxGeometry(560, 1.2, 178), grassMat);
  groundN.position.set(0, -0.6, -41);
  groundN.receiveShadow = true;
  scene.add(groundN);

  const groundS = new THREE.Mesh(new THREE.BoxGeometry(560, 1.2, 120), grassMat);
  groundS.position.set(0, -0.6, 144);
  groundS.receiveShadow = true;
  scene.add(groundS);

  const embMat = new THREE.MeshStandardMaterial({ color: 0xa79f91, roughness: 0.88 });
  addBox(0, -2.0, RIVER_Z0, 560, 2.24, 2.2, embMat);
  addBox(0, -2.0, RIVER_Z1, 560, 2.24, 2.2, embMat);

  // Promenade safety railings (continuous along whole Vistula bank!)
  const railMat = new THREE.MeshStandardMaterial({ color: 0x2f343d, metalness: 0.65, roughness: 0.35 });
  for (let x = -72; x <= 72; x += 6) {
    if (Math.abs(x + 26) < 5.5 || Math.abs(x - 18) < 5.5) continue;
    addBox(x, 0.24, 47.0, 5.6, 0.56, 0.22, railMat);
  }

  const waterGeo = new THREE.PlaneGeometry(560, RIVER_Z1 - RIVER_Z0, 64, 16);
  waterGeo.rotateX(-Math.PI * 0.5);
  const waterMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.68, 0.38, 0.62).normalize() }
    },
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vPos;
      uniform float uTime;
      uniform vec3 uSunDir;
      void main() {
        vec3 V = normalize(cameraPosition - vPos);
        float w1 = sin(vPos.x * 0.42 + uTime * 1.2 + sin(vPos.z * 0.52));
        float w2 = cos(vPos.z * 0.85 - uTime * 0.95 + vPos.x * 0.25);
        vec3 N = normalize(vec3(w1 * 0.045, 1.0, w2 * 0.052));
        vec3 R = reflect(-V, N);
        vec3 sky = mix(vec3(0.96, 0.72, 0.46), vec3(0.28, 0.50, 0.78), clamp(R.y * 1.45, 0.0, 1.0));
        vec3 deep = vec3(0.09, 0.22, 0.30);
        float fres = 0.24 + 0.72 * pow(1.0 - max(dot(N, V), 0.0), 3.0);
        vec3 col = mix(deep, sky, clamp(fres, 0.0, 0.94));
        vec3 H = normalize(normalize(uSunDir) + V);
        col += vec3(1.5, 1.15, 0.75) * pow(max(dot(N, H), 0.0), 96.0);
        float bank = smoothstep(2.2, 0.0, min(vPos.z - 48.0, 84.0 - vPos.z));
        col = mix(col, vec3(0.84, 0.80, 0.74), bank * 0.26);
        gl_FragColor = vec4(col, 0.94);
      }
    `
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(0, -1.38, (RIVER_Z0 + RIVER_Z1) * 0.5);
  scene.add(waterMesh);

  // --- 3. Roads, Intersections, Crosswalks, Paths & Plazas ---
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xc2b9a9, roughness: 0.82 });
  const interMat = new THREE.MeshStandardMaterial({ color: 0x323741, roughness: 0.86 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.65 });
  const pathMat = new THREE.MeshStandardMaterial({ map: texPath, roughness: 0.88 });
  const plazaMat = new THREE.MeshStandardMaterial({ map: texCobble, roughness: 0.85 });

  for (const rd of CITY_ROADS) {
    const sx = rd.dir === 'EW' ? rd.len : rd.wid;
    const sz = rd.dir === 'EW' ? rd.wid : rd.len;
    const rTex = texRoad.clone();
    rTex.needsUpdate = true;
    rTex.repeat.set(1, Math.max(1, Math.round(rd.len / 12)));
    const geo = new THREE.PlaneGeometry(rd.wid, rd.len);
    geo.rotateX(-Math.PI * 0.5);
    if (rd.dir === 'EW') geo.rotateY(Math.PI * 0.5);
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: rTex, roughness: 0.86 }));
    mesh.position.set(rd.cx, ROAD_Y, rd.cz);
    mesh.receiveShadow = true;
    scene.add(mesh);

    const x0 = rd.cx - sx * 0.5, x1 = rd.cx + sx * 0.5;
    const z0 = rd.cz - sz * 0.5, z1 = rd.cz + sz * 0.5;
    const curbW = 0.42, curbH = PLAZA_Y * 0.78;
    if (rd.dir === 'EW') {
      const blocks = [];
      for (const [ix, iz, isx, isz] of INTERSECTIONS) {
        if (Math.abs(iz - rd.cz) < (rd.wid + isz) * 0.5) blocks.push([ix - isx * 0.5 - 0.35, ix + isx * 0.5 + 0.35]);
      }
      for (const [sa, sb] of subtractIntervals(x0, x1, blocks)) {
        addBox((sa + sb) * 0.5, 0, z0 - curbW * 0.5, sb - sa, curbH, curbW, curbMat);
        addBox((sa + sb) * 0.5, 0, z1 + curbW * 0.5, sb - sa, curbH, curbW, curbMat);
      }
    } else {
      const blocks = [];
      for (const [ix, iz, isx, isz] of INTERSECTIONS) {
        if (Math.abs(ix - rd.cx) < (rd.wid + isx) * 0.5) blocks.push([iz - isz * 0.5 - 0.35, iz + isz * 0.5 + 0.35]);
      }
      for (const [sa, sb] of subtractIntervals(z0, z1, blocks)) {
        addBox(x0 - curbW * 0.5, 0, (sa + sb) * 0.5, curbW, curbH, sb - sa, curbMat);
        addBox(x1 + curbW * 0.5, 0, (sa + sb) * 0.5, curbW, curbH, sb - sa, curbMat);
      }
    }
  }

  for (const [ix, iz, sx, sz, hasLight, arms] of INTERSECTIONS) {
    const im = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), interMat);
    im.rotation.x = -Math.PI * 0.5;
    im.position.set(ix, INTER_Y, iz);
    im.receiveShadow = true;
    scene.add(im);

    for (let k = -3; k <= 3; k++) {
      const off = k * 1.02;
      if (Math.abs(off) < sx * 0.42) {
        if (arms.includes('N')) addBox(ix + off, CROSS_Y - 0.01, iz - sz * 0.5 - 1.05, 0.46, 0.015, 1.85, whiteMat);
        if (arms.includes('S')) addBox(ix + off, CROSS_Y - 0.01, iz + sz * 0.5 + 1.05, 0.46, 0.015, 1.85, whiteMat);
      }
      if (Math.abs(off) < sz * 0.42) {
        if (arms.includes('W')) addBox(ix - sx * 0.5 - 1.05, CROSS_Y - 0.01, iz + off, 1.85, 0.015, 0.46, whiteMat);
        if (arms.includes('E')) addBox(ix + sx * 0.5 + 1.05, CROSS_Y - 0.01, iz + off, 1.85, 0.015, 0.46, whiteMat);
      }
    }

    if (hasLight) {
      for (const [dx, dz] of [[-sx * 0.5 - 0.85, sz * 0.5 + 0.85], [sx * 0.5 + 0.85, -sz * 0.5 - 0.85]]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.8, 8), railMat);
        pole.position.set(ix + dx, 1.9, iz + dz);
        pole.castShadow = true;
        scene.add(pole);
        addBox(ix + dx, 3.1, iz + dz, 0.42, 1.05, 0.42, new THREE.MeshStandardMaterial({ color: 0x1e2028 }));
        addBox(ix + dx, 3.84, iz + dz + 0.22, 0.22, 0.22, 0.06, new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.2 }));
        addBox(ix + dx, 3.54, iz + dz + 0.22, 0.22, 0.22, 0.06, new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 0.7 }));
        addBox(ix + dx, 3.24, iz + dz + 0.22, 0.22, 0.22, 0.06, new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.2 }));
      }
    }
  }

  for (const p of CITY_PATHS) addBox((p.x0 + p.x1) * 0.5, 0, (p.z0 + p.z1) * 0.5, p.x1 - p.x0, PATH_Y, p.z1 - p.z0, pathMat);
  for (const pl of CITY_PLAZAS) addBox((pl.x0 + pl.x1) * 0.5, 0, (pl.z0 + pl.z1) * 0.5, pl.x1 - pl.x0, PLAZA_Y, pl.z1 - pl.z0, plazaMat);

  // --- 4. Warsaw Landmarks (PKiN, Varso, Złota 44, Skyline, Royal Castle, Old Town) ---
  const stoneMat = new THREE.MeshStandardMaterial({ map: texStone, roughness: 0.80 });
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xeadabf, roughness: 0.82 });
  const sandTrimMat = new THREE.MeshStandardMaterial({ color: 0xcab693, roughness: 0.76 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf6c744, metalness: 0.86, roughness: 0.22 });
  const glassMat = new THREE.MeshPhysicalMaterial({ map: texGlass, roughness: 0.16, metalness: 0.55, clearcoat: 0.85, clearcoatRoughness: 0.12 });

  const PK_X = 0, PK_Z = -34;
  addBox(PK_X, 0, PK_Z, 32, 4.6, 22, stoneMat, true);
  addBox(PK_X, 0, PK_Z + 11.4, 16, 0.55, 1.1, sandTrimMat);
  addBox(PK_X, 0.55, PK_Z + 11.1, 14, 0.55, 0.85, sandTrimMat);
  for (let cx = -13.5; cx <= 13.5; cx += 3.0) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 4.4, 10), sandMat);
    col.position.set(PK_X + cx, 2.4, PK_Z + 11.2);
    col.castShadow = true;
    scene.add(col);
  }
  addBox(PK_X, 4.6, PK_Z, 32.8, 0.75, 22.8, sandTrimMat);
  addBox(PK_X - 20.5, 0, PK_Z + 1, 9.5, 3.8, 15, stoneMat, true);
  addBox(PK_X + 20.5, 0, PK_Z + 1, 9.5, 3.8, 15, stoneMat, true);
  for (const sx of [-9.5, 9.5]) for (const sz of [-6.5, 6.5]) {
    addBox(PK_X + sx, 4.6, PK_Z + sz, 6.8, 11.4, 6.8, stoneMat);
    addBox(PK_X + sx, 16.0, PK_Z + sz, 5.2, 4.0, 5.2, stoneMat);
    addBox(PK_X + sx, 20.0, PK_Z + sz, 3.2, 2.0, 3.2, sandTrimMat);
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.45, 3.4, 8), goldMat);
    sp.position.set(PK_X + sx, 23.7, PK_Z + sz);
    scene.add(sp);
  }
  addBox(PK_X, 4.6, PK_Z, 14.5, 21.0, 14.5, stoneMat);
  for (const o of [-5.2, -2.6, 0, 2.6, 5.2]) {
    addBox(PK_X + o, 4.6, PK_Z + 7.45, 0.72, 21.0, 0.65, sandTrimMat);
    addBox(PK_X + o, 4.6, PK_Z - 7.45, 0.72, 21.0, 0.65, sandTrimMat);
    addBox(PK_X + 7.45, 4.6, PK_Z + o, 0.65, 21.0, 0.72, sandTrimMat);
    addBox(PK_X - 7.45, 4.6, PK_Z + o, 0.65, 21.0, 0.72, sandTrimMat);
  }
  addBox(PK_X, 25.6, PK_Z, 10.6, 5.2, 10.6, sandMat);
  const dialMat = new THREE.MeshStandardMaterial({ color: 0xf9f3e2, roughness: 0.4 });
  const handMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 });
  for (const [fx, fz, dx, dz] of [[PK_X, PK_Z + 5.38, 0, 1], [PK_X, PK_Z - 5.38, 0, -1], [PK_X + 5.38, PK_Z, 1, 0], [PK_X - 5.38, PK_Z, -1, 0]]) {
    addBox(fx, 26.5, fz, dx ? 0.24 : 3.6, 3.6, dz ? 0.24 : 3.6, goldMat);
    addBox(fx + dx * 0.14, 26.82, fz + dz * 0.14, dx ? 0.14 : 2.95, 2.95, dz ? 0.14 : 2.95, dialMat);
    addBox(fx + dx * 0.24, 28.25, fz + dz * 0.24, dx ? 0.12 : 0.18, 1.08, dz ? 0.12 : 0.18, handMat);
    addBox(fx + dx * 0.24 + (dz ? 0.36 : 0), 28.2, fz + dz * 0.24 + (dx ? 0.36 : 0), dx ? 0.12 : 0.88, 0.18, dz ? 0.12 : 0.88, handMat);
  }
  addBox(PK_X, 30.8, PK_Z, 6.4, 4.2, 6.4, sandTrimMat);
  const crownCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 2.6, 5.4, 12), sandMat);
  crownCyl.position.set(PK_X, 37.7, PK_Z);
  scene.add(crownCyl);
  const mainSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.42, 9.6, 10), goldMat);
  mainSpire.position.set(PK_X, 45.2, PK_Z);
  scene.add(mainSpire);

  // Skyscrapers (Varso, Złota 44 sail, steel-blue towers)
  addBox(-48, 0, -40, 11.5, 42, 10.5, glassMat, true);
  addBox(-50, 0, -40, 6.5, 33, 9.2, glassMat);
  addBox(-47, 42, -40, 7.2, 6, 7.2, glassMat);
  const vSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.4, 13, 8), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 }));
  vSpire.position.set(-46.5, 54.5, -40);
  scene.add(vSpire);

  const sailMat = new THREE.MeshPhysicalMaterial({ color: 0x6ea0cf, roughness: 0.18, metalness: 0.45, clearcoat: 0.7 });
  for (let k = 0; k < 10; k++) {
    const w = 10.0 - k * 0.46;
    const shX = Math.sin(k * 0.38) * 1.3;
    addBox(-23 + shX, k * 3.8, -38, w, 3.82, 7.8, sailMat, k === 0);
    addBox(-23 + shX, k * 3.8 + 3.6, -38, w + 0.3, 0.22, 8.1, new THREE.MeshStandardMaterial({ color: 0xeef2f6, metalness: 0.5, roughness: 0.3 }));
  }

  const skyline = [
    [-64, -30, 9.5, 25, 9.0, 0x3b5878], [-37, -50, 10.0, 30, 9.5, 0x4c6b86],
    [-14, -54, 9.5, 35, 9.0, 0x3f647a], [15, -54, 11.0, 32, 9.5, 0x5c7f99],
    [30, -50, 9.0, 26, 9.0, 0x425e7b],  [44, -46, 10.5, 30, 9.0, 0x385069],
    [-67, -8, 10.0, 15, 9.5, 0x607080]
  ];
  for (const [x, z, sx, sy, sz, col] of skyline) {
    addBox(x, 0, z, sx, sy, sz, new THREE.MeshPhysicalMaterial({ color: col, map: texGlass, roughness: 0.24, metalness: 0.45 }), true);
    addBox(x, sy, z, sx * 0.65, 1.5, sz * 0.65, railMat);
  }

  // Royal Castle & Old Town Row (backdrop north-east)
  const rcCoral = new THREE.MeshStandardMaterial({ color: 0xd37864, roughness: 0.8 });
  const rcCopper = new THREE.MeshStandardMaterial({ color: 0x469678, roughness: 0.55, metalness: 0.25 });
  addBox(47, 0, -19, 18, 7.6, 14, rcCoral, true);
  const rcRoof = new THREE.Mesh(new THREE.ConeGeometry(12.2, 4.2, 4), rcCopper);
  rcRoof.position.set(47, 9.7, -19);
  rcRoof.rotation.y = Math.PI * 0.25;
  rcRoof.scale.set(1.05, 1, 0.82);
  scene.add(rcRoof);
  addBox(38, 0, -19, 4.2, 14.5, 4.2, rcCoral, true);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 16, 12), rcCopper);
  dome.position.set(38, 15.8, -19);
  scene.add(dome);
  const rcSpire = new THREE.Mesh(new THREE.ConeGeometry(0.65, 3.8, 8), goldMat);
  rcSpire.position.set(38, 18.8, -19);
  scene.add(rcSpire);

  // --- 5. Two Walkable Bridges (Świętokrzyski Cable-Stayed & Śląsko-Dąbrowski Arch) ---
  const bSeg = 18;
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x3b4049, roughness: 0.86 });
  const paraMat = new THREE.MeshStandardMaterial({ color: 0xe6e7ea, roughness: 0.72 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.75, roughness: 0.35 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, metalness: 0.5, roughness: 0.3 });

  const addBeam = (a, b, r, mat) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const dir = new THREE.Vector3().subVectors(vb, va);
    const len = dir.length();
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), mat);
    mesh.position.copy(va).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    scene.add(mesh);
  };

  for (let i = 0; i < bSeg; i++) {
    const z0 = 44 + (i / bSeg) * 44, z1 = 44 + ((i + 1) / bSeg) * 44;
    const y0 = bridgeHeight(-26, z0), y1 = bridgeHeight(-26, z1);
    const midY = (y0 + y1) * 0.5, midZ = (z0 + z1) * 0.5;
    const len = Math.hypot(z1 - z0, y1 - y0);
    const ang = Math.atan2(y1 - y0, z1 - z0);
    const dk = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.8, len + 0.08), deckMat);
    dk.position.set(-26, midY - 0.4, midZ);
    dk.rotation.x = -ang;
    dk.receiveShadow = true;
    dk.castShadow = true;
    scene.add(dk);
    for (const sx of [-30.2, -21.8]) {
      const pr = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, len + 0.08), paraMat);
      pr.position.set(sx, midY + 0.42, midZ);
      pr.rotation.x = -ang;
      scene.add(pr);
    }

    const ey0 = bridgeHeight(18, z0), ey1 = bridgeHeight(18, z1);
    const emidY = (ey0 + ey1) * 0.5;
    const elen = Math.hypot(z1 - z0, ey1 - ey0);
    const eang = Math.atan2(ey1 - ey0, z1 - z0);
    const edk = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.85, elen + 0.08), deckMat);
    edk.position.set(18, emidY - 0.42, midZ);
    edk.rotation.x = -eang;
    edk.receiveShadow = true;
    scene.add(edk);
    for (const sx of [13.8, 22.2]) {
      const pr = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, elen + 0.08), steelMat);
      pr.position.set(sx, emidY + 0.4, midZ);
      pr.rotation.x = -eang;
      scene.add(pr);
    }
    for (const rx of [19.2, 20.0]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, elen + 0.08), cableMat);
      rail.position.set(rx, emidY + 0.04, midZ);
      rail.rotation.x = -eang;
      scene.add(rail);
    }
  }
  addBeam([-30.2, -1.6, 58], [-26, 21, 58], 0.65, paraMat);
  addBeam([-21.8, -1.6, 58], [-26, 21, 58], 0.65, paraMat);
  addBox(-26, 9.0, 58, 5.8, 0.9, 1.1, paraMat);
  addBox(-26, 15.6, 58, 2.9, 0.8, 1.0, paraMat);
  for (let k = 1; k <= 7; k++) {
    const tzN = 45 + k * 1.6, tzS = 61 + k * 3.2;
    addBeam([-26, 20.5 - k * 0.4, 58], [-26, bridgeHeight(-26, tzN) + 0.35, tzN], 0.08, cableMat);
    addBeam([-26, 20.5 - k * 0.4, 58], [-26, bridgeHeight(-26, tzS) + 0.35, tzS], 0.08, cableMat);
  }
  for (const pz of [55, 66, 77]) {
    addBox(18, -2.0, pz, 8.6, bridgeHeight(18, pz) + 1.6, 2.0, embMat);
  }

  // --- 6. Central Plaza Sculpted Fountain (fountain.glb) ---
  const fountainGrp = instantiateModel('fountain', { targetHeight: 4.1, alignZ: false });
  fountainGrp.position.set(0, PLAZA_Y, 12);
  scene.add(fountainGrp);
  addCol(-2.0, 10.0, 2.0, 14.0);

  fountainWaterMesh = new THREE.Mesh(
    new THREE.CircleGeometry(1.02, 24),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.08, metalness: 0.1, clearcoat: 0.8, transparent: true, opacity: 0.86 })
  );
  fountainWaterMesh.rotation.x = -Math.PI * 0.5;
  fountainWaterMesh.position.set(0, PLAZA_Y + 1.56, 12);
  scene.add(fountainWaterMesh);

  // --- 7. THREE SEAMLESS OPEN-PLAN ENTERABLE SHOPS (NO separate interior rooms / NO teleports!) ---
  const clearGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff2ff,
    transparent: true,
    opacity: 0.24,
    roughness: 0.06,
    metalness: 0.1,
    reflectivity: 0.9,
    depthWrite: false
  });
  const trimDarkMat = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.55, metalness: 0.25 });

  function buildOpenShopShell({ x0, x1, z0, z1, h, wallMat, floorMat, roofMat, doorSide, doorCenter, doorW = 4.2, doorH = 3.8, lightColor = 0xffd28e, accentAwning = null }) {
    const cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
    const W = x1 - x0, D = z1 - z0;
    const t = 0.42;

    // Floor slab flush on plaza
    const fl = new THREE.Mesh(new THREE.BoxGeometry(W, 0.08, D), floorMat);
    fl.position.set(cx, PLAZA_Y + 0.04, cz);
    fl.receiveShadow = true;
    scene.add(fl);

    // Solid perimeter walls with wide open doorway + large transparent glass window cutouts!
    const buildGlassWall = (x, z, len, isNS, hasDoor) => {
      if (!hasDoor) {
        // Low kneewall + upper header + transparent panoramic window pane!
        const kw = isNS ? addBox(x, PLAZA_Y, z, t, 0.85, len, wallMat, true) : addBox(x, PLAZA_Y, z, len, 0.85, t, wallMat, true);
        if (isNS) {
          addBox(x, PLAZA_Y + h - 0.85, z, t, 0.85, len, wallMat);
          const gls = new THREE.Mesh(new THREE.BoxGeometry(0.10, h - 1.7, len - 0.4), clearGlassMat);
          gls.position.set(x, PLAZA_Y + 0.85 + (h - 1.7) * 0.5, z);
          scene.add(gls);
        } else {
          addBox(x, PLAZA_Y + h - 0.85, z, len, 0.85, t, wallMat);
          const gls = new THREE.Mesh(new THREE.BoxGeometry(len - 0.4, h - 1.7, 0.10), clearGlassMat);
          gls.position.set(x, PLAZA_Y + 0.85 + (h - 1.7) * 0.5, z);
          scene.add(gls);
        }
        return kw;
      }
      // Wall WITH wide open walk-through doorway!
      const sideLen = (len - doorW) * 0.5;
      const offset = doorW * 0.5 + sideLen * 0.5;
      if (isNS) {
        // Two flanking glass-front wings with 4-segment wall colliders leaving doorway 100% open!
        for (const s of [-1, 1]) {
          addBox(x, PLAZA_Y, z + s * offset, t, 0.85, sideLen, wallMat, true);
          addBox(x, PLAZA_Y + h - 0.85, z + s * offset, t, 0.85, sideLen, wallMat);
          const gls = new THREE.Mesh(new THREE.BoxGeometry(0.10, h - 1.7, sideLen - 0.3), clearGlassMat);
          gls.position.set(x, PLAZA_Y + 0.85 + (h - 1.7) * 0.5, z + s * offset);
          scene.add(gls);
          addBox(x, PLAZA_Y, z + s * (doorW * 0.5 + 0.12), 0.50, doorH + 0.25, 0.24, trimDarkMat);
        }
        addBox(x, PLAZA_Y + doorH, z, t + 0.08, h - doorH, doorW + 0.4, wallMat);
      } else {
        for (const s of [-1, 1]) {
          addBox(x + s * offset, PLAZA_Y, z, sideLen, 0.85, t, wallMat, true);
          addBox(x + s * offset, PLAZA_Y + h - 0.85, z, sideLen, 0.85, t, wallMat);
          const gls = new THREE.Mesh(new THREE.BoxGeometry(sideLen - 0.3, h - 1.7, 0.10), clearGlassMat);
          gls.position.set(x + s * offset, PLAZA_Y + 0.85 + (h - 1.7) * 0.5, z);
          scene.add(gls);
          addBox(x + s * (doorW * 0.5 + 0.12), PLAZA_Y, z, 0.24, doorH + 0.25, 0.50, trimDarkMat);
        }
        addBox(x, PLAZA_Y + doorH, z, doorW + 0.4, h - doorH, t + 0.08, wallMat);
      }
      // Subtle glowing doorway threshold mat
      const matMesh = new THREE.Mesh(
        new THREE.BoxGeometry(isNS ? 1.5 : doorW - 0.2, 0.04, isNS ? doorW - 0.2 : 1.5),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xf59e0b, emissiveIntensity: 0.45, roughness: 0.5 })
      );
      matMesh.position.set(x, PLAZA_Y + 0.05, z);
      scene.add(matMesh);
    };

    // Back solid walls (no window glare behind displays) + front glass storefront!
    if (doorSide === 'S') {
      addBox(cx, PLAZA_Y, z0, W, h, t, wallMat, true); // North solid back wall
      buildGlassWall(x0, cz, D, true, false);          // West glass window wall
      buildGlassWall(x1, cz, D, true, false);          // East glass window wall
      buildGlassWall(cx, z1, W, false, true);          // South open-door glass front
    } else if (doorSide === 'W') {
      addBox(x1, PLAZA_Y, cz, t, h, D, wallMat, true); // East solid back wall
      buildGlassWall(cx, z0, W, false, false);         // North glass window wall
      buildGlassWall(cx, z1, W, false, false);         // South glass window wall
      buildGlassWall(x0, cz, D, true, true);           // West open-door glass front
    }

    // Corner structural columns
    for (const px of [x0, x1]) for (const pz of [z0, z1]) {
      addBox(px, PLAZA_Y, pz, 0.62, h, 0.62, trimDarkMat, false);
    }

    // Roof group (fades transparently when camera moves inside or looks closely down!)
    const roofGrp = new THREE.Group();
    const rMat = roofMat.clone();
    rMat.transparent = true;
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(W + 0.8, 0.48, D + 0.8), rMat);
    roofSlab.position.set(cx, PLAZA_Y + h + 0.24, cz);
    roofSlab.castShadow = true;
    roofSlab.receiveShadow = true;
    roofGrp.add(roofSlab);

    if (accentAwning) {
      const awMat = accentAwning.clone();
      awMat.transparent = true;
      const aw = new THREE.Mesh(
        new THREE.BoxGeometry(doorSide === 'S' ? W + 0.4 : 1.7, 0.26, doorSide === 'S' ? 1.7 : D + 0.4),
        awMat
      );
      aw.position.set(doorSide === 'S' ? cx : x0 - 0.85, PLAZA_Y + doorH + 0.42, doorSide === 'S' ? z1 + 0.85 : cz);
      aw.rotation.x = doorSide === 'S' ? 0.24 : 0;
      aw.rotation.z = doorSide === 'W' ? -0.24 : 0;
      roofGrp.add(aw);
    }
    scene.add(roofGrp);
    shopRoofs.push({ x0, x1, z0, z1, h, group: roofGrp, mats: [rMat] });

    // Warm interior ceiling PointLight + hanging shade
    const pt = new THREE.PointLight(lightColor, 26, 22, 1.5);
    pt.position.set(cx, PLAZA_Y + h - 0.8, cz);
    scene.add(pt);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 0.4, 12), new THREE.MeshStandardMaterial({ color: 0xffe4a8, emissive: lightColor, emissiveIntensity: 1.5 }));
    shade.position.set(cx, PLAZA_Y + h - 0.55, cz);
    scene.add(shade);
    return pt;
  }

  // ---- SHOP 1: Warsaw Pierogi & Espresso Café (x: 24..38, z: -10..2, door South) ----
  buildOpenShopShell({
    x0: 24, x1: 38, z0: -10, z1: 2, h: 5.4,
    wallMat: new THREE.MeshStandardMaterial({ color: 0xf4e3ca, roughness: 0.78 }),
    floorMat: new THREE.MeshStandardMaterial({ map: texTerrazzo, roughness: 0.65 }),
    roofMat: new THREE.MeshStandardMaterial({ color: 0xa63c2e, roughness: 0.72 }),
    doorSide: 'S', doorCenter: [31, 2],
    lightColor: 0xffd088,
    accentAwning: new THREE.MeshStandardMaterial({ color: 0xc82333, roughness: 0.75 })
  });
  // Oak espresso bar counter + CC0 Coffee Machine + Donut & Croissant display!
  const counterMat = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.62 });
  const counterTopMat = new THREE.MeshStandardMaterial({ color: 0xfbf7f0, roughness: 0.25 });
  addBox(31, PLAZA_Y + 0.08, -7.2, 8.6, 1.15, 1.35, counterMat, true);
  addBox(31, PLAZA_Y + 1.23, -7.2, 8.9, 0.12, 1.55, counterTopMat);
  const coffee = instantiateModel('coffee-machine', { targetHeight: 1.05 });
  coffee.position.set(28.4, PLAZA_Y + 1.35, -7.2);
  scene.add(coffee);
  // Pastry display case + CC0 donut & croissant
  const pCase = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.72, 0.95), clearGlassMat);
  pCase.position.set(33.4, PLAZA_Y + 1.71, -7.1);
  scene.add(pCase);
  const donut = instantiateModel('donut', { targetWidth: 0.56 });
  donut.position.set(32.85, PLAZA_Y + 1.36, -7.1);
  scene.add(donut);
  const crois = instantiateModel('croissant', { targetWidth: 0.64 });
  crois.position.set(33.95, PLAZA_Y + 1.36, -7.1);
  scene.add(crois);
  // Café tables, cushion chairs, bookcase, rug, potted plant & Shiba mascot outside!
  const cafeTables = [[27.4, -2.5], [34.6, -2.5]];
  for (const [tx, tz] of cafeTables) {
    const tbl = instantiateModel('table-round', { targetWidth: 1.35 });
    tbl.position.set(tx, PLAZA_Y + 0.08, tz);
    scene.add(tbl);
    addCol(tx - 0.65, tz - 0.65, tx + 0.65, tz + 0.65);
    for (const s of [-1, 1]) {
      const ch = instantiateModel('chair-cushion', { targetHeight: 1.15, rotY: s < 0 ? Math.PI * 0.5 : -Math.PI * 0.5 });
      ch.position.set(tx + s * 1.32, PLAZA_Y + 0.08, tz);
      scene.add(ch);
    }
  }
  const cafeBook = instantiateModel('bookcase', { targetHeight: 2.8 });
  cafeBook.position.set(25.2, PLAZA_Y + 0.08, -9.2);
  scene.add(cafeBook);
  const cafeBook2 = instantiateModel('bookcase', { targetHeight: 2.8 });
  cafeBook2.position.set(36.8, PLAZA_Y + 0.08, -9.2);
  scene.add(cafeBook2);
  const cafePlant = instantiateModel('potted-plant', { targetHeight: 1.65 });
  cafePlant.position.set(25.6, PLAZA_Y + 0.08, 0.2);
  scene.add(cafePlant);
  const cafeRug = instantiateModel('rug', { targetWidth: 5.5, castShadow: false });
  cafeRug.position.set(31, PLAZA_Y + 0.09, -2.6);
  scene.add(cafeRug);
  // Outdoor cute Shiba companion resting near Café entrance!
  const shiba = instantiateModel('shiba', { targetHeight: 1.15, rotY: -0.45 });
  shiba.position.set(26.4, PLAZA_Y, 4.2);
  scene.add(shiba);

  // ---- SHOP 2: Warsaw Retro Arcade & Music Lounge (x: -38..-24, z: -10..2, door South) ----
  jukeboxLight = buildOpenShopShell({
    x0: -38, x1: -24, z0: -10, z1: 2, h: 5.4,
    wallMat: new THREE.MeshStandardMaterial({ color: 0x3b354a, roughness: 0.78 }),
    floorMat: new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.45 }),
    roofMat: new THREE.MeshStandardMaterial({ color: 0x2f3160, roughness: 0.65 }),
    doorSide: 'S', doorCenter: [-31, 2],
    lightColor: 0xa5b4fc,
    accentAwning: new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.6 })
  });
  const piano = instantiateModel('piano', { targetHeight: 1.85, rotY: 0.25 });
  piano.position.set(-34.2, PLAZA_Y + 0.08, -5.8);
  scene.add(piano);
  addCol(-35.7, -7.2, -32.7, -4.4);

  const juke = instantiateModel('jukebox', { targetHeight: 2.25, rotY: 0.0 });
  juke.position.set(-28.4, PLAZA_Y + 0.08, -8.4);
  scene.add(juke);
  addCol(-29.2, -9.2, -27.6, -7.6);

  for (const ax of [-26.2, -26.2]) {
    const az = ax === -26.2 && arcadeScreenMats.length === 0 ? -4.5 : -2.2;
    const arc = instantiateModel('arcade', { targetHeight: 2.15, rotY: -Math.PI * 0.5 });
    arc.position.set(ax, PLAZA_Y + 0.08, az);
    scene.add(arc);
    const scrMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.4, roughness: 0.2 });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.52), scrMat);
    scr.position.set(ax - 0.52, PLAZA_Y + 1.38, az);
    scr.rotation.y = -Math.PI * 0.5;
    scene.add(scr);
    arcadeScreenMats.push(scrMat);
    addCol(ax - 0.65, az - 0.6, ax + 0.65, az + 0.6);
  }
  const loungeSofa = instantiateModel('sofa', { targetWidth: 3.1, rotY: Math.PI * 0.5 });
  loungeSofa.position.set(-36.2, PLAZA_Y + 0.08, -1.6);
  scene.add(loungeSofa);
  addCol(-37.0, -3.1, -35.4, -0.1);
  const floorLamp = instantiateModel('lamp-floor', { targetHeight: 2.4 });
  floorLamp.position.set(-36.4, PLAZA_Y + 0.08, -8.2);
  scene.add(floorLamp);
  const arcRug = instantiateModel('rug', { targetWidth: 5.8, castShadow: false });
  arcRug.position.set(-31, PLAZA_Y + 0.09, -3.2);
  scene.add(arcRug);
  const arcPlant = instantiateModel('potted-plant', { targetHeight: 1.65 });
  arcPlant.position.set(-25.4, PLAZA_Y + 0.08, 0.4);
  scene.add(arcPlant);

  // ---- SHOP 3: Old Town Hat & Souvenir Boutique (x: 38..52, z: 8..20, door West) ----
  buildOpenShopShell({
    x0: 38, x1: 52, z0: 8, z1: 20, h: 5.4,
    wallMat: new THREE.MeshStandardMaterial({ color: 0xf7efe0, roughness: 0.72 }),
    floorMat: new THREE.MeshStandardMaterial({ map: texMarble, roughness: 0.35 }),
    roofMat: new THREE.MeshStandardMaterial({ color: 0xb48628, roughness: 0.45, metalness: 0.35 }),
    doorSide: 'W', doorCenter: [38, 14],
    lightColor: 0xffe8a3,
    accentAwning: new THREE.MeshStandardMaterial({ color: 0xd9a026, roughness: 0.5 })
  });
  const hatStandMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.25 });
  const hatList = [
    { acc: 'hussar', x: 43.2, z: 10.6 },
    { acc: 'crown',  x: 48.2, z: 10.6 },
    { acc: 'beret',  x: 43.2, z: 17.4 },
    { acc: 'tophat', x: 48.2, z: 17.4 },
    { acc: 'rogat',  x: 49.6, z: 14.0 }
  ];
  for (const hs of hatList) {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.72, 1.05, 16), hatStandMat);
    ped.position.set(hs.x, PLAZA_Y + 0.56, hs.z);
    ped.castShadow = true;
    ped.receiveShadow = true;
    scene.add(ped);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.045, 8, 24), goldMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(hs.x, PLAZA_Y + 1.08, hs.z);
    scene.add(ring);
    const hatObj = buildAccessoryMesh(hs.acc);
    hatObj.position.set(hs.x, PLAZA_Y + 0.15, hs.z);
    hatObj.scale.setScalar(0.88);
    scene.add(hatObj);
    animatedProps.push({ obj: hatObj, baseY: PLAZA_Y + 0.15, speed: 1.15, phase: hs.x * 0.3 });
    hatPedestals.push({ acc: hs.acc, x: hs.x, z: hs.z });
    addCol(hs.x - 0.65, hs.z - 0.65, hs.x + 0.65, hs.z + 0.65);
  }
  const bBench = instantiateModel('bench-cushion', { targetHeight: 1.05, rotY: Math.PI * 0.5 });
  bBench.position.set(45.5, PLAZA_Y + 0.08, 14.0);
  scene.add(bBench);
  const bPlant = instantiateModel('potted-plant', { targetHeight: 1.65 });
  bPlant.position.set(40.0, PLAZA_Y + 0.08, 10.0);
  scene.add(bPlant);
  const bLamp = instantiateModel('lamp-floor', { targetHeight: 2.4 });
  bLamp.position.set(50.4, PLAZA_Y + 0.08, 10.0);
  scene.add(bLamp);

  // --- 8. Distant Horizon City Blocks & PGE Narodowy Stadium ---
  for (let i = -9; i <= 9; i++) {
    if (Math.abs(i) < 2) continue;
    addBox(i * 12, 0, -76, 9.8, 6 + ((i * 7 + 100) % 9), 9.5, new THREE.MeshStandardMaterial({ color: 0xc2b7a5, roughness: 0.85 }));
  }
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 5.8, 2.8),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf2f2ef : 0xdc2626, roughness: 0.55 })
    );
    panel.position.set(-4 + Math.cos(a) * 16, 2.9, 107 + Math.sin(a) * 11);
    panel.rotation.y = -a + Math.PI * 0.5;
    scene.add(panel);
  }
  const stRing = new THREE.Mesh(new THREE.TorusGeometry(14.5, 1.4, 10, 32), new THREE.MeshStandardMaterial({ color: 0xf8f8f6, roughness: 0.4 }));
  stRing.rotation.x = Math.PI * 0.5;
  stRing.scale.set(1.08, 0.78, 1);
  stRing.position.set(-4, 6.2, 107);
  scene.add(stRing);

  // --- 9. CC0 Trees, Double-Arm Streetlamps, Sittable Benches & Flower Pots ---
  for (const t of TREE_COORDS) {
    const mesh = instantiateModel(t.kind === 'pine' ? 'tree-pine' : 'tree-oak', {
      targetHeight: t.kind === 'pine' ? 9.4 : 6.4,
      rotY: (Math.sin(t.x * 1.7 + t.z * 2.3) + 1) * Math.PI
    });
    if (t.kind === 'pine') mesh.scale.set(1.55, 1.0, 1.55);
    mesh.position.set(t.x, 0, t.z);
    scene.add(mesh);
    addCol(t.x - 0.55, t.z - 0.55, t.x + 0.55, t.z + 0.55);
  }

  for (const [lx, lz] of [[-12, 43.2], [4, 43.2], [28, 43.2], [40, 43.2], [-36, 43.2], [-11, 4], [11, 4], [12, 20], [-12, 20]]) {
    const lmp = instantiateModel('lamp', { targetHeight: 4.3 });
    lmp.position.set(lx, PLAZA_Y, lz);
    scene.add(lmp);
  }

  const benchSpots = [
    { x: -11.2, z: 12, yaw: Math.PI * 0.5 },
    { x: 11.2,  z: 12, yaw: -Math.PI * 0.5 },
    { x: -6,    z: 42.2, yaw: Math.PI },
    { x: 12,    z: 42.2, yaw: Math.PI },
    { x: 24,    z: 6.5, yaw: 0 }
  ];
  for (const bs of benchSpots) {
    const bMesh = instantiateModel('bench', { targetHeight: 1.25, rotY: bs.yaw });
    bMesh.position.set(bs.x, PLAZA_Y, bs.z);
    scene.add(bMesh);
    benches.push({ x: bs.x, z: bs.z, yaw: bs.yaw, seatY: PLAZA_Y + 0.42 });
  }

  for (const [fx, fz] of [[-12.5, 2], [12.5, 2], [22.2, 1.2], [36.8, 3.8], [36.8, 19.0]]) {
    const fp = instantiateModel('flower-pot', { targetHeight: 1.05 });
    fp.position.set(fx, PLAZA_Y, fz);
    scene.add(fp);
  }

  function getGroundY(x, z) {
    const bh = bridgeHeight(x, z);
    if (bh > 0.001) return bh;
    for (const sh of SHOPS) {
      if (x >= sh.x0 && x <= sh.x1 && z >= sh.z0 && z <= sh.z1) return PLAZA_Y + 0.08;
    }
    for (const pl of CITY_PLAZAS) {
      if (x >= pl.x0 && x <= pl.x1 && z >= pl.z0 && z <= pl.z1) return PLAZA_Y;
    }
    for (const p of CITY_PATHS) {
      if (x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1) return PATH_Y;
    }
    for (const rd of CITY_ROADS) {
      const hx = (rd.dir === 'EW' ? rd.len : rd.wid) * 0.5;
      const hz = (rd.dir === 'EW' ? rd.wid : rd.len) * 0.5;
      if (Math.abs(x - rd.cx) <= hx && Math.abs(z - rd.cz) <= hz) return ROAD_Y;
    }
    return 0;
  }

  function resolveMove(x, z, r = 0.88) {
    x = Math.max(-70, Math.min(70, x));
    z = Math.max(-50, Math.min(98, z));
    const onW = x >= -29.4 && x <= -22.6;
    const onE = x >= 14.6 && x <= 21.4;
    if (!onW && !onE) {
      if (z > RIVER_Z0 - r - 1.1 && z < (RIVER_Z0 + RIVER_Z1) * 0.5) z = RIVER_Z0 - r - 1.1;
      if (z >= (RIVER_Z0 + RIVER_Z1) * 0.5 && z < RIVER_Z1 + r + 1.1) z = RIVER_Z1 + r + 1.1;
    }
    for (const c of colliders) {
      const nx = Math.max(c.x0, Math.min(x, c.x1));
      const nz = Math.max(c.z0, Math.min(z, c.z1));
      const dx = x - nx;
      const dz = z - nz;
      const d2 = dx * dx + dz * dz;
      if (d2 < r * r) {
        if (d2 > 1e-6) {
          const d = Math.sqrt(d2);
          x = nx + (dx / d) * r;
          z = nz + (dz / d) * r;
        } else {
          x = c.x0 - r;
        }
      }
    }
    return [x, z];
  }

  function getActiveShop(x, z) {
    for (const sh of SHOPS) {
      if (x >= sh.x0 - 0.6 && x <= sh.x1 + 0.6 && z >= sh.z0 - 0.6 && z <= sh.z1 + 0.6) return sh;
    }
    return null;
  }

  function update(time, dt, player, camPos, jukeboxPlaying, arcadePlaying) {
    skyMat.uniforms.uTime.value = time;
    waterMat.uniforms.uTime.value = time;
    if (fountainWaterMesh) fountainWaterMesh.rotation.z = time * 0.15;

    for (const a of animatedProps) {
      a.obj.rotation.y += dt * a.speed;
      a.obj.position.y = a.baseY + Math.sin(time * 2.2 + a.phase) * 0.08;
    }

    // Fade shop roof smoothly when player or camera is inside so interiors stay crystal-clear!
    for (const sr of shopRoofs) {
      const inside =
        (player.x >= sr.x0 - 0.5 && player.x <= sr.x1 + 0.5 && player.z >= sr.z0 - 0.5 && player.z <= sr.z1 + 0.5) ||
        (camPos.x >= sr.x0 - 1.5 && camPos.x <= sr.x1 + 1.5 && camPos.z >= sr.z0 - 1.5 && camPos.z <= sr.z1 + 1.5 && camPos.y < sr.h + 4.5);
      const targetOp = inside ? 0.12 : 1.0;
      for (const m of sr.mats) {
        m.opacity += (targetOp - m.opacity) * Math.min(1, dt * 8);
        m.depthWrite = m.opacity > 0.6;
      }
    }

    // Jukebox pulsing warm disco light!
    if (jukeboxLight) {
      if (jukeboxPlaying) {
        const hue = (time * 0.35) % 1;
        jukeboxLight.color.setHSL(hue, 0.78, 0.72);
        jukeboxLight.intensity = 34 + Math.sin(time * 12) * 8;
      } else {
        jukeboxLight.color.setHex(0xa5b4fc);
        jukeboxLight.intensity = 26;
      }
    }

    // Arcade cabinet screens pulse brightly while playing
    arcadeScreenMats.forEach((m, i) => {
      if (arcadePlaying) {
        m.emissive.setHSL(((time * 0.7 + i * 0.3) % 1), 0.9, 0.6);
        m.emissiveIntensity = 2.4;
      } else {
        m.emissive.setHex(i === 0 ? 0x38bdf8 : 0xf472b6);
        m.emissiveIntensity = 1.2;
      }
    });
  }

  return {
    CITY_ROADS,
    INTERSECTIONS,
    CITY_PATHS,
    CITY_PLAZAS,
    SHOPS,
    TREE_COORDS,
    RIVER_Z0,
    RIVER_Z1,
    benches,
    hatPedestals,
    getGroundY,
    resolveMove,
    getActiveShop,
    update,
    colliders
  };
}
