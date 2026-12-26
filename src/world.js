import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  buildStylizedTree,
  buildStreetLamp,
  buildParkBench,
  buildFlowerPlanter,
  buildSculptedFountain,
  buildCoffeeMachine,
  buildPastryTray,
  buildCafeTable,
  buildCafeChair,
  buildGamingDesk,
  buildGamingChair,
  buildGrandPiano,
  buildJukebox,
  buildLoungeSofa,
  buildFloorLamp,
  buildBookcase,
  buildPottedPlant,
  buildGalleryEasel,
  buildChimePedestal
} from './models.js';

export const RIVER_Z0 = 48;
export const RIVER_Z1 = 84;
export const ROAD_Y = 0.03;
export const INTER_Y = 0.036;
export const CROSS_Y = 0.044;
export const PATH_Y = 0.06;
export const PLAZA_Y = 0.12;

export const CITY_ROADS = [
  { cx: 0,    cz: -46.0, len: 156, wid: 7.4, dir: 'EW' }, // North Boulevard (behind PKiN!)
  { cx: 0,    cz: -17.0, len: 156, wid: 7.0, dir: 'EW' }, // Aleje Jerozolimskie Downtown
  { cx: 0,    cz: 36.0,  len: 156, wid: 8.4, dir: 'EW' }, // Wisłostrada Riverside Ave
  { cx: 0,    cz: 92.0,  len: 156, wid: 7.6, dir: 'EW' }, // Praga South-Bank Ave
  { cx: -54,  cz: -5.0,  len: 98,  wid: 7.2, dir: 'NS' }, // West Financial Blvd
  { cx: -20,  cz: -3.0,  len: 94,  wid: 8.0, dir: 'NS' }, // Świętokrzyski Blvd
  { cx: 56,   cz: -5.0,  len: 94,  wid: 7.2, dir: 'NS' }, // Old Town East Ave
  { cx: 18,   cz: 40.5,  len: 10,  wid: 8.4, dir: 'NS' }, // East Bridge Approach
  { cx: -26,  cz: 97.5,  len: 19,  wid: 8.4, dir: 'NS' }, // South West Blvd
  { cx: 18,   cz: 97.5,  len: 19,  wid: 8.4, dir: 'NS' }  // South East Blvd
];

// [ix, iz, sx, sz, hasLight, arms]
export const INTERSECTIONS = [
  [-54, -46, 7.6, 7.8, false, 'ESW'],
  [-20, -46, 8.4, 7.8, true,  'ESW'],
  [56,  -46, 7.6, 7.8, false, 'ESW'],
  [-54, -17, 7.6, 7.4, false, 'NESW'],
  [-20, -17, 8.4, 7.4, true,  'NESW'],
  [56,  -17, 7.6, 7.4, true,  'NESW'],
  [-54, 36,  7.6, 8.8, false, 'NEW'],
  [-20, 36,  8.4, 8.8, true,  'NESW'],
  [18,  36,  8.8, 8.8, true,  'NESW'],
  [56,  36,  7.6, 8.8, false, 'NEW'],
  [-26, 92,  8.8, 8.0, false, 'NESW'],
  [18,  92,  8.8, 8.0, false, 'NESW']
];

export const CITY_PATHS = [
  { x0: -48.5, x1: -42.5, z0: -12.5, z1: 31.6 },
  { x0: -49.5, x1: -24.2, z0: 9.2,   z1: 12.6 },
  { x0: 60.0,  x1: 63.6,  z0: -42.0, z1: 31.6 },
  { x0: -60.0, x1: 60.0,  z0: 85.4,  z1: 88.2 },
  { x0: -16.0, x1: 16.0,  z0: -42.0, z1: -39.0 }
];

export const CITY_PLAZAS = [
  { x0: -15.8, x1: 22.0,  z0: -13.5, z1: 31.6 }, // Central PKiN Plaza & Fountain
  { x0: -41.5, x1: -24.2, z0: -12.5, z1: 31.6 }, // West PC & Music Lounge Square
  { x0: 22.0,  x1: 52.0,  z0: -12.5, z1: 31.6 }, // East Café & Gallery Square
  { x0: -78.0, x1: 78.0,  z0: 40.3,  z1: 46.8 }  // Vistula Riverside Promenade
];

// Curbed manicured park lawns (intentional green pockets surrounded by warm stone!)
export const PARK_LAWNS = [
  { x0: -48.0, x1: -42.5, z0: -11.5, z1: 7.5 },
  { x0: -48.0, x1: -42.5, z0: 14.2,  z1: 29.5 },
  { x0: -14.5, x1: -2.0,  z0: 40.8,  z1: 46.0 },
  { x0: 26.0,  x1: 49.0,  z0: 40.8,  z1: 46.0 },
  { x0: -49.5, x1: -32.0, z0: 40.8,  z1: 46.0 },
  { x0: -52.0, x1: -32.0, z0: 97.0,  z1: 110.0 },
  { x0: 24.0,  x1: 48.0,  z0: 97.0,  z1: 110.0 }
];

// 3 Seamless Open-Plan Walk-In Venues right on the Warsaw square (NO separate teleport rooms!)
export const SHOPS = [
  { id: 'cafe',    x0: 24,  x1: 38,  z0: -10, z1: 2,  h: 5.5, door: [31, 2],  doorSide: 'S', mapColor: '#d97757' },
  { id: 'lounge',  x0: -38, x1: -24, z0: -10, z1: 2,  h: 5.5, door: [-31, 2], doorSide: 'S', mapColor: '#5b67e8' },
  { id: 'gallery', x0: 38,  x1: 52,  z0: 8,   z1: 20, h: 5.5, door: [38, 14], doorSide: 'W', mapColor: '#d9a441' }
];

export const TREE_COORDS = [
  { x: -16.5, z: -41.5, kind: 'oak' },  { x: 18.5, z: -41.5, kind: 'oak' },
  { x: -34.0, z: -41.5, kind: 'pine' }, { x: 34.0, z: -41.5, kind: 'oak' },
  { x: -45.2, z: -4.0,  kind: 'oak' },  { x: -45.2, z: 22.0,  kind: 'pine' },
  { x: -39.5, z: 27.5,  kind: 'oak' },  { x: -12.5, z: 43.2,  kind: 'oak' },
  { x: -4.0,  z: 43.2,  kind: 'oak' },  { x: 7.5,   z: 43.2,  kind: 'oak' },
  { x: 29.0,  z: 43.2,  kind: 'oak' },  { x: 42.5,  z: 43.2,  kind: 'oak' },
  { x: -37.0, z: 43.2,  kind: 'oak' },  { x: -46.5, z: 43.2,  kind: 'pine' },
  { x: 60.8,  z: -6.0,  kind: 'oak' },  { x: 60.8,  z: 24.0,  kind: 'pine' },
  { x: 28.0,  z: 27.0,  kind: 'oak' },  { x: 45.5,  z: 27.0,  kind: 'oak' },
  { x: -46.0, z: 101.0, kind: 'oak' },  { x: -36.0, z: 103.5, kind: 'pine' },
  { x: 29.0,  z: 101.5, kind: 'oak' },  { x: 42.0,  z: 103.0, kind: 'pine' }
];

// Records for minimap drawing of stylized Warsaw buildings
export const MAP_BUILDINGS = [];

// 42-node city-wide walkable waypoint graph for free-roaming silent European NPCs!
const RAW_WP = [
  /*  0 */ [0, 22.0],    /*  1 */ [-8.5, 19.5],  /*  2 */ [8.5, 19.5],   /*  3 */ [-9.0, 8.0],
  /*  4 */ [0, 4.5],     /*  5 */ [9.0, 8.0],    /*  6 */ [-10.0, -5.0], /*  7 */ [0, -8.5],
  /*  8 */ [10.0, -5.0], /*  9 */ [23.5, 8.0],   /* 10 */ [31.0, 8.0],   /* 11 */ [31.0, 2.0],
  /* 12 */ [31.0, -3.5], /* 13 */ [36.0, 14.0],  /* 14 */ [43.5, 14.0],  /* 15 */ [44.0, 24.5],
  /* 16 */ [26.0, 24.5], /* 17 */ [10.0, 28.5],  /* 18 */ [-10.0, 28.5], /* 19 */ [-25.0, 22.0],
  /* 20 */ [-31.0, 8.0], /* 21 */ [-31.0, 2.0],  /* 22 */ [-31.0, -3.5], /* 23 */ [-43.0, 11.0],
  /* 24 */ [-48.5, 22.0],/* 25 */ [-48.5, -5.0], /* 26 */ [-20.0, -17.0],/* 27 */ [-20.0, -40.5],
  /* 28 */ [0, -40.5],   /* 29 */ [20.0, -40.5], /* 30 */ [50.0, -40.5], /* 31 */ [50.0, -17.0],
  /* 32 */ [50.0, 28.5], /* 33 */ [18.0, 42.2],  /* 34 */ [38.0, 42.2],  /* 35 */ [-6.0, 42.2],
  /* 36 */ [-26.0, 42.2],/* 37 */ [-48.0, 42.2], /* 38 */ [-26.0, 66.0], /* 39 */ [-26.0, 86.8],
  /* 40 */ [18.0, 66.0], /* 41 */ [18.0, 86.8],  /* 42 */ [-2.0, 86.8],  /* 43 */ [34.0, 86.8]
];
const WP_EDGES = [
  [0,1],[0,2],[0,17],[0,18],[1,3],[1,18],[2,5],[2,17],[3,4],[3,6],[4,5],[4,7],[5,8],[5,9],
  [6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[10,13],[13,14],[13,15],[15,16],[16,17],[9,16],
  [18,19],[19,20],[20,21],[21,22],[19,23],[23,24],[23,25],[24,25],[25,26],[26,27],[27,28],
  [28,29],[29,30],[30,31],[31,32],[32,15],[32,34],[26,6],[17,33],[18,35],[33,34],[33,35],
  [35,36],[36,37],[37,24],[36,38],[38,39],[33,40],[40,41],[39,42],[41,42],[41,43],[31,13]
];
export const CITY_WAYPOINTS = RAW_WP.map(([x, z]) => ({ x, z, neighbors: [] }));
for (const [a, b] of WP_EDGES) {
  CITY_WAYPOINTS[a].neighbors.push(b);
  CITY_WAYPOINTS[b].neighbors.push(a);
}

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
  MAP_BUILDINGS.length = 0;
  const colliders = [];
  const camBlockers = []; // Solid tall buildings for camera ray clipping
  const benches = [];
  const pcDesks = [];
  const cafeChairs = [];
  const shopRoofs = [];
  const arcadeScreenMats = [];
  let jukeboxLight = null;
  let jukeboxNeonMats = [];
  let galleryLight = null;
  let chimeObj = null;
  let fountainRef = null;

  const addCol = (x0, z0, x1, z1, blocksCam = false) => {
    colliders.push({ x0, z0, x1, z1 });
    if (blocksCam) camBlockers.push({ x0, z0, x1, z1 });
  };

  // --- Shared Stylized PBR Textures (bright, crisp, zero dark/noisy pixels!) ---
  const texSidewalk = makeCanvasTex(256, (ctx, S) => {
    ctx.fillStyle = '#bfb4a2';
    ctx.fillRect(0, 0, S, S);
    const sz = 64;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const d = ((r * 7 + c * 13) % 5) * 3 - 6;
        ctx.fillStyle = `rgb(${206 + d},${196 + d},${180 + d})`;
        ctx.fillRect(c * sz + 2, r * sz + 2, sz - 4, sz - 4);
      }
    }
  }, 24, 24);

  const texCobble = makeCanvasTex(512, (ctx, S) => {
    ctx.fillStyle = '#9b8d7a';
    ctx.fillRect(0, 0, S, S);
    let seed = 77;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const bh = 32, bw = 48;
    for (let r = 0; r < S / bh; r++) {
      const off = (r % 2) * (bw * 0.5);
      for (let c = -1; c < S / bw + 1; c++) {
        const v = Math.floor(178 + rng() * 28);
        ctx.fillStyle = `rgb(${v},${v - 10},${v - 24})`;
        ctx.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
      }
    }
  }, 16, 16);

  const texPath = makeCanvasTex(256, (ctx, S) => {
    ctx.fillStyle = '#d6c8ad';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#cbbca0';
    for (let y = 0; y < S; y += 32) ctx.fillRect(0, y, S, 2);
    for (let x = 0; x < S; x += 48) ctx.fillRect(x, 0, 2, S);
  }, 6, 18);

  const texRoad = makeCanvasTex(512, (ctx, S) => {
    ctx.fillStyle = '#3f4654';
    ctx.fillRect(0, 0, S, S);
    let seed = 9;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 1200; i++) {
      const g = Math.floor(58 + rng() * 18);
      ctx.fillStyle = `rgba(${g},${g + 5},${g + 12},0.32)`;
      ctx.fillRect(rng() * S, rng() * S, 4, 4);
    }
    ctx.fillStyle = '#eef2f6';
    ctx.fillRect(10, 0, 12, S);
    ctx.fillRect(S - 22, 0, 12, S);
    ctx.fillStyle = '#f8fafc';
    for (let y = 0; y < S; y += 64) ctx.fillRect(S / 2 - 5, y + 10, 10, 34);
  }, 1, 8);

  const texStone = makeCanvasTex(512, (ctx, S) => {
    ctx.fillStyle = '#dfd0b4';
    ctx.fillRect(0, 0, S, S);
    const cols = 8, rows = 8, cw = S / cols, ch = S / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = '#c5b293';
      ctx.fillRect(0, r * ch, S, 4);
      for (let c = 0; c < cols; c++) {
        const x = c * cw + 16, y = r * ch + 14, w = cw - 32, h = ch - 26;
        ctx.fillStyle = '#f5ecd9';
        ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
        const lit = (r * 3 + c * 5) % 4 === 0;
        ctx.fillStyle = lit ? '#ffe29e' : '#6b8eb0';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#f0e5cf';
        ctx.fillRect(x + w * 0.5 - 1.5, y, 3, h);
        ctx.fillRect(x, y + h * 0.48, w, 2.5);
      }
    }
  }, 2, 2);

  // Bright daylight modern sky-blue reflective glass curtain wall (NO pitch-black blocks!)
  const texModernGlass = makeCanvasTex(512, (ctx, S) => {
    const grad = ctx.createLinearGradient(0, 0, 0, S);
    grad.addColorStop(0, '#9bd0f2');
    grad.addColorStop(0.55, '#6aa6d4');
    grad.addColorStop(1, '#4c7ea8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);
    const cols = 8, rows = 12, cw = S / cols, ch = S / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const warm = (r * 5 + c * 7) % 11 === 0;
        ctx.fillStyle = warm ? 'rgba(255,228,170,0.85)' : `rgba(255,255,255,${0.06 + ((r + c) % 3) * 0.05})`;
        ctx.fillRect(c * cw + 4, r * ch + 4, cw - 8, ch - 8);
      }
      ctx.fillStyle = 'rgba(226,238,248,0.62)';
      ctx.fillRect(0, r * ch, S, 4);
    }
    ctx.fillStyle = 'rgba(226,238,248,0.45)';
    for (let c = 0; c < cols; c++) ctx.fillRect(c * cw, 0, 3, S);
  }, 1, 2);

  const texWood = makeCanvasTex(256, (ctx, S) => {
    ctx.fillStyle = '#7d5232';
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 24) {
      const d = ((y / 24) % 3) * 6 - 6;
      ctx.fillStyle = `rgb(${132 + d},${88 + Math.floor(d * 0.7)},${54 + Math.floor(d * 0.4)})`;
      ctx.fillRect(0, y + 1, S, 22);
    }
  }, 3, 3);

  const texTerrazzo = makeCanvasTex(256, (ctx, S) => {
    ctx.fillStyle = '#f4ead8';
    ctx.fillRect(0, 0, S, S);
    const sz = 64;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if ((r + c) % 2 === 0) {
          ctx.fillStyle = '#e0bf9f';
          ctx.fillRect(c * sz, r * sz, sz, sz);
        }
      }
    }
  }, 4, 4);

  const texMarble = makeCanvasTex(256, (ctx, S) => {
    ctx.fillStyle = '#f6f2eb';
    ctx.fillRect(0, 0, S, S);
    const sz = 64;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#faf7f2' : '#e4dccd';
        ctx.fillRect(c * sz + 1, r * sz + 1, sz - 2, sz - 2);
      }
    }
  }, 4, 4);

  function makeTownhouseTex(baseHex, trimHex) {
    return makeCanvasTex(256, (ctx, S) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, S, S);
      // Horizontal floor cornices
      ctx.fillStyle = trimHex;
      for (let r = 1; r < 4; r++) ctx.fillRect(0, r * 64 - 4, S, 5);
      // Crisp framed European windows
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 3; c++) {
          const x = 22 + c * 78;
          const y = 16 + r * 64;
          ctx.fillStyle = '#f8f5ee';
          ctx.fillRect(x - 4, y - 4, 44, 42);
          const lit = (r + c) % 3 === 0;
          ctx.fillStyle = lit ? '#ffdf9a' : '#5f87ad';
          ctx.fillRect(x, y, 36, 34);
          ctx.fillStyle = '#f8f5ee';
          ctx.fillRect(x + 16.5, y, 3, 34);
          ctx.fillRect(x, y + 16, 36, 3);
        }
      }
    }, 1, 1);
  }

  const addBox = (cx, y0, cz, sx, sy, sz, mat, collide = false, parent = scene, blocksCam = false) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    m.position.set(cx, y0 + sy * 0.5, cz);
    m.castShadow = sy > 0.35;
    m.receiveShadow = true;
    parent.add(m);
    if (collide) addCol(cx - sx * 0.5, cz - sz * 0.5, cx + sx * 0.5, cz + sz * 0.5, blocksCam);
    return m;
  };

  // --- 1. Bright Sunlit Golden-Afternoon Sky Dome ---
  const skyGeo = new THREE.SphereGeometry(360, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(0.62, 0.48, 0.62).normalize() },
      uTime: { value: 0 }
    },
    vertexShader: `
      varying vec3 vDir;
      void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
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
        vec3 horizon = vec3(1.0, 0.85, 0.68);
        vec3 mid = vec3(0.58, 0.78, 0.96);
        vec3 zenith = vec3(0.24, 0.52, 0.86);
        vec3 col = mix(horizon, mid, smoothstep(0.0, 0.28, h));
        col = mix(col, zenith, smoothstep(0.22, 0.82, h));
        float sd = max(dot(d, normalize(uSunDir)), 0.0);
        col += vec3(1.0, 0.82, 0.52) * pow(sd, 6.0) * 0.38;
        col += vec3(1.4, 1.2, 0.9) * smoothstep(0.9968, 0.9994, sd);
        if (d.y > 0.04) {
          vec2 uv = d.xz / (d.y + 0.16) * 1.15 + vec2(uTime * 0.004, uTime * 0.0018);
          float n = noise(uv)*0.55 + noise(uv*2.1+3.2)*0.3 + noise(uv*4.5)*0.15;
          float cm = smoothstep(0.53, 0.82, n) * smoothstep(0.04, 0.22, d.y) * smoothstep(0.92, 0.35, d.y);
          col = mix(col, vec3(0.99, 0.96, 0.92), cm * 0.62);
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // --- 2. Fully Paved Urban Ground + Intentional Curbed Park Lawns (ZERO green void!) ---
  const sidewalkMat = new THREE.MeshStandardMaterial({ map: texSidewalk, roughness: 0.86 });
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x6ba64e, roughness: 0.90 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xc9beab, roughness: 0.82 });

  const cityNorth = new THREE.Mesh(new THREE.BoxGeometry(560, 1.2, 190), sidewalkMat);
  cityNorth.position.set(0, -0.6, -47);
  cityNorth.receiveShadow = true;
  scene.add(cityNorth);

  const citySouth = new THREE.Mesh(new THREE.BoxGeometry(560, 1.2, 140), sidewalkMat);
  citySouth.position.set(0, -0.6, 154);
  citySouth.receiveShadow = true;
  scene.add(citySouth);

  // Subtle green park beds framed by limestone curbs
  for (const lw of PARK_LAWNS) {
    const cx = (lw.x0 + lw.x1) * 0.5, cz = (lw.z0 + lw.z1) * 0.5;
    const sx = lw.x1 - lw.x0, sz = lw.z1 - lw.z0;
    addBox(cx, 0, cz, sx + 0.55, 0.11, sz + 0.55, curbMat);
    addBox(cx, 0, cz, sx, 0.14, sz, lawnMat);
  }

  // Stone Vistula Embankments + Safety Railings + Animated River (NO boats, NO piers!)
  const embMat = new THREE.MeshStandardMaterial({ color: 0xb5aa98, roughness: 0.84 });
  addBox(0, -2.0, RIVER_Z0, 560, 2.24, 2.2, embMat);
  addBox(0, -2.0, RIVER_Z1, 560, 2.24, 2.2, embMat);

  const railMat = new THREE.MeshStandardMaterial({ color: 0x333944, metalness: 0.6, roughness: 0.38 });
  for (let x = -74; x <= 74; x += 6) {
    if (Math.abs(x + 26) < 5.5 || Math.abs(x - 18) < 5.5) continue;
    addBox(x, 0.24, 47.0, 5.6, 0.56, 0.22, railMat);
  }

  const waterGeo = new THREE.PlaneGeometry(560, RIVER_Z1 - RIVER_Z0, 64, 16);
  waterGeo.rotateX(-Math.PI * 0.5);
  const waterMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3(0.62, 0.48, 0.62).normalize() } },
    vertexShader: `
      varying vec3 vPos;
      void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }
    `,
    fragmentShader: `
      varying vec3 vPos; uniform float uTime; uniform vec3 uSunDir;
      void main() {
        vec3 V = normalize(cameraPosition - vPos);
        float w1 = sin(vPos.x * 0.42 + uTime * 1.2 + sin(vPos.z * 0.52));
        float w2 = cos(vPos.z * 0.85 - uTime * 0.95 + vPos.x * 0.25);
        vec3 N = normalize(vec3(w1 * 0.04, 1.0, w2 * 0.048));
        vec3 R = reflect(-V, N);
        vec3 sky = mix(vec3(0.92, 0.84, 0.72), vec3(0.32, 0.62, 0.90), clamp(R.y * 1.45, 0.0, 1.0));
        vec3 deep = vec3(0.11, 0.34, 0.50);
        float fres = 0.28 + 0.68 * pow(1.0 - max(dot(N, V), 0.0), 3.0);
        vec3 col = mix(deep, sky, clamp(fres, 0.0, 0.92));
        vec3 H = normalize(normalize(uSunDir) + V);
        col += vec3(1.3, 1.1, 0.85) * pow(max(dot(N, H), 0.0), 96.0);
        gl_FragColor = vec4(col, 0.95);
      }
    `
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(0, -1.36, (RIVER_Z0 + RIVER_Z1) * 0.5);
  scene.add(waterMesh);

  // --- 3. Full Interconnected Roads, Crosswalks, Traffic Lights & Plazas ---
  const interMat = new THREE.MeshStandardMaterial({ color: 0x3f4654, roughness: 0.86 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.65 });
  const pathMat = new THREE.MeshStandardMaterial({ map: texPath, roughness: 0.86 });
  const plazaMat = new THREE.MeshStandardMaterial({ map: texCobble, roughness: 0.84 });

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
    const curbW = 0.40, curbH = 0.095;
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
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, 3.8, 8), railMat);
        pole.position.set(ix + dx, 1.9, iz + dz);
        pole.castShadow = true;
        scene.add(pole);
        addBox(ix + dx, 3.1, iz + dz, 0.40, 1.0, 0.40, new THREE.MeshStandardMaterial({ color: 0x202530 }));
        addBox(ix + dx, 3.82, iz + dz + 0.21, 0.20, 0.20, 0.06, new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.1 }));
        addBox(ix + dx, 3.53, iz + dz + 0.21, 0.20, 0.20, 0.06, new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 0.7 }));
        addBox(ix + dx, 3.24, iz + dz + 0.21, 0.20, 0.20, 0.06, new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.1 }));
      }
    }
  }

  for (const p of CITY_PATHS) addBox((p.x0 + p.x1) * 0.5, 0, (p.z0 + p.z1) * 0.5, p.x1 - p.x0, PATH_Y, p.z1 - p.z0, pathMat);
  for (const pl of CITY_PLAZAS) addBox((pl.x0 + pl.x1) * 0.5, 0, (pl.z0 + pl.z1) * 0.5, pl.x1 - pl.x0, PLAZA_Y, pl.z1 - pl.z0, plazaMat);

  // --- 4. Cohesive Stylized Building Helpers (35+ Warsaw Buildings!) ---
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xeee1ca, roughness: 0.80 });
  const sandTrimMat = new THREE.MeshStandardMaterial({ color: 0xd0be9e, roughness: 0.74 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0be42, metalness: 0.82, roughness: 0.24 });
  const roofClay = new THREE.MeshStandardMaterial({ color: 0xb64c38, roughness: 0.74 });
  const roofSlate = new THREE.MeshStandardMaterial({ color: 0x455a6e, roughness: 0.68 });
  const roofCopper = new THREE.MeshStandardMaterial({ color: 0x4b997e, roughness: 0.54, metalness: 0.22 });
  const lobbyMat = new THREE.MeshStandardMaterial({ color: 0xe8dfd0, roughness: 0.72 });
  const glassSkyMat = new THREE.MeshPhysicalMaterial({ map: texModernGlass, roughness: 0.16, metalness: 0.32, clearcoat: 0.85, clearcoatRoughness: 0.12 });
  const stoneMat = new THREE.MeshStandardMaterial({ map: texStone, roughness: 0.78 });

  const townhousePalettes = [
    ['#e59272', '#f7ebe2', roofClay],
    ['#e9c46a', '#fbf3dc', roofClay],
    ['#8bb8a8', '#eef6f3', roofSlate],
    ['#d98b8e', '#f9ebec', roofClay],
    ['#88a9cc', '#eaf1f8', roofSlate],
    ['#f0dfbd', '#fcf8ee', roofCopper],
    ['#c99c7b', '#f5ece4', roofClay]
  ];

  function addTownhouse(cx, cz, w, h, d, palIdx = 0) {
    const [baseCol, trimCol, rMat] = townhousePalettes[palIdx % townhousePalettes.length];
    const tex = makeTownhouseTex(baseCol, trimCol);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78 });
    addBox(cx, 0, cz, w, h, d, mat, true, scene, true);
    // Cornice ledge
    addBox(cx, h, cz, w + 0.35, 0.35, d + 0.35, sandTrimMat);
    // Pitched hip/gable roof
    const roofH = Math.min(3.4, d * 0.32 + 1.0);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.72, roofH, 4), rMat);
    rf.position.set(cx, h + 0.35 + roofH * 0.5, cz);
    rf.rotation.y = Math.PI * 0.25;
    rf.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    rf.castShadow = true;
    scene.add(rf);
    // Cute chimney
    addBox(cx + w * 0.24, h + 0.8, cz - d * 0.14, 0.65, roofH * 0.85, 0.65, sandTrimMat);
    MAP_BUILDINGS.push({ x0: cx - w * 0.5, z0: cz - d * 0.5, x1: cx + w * 0.5, z1: cz + d * 0.5, col: baseCol });
  }

  function addModernTower(cx, cz, w, h, d, tintHex = 0x7cb3dc) {
    // Ground-floor stone podium
    const podH = 4.2;
    addBox(cx, 0, cz, w + 0.8, podH, d + 0.8, lobbyMat, true, scene, true);
    addBox(cx, podH, cz, w + 1.1, 0.35, d + 1.1, sandTrimMat);
    // Bright reflective glass shaft
    const gm = glassSkyMat.clone();
    gm.color.setHex(tintHex);
    addBox(cx, podH, cz, w, h - podH, d, gm, false);
    // Crisp rooftop crown parapet & penthouse
    addBox(cx, h, cz, w + 0.35, 0.55, d + 0.35, whiteMat);
    addBox(cx, h + 0.55, cz, w * 0.58, 2.2, d * 0.58, lobbyMat);
    MAP_BUILDINGS.push({ x0: cx - w * 0.5, z0: cz - d * 0.5, x1: cx + w * 0.5, z1: cz + d * 0.5, col: '#6999c4' });
  }

  // ---- A. PKiN (Warsaw Palace of Culture and Science) at (0, -32) ----
  const PK_X = 0, PK_Z = -31.5;
  addBox(PK_X, 0, PK_Z, 30, 4.8, 17, stoneMat, true, scene, true);
  // Front & back steps
  addBox(PK_X, 0, PK_Z + 9.0, 14, 0.5, 1.0, sandTrimMat);
  addBox(PK_X, 0, PK_Z - 9.0, 14, 0.5, 1.0, sandTrimMat);
  for (let cx = -12; cx <= 12; cx += 3.0) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 4.6, 10), sandMat);
    col.position.set(PK_X + cx, 2.4, PK_Z + 8.7);
    col.castShadow = true;
    scene.add(col);
    const colB = col.clone();
    colB.position.z = PK_Z - 8.7;
    scene.add(colB);
  }
  addBox(PK_X, 4.8, PK_Z, 30.8, 0.72, 17.8, sandTrimMat);
  for (const sx of [-8.8, 8.8]) for (const sz of [-4.6, 4.6]) {
    addBox(PK_X + sx, 4.8, PK_Z + sz, 6.4, 11.4, 6.0, stoneMat);
    addBox(PK_X + sx, 16.2, PK_Z + sz, 5.0, 4.0, 4.8, stoneMat);
    addBox(PK_X + sx, 20.2, PK_Z + sz, 3.0, 1.8, 3.0, sandTrimMat);
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.45, 3.4, 8), goldMat);
    sp.position.set(PK_X + sx, 23.7, PK_Z + sz);
    scene.add(sp);
  }
  addBox(PK_X, 4.8, PK_Z, 14.0, 20.8, 13.0, stoneMat);
  for (const o of [-4.8, -2.4, 0, 2.4, 4.8]) {
    addBox(PK_X + o, 4.8, PK_Z + 6.7, 0.65, 20.8, 0.6, sandTrimMat);
    addBox(PK_X + o, 4.8, PK_Z - 6.7, 0.65, 20.8, 0.6, sandTrimMat);
  }
  addBox(PK_X, 25.6, PK_Z, 10.4, 5.2, 10.2, sandMat);
  const dialMat = new THREE.MeshStandardMaterial({ color: 0xfef8e6, emissive: 0xffe4a8, emissiveIntensity: 0.25, roughness: 0.4 });
  const handMat = new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: 0.5 });
  for (const [fx, fz, dx, dz] of [[PK_X, PK_Z + 5.18, 0, 1], [PK_X, PK_Z - 5.18, 0, -1], [PK_X + 5.28, PK_Z, 1, 0], [PK_X - 5.28, PK_Z, -1, 0]]) {
    addBox(fx, 26.5, fz, dx ? 0.24 : 3.5, 3.5, dz ? 0.24 : 3.5, goldMat);
    addBox(fx + dx * 0.14, 26.82, fz + dz * 0.14, dx ? 0.14 : 2.85, 2.85, dz ? 0.14 : 2.85, dialMat);
    addBox(fx + dx * 0.24, 28.25, fz + dz * 0.24, dx ? 0.12 : 0.18, 1.05, dz ? 0.12 : 0.18, handMat);
    addBox(fx + dx * 0.24 + (dz ? 0.36 : 0), 28.2, fz + dz * 0.24 + (dx ? 0.36 : 0), dx ? 0.12 : 0.85, 0.18, dz ? 0.12 : 0.85, handMat);
  }
  addBox(PK_X, 30.8, PK_Z, 6.2, 4.2, 6.2, sandTrimMat);
  const crownCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 2.5, 5.4, 12), sandMat);
  crownCyl.position.set(PK_X, 37.7, PK_Z);
  scene.add(crownCyl);
  const mainSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.42, 9.6, 10), goldMat);
  mainSpire.position.set(PK_X, 45.2, PK_Z);
  scene.add(mainSpire);
  MAP_BUILDINGS.push({ x0: -15, z0: -40, x1: 15, z1: -23, col: '#e2c896' });

  // ---- B. North Boulevard City Row (directly behind PKiN — fixes the user's screenshot area!) ----
  addModernTower(-66, -59, 10.5, 28, 9.5, 0x8cc2eb);
  addModernTower(-42, -58, 11.0, 24, 9.5, 0xa8d5f2);
  addTownhouse(-29, -58, 9.5, 13.5, 9.5, 0);
  addTownhouse(-10, -58, 10.0, 14.5, 9.5, 1);
  addTownhouse(1,   -58, 9.5,  16.0, 9.5, 2);
  addTownhouse(12,  -58, 10.0, 13.0, 9.5, 3);
  addTownhouse(23,  -58, 9.5,  15.0, 9.5, 4);
  addTownhouse(35,  -58, 10.5, 14.0, 9.5, 5);
  addTownhouse(47,  -58, 9.5,  12.5, 9.5, 6);
  addTownhouse(67,  -58, 10.5, 14.5, 9.5, 0);

  // ---- C. West Modern Financial Skyline (bright glass + sky-blue reflections!) ----
  addModernTower(-38, -32, 10.5, 36, 9.5, 0x7cb3dc); // Varso inspired
  addModernTower(-66, -32, 10.5, 32, 9.5, 0x99cce8);
  addModernTower(-66, -10, 10.5, 22, 9.5, 0x82b8de);
  addModernTower(-66, 6,   10.5, 26, 9.5, 0xa5d4ed);
  addModernTower(-66, 22,  10.5, 19, 9.5, 0x8bc0e3);

  // Złota 44 inspired sleek curved glass sail tower
  const sailMat = new THREE.MeshPhysicalMaterial({ color: 0x82b8e0, roughness: 0.16, metalness: 0.35, clearcoat: 0.85 });
  for (let k = 0; k < 10; k++) {
    const w = 9.2 - k * 0.42;
    const shX = Math.sin(k * 0.38) * 1.1;
    addBox(-28 + shX, k * 3.6, -32, w, 3.62, 7.6, sailMat, k === 0, scene, k === 0);
    addBox(-28 + shX, k * 3.6 + 3.4, -32, w + 0.3, 0.22, 7.9, whiteMat);
  }
  MAP_BUILDINGS.push({ x0: -33, z0: -36, x1: -23, z1: -28, col: '#79add4' });

  // ---- D. Historic Warsaw Old Town (Royal Castle + 13 Colorful Kamienice!) ----
  const rcCoral = new THREE.MeshStandardMaterial({ color: 0xd97d66, roughness: 0.78 });
  addBox(30, 0, -31, 14, 7.8, 12, rcCoral, true, scene, true);
  const rcRoof = new THREE.Mesh(new THREE.ConeGeometry(9.8, 4.0, 4), roofCopper);
  rcRoof.position.set(30, 9.8, -31);
  rcRoof.rotation.y = Math.PI * 0.25;
  rcRoof.scale.set(1.05, 1, 0.86);
  scene.add(rcRoof);
  addBox(23.5, 0, -31, 3.8, 14.5, 3.8, rcCoral, true, scene, true);
  addBox(23.5, 14.5, -31, 4.15, 0.35, 4.15, sandTrimMat);
  const rcDome = new THREE.Mesh(new THREE.SphereGeometry(1.9, 16, 12), roofCopper);
  rcDome.position.set(23.5, 15.6, -31);
  scene.add(rcDome);
  const rcSpire = new THREE.Mesh(new THREE.ConeGeometry(0.55, 3.4, 8), goldMat);
  rcSpire.position.set(23.5, 18.4, -31);
  scene.add(rcSpire);
  MAP_BUILDINGS.push({ x0: 21, z0: -37, x1: 37, z1: -25, col: '#d97d66' });

  addTownhouse(43, -31, 8.2, 11.2, 10.5, 1);
  addTownhouse(67, -34, 9.0, 12.5, 9.5, 2);
  addTownhouse(67, -24, 9.0, 11.0, 8.5, 3);
  addTownhouse(67, -8,  9.0, 12.0, 8.8, 4);
  addTownhouse(67, 2,   9.0, 13.0, 8.8, 0);
  addTownhouse(67, 12,  9.0, 11.5, 8.8, 5);
  addTownhouse(67, 22,  9.0, 10.5, 8.8, 6);

  // ---- E. South Bank (Praga): PGE Narodowy Stadium + 6 Townhouses ----
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 5.8, 2.8),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf6f6f3 : 0xdc2626, roughness: 0.55 })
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
  addTownhouse(-62, 103, 9.5, 11.5, 9.0, 0);
  addTownhouse(-50, 103, 9.5, 12.5, 9.0, 3);
  addTownhouse(34,  103, 9.5, 11.0, 9.0, 4);
  addTownhouse(56,  103, 9.5, 13.0, 9.0, 1);
  addTownhouse(67,  103, 9.5, 10.8, 9.0, 5);

  // --- 5. Two Walkable Arch/Cable Bridges ---
  const bSeg = 18;
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x454c5a, roughness: 0.86 });
  const paraMat = new THREE.MeshStandardMaterial({ color: 0xecedef, roughness: 0.72 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x526378, metalness: 0.72, roughness: 0.35 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0xf6f7f9, metalness: 0.45, roughness: 0.3 });

  const addBeam = (a, b, r, mat) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const dir = new THREE.Vector3().subVectors(vb, va);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dir.length(), 6), mat);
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
    dk.position.set(-26, midY - 0.4, midZ); dk.rotation.x = -ang; dk.receiveShadow = true; dk.castShadow = true; scene.add(dk);
    for (const sx of [-30.2, -21.8]) {
      const pr = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, len + 0.08), paraMat);
      pr.position.set(sx, midY + 0.42, midZ); pr.rotation.x = -ang; scene.add(pr);
    }
    const ey0 = bridgeHeight(18, z0), ey1 = bridgeHeight(18, z1);
    const emidY = (ey0 + ey1) * 0.5;
    const elen = Math.hypot(z1 - z0, ey1 - ey0);
    const eang = Math.atan2(ey1 - ey0, z1 - z0);
    const edk = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.85, elen + 0.08), deckMat);
    edk.position.set(18, emidY - 0.42, midZ); edk.rotation.x = -eang; edk.receiveShadow = true; scene.add(edk);
    for (const sx of [13.8, 22.2]) {
      const pr = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, elen + 0.08), steelMat);
      pr.position.set(sx, emidY + 0.4, midZ); pr.rotation.x = -eang; scene.add(pr);
    }
    for (const rx of [19.2, 20.0]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, elen + 0.08), cableMat);
      rail.position.set(rx, emidY + 0.04, midZ); rail.rotation.x = -eang; scene.add(rail);
    }
  }
  addBeam([-30.2, -1.6, 58], [-26, 21, 58], 0.65, paraMat);
  addBeam([-21.8, -1.6, 58], [-26, 21, 58], 0.65, paraMat);
  addBox(-26, 9.0, 58, 5.8, 0.9, 1.1, paraMat);
  addBox(-26, 15.6, 58, 2.9, 0.8, 1.0, paraMat);
  for (let k = 1; k <= 7; k++) {
    addBeam([-26, 20.5 - k * 0.4, 58], [-26, bridgeHeight(-26, 45 + k * 1.6) + 0.35, 45 + k * 1.6], 0.08, cableMat);
    addBeam([-26, 20.5 - k * 0.4, 58], [-26, bridgeHeight(-26, 61 + k * 3.2) + 0.35, 61 + k * 3.2], 0.08, cableMat);
  }
  for (const pz of [55, 66, 77]) addBox(18, -2.0, pz, 8.6, bridgeHeight(18, pz) + 1.6, 2.0, embMat);

  // --- 6. Central Plaza Sculpted Fountain ---
  fountainRef = buildSculptedFountain();
  fountainRef.group.position.set(0, PLAZA_Y, 12);
  scene.add(fountainRef.group);
  addCol(-3.2, 8.8, 3.2, 15.2);

  // --- 7. THREE SEAMLESS OPEN-PLAN WALK-IN VENUES ---
  const clearGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff2ff, transparent: true, opacity: 0.22, roughness: 0.06, metalness: 0.1, reflectivity: 0.9, depthWrite: false
  });
  const trimDarkMat = new THREE.MeshStandardMaterial({ color: 0x302b28, roughness: 0.55, metalness: 0.2 });

  function buildOpenShopShell({ x0, x1, z0, z1, h, wallMat, floorMat, roofMat, doorSide, doorW = 4.4, doorH = 3.8, lightColor = 0xffd89c, accentAwning = null }) {
    const cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
    const W = x1 - x0, D = z1 - z0;
    const t = 0.42;

    const fl = new THREE.Mesh(new THREE.BoxGeometry(W, 0.08, D), floorMat);
    fl.position.set(cx, PLAZA_Y + 0.04, cz);
    fl.receiveShadow = true;
    scene.add(fl);

    const roofGrp = new THREE.Group();
    const rMat = roofMat.clone();
    rMat.transparent = true;
    const wFadeMat = wallMat.clone();
    wFadeMat.transparent = true;
    const fadeMats = [rMat, wFadeMat];

    const buildGlassWall = (x, z, len, isNS, hasDoor) => {
      if (!hasDoor) {
        if (isNS) {
          addBox(x, PLAZA_Y, z, t, 0.80, len, wallMat, true);
          addBox(x, PLAZA_Y + h - 0.80, z, t, 0.80, len, wFadeMat, false, roofGrp);
          const gls = new THREE.Mesh(new THREE.BoxGeometry(0.10, h - 1.6, len - 0.4), clearGlassMat);
          gls.position.set(x, PLAZA_Y + 0.80 + (h - 1.6) * 0.5, z);
          scene.add(gls);
        } else {
          addBox(x, PLAZA_Y, z, len, 0.80, t, wallMat, true);
          addBox(x, PLAZA_Y + h - 0.80, z, len, 0.80, t, wFadeMat, false, roofGrp);
          const gls = new THREE.Mesh(new THREE.BoxGeometry(len - 0.4, h - 1.6, 0.10), clearGlassMat);
          gls.position.set(x, PLAZA_Y + 0.80 + (h - 1.6) * 0.5, z);
          scene.add(gls);
        }
        return;
      }
      const sideLen = (len - doorW) * 0.5;
      const offset = doorW * 0.5 + sideLen * 0.5;
      if (isNS) {
        for (const s of [-1, 1]) {
          addBox(x, PLAZA_Y, z + s * offset, t, 0.80, sideLen, wallMat, true);
          addBox(x, PLAZA_Y + h - 0.80, z + s * offset, t, 0.80, sideLen, wFadeMat, false, roofGrp);
          const gls = new THREE.Mesh(new THREE.BoxGeometry(0.10, h - 1.6, sideLen - 0.3), clearGlassMat);
          gls.position.set(x, PLAZA_Y + 0.80 + (h - 1.6) * 0.5, z + s * offset);
          scene.add(gls);
          addBox(x, PLAZA_Y, z + s * (doorW * 0.5 + 0.12), 0.50, doorH + 0.25, 0.24, trimDarkMat);
        }
        addBox(x, PLAZA_Y + doorH, z, t + 0.08, h - doorH, doorW + 0.4, wFadeMat, false, roofGrp);
      } else {
        for (const s of [-1, 1]) {
          addBox(x + s * offset, PLAZA_Y, z, sideLen, 0.80, t, wallMat, true);
          addBox(x + s * offset, PLAZA_Y + h - 0.80, z, sideLen, 0.80, t, wFadeMat, false, roofGrp);
          const gls = new THREE.Mesh(new THREE.BoxGeometry(sideLen - 0.3, h - 1.6, 0.10), clearGlassMat);
          gls.position.set(x + s * offset, PLAZA_Y + 0.80 + (h - 1.6) * 0.5, z);
          scene.add(gls);
          addBox(x + s * (doorW * 0.5 + 0.12), PLAZA_Y, z, 0.24, doorH + 0.25, 0.50, trimDarkMat);
        }
        addBox(x, PLAZA_Y + doorH, z, doorW + 0.4, h - doorH, t + 0.08, wFadeMat, false, roofGrp);
      }
      const matMesh = new THREE.Mesh(
        new THREE.BoxGeometry(isNS ? 1.5 : doorW - 0.2, 0.04, isNS ? doorW - 0.2 : 1.5),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xf59e0b, emissiveIntensity: 0.35, roughness: 0.55 })
      );
      matMesh.position.set(x, PLAZA_Y + 0.05, z);
      scene.add(matMesh);
    };

    if (doorSide === 'S') {
      addBox(cx, PLAZA_Y, z0, W, h, t, wallMat, true);
      buildGlassWall(x0, cz, D, true, false);
      buildGlassWall(x1, cz, D, true, false);
      buildGlassWall(cx, z1, W, false, true);
    } else {
      addBox(x1, PLAZA_Y, cz, t, h, D, wallMat, true);
      buildGlassWall(cx, z0, W, false, false);
      buildGlassWall(cx, z1, W, false, false);
      buildGlassWall(x0, cz, D, true, true);
    }
    for (const px of [x0, x1]) for (const pz of [z0, z1]) addBox(px, PLAZA_Y, pz, 0.60, h, 0.60, trimDarkMat);

    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(W + 0.8, 0.48, D + 0.8), rMat);
    roofSlab.position.set(cx, PLAZA_Y + h + 0.24, cz);
    roofSlab.castShadow = true;
    roofSlab.receiveShadow = true;
    roofGrp.add(roofSlab);

    if (accentAwning) {
      const awMat = accentAwning.clone();
      awMat.transparent = true;
      fadeMats.push(awMat);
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
    shopRoofs.push({ x0, x1, z0, z1, h, group: roofGrp, mats: fadeMats });

    const pt = new THREE.PointLight(lightColor, 26, 22, 1.45);
    pt.position.set(cx, PLAZA_Y + h - 0.8, cz);
    scene.add(pt);
    const shadeMat = new THREE.MeshStandardMaterial({ color: 0xffe4a8, emissive: lightColor, emissiveIntensity: 1.4, transparent: true });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 0.36, 14), shadeMat);
    shade.position.set(cx, PLAZA_Y + h - 0.55, cz);
    roofGrp.add(shade);
    shopRoofs[shopRoofs.length - 1].mats.push(shadeMat);
    return pt;
  }

  // ---- VENUE 1: Warsaw Espresso & Bakery Café (x: 24..38, z: -10..2, door South) ----
  buildOpenShopShell({
    x0: 24, x1: 38, z0: -10, z1: 2, h: 5.5,
    wallMat: new THREE.MeshStandardMaterial({ color: 0xf5e6cf, roughness: 0.78 }),
    floorMat: new THREE.MeshStandardMaterial({ map: texTerrazzo, roughness: 0.62 }),
    roofMat: new THREE.MeshStandardMaterial({ color: 0xb24334, roughness: 0.72 }),
    doorSide: 'S',
    lightColor: 0xffd594,
    accentAwning: new THREE.MeshStandardMaterial({ color: 0xc92a3b, roughness: 0.75 })
  });
  const counterMat = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.6 });
  addBox(31, PLAZA_Y + 0.08, -7.2, 8.6, 1.15, 1.35, counterMat, true);
  addBox(31, PLAZA_Y + 1.23, -7.2, 8.9, 0.12, 1.55, new THREE.MeshStandardMaterial({ color: 0xfbf7f0, roughness: 0.25 }));
  const espresso = buildCoffeeMachine();
  espresso.position.set(28.3, PLAZA_Y + 1.35, -7.2);
  scene.add(espresso);
  const pTray = buildPastryTray();
  pTray.position.set(33.4, PLAZA_Y + 1.35, -7.1);
  scene.add(pTray);
  const pCase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.68, 0.96), clearGlassMat);
  pCase.position.set(33.4, PLAZA_Y + 1.70, -7.1);
  scene.add(pCase);

  for (const [tx, tz] of [[27.4, -2.5], [34.6, -2.5]]) {
    const tbl = buildCafeTable();
    tbl.position.set(tx, PLAZA_Y + 0.08, tz);
    scene.add(tbl);
    addCol(tx - 0.72, tz - 0.72, tx + 0.72, tz + 0.72);
    for (const s of [-1, 1]) {
      const ch = buildCafeChair();
      ch.position.set(tx + s * 1.25, PLAZA_Y + 0.08, tz);
      ch.rotation.y = s < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      scene.add(ch);
      cafeChairs.push({ x: tx + s * 1.25, z: tz, yaw: s < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, seatY: PLAZA_Y + 0.52 });
    }
  }
  const cb1 = buildBookcase(); cb1.position.set(25.3, PLAZA_Y + 0.08, -9.2); scene.add(cb1);
  const cb2 = buildBookcase(); cb2.position.set(36.7, PLAZA_Y + 0.08, -9.2); scene.add(cb2);
  const cp1 = buildPottedPlant(); cp1.position.set(25.5, PLAZA_Y + 0.08, 0.4); scene.add(cp1);
  const cRug = new THREE.Mesh(new RoundedBoxGeometry(5.6, 0.03, 3.8, 2, 0.01), new THREE.MeshStandardMaterial({ color: 0xb83c4b, roughness: 0.92 }));
  cRug.position.set(31, PLAZA_Y + 0.095, -2.5); cRug.receiveShadow = true; scene.add(cRug);

  // ---- VENUE 2: Warsaw PC & Music Lounge (x: -38..-24, z: -10..2, door South) ----
  jukeboxLight = buildOpenShopShell({
    x0: -38, x1: -24, z0: -10, z1: 2, h: 5.5,
    wallMat: new THREE.MeshStandardMaterial({ color: 0x4b5472, roughness: 0.76 }),
    floorMat: new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.48 }),
    roofMat: new THREE.MeshStandardMaterial({ color: 0x414a82, roughness: 0.65 }),
    doorSide: 'S',
    lightColor: 0xdbeafe,
    accentAwning: new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.58 })
  });
  const piano = buildGrandPiano();
  piano.position.set(-34.2, PLAZA_Y + 0.08, -6.0);
  piano.rotation.y = 0.22;
  scene.add(piano);
  addCol(-35.6, -7.2, -32.8, -4.8);

  const jukeObj = buildJukebox();
  jukeObj.group.position.set(-30.6, PLAZA_Y + 0.08, -8.8);
  scene.add(jukeObj.group);
  jukeboxNeonMats = jukeObj.neonMats;
  addCol(-31.4, -9.4, -29.8, -8.2);

  // 2 High-Detail Dual-Monitor RGB Gaming PC Desks along East Wall + 2 Back-East!
  const pcSpecs = [
    { x: -26.0, z: -5.2, rotY: -Math.PI * 0.5, chairX: -27.25, chairZ: -5.2, chairYaw: Math.PI * 0.5, acc: 0xd92638, v: 0 },
    { x: -26.0, z: -2.0, rotY: -Math.PI * 0.5, chairX: -27.25, chairZ: -2.0, chairYaw: Math.PI * 0.5, acc: 0x2563eb, v: 1 },
    { x: -28.0, z: -8.6, rotY: 0,              chairX: -28.0,  chairZ: -7.35, chairYaw: Math.PI, acc: 0x7c3aed, v: 1 }
  ];
  for (const ps of pcSpecs) {
    const dk = buildGamingDesk(ps.v);
    dk.group.position.set(ps.x, PLAZA_Y + 0.08, ps.z);
    dk.group.rotation.y = ps.rotY;
    scene.add(dk.group);
    const ch = buildGamingChair(ps.acc);
    ch.position.set(ps.chairX, PLAZA_Y + 0.08, ps.chairZ);
    ch.rotation.y = ps.chairYaw;
    scene.add(ch);
    pcDesks.push({ x: ps.chairX, z: ps.chairZ, yaw: ps.chairYaw, seatY: PLAZA_Y + 0.50, screenMats: dk.screenMats, rgbMat: dk.rgbMat });
    arcadeScreenMats.push(...dk.screenMats);
    if (ps.rotY === 0) addCol(ps.x - 1.1, ps.z - 0.5, ps.x + 1.1, ps.z + 0.5);
    else addCol(ps.x - 0.5, ps.z - 1.1, ps.x + 0.5, ps.z + 1.1);
  }
  const sofa = buildLoungeSofa(0x476591);
  sofa.position.set(-36.4, PLAZA_Y + 0.08, -1.5);
  sofa.rotation.y = Math.PI * 0.5;
  scene.add(sofa);
  addCol(-37.0, -2.9, -35.8, -0.1);
  const fLamp = buildFloorLamp(); fLamp.position.set(-36.5, PLAZA_Y + 0.08, -8.5); scene.add(fLamp);
  const lRug = new THREE.Mesh(new RoundedBoxGeometry(5.6, 0.03, 4.2, 2, 0.01), new THREE.MeshStandardMaterial({ color: 0x3b4a78, roughness: 0.92 }));
  lRug.position.set(-31.2, PLAZA_Y + 0.095, -2.8); lRug.receiveShadow = true; scene.add(lRug);

  // ---- VENUE 3: Warsaw Art & Flower Gallery (x: 38..52, z: 8..20, door West) ----
  galleryLight = buildOpenShopShell({
    x0: 38, x1: 52, z0: 8, z1: 20, h: 5.5,
    wallMat: new THREE.MeshStandardMaterial({ color: 0xf7f1e6, roughness: 0.72 }),
    floorMat: new THREE.MeshStandardMaterial({ map: texMarble, roughness: 0.34 }),
    roofMat: new THREE.MeshStandardMaterial({ color: 0xc29336, roughness: 0.48, metalness: 0.25 }),
    doorSide: 'W',
    lightColor: 0xffe8b0,
    accentAwning: new THREE.MeshStandardMaterial({ color: 0xd49d2a, roughness: 0.55 })
  });
  const easels = [
    { kind: 'pkin',    x: 42.6, z: 10.6, rotY: 0.42 },
    { kind: 'bridge',  x: 48.8, z: 10.6, rotY: -0.42 },
    { kind: 'oldtown', x: 42.6, z: 17.4, rotY: Math.PI - 0.42 },
    { kind: 'starry',  x: 48.8, z: 17.4, rotY: -Math.PI + 0.42 }
  ];
  for (const es of easels) {
    const eObj = buildGalleryEasel(es.kind);
    eObj.position.set(es.x, PLAZA_Y + 0.08, es.z);
    eObj.rotation.y = es.rotY;
    scene.add(eObj);
    addCol(es.x - 0.65, es.z - 0.65, es.x + 0.65, es.z + 0.65);
  }
  chimeObj = buildChimePedestal();
  chimeObj.group.position.set(45.6, PLAZA_Y + 0.08, 14.0);
  scene.add(chimeObj.group);
  addCol(44.9, 13.3, 46.3, 14.7);

  const gBench = buildParkBench();
  gBench.position.set(50.2, PLAZA_Y + 0.08, 14.0);
  gBench.rotation.y = -Math.PI * 0.5;
  scene.add(gBench);
  benches.push({ x: 50.2, z: 14.0, yaw: -Math.PI * 0.5, seatY: PLAZA_Y + 0.52 });
  const gp1 = buildPottedPlant(); gp1.position.set(40.0, PLAZA_Y + 0.08, 9.8); scene.add(gp1);
  const gp2 = buildPottedPlant(); gp2.position.set(40.0, PLAZA_Y + 0.08, 18.2); scene.add(gp2);
  const gLamp = buildFloorLamp(); gLamp.position.set(50.4, PLAZA_Y + 0.08, 9.8); scene.add(gLamp);

  // --- 8. Cohesive Stylized Trees, Streetlamps, Sittable Benches & Flower Planters ---
  TREE_COORDS.forEach((t, idx) => {
    const mesh = buildStylizedTree(t.kind, idx * 1.1);
    mesh.position.set(t.x, 0, t.z);
    scene.add(mesh);
    addCol(t.x - 0.55, t.z - 0.55, t.x + 0.55, t.z + 0.55);
  });

  const lampCoords = [
    [-12, 43.2], [4, 43.2], [28, 43.2], [40, 43.2], [-36, 43.2],
    [-11, 4], [11, 4], [12, 20], [-12, 20],
    [-14, -40.5], [14, -40.5], [32, -40.5], [-34, -40.5], [50, -40.5]
  ];
  for (const [lx, lz] of lampCoords) {
    const lmp = buildStreetLamp();
    lmp.position.set(lx, lz === -40.5 ? 0 : PLAZA_Y, lz);
    scene.add(lmp);
  }

  const benchSpots = [
    { x: -11.4, z: 12,   yaw: Math.PI * 0.5 },
    { x: 11.4,  z: 12,   yaw: -Math.PI * 0.5 },
    { x: -6.0,  z: 42.2, yaw: Math.PI },
    { x: 12.0,  z: 42.2, yaw: Math.PI },
    { x: 24.4,  z: 6.5,  yaw: 0 },
    { x: 0,     z: -42.0, yaw: Math.PI }
  ];
  for (const bs of benchSpots) {
    const bMesh = buildParkBench();
    bMesh.position.set(bs.x, bs.z < -20 ? 0 : PLAZA_Y, bs.z);
    bMesh.rotation.y = bs.yaw;
    scene.add(bMesh);
    benches.push({ x: bs.x, z: bs.z, yaw: bs.yaw, seatY: (bs.z < -20 ? 0 : PLAZA_Y) + 0.44 });
  }

  const planterCoords = [[-13.0, 1.5], [13.0, 1.5], [22.4, 2.2], [36.8, 3.8], [36.8, 19.0], [-6.5, -40.5], [6.5, -40.5]];
  planterCoords.forEach(([fx, fz], i) => {
    const fp = buildFlowerPlanter(i * 0.9);
    fp.position.set(fx, fz < -20 ? 0 : PLAZA_Y, fz);
    scene.add(fp);
    addCol(fx - 0.72, fz - 0.72, fx + 0.72, fz + 0.72);
  });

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
    x = Math.max(-72, Math.min(72, x));
    z = Math.max(-52, Math.min(98, z));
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

  // Pull camera closer if a solid building sits between target and desired camera position
  function clampCameraPos(target, desired) {
    const dx = desired.x - target.x;
    const dz = desired.z - target.z;
    let bestT = 1.0;
    for (const b of camBlockers) {
      const minX = b.x0 - 0.6, maxX = b.x1 + 0.6;
      const minZ = b.z0 - 0.6, maxZ = b.z1 + 0.6;
      let tmin = 0, tmax = bestT;
      if (Math.abs(dx) < 1e-6) {
        if (target.x < minX || target.x > maxX) continue;
      } else {
        const inv = 1 / dx;
        let t1 = (minX - target.x) * inv, t2 = (maxX - target.x) * inv;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }
      if (Math.abs(dz) < 1e-6) {
        if (target.z < minZ || target.z > maxZ) continue;
      } else {
        const inv = 1 / dz;
        let t1 = (minZ - target.z) * inv, t2 = (maxZ - target.z) * inv;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }
      if (tmin > 0.08 && tmin < bestT) bestT = tmin;
    }
    if (bestT < 0.99) {
      return new THREE.Vector3(target.x + dx * bestT, target.y + (desired.y - target.y) * bestT, target.z + dz * bestT);
    }
    return desired;
  }

  const galleryPalettes = [0xffe8b0, 0xfbcfe8, 0xbae6fd];
  function setGalleryMood(idx) {
    const col = galleryPalettes[idx % galleryPalettes.length];
    if (galleryLight) galleryLight.color.setHex(col);
    if (chimeObj) {
      chimeObj.orbMat.color.setHex(col);
      chimeObj.orbMat.emissive.setHex(col);
    }
  }

  function update(time, dt, player, camPos, jukeboxPlaying, pcActive) {
    skyMat.uniforms.uTime.value = time;
    waterMat.uniforms.uTime.value = time;
    if (fountainRef) {
      fountainRef.water.rotation.z = time * 0.25;
      fountainRef.bowlWater.rotation.z = -time * 0.35;
      fountainRef.jets.forEach((j, i) => {
        j.scale.y = 0.94 + Math.sin(time * 5.2 + i) * 0.06;
      });
    }
    if (chimeObj) {
      chimeObj.orb.rotation.y += dt * 0.8;
      chimeObj.orb.position.y = 1.56 + Math.sin(time * 2.1) * 0.06;
      chimeObj.halo.rotation.z += dt * 0.65;
    }

    for (const sr of shopRoofs) {
      const inside =
        (player.x >= sr.x0 - 0.5 && player.x <= sr.x1 + 0.5 && player.z >= sr.z0 - 0.5 && player.z <= sr.z1 + 0.5) ||
        (camPos.x >= sr.x0 - 1.6 && camPos.x <= sr.x1 + 1.6 && camPos.z >= sr.z0 - 1.6 && camPos.z <= sr.z1 + 1.6 && camPos.y < sr.h + 4.5);
      const targetOp = inside ? 0.10 : 1.0;
      for (const m of sr.mats) {
        m.opacity += (targetOp - m.opacity) * Math.min(1, dt * 8);
        m.depthWrite = m.opacity > 0.6;
      }
    }

    if (jukeboxLight) {
      if (jukeboxPlaying) {
        const hue = (time * 0.35) % 1;
        jukeboxLight.color.setHSL(hue, 0.72, 0.74);
        jukeboxLight.intensity = 34 + Math.sin(time * 10) * 7;
        jukeboxNeonMats.forEach((m, i) => {
          m.emissive.setHSL((hue + i * 0.25) % 1, 0.85, 0.6);
          m.emissiveIntensity = 2.0;
        });
      } else {
        jukeboxLight.color.setHex(0xc7d2fe);
        jukeboxLight.intensity = 26;
        jukeboxNeonMats.forEach((m, i) => {
          m.emissive.setHex(i === 0 ? 0xfbbf24 : 0x38bdf8);
          m.emissiveIntensity = 1.25;
        });
      }
    }

    arcadeScreenMats.forEach((m, i) => {
      m.emissiveIntensity = pcActive ? 1.45 + Math.sin(time * 5 + i) * 0.25 : 0.92;
    });
  }

  return {
    CITY_ROADS,
    INTERSECTIONS,
    CITY_PATHS,
    CITY_PLAZAS,
    PARK_LAWNS,
    SHOPS,
    TREE_COORDS,
    MAP_BUILDINGS,
    CITY_WAYPOINTS,
    RIVER_Z0,
    RIVER_Z1,
    benches,
    pcDesks,
    cafeChairs,
    getGroundY,
    resolveMove,
    getActiveShop,
    clampCameraPos,
    setGalleryMood,
    update,
    colliders
  };
}
