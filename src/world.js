import * as THREE from 'three';
import {
  buildStylizedTree,
  buildHedge,
  buildGazebo,
  buildStylizedCloud,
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
  buildBookcase,
  buildPottedPlant
} from './models.js';
import {
  getWoodTex,
  getStoneTex,
  getRoofTileTex,
  getPlasterTex,
  getGrassTex,
  getRoadTex,
  getNationalFlagTex,
  getSignTexture,
  getBoardTexture,
  getWindowTex
} from './textures.js';
import { buildPropMesh, PROP_LIST, PROP_META } from './polandball.js';

export const WORLD_BOUND_R = 92.0;
export const ROAD_Y = 0.03;
export const INTER_Y = 0.038;
export const PATH_Y = 0.055;
export const PLAZA_Y = 0.08;
export const STREAM_Z0 = 55.0;
export const STREAM_Z1 = 62.0;

// Spacious 7.2m-wide paved ring boulevard + scenic East Bridge road to South Overlook
export const CITY_ROADS = [
  { cx: 0,     cz: -28.0, len: 124, wid: 7.2, dir: 'EW' },
  { cx: 0,     cz:  26.0, len: 124, wid: 7.2, dir: 'EW' },
  { cx: -32.0, cz:  -1.0, len: 100, wid: 7.2, dir: 'NS' },
  { cx:  32.0, cz:  -1.0, len: 100, wid: 7.2, dir: 'NS' },
  // Scenic southern overlook drive across the East Arch Bridge
  { cx:  32.0, cz:  50.0, len:  46, wid: 7.2, dir: 'NS' },
  { cx:   6.0, cz:  73.0, len:  60, wid: 6.4, dir: 'EW' }
];

export const INTERSECTIONS = [
  [-32.0, -28.0, 7.6, 7.6],
  [ 32.0, -28.0, 7.6, 7.6],
  [-32.0,  26.0, 7.6, 7.6],
  [ 32.0,  26.0, 7.6, 7.6],
  [ 32.0,  73.0, 7.6, 7.0]
];

export const CITY_PLAZAS = [
  { x0: -21.0, z0: -19.0, x1: 21.0, z1: 17.0 }
];

export const PARK_LAWNS = [
  { x0: -78, z0: -72, x1: 78, z1: 54.6 },
  { x0: -56, z0: 62.4, x1: 56, z1: 86 }
];

export const CITY_PATHS = [
  { x0: -4.4, z0: -38.2, x1: 4.4, z1: -18.8 },    // Museum grand promenade
  { x0: -51.0, z0: -35.2, x1: -45.0, z1: -27.8 }, // Chronicles walk
  { x0: -42.2, z0: -5.2, x1: -20.8, z1: 1.2 },    // Atelier west promenade
  { x0: 45.0, z0: -35.2, x1: 51.0, z1: -27.8 },   // Studio walk
  { x0: 20.8, z0: -5.2, x1: 41.2, z1: 1.2 },      // Stage east promenade
  { x0: -51.5, z0: 25.8, x1: -44.5, z1: 33.8 },   // Cafe terrace walk
  { x0: 38.5, z0: 25.8, x1: 56.0, z1: 33.8 },     // Garage motor apron
  { x0: -4.4, z0: 16.8, x1: 4.4, z1: 55.5 },      // South bridge central promenade
  { x0: -12.0, z0: 62.0, x1: 12.0, z1: 78.5 }     // South Overlook Gazebo terrace
];

// All 7 100%-enterable functional European storybook buildings (ZERO solid filler boxes!)
export const SHOPS = [
  {
    id: 'museum',
    name: '합작 미술관',
    cx: 0, cz: -46.0, w: 28, d: 16,
    x0: -14, z0: -54, x1: 14, z1: -38,
    doorSide: 'south', doorW: 6.4, door: [0, -38],
    spawnOut: [0, -34.2],
    roofCol: 0x3a5b82, roofHex: '#3a5b82', wallCol: 0xf7f2e8,
    style: 'museum'
  },
  {
    id: 'chronicles',
    name: '채널 실록·규정관',
    cx: -48.0, cz: -42.0, w: 18, d: 14,
    x0: -57, z0: -49, x1: -39, z1: -35,
    doorSide: 'south', doorW: 4.8, door: [-48, -35],
    spawnOut: [-48, -31.8],
    roofCol: 0x9b4536, roofHex: '#9b4536', wallCol: 0xf5ead8,
    style: 'gable'
  },
  {
    id: 'atelier',
    name: '소품 아틀리에',
    cx: -50.0, cz: -2.0, w: 16, d: 16,
    x0: -58, z0: -10, x1: -42, z1: 6,
    doorSide: 'east', doorW: 5.0, door: [-42, -2],
    spawnOut: [-38.5, -2],
    roofCol: 0x6b567c, roofHex: '#6b567c', wallCol: 0xf8f0e4,
    style: 'hip'
  },
  {
    id: 'studio',
    name: '컨볼 작업실',
    cx: 48.0, cz: -42.0, w: 18, d: 14,
    x0: 39, z0: -49, x1: 57, z1: -35,
    doorSide: 'south', doorW: 4.8, door: [48, -35],
    spawnOut: [48, -31.8],
    roofCol: 0x356470, roofHex: '#356470', wallCol: 0xf2f4f6,
    style: 'gable'
  },
  {
    id: 'stage',
    name: '쇼미더볼 무대',
    cx: 50.0, cz: -2.0, w: 18, d: 16,
    x0: 41, z0: -10, x1: 59, z1: 6,
    doorSide: 'west', doorW: 5.2, door: [41, -2],
    spawnOut: [37.5, -2],
    roofCol: 0xb25830, roofHex: '#b25830', wallCol: 0xf7ecdc,
    style: 'hip'
  },
  {
    id: 'cafe',
    name: '피에로기 카페',
    cx: -48.0, cz: 40.0, w: 17, d: 13,
    x0: -56.5, z0: 33.5, x1: -39.5, z1: 46.5,
    doorSide: 'north', doorW: 4.8, door: [-48, 33.5],
    spawnOut: [-48, 30.2],
    roofCol: 0x4b7a52, roofHex: '#4b7a52', wallCol: 0xf8efe0,
    style: 'cafe'
  },
  {
    id: 'garage',
    name: '컨볼 차고',
    cx: 48.0, cz: 40.0, w: 18, d: 13,
    x0: 39, z0: 33.5, x1: 57, z1: 46.5,
    doorSide: 'north', doorW: 7.4, door: [48, 33.5],
    spawnOut: [48, 30.2],
    roofCol: 0xa6343a, roofHex: '#a6343a', wallCol: 0xefeae2,
    style: 'garage'
  }
];

export const MAP_BUILDINGS = [];

// Generously spaced stylized town oaks framing boulevards, gardens & overlook park
export const TREE_COORDS = [
  { x: -18.5, z: -16.0 }, { x: 18.5, z: -16.0 },
  { x: -18.5, z:  14.0 }, { x: 18.5, z:  14.0 },
  { x: -25.0, z: -46.0 }, { x: 25.0, z: -46.0 },
  { x: -64.0, z: -20.0 }, { x: -64.0, z: 16.0 },
  { x:  64.0, z: -20.0 }, { x:  64.0, z: 16.0 },
  { x: -24.0, z: -12.0 }, { x: -24.0, z: 10.0 },
  { x:  24.0, z: -12.0 }, { x:  24.0, z: 10.0 },
  { x: -26.0, z:  46.0 }, { x:  16.0, z: 42.0 },
  { x: -20.0, z:  67.0 }, { x:  20.0, z: 67.0 },
  { x: -34.0, z:  72.0 }, { x:  44.0, z: 67.0 },
  { x: -14.0, z:  81.0 }, { x:  14.0, z: 81.0 }
];

// Wall-free bidirectional navigation graph (every building connects ONLY via its doorway threshold!)
function buildWaypointGraph() {
  const nodes = [];
  const add = (id, x, z) => {
    const idx = nodes.length;
    nodes.push({ id, x, z, neighbors: [] });
    return idx;
  };
  const link = (a, b) => {
    if (!nodes[a].neighbors.includes(b)) nodes[a].neighbors.push(b);
    if (!nodes[b].neighbors.includes(a)) nodes[b].neighbors.push(a);
  };

  // Central Grand Plaza ring (generously clears fountain at (0, -1), benches & planters)
  const pN  = add('plaza_n',   0.0, -14.0);
  const pNW = add('plaza_nw', -9.0,  -8.5);
  const pNE = add('plaza_ne',  9.0,  -8.5);
  const pW  = add('plaza_w', -10.5,  -1.0);
  const pE  = add('plaza_e',  10.5,  -1.0);
  const pSW = add('plaza_sw', -9.0,   7.0);
  const pSE = add('plaza_se',  9.0,   7.0);
  const pS  = add('plaza_s',   0.0,  12.5);
  link(pN, pNW); link(pNW, pW); link(pW, pSW); link(pSW, pS);
  link(pS, pSE); link(pSE, pE); link(pE, pNE); link(pNE, pN);

  // Outer Ring Boulevard intersections & mid-avenue nodes
  const rN   = add('road_n',     0.0, -28.0);
  const rNW  = add('road_nw',  -32.0, -28.0);
  const rNE  = add('road_ne',   32.0, -28.0);
  const rW   = add('road_w',   -32.0,  -2.0);
  const rE   = add('road_e',    32.0,  -2.0);
  const rSW  = add('road_sw',  -32.0,  26.0);
  const rS   = add('road_s',     0.0,  26.0);
  const rSE  = add('road_se',   32.0,  26.0);
  const rN_W = add('road_n_w', -48.0, -28.0);
  const rN_E = add('road_n_e',  48.0, -28.0);
  const rS_W = add('road_s_w', -48.0,  26.0);
  const rS_E = add('road_s_e',  48.0,  26.0);

  link(rNW, rN); link(rN, rNE); link(rNE, rE); link(rE, rSE);
  link(rSE, rS); link(rS, rSW); link(rSW, rW); link(rW, rNW);
  link(rN_W, rNW); link(rN_E, rNE); link(rS_W, rSW); link(rS_E, rSE);
  link(pN, rN); link(pS, rS); link(pW, rW); link(pE, rE);

  // 1. Museum (door south at x=0, z=-38)
  const mDoor = add('museum_door',  0.0, -38.0);
  const mMid  = add('museum_mid',   0.0, -44.0);
  const mL    = add('museum_l',    -7.0, -47.0);
  const mR    = add('museum_r',     7.0, -47.0);
  link(rN, mDoor); link(mDoor, mMid); link(mMid, mL); link(mMid, mR);

  // 2. Chronicles & Rules Hall (door south at x=-48, z=-35) — cleanly rings reading table at (-48, -40.5)
  const cDoor = add('chron_door', -48.0, -35.0);
  const cSW   = add('chron_sw',   -52.0, -38.0);
  const cSE   = add('chron_se',   -44.0, -38.0);
  const cNW   = add('chron_nw',   -52.0, -44.5);
  const cNE   = add('chron_ne',   -44.0, -44.5);
  link(rN_W, cDoor); link(cDoor, cSW); link(cDoor, cSE);
  link(cSW, cNW); link(cSE, cNE); link(cNW, cNE);

  // 3. Props Atelier (door east at x=-42, z=-2) — wide aisle between pedestals at lx=-4.2 & +1.0
  const aDoor = add('atelier_door', -42.0, -2.0);
  const aMid  = add('atelier_mid',  -46.8, -2.0);
  const aN    = add('atelier_n',    -46.8, -6.2);
  const aS    = add('atelier_s',    -46.8,  2.2);
  link(rW, aDoor); link(aDoor, aMid); link(aMid, aN); link(aMid, aS);

  // 4. PC & Doodle Studio (door south at x=48, z=-35) — wide center aisle between desks at lx=±5.0
  const stDoor = add('studio_door', 48.0, -35.0);
  const stMid  = add('studio_mid',  48.0, -41.0);
  const stBack = add('studio_back', 48.0, -45.5);
  link(rN_E, stDoor); link(stDoor, stMid); link(stMid, stBack);

  // 5. SHOW ME THE BALL Stage (door west at x=41, z=-2)
  const sgDoor = add('stage_door', 41.0, -2.0);
  const sgMid  = add('stage_mid',  47.5, -2.0);
  const sgN    = add('stage_n',    47.5, -5.0);
  const sgS    = add('stage_s',    47.5,  1.0);
  link(rE, sgDoor); link(sgDoor, sgMid); link(sgMid, sgN); link(sgMid, sgS);

  // 6. Pierogi Cafe (door north at x=-48, z=33.5)
  const cfDoor = add('cafe_door', -48.0, 33.5);
  const cfMid  = add('cafe_mid',  -48.0, 38.5);
  const cfC    = add('cafe_c',    -48.0, 41.2);
  link(rS_W, cfDoor); link(cfDoor, cfMid); link(cfMid, cfC);

  // 7. Garage (door north at x=48, z=33.5)
  const gDoor = add('garage_door', 48.0, 33.5);
  const gMid  = add('garage_mid',  48.0, 39.0);
  link(rS_E, gDoor); link(gDoor, gMid);

  // South Promenade, Twin Arch Bridges & Alpine Overlook Park
  const sWalk  = add('south_walk',  0.0, 40.0);
  const bN     = add('bridge_n',    0.0, 51.5);
  const bS     = add('bridge_s',    0.0, 66.0);
  const pkW    = add('park_w',     -9.5, 67.5);
  const pkE    = add('park_e',      9.5, 67.5);
  const ebN    = add('ebridge_n',  32.0, 51.5);
  const ebS    = add('ebridge_s',  32.0, 73.0);
  link(rS, sWalk); link(sWalk, bN); link(bN, bS);
  link(bS, pkW); link(bS, pkE);
  link(rSE, ebN); link(ebN, ebS); link(pkE, ebS);

  return nodes;
}

export const CITY_WAYPOINTS = buildWaypointGraph();

export const COLLAB_ARTWORKS = [
  {
    id: '2023',
    year: '2023',
    title: '2023 신년 세계지도 합작',
    subtitle: '컨트리볼 채널 제1회 대형 세계지도 합작',
    desc: '채널 유저들이 각국 컨트리볼을 손그림으로 모아 완성한 2023년 신년 세계지도 합작입니다.',
    url: '/art/map_2023.webp',
    aspect: 1280 / 828
  },
  {
    id: '2024',
    year: '2024',
    title: '2024 신년 세계지도 합작',
    subtitle: '2024년 컨트리볼 채널 세계지도 합작',
    desc: '각 대륙과 해양의 고증·소품·밈이 어우러진 2024년 신년 세계지도 합작입니다.',
    url: '/art/map_2024.webp',
    aspect: 1280 / 963
  },
  {
    id: '2025',
    year: '2025',
    title: '2025 POLANDBALL WORLD MAP',
    subtitle: '2025년 최신 컨트리볼 채널 세계지도 합작',
    desc: '다채로운 화풍과 디테일이 집약된 2025년 신년 세계지도 합작입니다.',
    url: '/art/map_2025.webp',
    aspect: 1280 / 1018
  }
];

export function bridgeHeight(x, z) {
  const onMainBridge = Math.abs(x) < 4.7 && z >= STREAM_Z0 - 2.4 && z <= STREAM_Z1 + 2.4;
  const onEastBridge = Math.abs(x - 32.0) < 4.4 && z >= STREAM_Z0 - 2.4 && z <= STREAM_Z1 + 2.4;
  if (onMainBridge || onEastBridge) {
    const t = Math.max(0, Math.min(1, (z - (STREAM_Z0 - 2.4)) / (STREAM_Z1 - STREAM_Z0 + 4.8)));
    return Math.sin(t * Math.PI) * 1.25;
  }
  return 0;
}

export function getGroundY(x, z) {
  const bh = bridgeHeight(x, z);
  if (bh > 0.001) return Math.max(PATH_Y, bh + 0.04);
  if (x >= -21.0 && x <= 21.0 && z >= -19.0 && z <= 17.0) return PLAZA_Y;
  // Raised wooden concert stage inside SHOW ME THE BALL Stage Hall
  if (x >= 50.6 && x <= 58.3 && z >= -9.1 && z <= 5.1) return 0.70;
  for (const sh of SHOPS) {
    if (x >= sh.x0 && x <= sh.x1 && z >= sh.z0 && z <= sh.z1) return 0.14;
  }
  for (const r of CITY_ROADS) {
    const hw = (r.dir === 'EW' ? r.len : r.wid) * 0.5;
    const hh = (r.dir === 'EW' ? r.wid : r.len) * 0.5;
    if (x >= r.cx - hw && x <= r.cx + hw && z >= r.cz - hh && z <= r.cz + hh) return ROAD_Y;
  }
  return 0.02;
}

export function buildWorld(scene) {
  const colliders = [];
  const roofGroups = [];
  const propPedestalMeshes = [];
  const interactions = [];
  const discoLights = [];
  const fountainJets = [];
  const flags = [];
  const stageSpotLights = [];
  const clouds = [];

  const addCol = (cx, cz, hw, hd) => colliders.push({ minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd });

  // --- Stylized Sunlit Sky Dome + Fluffy Drifting Clouds ---
  const skyGeo = new THREE.SphereGeometry(260, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
        vec3 horizon = vec3(0.86, 0.93, 0.99);
        vec3 midSky  = vec3(0.50, 0.76, 0.96);
        vec3 zenith  = vec3(0.24, 0.54, 0.88);
        vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.34, h));
        col = mix(col, zenith, smoothstep(0.34, 0.92, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 + 0.25;
    const rad = 55 + (i % 3) * 32;
    const cl = buildStylizedCloud(1.3 + (i % 3) * 0.45);
    const cy = 44 + (i % 4) * 6;
    cl.position.set(Math.cos(ang) * rad, cy, Math.sin(ang) * rad);
    cl.rotation.y = ang + 1.1;
    scene.add(cl);
    clouds.push({ mesh: cl, speed: 0.55 + (i % 3) * 0.22, baseZ: cl.position.z });
  }

  // --- Shared Doodle Easel Canvas (Live Painting in Studio!) ---
  const doodleCanvas = document.createElement('canvas');
  doodleCanvas.width = 512;
  doodleCanvas.height = 384;
  const dCtx = doodleCanvas.getContext('2d');
  const drawDefaultDoodle = () => {
    dCtx.fillStyle = '#faf7f0';
    dCtx.fillRect(0, 0, 512, 384);
    dCtx.strokeStyle = '#ded7c8';
    dCtx.lineWidth = 10;
    dCtx.strokeRect(10, 10, 492, 364);
    dCtx.save();
    dCtx.translate(256, 192);
    dCtx.beginPath();
    dCtx.arc(0, 0, 94, 0, Math.PI * 2);
    dCtx.fillStyle = '#ffffff';
    dCtx.fill();
    dCtx.beginPath();
    dCtx.arc(0, 0, 94, Math.PI, 0, false);
    dCtx.closePath();
    dCtx.fillStyle = '#d92038';
    dCtx.fill();
    dCtx.lineWidth = 7;
    dCtx.strokeStyle = '#18181b';
    dCtx.beginPath();
    dCtx.arc(0, 0, 94, 0, Math.PI * 2);
    dCtx.stroke();
    dCtx.fillStyle = '#ffffff';
    for (const ex of [-28, 28]) {
      dCtx.beginPath();
      dCtx.ellipse(ex, -8, 16, 21, 0, 0, Math.PI * 2);
      dCtx.fill();
      dCtx.lineWidth = 5;
      dCtx.stroke();
    }
    dCtx.restore();
    dCtx.fillStyle = '#242934';
    dCtx.font = 'bold 26px "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
    dCtx.textAlign = 'center';
    dCtx.fillText('손그림 낙서 보드 (E)', 256, 344);
  };
  drawDefaultDoodle();
  const doodleTex = new THREE.CanvasTexture(doodleCanvas);
  doodleTex.colorSpace = THREE.SRGBColorSpace;

  // --- Base Ground & Smooth Painterly Valley Meadow (ZERO Minecraft Pixel Squares!) ---
  const grassGeo = new THREE.CircleGeometry(190, 72);
  grassGeo.rotateX(-Math.PI * 0.5);
  const grassMat = new THREE.MeshStandardMaterial({
    map: getGrassTex(28, 28),
    roughness: 0.92,
    metalness: 0.0
  });
  const grassFloor = new THREE.Mesh(grassGeo, grassMat);
  grassFloor.receiveShadow = true;
  scene.add(grassFloor);

  // Subtle decorative wildflower & grass-tuft accents scattered on open meadows
  const tuftMat = new THREE.MeshStandardMaterial({ color: 0x5c9c43, roughness: 0.85 });
  const petalMats = [
    new THREE.MeshStandardMaterial({ color: 0xfff8dc, roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.7 })
  ];
  for (let i = 0; i < 42; i++) {
    const a = i * 2.39996;
    const r = 38 + ((i * 19) % 44);
    const fx = Math.cos(a) * r;
    const fz = Math.sin(a) * r;
    if (Math.abs(fx) < 23 && fz > -22 && fz < 20) continue;
    if (fz > STREAM_Z0 - 3 && fz < STREAM_Z1 + 3) continue;
    if (Math.abs(fx - 32) < 5.5 || Math.abs(fx + 32) < 5.5 || Math.abs(fz - 26) < 5.5 || Math.abs(fz + 28) < 5.5) continue;
    let inShop = false;
    for (const sh of SHOPS) {
      if (fx > sh.x0 - 2.5 && fx < sh.x1 + 2.5 && fz > sh.z0 - 2.5 && fz < sh.z1 + 2.5) inShop = true;
    }
    if (inShop) continue;
    const patch = new THREE.Group();
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), tuftMat);
    bush.scale.set(1.2, 0.55, 1.2);
    bush.position.y = 0.16;
    patch.add(bush);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), petalMats[i % petalMats.length]);
    fl.position.set(0.12, 0.36, -0.08);
    patch.add(fl);
    patch.position.set(fx, 0.02, fz);
    scene.add(patch);
  }

  // --- Central Sunlit Cobblestone Grand Plaza ---
  const plazaMat = new THREE.MeshStandardMaterial({
    map: getStoneTex('cobble', 12, 10),
    roughness: 0.86,
    metalness: 0.02
  });
  const plazaMesh = new THREE.Mesh(new THREE.BoxGeometry(42.0, 0.16, 36.0), plazaMat);
  plazaMesh.position.set(0, PLAZA_Y - 0.08, -1.0);
  plazaMesh.receiveShadow = true;
  scene.add(plazaMesh);

  // Decorative plaza limestone curb border
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xe3dac9, roughness: 0.80 });
  for (const [cx, cz, sx, sz] of [
    [0, -19.0, 42.6, 0.55],
    [0,  17.0, 42.6, 0.55],
    [-21.0, -1.0, 0.55, 36.6],
    [ 21.0, -1.0, 0.55, 36.6]
  ]) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.22, sz), curbMat);
    c.position.set(cx, PLAZA_Y, cz);
    c.receiveShadow = true;
    scene.add(c);
  }

  // --- Wide Paved Ring Boulevard & Scenic Overlook Roads ---
  for (const rd of CITY_ROADS) {
    const isEW = rd.dir === 'EW';
    const roadMat = new THREE.MeshStandardMaterial({
      map: getRoadTex(1, Math.max(2, Math.round(rd.len / 7.5))),
      roughness: 0.86,
      metalness: 0.04
    });
    const w = isEW ? rd.len : rd.wid;
    const d = isEW ? rd.wid : rd.len;
    const geo = new THREE.PlaneGeometry(w, d);
    if (isEW) {
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i), v = uv.getY(i);
        uv.setXY(i, v, u);
      }
    }
    geo.rotateX(-Math.PI * 0.5);
    const mesh = new THREE.Mesh(geo, roadMat);
    mesh.position.set(rd.cx, ROAD_Y, rd.cz);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  const interMat = new THREE.MeshStandardMaterial({ color: 0x3b4351, roughness: 0.88 });
  for (const [ix, iz, sx, sz] of INTERSECTIONS) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), interMat);
    m.rotation.x = -Math.PI * 0.5;
    m.position.set(ix, INTER_Y, iz);
    m.receiveShadow = true;
    scene.add(m);
  }

  // Stone walkways connecting plaza, all 7 buildings, bridges & overlook gazebo
  const pathMat = new THREE.MeshStandardMaterial({
    map: getStoneTex('sidewalk', 3, 3),
    roughness: 0.84
  });
  for (const p of CITY_PATHS) {
    const w = p.x1 - p.x0;
    const d = p.z1 - p.z0;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), pathMat);
    m.rotation.x = -Math.PI * 0.5;
    m.position.set((p.x0 + p.x1) * 0.5, PATH_Y, (p.z0 + p.z1) * 0.5);
    m.receiveShadow = true;
    scene.add(m);
  }

  // --- Scenic Stylized Alpine Stream & Twin Stone Arch Bridges (NO boats/piers) ---
  const streamBedMat = new THREE.MeshStandardMaterial({ color: 0x2c6482, roughness: 0.5 });
  const streamBed = new THREE.Mesh(new THREE.PlaneGeometry(210, STREAM_Z1 - STREAM_Z0), streamBedMat);
  streamBed.rotation.x = -Math.PI * 0.5;
  streamBed.position.set(0, 0.015, (STREAM_Z0 + STREAM_Z1) * 0.5);
  scene.add(streamBed);

  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x45b6e5,
    roughness: 0.18,
    metalness: 0.08,
    transparent: true,
    opacity: 0.78
  });
  const streamWater = new THREE.Mesh(new THREE.PlaneGeometry(210, STREAM_Z1 - STREAM_Z0 - 0.6), waterMat);
  streamWater.rotation.x = -Math.PI * 0.5;
  streamWater.position.set(0, 0.06, (STREAM_Z0 + STREAM_Z1) * 0.5);
  scene.add(streamWater);

  // Stone stream embankments with clean openings for BOTH arch bridges (x=0 and x=32)
  const bankMat = new THREE.MeshStandardMaterial({ map: getStoneTex('ashlar', 18, 1), roughness: 0.84 });
  for (const bz of [STREAM_Z0 - 0.4, STREAM_Z1 + 0.4]) {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(200, 0.46, 0.8), bankMat);
    bank.position.set(0, 0.16, bz);
    bank.receiveShadow = true;
    scene.add(bank);
    // Colliders split cleanly around Main Bridge (x in [-4.5, 4.5]) & East Road Bridge (x in [27.8, 36.2])
    addCol(-52.5, bz, 47.8, 0.55); // [-100.3 .. -4.7]
    addCol(16.15, bz, 11.4, 0.55); // [4.75 .. 27.55]
    addCol(68.2,  bz, 31.8, 0.55); // [36.4 .. 100.0]
  }

  function buildArchBridge(bx, width, isRoad = false) {
    const bGrp = new THREE.Group();
    const bStone = new THREE.MeshStandardMaterial({ map: getStoneTex('ashlar', 3, 2), roughness: 0.8 });
    const bDeck = isRoad
      ? new THREE.MeshStandardMaterial({ color: 0x3b4351, roughness: 0.86 })
      : new THREE.MeshStandardMaterial({ map: getStoneTex('cobble', 3, 5), roughness: 0.85 });
    const segs = 14;
    const zStart = STREAM_Z0 - 2.4;
    const zSpan = STREAM_Z1 - STREAM_Z0 + 4.8;
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs, t1 = (i + 1) / segs;
      const z0 = zStart + t0 * zSpan;
      const z1 = zStart + t1 * zSpan;
      const h0 = bridgeHeight(bx, z0);
      const h1 = bridgeHeight(bx, z1);
      const len = Math.hypot(z1 - z0, h1 - h0);
      const plank = new THREE.Mesh(new THREE.BoxGeometry(width, 0.46, len + 0.08), bDeck);
      plank.position.set(bx, (h0 + h1) * 0.5 - 0.14, (z0 + z1) * 0.5);
      plank.rotation.x = Math.atan2(h0 - h1, z1 - z0);
      plank.castShadow = true;
      plank.receiveShadow = true;
      bGrp.add(plank);
      for (const s of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.88, len + 0.08), bStone);
        rail.position.set(bx + s * (width * 0.5 - 0.22), (h0 + h1) * 0.5 + 0.44, (z0 + z1) * 0.5);
        rail.rotation.x = plank.rotation.x;
        rail.castShadow = true;
        bGrp.add(rail);
      }
    }
    scene.add(bGrp);
    addCol(bx - (width * 0.5 - 0.15), (STREAM_Z0 + STREAM_Z1) * 0.5, 0.35, zSpan * 0.5);
    addCol(bx + (width * 0.5 - 0.15), (STREAM_Z0 + STREAM_Z1) * 0.5, 0.35, zSpan * 0.5);
  }
  buildArchBridge(0.0, 9.0, false);
  buildArchBridge(32.0, 8.4, true);

  // --- Central Stylized Sculpted Plaza Fountain ---
  const fountainWrap = new THREE.Group();
  fountainWrap.position.set(0, PLAZA_Y, -1.0);
  const builtFountain = buildSculptedFountain();
  fountainWrap.add(builtFountain.group);
  const jetMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.82 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), jetMat);
    fountainWrap.add(drop);
    fountainJets.push({ mesh: drop, angle: a, phase: i * 0.125 });
  }
  scene.add(fountainWrap);
  addCol(0, -1.0, 3.35, 3.35);
  interactions.push({
    id: 'fountain',
    kind: 'fountain',
    label: '동전 던지기 (E)',
    icon: 'fountain',
    x: 0, z: -1.0, r: 5.2
  });

  // --- Authentic Crisp European Ceremonial Flagpoles (ZERO ㄱ. broken flags!) ---
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xe6eaf0, metalness: 0.55, roughness: 0.32 });
  const finialMat = new THREE.MeshStandardMaterial({ color: 0xe8b948, metalness: 0.72, roughness: 0.28 });
  const flagpoleSpecs = [
    { x: -11.5, z: -16.5, code: 'PL' },
    { x:  11.5, z: -16.5, code: 'EU' },
    { x: -18.5, z:  -8.5, code: 'DE' },
    { x:  18.5, z:  -8.5, code: 'FR' },
    { x: -18.5, z:   6.5, code: 'GB' },
    { x:  18.5, z:   6.5, code: 'CZ' }
  ];
  for (const fp of flagpoleSpecs) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.42, 12), curbMat);
    base.position.set(fp.x, PLAZA_Y + 0.21, fp.z);
    scene.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 8.6, 10), poleMat);
    pole.position.set(fp.x, PLAZA_Y + 4.5, fp.z);
    pole.castShadow = true;
    scene.add(pole);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), finialMat);
    finial.position.set(fp.x, PLAZA_Y + 8.95, fp.z);
    scene.add(finial);

    const fMat = new THREE.MeshStandardMaterial({
      map: getNationalFlagTex(fp.code),
      side: THREE.DoubleSide,
      roughness: 0.72
    });
    const fMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.8, 10, 2), fMat);
    fMesh.position.set(fp.x + 1.40, PLAZA_Y + 7.75, fp.z);
    fMesh.castShadow = true;
    scene.add(fMesh);
    flags.push({ mesh: fMesh, phase: fp.x * 0.17 + fp.z * 0.11 });
    addCol(fp.x, fp.z, 0.45, 0.45);
  }

  // --- Plaza Hedges, Streetlamps, Flower Planters, Benches & South Overlook Gazebo ---
  for (const [hx, hz, len, ry] of [
    [-14.5, -18.2, 5.2, 0], [14.5, -18.2, 5.2, 0],
    [-14.5,  16.2, 5.2, 0], [14.5,  16.2, 5.2, 0]
  ]) {
    const h = buildHedge(len);
    h.position.set(hx, PLAZA_Y, hz);
    h.rotation.y = ry;
    scene.add(h);
    addCol(hx, hz, len * 0.5, 0.48);
  }

  for (const [lx, lz] of [
    [-16.2, -13.0], [16.2, -13.0], [-16.2, 11.0], [16.2, 11.0],
    [-19.5, -33.5], [19.5, -33.5], [-8.0, 32.0], [8.0, 32.0],
    [-8.5, 65.5], [8.5, 65.5]
  ]) {
    const lamp = buildStreetLamp();
    lamp.position.set(lx, getGroundY(lx, lz), lz);
    scene.add(lamp);
  }

  for (const [px, pz, s] of [
    [-14.5, -6.5, 1], [14.5, -6.5, 2], [-14.5, 5.5, 3], [14.5, 5.5, 4],
    [-10.0, -36.5, 5], [10.0, -36.5, 6], [-8.0, 74.5, 7], [8.0, 74.5, 8]
  ]) {
    const pl = buildFlowerPlanter(s);
    pl.position.set(px, getGroundY(px, pz), pz);
    scene.add(pl);
  }

  // Southern Overlook Octagonal Gazebo
  const gazebo = buildGazebo();
  gazebo.position.set(0, PATH_Y, 74.0);
  scene.add(gazebo);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    addCol(Math.cos(a) * 3.25, 74.0 + Math.sin(a) * 3.25, 0.25, 0.25);
  }

  for (const [bx, bz, byaw] of [
    [-7.8, -1.0, Math.PI * 0.5], [7.8, -1.0, -Math.PI * 0.5],
    [-6.2, 8.8, Math.PI], [6.2, 8.8, Math.PI],
    [-6.2, -10.8, 0], [6.2, -10.8, 0],
    [-9.5, 70.5, Math.PI * 0.25], [9.5, 70.5, -Math.PI * 0.25]
  ]) {
    const bench = buildParkBench();
    const by = getGroundY(bx, bz);
    bench.position.set(bx, by, bz);
    bench.rotation.y = byaw;
    scene.add(bench);
    interactions.push({
      id: `bench_${bx}_${bz}`,
      kind: 'seat',
      label: '앉기 (E)',
      icon: 'seat',
      x: bx, z: bz, r: 2.4,
      seatY: by + 0.52,
      yaw: byaw
    });
  }

  // --- Helper: Rich European Storybook 100%-Enterable Architectural Building ---
  const winTex = getWindowTex(true);
  const winGlassMat = new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.28, metalness: 0.08 });
  const quoinMat = new THREE.MeshStandardMaterial({ color: 0xe2d8c5, roughness: 0.80 });
  const plinthMat = new THREE.MeshStandardMaterial({ map: getStoneTex('ashlar', 4, 1), roughness: 0.84 });
  const shutterWoodMat = new THREE.MeshStandardMaterial({ color: 0x454c58, roughness: 0.72 });

  function buildEnterableBuilding(cfg, floorTexVariant) {
    const { cx, cz, w, d, doorSide, doorW, wallCol, roofCol, roofHex, style } = cfg;
    const hw = w * 0.5;
    const hd = d * 0.5;
    const wallH = style === 'museum' ? 6.2 : 5.6;
    const thick = 0.52;
    const doorH = style === 'museum' ? 4.1 : 3.7;

    const grp = new THREE.Group();
    grp.position.set(cx, 0, cz);
    scene.add(grp);

    // Architectural stone foundation plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.36, d + 0.5), plinthMat);
    plinth.position.y = 0.14;
    plinth.receiveShadow = true;
    grp.add(plinth);

    // Interior floor slab
    const floorMat = new THREE.MeshStandardMaterial({
      map: getStoneTex(floorTexVariant, Math.max(2, Math.round(w / 3.5)), Math.max(2, Math.round(d / 3.5))),
      roughness: floorTexVariant === 'marble' ? 0.32 : 0.72,
      metalness: floorTexVariant === 'marble' ? 0.06 : 0.02
    });
    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.14, d - 0.1), floorMat);
    floorMesh.position.y = 0.08;
    floorMesh.receiveShadow = true;
    grp.add(floorMesh);

    const wallHex = '#' + wallCol.toString(16).padStart(6, '0');
    const wallMat = new THREE.MeshStandardMaterial({
      map: getPlasterTex(wallHex, 2, 2),
      roughness: 0.84,
      metalness: 0.01
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x2c323e, roughness: 0.62 });
    const wainscotMat = new THREE.MeshStandardMaterial({
      map: getWoodTex('oak', 4, 1),
      roughness: 0.74
    });

    const roofGrp = new THREE.Group();
    const fadeMats = [];
    const regFade = (mat) => {
      const m = mat.clone();
      m.transparent = true;
      m.opacity = 1.0;
      fadeMats.push(m);
      return m;
    };

    // Add framed stylized windows on a non-door exterior wall
    const addExteriorWindows = (side, span) => {
      const isNS = side === 'north' || side === 'south';
      const count = span >= 22 ? 4 : span >= 15 ? 2 : 2;
      const spacing = span / (count + 1);
      for (let i = 1; i <= count; i++) {
        const off = -span * 0.5 + i * spacing;
        const wGrp = new THREE.Group();
        const pane = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.95, 0.12), winGlassMat);
        wGrp.add(pane);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.98, 2.16, 0.08), quoinMat);
        frame.position.z = -0.02;
        wGrp.add(frame);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.16, 0.34), quoinMat);
        sill.position.set(0, -1.06, 0.12);
        wGrp.add(sill);
        for (const s of [-1, 1]) {
          const shut = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.96, 0.08), shutterWoodMat);
          shut.position.set(s * 1.18, 0, 0.03);
          wGrp.add(shut);
        }
        const wy = 3.05;
        if (side === 'north') { wGrp.position.set(off, wy, -hd - 0.04); wGrp.rotation.y = Math.PI; }
        else if (side === 'south') { wGrp.position.set(off, wy, hd + 0.04); }
        else if (side === 'east') { wGrp.position.set(hw + 0.04, wy, off); wGrp.rotation.y = Math.PI * 0.5; }
        else { wGrp.position.set(-hw - 0.04, wy, off); wGrp.rotation.y = -Math.PI * 0.5; }
        grp.add(wGrp);
      }
    };

    const addFullOrDoorWall = (side) => {
      const isNS = side === 'north' || side === 'south';
      const span = isNS ? w : d;
      const lx = side === 'west' ? -hw + thick * 0.5 : side === 'east' ? hw - thick * 0.5 : 0;
      const lz = side === 'north' ? -hd + thick * 0.5 : side === 'south' ? hd - thick * 0.5 : 0;
      if (side !== doorSide) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(isNS ? span : thick, wallH, isNS ? thick : span), wallMat);
        m.position.set(lx, 0.14 + wallH * 0.5, lz);
        m.castShadow = true;
        m.receiveShadow = true;
        grp.add(m);
        // Interior wood wainscot + crisp top cornice molding
        const wsc = new THREE.Mesh(
          new THREE.BoxGeometry(isNS ? span - thick * 2 : thick + 0.08, 1.08, isNS ? thick + 0.08 : span - thick * 2),
          wainscotMat
        );
        wsc.position.set(lx, 0.68, lz);
        grp.add(wsc);
        addExteriorWindows(side, span);
        addCol(cx + lx, cz + lz, (isNS ? span : thick) * 0.5, (isNS ? thick : span) * 0.5);
      } else {
        const segLen = (span - doorW) * 0.5;
        if (segLen > 0.25) {
          for (const dir of [-1, 1]) {
            const off = dir * (doorW * 0.5 + segLen * 0.5);
            const sx = isNS ? segLen : thick;
            const sz = isNS ? thick : segLen;
            const mx = isNS ? off : lx;
            const mz = isNS ? lz : off;
            const seg = new THREE.Mesh(new THREE.BoxGeometry(sx, wallH, sz), regFade(wallMat));
            seg.position.set(mx, 0.14 + wallH * 0.5, mz);
            seg.castShadow = true;
            seg.receiveShadow = true;
            roofGrp.add(seg);
            // Front flanking windows when wall segments are wide enough
            if (segLen >= 3.2) {
              const fWin = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.85, 0.14), regFade(winGlassMat));
              if (isNS) {
                fWin.position.set(mx, 2.75, side === 'south' ? hd + 0.04 : -hd - 0.04);
              } else {
                fWin.position.set(side === 'east' ? hw + 0.04 : -hw - 0.04, 2.75, mz);
                fWin.rotation.y = Math.PI * 0.5;
              }
              roofGrp.add(fWin);
            }
            addCol(cx + mx, cz + mz, sx * 0.5, sz * 0.5);
          }
        }
        // Stylish stone & timber doorway surround
        for (const dir of [-1, 1]) {
          const pOff = dir * (doorW * 0.5);
          const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.46, doorH + 0.30, 0.66), regFade(trimMat));
          pillar.position.set(isNS ? pOff : lx, 0.14 + doorH * 0.5, isNS ? lz : pOff);
          if (!isNS) pillar.rotation.y = Math.PI * 0.5;
          pillar.castShadow = true;
          roofGrp.add(pillar);
        }
      }
    };

    addFullOrDoorWall('north');
    addFullOrDoorWall('south');
    addFullOrDoorWall('east');
    addFullOrDoorWall('west');

    // Architectural stone corner quoins on all 4 corners
    for (const [qx, qz] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) {
      const q = new THREE.Mesh(new THREE.BoxGeometry(0.68, wallH + 0.16, 0.68), quoinMat);
      q.position.set(qx, 0.14 + wallH * 0.5, qz);
      q.castShadow = true;
      grp.add(q);
    }

    // Warm interior ceiling light point
    const intLight = new THREE.PointLight(0xfff4da, 1.45, Math.max(w, d) * 1.6, 1.35);
    intLight.position.set(0, wallH - 0.9, 0);
    grp.add(intLight);

    // Header lintel above doorway
    const isDoorNS = doorSide === 'north' || doorSide === 'south';
    const lintelH = wallH - doorH;
    const lintel = new THREE.Mesh(
      new THREE.BoxGeometry(isDoorNS ? doorW + 0.7 : thick + 0.12, lintelH, isDoorNS ? thick + 0.12 : doorW + 0.7),
      regFade(wallMat)
    );
    lintel.position.set(
      doorSide === 'west' ? -hw + thick * 0.5 : doorSide === 'east' ? hw - thick * 0.5 : 0,
      0.14 + doorH + lintelH * 0.5,
      doorSide === 'north' ? -hd + thick * 0.5 : doorSide === 'south' ? hd - thick * 0.5 : 0
    );
    roofGrp.add(lintel);

    // Clean pure-Korean architectural signboard (warm ivory + slate + single crimson bar!)
    const signTex = getSignTexture(cfg.name);
    const signW = Math.min(doorW + 2.4, 8.2);
    const signMat = regFade(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.42, metalness: 0.04 }));
    const signMesh = new THREE.Mesh(new THREE.BoxGeometry(signW, 1.42, 0.24), signMat);
    const sDist = isDoorNS ? hd + 0.28 : hw + 0.28;
    const sY = doorH + 1.15;
    if (doorSide === 'south') signMesh.position.set(0, sY, sDist);
    else if (doorSide === 'north') { signMesh.position.set(0, sY, -sDist); signMesh.rotation.y = Math.PI; }
    else if (doorSide === 'east') { signMesh.position.set(sDist, sY, 0); signMesh.rotation.y = Math.PI * 0.5; }
    else { signMesh.position.set(-sDist, sY, 0); signMesh.rotation.y = -Math.PI * 0.5; }
    roofGrp.add(signMesh);

    // Museum classical entrance portico OR welcoming European awning
    if (style === 'museum') {
      const colMat = regFade(quoinMat);
      for (const px of [-4.6, -2.6, 2.6, 4.6]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, wallH - 0.1, 14), colMat);
        col.position.set(px, 0.14 + (wallH - 0.1) * 0.5, hd + 1.55);
        col.castShadow = true;
        roofGrp.add(col);
      }
      const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.55, 2.4), regFade(quoinMat));
      porticoRoof.position.set(0, 0.14 + wallH + 0.05, hd + 1.15);
      roofGrp.add(porticoRoof);
    } else {
      const awnMat = regFade(new THREE.MeshStandardMaterial({ color: roofCol, roughness: 0.72 }));
      const awn = new THREE.Mesh(new THREE.BoxGeometry(isDoorNS ? doorW + 1.6 : 1.95, 0.18, isDoorNS ? 1.95 : doorW + 1.6), awnMat);
      const aOff = isDoorNS ? hd + 0.92 : hw + 0.92;
      if (doorSide === 'south') { awn.position.set(0, doorH + 0.14, aOff); awn.rotation.x = 0.26; }
      else if (doorSide === 'north') { awn.position.set(0, doorH + 0.14, -aOff); awn.rotation.x = -0.26; }
      else if (doorSide === 'east') { awn.position.set(aOff, doorH + 0.14, 0); awn.rotation.z = -0.26; }
      else { awn.position.set(-aOff, doorH + 0.14, 0); awn.rotation.z = 0.26; }
      roofGrp.add(awn);
    }

    // Overhanging eaves cornice & sculpted pitched European tile roof
    const roofTileMat = regFade(new THREE.MeshStandardMaterial({
      map: getRoofTileTex(roofHex, Math.round(w / 2.6), Math.round(d / 2.6)),
      roughness: 0.74,
      metalness: 0.04
    }));
    const roofBase = new THREE.Mesh(new THREE.BoxGeometry(w + 1.6, 0.40, d + 1.6), regFade(trimMat));
    roofBase.position.y = 0.14 + wallH + 0.14;
    roofBase.castShadow = true;
    roofGrp.add(roofBase);

    const roofH = style === 'museum' ? 3.2 : 2.9;
    const roofGeo = new THREE.CylinderGeometry(0.32, 1.0, roofH, 4, 1);
    roofGeo.rotateY(Math.PI * 0.25);
    const roofTop = new THREE.Mesh(roofGeo, roofTileMat);
    roofTop.scale.set((w + 1.65) / Math.SQRT2, 1, (d + 1.65) / Math.SQRT2);
    roofTop.position.y = 0.14 + wallH + 0.30 + roofH * 0.5;
    roofTop.castShadow = true;
    roofGrp.add(roofTop);

    // Museum sunlit glass skylight crown OR storybook chimney
    if (style === 'museum') {
      const skyRidge = new THREE.Mesh(
        new THREE.BoxGeometry(10.0, 0.72, 4.0),
        regFade(new THREE.MeshStandardMaterial({ color: 0xbce3fa, roughness: 0.2, metalness: 0.15 }))
      );
      skyRidge.position.y = 0.14 + wallH + roofH + 0.42;
      roofGrp.add(skyRidge);
    } else if (style === 'cafe' || style === 'gable') {
      const chim = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.2, 1.15), regFade(plinthMat));
      chim.position.set(hw * 0.52, 0.14 + wallH + 2.2, -hd * 0.32);
      roofGrp.add(chim);
    }

    grp.add(roofGrp);
    roofGroups.push({ shop: cfg, grp: roofGrp, mats: fadeMats, alpha: 1.0 });
    return grp;
  }

  // =========================================================================
  // BUILDING 1: 합작 미술관 (Grand World Map Collaboration Museum)
  // =========================================================================
  const museumCfg = SHOPS[0];
  const museumGrp = buildEnterableBuilding(museumCfg, 'marble');
  const texLoader = new THREE.TextureLoader();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x222630, roughness: 0.38, metalness: 0.22 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b83e, metalness: 0.75, roughness: 0.24 });

  // Display order on grand North Gallery Wall: 2023 (left), 2025 (center hero), 2024 (right)
  const artSlots = [
    { art: COLLAB_ARTWORKS[0], lx: -8.6, w: 6.2 },
    { art: COLLAB_ARTWORKS[2], lx:  0.0, w: 6.0 },
    { art: COLLAB_ARTWORKS[1], lx:  8.6, w: 6.2 }
  ];
  for (const slot of artSlots) {
    const h = slot.w / slot.art.aspect;
    const frameW = slot.w + 0.36;
    const frameH = h + 0.36;
    const fGrp = new THREE.Group();
    fGrp.position.set(slot.lx, 3.68, -7.28);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(frameW, frameH, 0.20), frameMat);
    frame.castShadow = true;
    fGrp.add(frame);

    const artTex = texLoader.load(slot.art.url);
    artTex.colorSpace = THREE.SRGBColorSpace;
    artTex.anisotropy = 8;
    const artMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(slot.w, h),
      new THREE.MeshBasicMaterial({ map: artTex })
    );
    artMesh.position.z = 0.115;
    fGrp.add(artMesh);

    // Clean crisp gallery plaque below frame
    const plateTex = getSignTexture(`${slot.art.year} 세계지도 합작`, 'E 키로 크게 보기');
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.62, 0.08),
      new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.45 })
    );
    plate.position.set(0, -frameH * 0.5 - 0.42, 0.08);
    fGrp.add(plate);

    // Sleek museum gallery rail lamp
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.36), frameMat);
    bar.position.set(0, frameH * 0.5 + 0.22, 0.36);
    fGrp.add(bar);

    museumGrp.add(fGrp);

    interactions.push({
      id: `art_${slot.art.id}`,
      kind: 'art',
      artId: slot.art.id,
      label: `${slot.art.year} 합작 보기 (E)`,
      icon: 'art',
      x: museumCfg.cx + slot.lx,
      z: museumCfg.cz - 4.4,
      r: 4.2
    });
  }

  // Hall of Fame Trophy Pedestal on left-front gallery spot (leaves all 3 artworks 100% clear!)
  const pedMat = new THREE.MeshStandardMaterial({ map: getStoneTex('marble', 1, 2), roughness: 0.32 });
  const hofPed = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 1.5), pedMat);
  hofPed.position.set(-10.5, 0.74, 3.8);
  hofPed.castShadow = true;
  museumGrp.add(hofPed);

  const cupBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.22, 18), goldMat);
  cupBase.position.set(-10.5, 1.44, 3.8);
  const cupStem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.48, 14), goldMat);
  cupStem.position.set(-10.5, 1.76, 3.8);
  const cupBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.18, 0.58, 20), goldMat);
  cupBowl.position.set(-10.5, 2.24, 3.8);
  museumGrp.add(cupBase, cupStem, cupBowl);
  addCol(museumCfg.cx - 10.5, museumCfg.cz + 3.8, 0.9, 0.9);
  interactions.push({
    id: 'hof_trophy',
    kind: 'trophy',
    label: '명예의 전당 (E)',
    icon: 'trophy',
    x: museumCfg.cx - 10.5,
    z: museumCfg.cz + 3.8,
    r: 3.2
  });

  for (const px of [-12.2, 12.2]) {
    const pp = buildPottedPlant();
    pp.position.set(px, 0.14, 6.0);
    museumGrp.add(pp);
  }

  // =========================================================================
  // BUILDING 2: 채널 실록·규정관 (Channel Chronicles & Rules Hall)
  // =========================================================================
  const chronCfg = SHOPS[1];
  const chronGrp = buildEnterableBuilding(chronCfg, 'terrazzo');

  for (const b of [
    { kind: 'rules', lx: -3.5, label: '채널 규정 읽기 (E)' },
    { kind: 'chronicles', lx: 3.5, label: '채널 실록 읽기 (E)' }
  ]) {
    const tex = getBoardTexture(b.kind);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.65, 0.24), frameMat);
    frame.position.set(b.lx, 2.75, -5.85);
    frame.castShadow = true;
    chronGrp.add(frame);

    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(4.92, 3.40),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    screen.position.set(b.lx, 2.75, -5.71);
    chronGrp.add(screen);

    interactions.push({
      id: `lore_${b.kind}`,
      kind: 'lore',
      loreTab: b.kind,
      label: b.label,
      icon: 'lore',
      x: chronCfg.cx + b.lx,
      z: chronCfg.cz - 3.4,
      r: 3.4
    });
  }

  for (const [bx, bz, ry] of [[-7.8, -0.5, Math.PI * 0.5], [7.8, -0.5, -Math.PI * 0.5]]) {
    const bc = buildBookcase();
    bc.position.set(bx, 0.14, bz);
    bc.rotation.y = ry;
    chronGrp.add(bc);
    addCol(chronCfg.cx + bx, chronCfg.cz + bz, 0.6, 1.2);
  }
  const readTbl = buildCafeTable();
  readTbl.position.set(0, 0.14, 1.5);
  readTbl.scale.set(1.5, 1.0, 1.5);
  chronGrp.add(readTbl);
  addCol(chronCfg.cx, chronCfg.cz + 1.5, 1.0, 1.0);
  for (const [cxOff, yaw] of [[-1.8, Math.PI * 0.5], [1.8, -Math.PI * 0.5]]) {
    const ch = buildCafeChair();
    ch.position.set(cxOff, 0.14, 1.5);
    ch.rotation.y = yaw;
    chronGrp.add(ch);
    interactions.push({
      id: `chron_seat_${cxOff}`,
      kind: 'seat',
      label: '독서석 앉기 (E)',
      icon: 'seat',
      x: chronCfg.cx + cxOff,
      z: chronCfg.cz + 1.5,
      r: 2.1,
      seatY: 0.62,
      yaw
    });
  }

  // =========================================================================
  // BUILDING 3: 소품 아틀리에 (Props & Hat Atelier — 8 Live Pedestals!)
  // =========================================================================
  const atelierCfg = SHOPS[2];
  const atelierGrp = buildEnterableBuilding(atelierCfg, 'terrazzo');
  const displayProps = PROP_LIST.filter(Boolean);
  displayProps.forEach((propId, i) => {
    const col = i < 4 ? 0 : 1;
    const row = i % 4;
    const lx = col === 0 ? -4.2 : 1.0;
    const lz = -5.1 + row * 3.4;

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.82, 0.94, 18), pedMat);
    ped.position.set(lx, 0.61, lz);
    ped.castShadow = true;
    atelierGrp.add(ped);
    addCol(atelierCfg.cx + lx, atelierCfg.cz + lz, 0.78, 0.78);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.04, 8, 24), frameMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(lx, 1.09, lz);
    atelierGrp.add(ring);

    const propObj = buildPropMesh(propId);
    const holder = new THREE.Group();
    const box = new THREE.Box3().setFromObject(propObj);
    const sz = new THREE.Vector3();
    const ct = new THREE.Vector3();
    box.getSize(sz);
    box.getCenter(ct);
    const maxDim = Math.max(sz.x, sz.y, sz.z, 0.3);
    const sc = Math.min(1.12, 1.0 / maxDim);
    propObj.scale.setScalar(sc);
    propObj.position.set(-ct.x * sc, -box.min.y * sc, -ct.z * sc);
    holder.add(propObj);
    holder.position.set(lx, 1.26, lz);
    atelierGrp.add(holder);
    propPedestalMeshes.push({ holder, baseY: 1.26, phase: i * 0.7 });

    const meta = PROP_META[propId];
    interactions.push({
      id: `prop_${propId}`,
      kind: 'prop',
      propId,
      label: `${meta.label} 착용 (E)`,
      icon: 'prop',
      x: atelierCfg.cx + lx,
      z: atelierCfg.cz + lz,
      r: 2.3
    });
  });

  // =========================================================================
  // BUILDING 4: 컨볼 작업실 (Countryball PC & Drawing Studio)
  // =========================================================================
  const studioCfg = SHOPS[3];
  const studioGrp = buildEnterableBuilding(studioCfg, 'terrazzo');

  const pcCoords = [
    [-5.0, -2.8, 0], [5.0, -2.8, 0],
    [-5.0,  2.4, 0], [5.0,  2.4, 0]
  ];
  pcCoords.forEach(([lx, lz, ry], i) => {
    const deskBuilt = buildGamingDesk(i);
    const desk = deskBuilt.group || deskBuilt;
    desk.position.set(lx, 0.14, lz);
    desk.rotation.y = ry;
    studioGrp.add(desk);
    addCol(studioCfg.cx + lx, studioCfg.cz + lz, 1.18, 0.58);

    const chair = buildGamingChair(i % 2 === 0 ? 0xd92d3a : 0x3b82f6);
    chair.position.set(lx, 0.14, lz + 1.08);
    chair.rotation.y = ry + Math.PI;
    studioGrp.add(chair);

    interactions.push({
      id: `pc_${i}`,
      kind: 'seat',
      label: '컨볼 PC 앉기 (E)',
      icon: 'pc',
      x: studioCfg.cx + lx,
      z: studioCfg.cz + lz + 1.08,
      r: 2.2,
      seatY: 0.66,
      yaw: Math.PI
    });
  });

  // Live 3D Doodle Easel on north center wall
  const easelGrp = new THREE.Group();
  easelGrp.position.set(0, 2.65, -6.25);
  const easelFrame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.3, 0.18), frameMat);
  easelFrame.castShadow = true;
  easelGrp.add(easelFrame);
  const easelCanvasMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.12, 3.09),
    new THREE.MeshBasicMaterial({ map: doodleTex })
  );
  easelCanvasMesh.position.z = 0.10;
  easelGrp.add(easelCanvasMesh);
  studioGrp.add(easelGrp);
  interactions.push({
    id: 'studio_doodle',
    kind: 'doodle',
    label: '손그림 낙서하기 (E)',
    icon: 'doodle',
    x: studioCfg.cx,
    z: studioCfg.cz - 4.0,
    r: 3.6
  });

  // =========================================================================
  // BUILDING 5: 쇼미더볼 무대 (SHOW ME THE BALL Stage & Music Hall)
  // =========================================================================
  const stageCfg = SHOPS[4];
  const stageGrp = buildEnterableBuilding(stageCfg, 'cobble');

  const stageFloor = new THREE.Mesh(
    new THREE.BoxGeometry(7.8, 0.56, 14.2),
    new THREE.MeshStandardMaterial({ map: getWoodTex('oak', 3, 5), roughness: 0.62 })
  );
  stageFloor.position.set(4.5, 0.42, 0);
  stageFloor.receiveShadow = true;
  stageGrp.add(stageFloor);

  // High-mounted crisp stage banner (zero piano overlap!)
  const smbTex = getSignTexture('SHOW ME THE BALL', '창작 토너먼트 무대');
  const smbBanner = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 1.55, 8.2),
    new THREE.MeshStandardMaterial({ map: smbTex, roughness: 0.42 })
  );
  smbBanner.position.set(8.2, 4.45, 0);
  stageGrp.add(smbBanner);

  // Cohesive stylized Grand Piano on north stage
  const pianoWrap = new THREE.Group();
  pianoWrap.position.set(4.2, 0.70, -4.3);
  pianoWrap.rotation.y = -Math.PI * 0.5;
  pianoWrap.add(buildGrandPiano());
  stageGrp.add(pianoWrap);
  addCol(stageCfg.cx + 4.2, stageCfg.cz - 4.3, 1.4, 1.2);
  interactions.push({
    id: 'grand_piano',
    kind: 'piano',
    label: '피아노 연주 (E)',
    icon: 'piano',
    x: stageCfg.cx + 2.4,
    z: stageCfg.cz - 4.3,
    r: 3.2
  });

  // Cohesive stylized Retro Jukebox on south stage
  const jukeWrap = new THREE.Group();
  jukeWrap.position.set(4.6, 0.70, 4.3);
  jukeWrap.rotation.y = -Math.PI * 0.5;
  jukeWrap.add(buildJukebox().group);
  stageGrp.add(jukeWrap);
  addCol(stageCfg.cx + 4.6, stageCfg.cz + 4.3, 0.85, 0.85);
  interactions.push({
    id: 'jukebox',
    kind: 'jukebox',
    label: '주크박스 (E)',
    icon: 'jukebox',
    x: stageCfg.cx + 3.0,
    z: stageCfg.cz + 4.3,
    r: 3.2
  });

  // SHOW ME THE BALL Center Podium & Mic
  const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.95, 0.96, 16), new THREE.MeshStandardMaterial({ color: 0x262c38, roughness: 0.45 }));
  pod.position.set(2.2, 1.18, 0);
  stageGrp.add(pod);
  const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.0, 8), poleMat);
  micPole.position.set(2.2, 1.96, 0);
  stageGrp.add(micPole);
  addCol(stageCfg.cx + 2.2, stageCfg.cz, 0.9, 0.9);
  interactions.push({
    id: 'smb_stage',
    kind: 'stage',
    label: '쇼미더볼 무대 (E)',
    icon: 'stage',
    x: stageCfg.cx + 1.4,
    z: stageCfg.cz,
    r: 2.8
  });

  for (const [sz, col] of [[-3.8, 0xf472b6], [0, 0xfacc15], [3.8, 0x38bdf8]]) {
    const sl = new THREE.PointLight(col, 0.0, 16, 1.4);
    sl.position.set(1.8, 4.7, sz);
    stageGrp.add(sl);
    discoLights.push(sl);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: col }));
    orb.position.set(1.8, 4.9, sz);
    stageGrp.add(orb);
    stageSpotLights.push(orb);
  }

  for (const [sz, ry] of [[-3.5, Math.PI * 0.5], [3.5, Math.PI * 0.5]]) {
    const sofa = buildLoungeSofa(0x3a4a63);
    sofa.position.set(-4.2, 0.14, sz);
    sofa.rotation.y = ry;
    stageGrp.add(sofa);
    addCol(stageCfg.cx - 4.2, stageCfg.cz + sz, 0.7, 1.4);
    interactions.push({
      id: `stage_sofa_${sz}`,
      kind: 'seat',
      label: '관람석 앉기 (E)',
      icon: 'seat',
      x: stageCfg.cx - 4.2,
      z: stageCfg.cz + sz,
      r: 2.5,
      seatY: 0.58,
      yaw: ry
    });
  }

  // =========================================================================
  // BUILDING 6: 피에로기 카페 (Pierogi & Espresso Café + Outdoor Terrace)
  // =========================================================================
  const cafeCfg = SHOPS[5];
  const cafeGrp = buildEnterableBuilding(cafeCfg, 'checker');

  const counterMat = new THREE.MeshStandardMaterial({ map: getWoodTex('oak', 3, 1), roughness: 0.65 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.06, 1.3), counterMat);
  counter.position.set(0, 0.67, 4.4);
  counter.castShadow = true;
  cafeGrp.add(counter);
  addCol(cafeCfg.cx, cafeCfg.cz + 4.4, 4.85, 0.75);

  const espresso = buildCoffeeMachine();
  espresso.position.set(-1.8, 1.20, 4.35);
  cafeGrp.add(espresso);

  const pastries = buildPastryTray();
  pastries.position.set(1.6, 1.20, 4.35);
  cafeGrp.add(pastries);

  interactions.push({
    id: 'cafe_espresso',
    kind: 'coffee',
    label: '에스프레소 & 피에로기 (E)',
    icon: 'coffee',
    x: cafeCfg.cx - 0.6,
    z: cafeCfg.cz + 2.8,
    r: 3.2
  });

  // Indoor bistro tables
  for (const [tx, tz] of [[-4.2, -1.8], [4.2, -1.8]]) {
    const tbl = buildCafeTable();
    tbl.position.set(tx, 0.14, tz);
    cafeGrp.add(tbl);
    addCol(cafeCfg.cx + tx, cafeCfg.cz + tz, 0.7, 0.7);
    for (const [dx, yaw] of [[-1.1, Math.PI * 0.5], [1.1, -Math.PI * 0.5]]) {
      const ch = buildCafeChair();
      ch.position.set(tx + dx, 0.14, tz);
      ch.rotation.y = yaw;
      cafeGrp.add(ch);
      interactions.push({
        id: `cafe_seat_${tx}_${dx}`,
        kind: 'seat',
        label: '카페 앉기 (E)',
        icon: 'seat',
        x: cafeCfg.cx + tx + dx,
        z: cafeCfg.cz + tz,
        r: 2.0,
        seatY: 0.60,
        yaw
      });
    }
  }

  // =========================================================================
  // BUILDING 7: 컨볼 차고 (Countryball Garage & Vehicle Bay)
  // =========================================================================
  const garageCfg = SHOPS[6];
  const garageGrp = buildEnterableBuilding(garageCfg, 'checker');

  const toolBench = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 1.12, 1.2),
    new THREE.MeshStandardMaterial({ color: 0xa62632, roughness: 0.48, metalness: 0.3 })
  );
  toolBench.position.set(-2.8, 0.70, 4.6);
  toolBench.castShadow = true;
  garageGrp.add(toolBench);
  addCol(garageCfg.cx - 2.8, garageCfg.cz + 4.6, 3.15, 0.7);

  const consoleScreen = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 1.0, 0.18),
    new THREE.MeshStandardMaterial({
      map: getSignTexture('차량 정비', 'E 키로 정비·경적'),
      roughness: 0.38
    })
  );
  consoleScreen.position.set(-2.8, 1.82, 4.6);
  garageGrp.add(consoleScreen);

  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e222a, roughness: 0.88 });
  for (let i = 0; i < 3; i++) {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.20, 10, 20), tireMat);
    tire.rotation.x = Math.PI * 0.5;
    tire.position.set(6.0, 0.36 + i * 0.38, 4.3);
    tire.castShadow = true;
    garageGrp.add(tire);
  }
  addCol(garageCfg.cx + 6.0, garageCfg.cz + 4.3, 0.75, 0.75);

  interactions.push({
    id: 'garage_console',
    kind: 'garage',
    label: '차량 정비·경적 (E)',
    icon: 'garage',
    x: garageCfg.cx - 2.8,
    z: garageCfg.cz + 2.8,
    r: 3.3
  });

  // --- Unified Stylized Town Oak Trees ---
  TREE_COORDS.forEach((t, i) => {
    const tree = buildStylizedTree('oak', i * 1.7, true);
    const sc = 0.92 + (i % 3) * 0.14;
    tree.scale.setScalar(sc);
    tree.position.set(t.x, getGroundY(t.x, t.z), t.z);
    tree.rotation.y = i * 1.15;
    scene.add(tree);
    addCol(t.x, t.z, 0.65, 0.65);
  });

  // --- 360° Cohesive Stylized Alpine Mountain Ring (Clean Vertex-Gradient Game Art, NO Noisy Rock Texture!) ---
  const mtnMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.90,
    metalness: 0.0,
    flatShading: true
  });

  const addPeakRing = (count, minR, maxR, minH, maxH, baseW, seedOff) => {
    const cMeadow = new THREE.Color(0x5b9447);
    const cFoothill = new THREE.Color(0x4b784c);
    const cSlate = new THREE.Color(0x6b7f96);
    const cSnow = new THREE.Color(0xf4f8fc);
    const tmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.sin(i * 3.7 + seedOff) * 0.08;
      const dist = minR + ((Math.sin(i * 5.3 + seedOff) * 0.5 + 0.5) * (maxR - minR));
      const h = minH + ((Math.cos(i * 2.9 + seedOff) * 0.5 + 0.5) * (maxH - minH));
      const rad = baseW * (0.85 + (Math.sin(i * 4.1 + seedOff) * 0.5 + 0.5) * 0.45);

      const geo = new THREE.ConeGeometry(rad, h, 8, 5);
      const pos = geo.attributes.position;
      const colors = new Float32Array(pos.count * 3);

      for (let v = 0; v < pos.count; v++) {
        let vx = pos.getX(v);
        let vy = pos.getY(v);
        let vz = pos.getZ(v);
        const normH = (vy + h * 0.5) / h;
        if (normH > 0.04 && normH < 0.96) {
          const jitter = Math.sin(vx * 0.22 + i * 2.1 + seedOff) * Math.cos(vz * 0.22 + i) * 2.8;
          vx += jitter;
          vz += Math.cos(vy * 0.18 + i * 1.7) * 2.4;
        }
        pos.setXYZ(v, vx, vy, vz);
        if (normH < 0.24) tmp.copy(cMeadow).lerp(cFoothill, normH / 0.24);
        else if (normH < 0.64) tmp.copy(cFoothill).lerp(cSlate, (normH - 0.24) / 0.40);
        else if (normH < 0.78) tmp.copy(cSlate).lerp(cSnow, (normH - 0.64) / 0.14);
        else tmp.copy(cSnow);
        colors[v * 3] = tmp.r;
        colors[v * 3 + 1] = tmp.g;
        colors[v * 3 + 2] = tmp.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.computeVertexNormals();

      const peak = new THREE.Mesh(geo, mtnMat);
      peak.position.set(Math.cos(a) * dist, h * 0.44 - 2.5, Math.sin(a) * dist);
      peak.rotation.y = a + i * 0.5;
      scene.add(peak);
    }
  };

  // Lush foothills + soaring distant snow-capped alpine range = 360° scenic horizon!
  addPeakRing(26, 116, 132, 30, 46, 32, 1.3);
  addPeakRing(28, 140, 168, 56, 86, 44, 4.7);

  // Stylized Alpine Pine Forest skirt grounded cleanly on flat valley perimeter
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const r = 84.5 + ((i % 3) * 2.2);
    const px = Math.cos(a) * r;
    const pz = Math.sin(a) * r;
    if (pz > STREAM_Z0 - 2.6 && pz < STREAM_Z1 + 2.6) continue;
    const pine = buildStylizedTree('pine', i * 0.9, false);
    pine.scale.setScalar(1.0 + (i % 4) * 0.14);
    pine.position.set(px, 0, pz);
    pine.rotation.y = i * 0.7;
    scene.add(pine);
  }

  function snapRoofs(playerPos) {
    for (const rg of roofGroups) {
      const sh = rg.shop;
      const inside =
        playerPos.x > sh.x0 + 0.1 && playerPos.x < sh.x1 - 0.1 &&
        playerPos.z > sh.z0 + 0.1 && playerPos.z < sh.z1 - 0.1;
      rg.alpha = inside ? 0.0 : 1.0;
      rg.grp.visible = rg.alpha > 0.02;
      for (const m of rg.mats) {
        m.opacity = rg.alpha;
        m.depthWrite = rg.alpha > 0.85;
      }
    }
  }

  function update(dt, playerPos, elapsed, jukeboxPlaying = false) {
    // 1) Fade roof/lintel/awning/front-wall completely out when inside ANY of the 7 buildings
    for (const rg of roofGroups) {
      const sh = rg.shop;
      const inside =
        playerPos.x > sh.x0 + 0.1 && playerPos.x < sh.x1 - 0.1 &&
        playerPos.z > sh.z0 + 0.1 && playerPos.z < sh.z1 - 0.1;
      const target = inside ? 0.0 : 1.0;
      rg.alpha += (target - rg.alpha) * Math.min(1, dt * 16.0);
      if (Math.abs(rg.alpha - target) < 0.015) rg.alpha = target;
      rg.grp.visible = rg.alpha > 0.02;
      for (const m of rg.mats) {
        m.opacity = rg.alpha;
        m.depthWrite = rg.alpha > 0.85;
      }
    }

    // 2) Rotate Atelier prop display pedestals
    for (const p of propPedestalMeshes) {
      p.holder.rotation.y = elapsed * 0.95 + p.phase;
      p.holder.position.y = p.baseY + Math.sin(elapsed * 2.2 + p.phase) * 0.08;
    }

    // 3) Fountain arcing water droplets
    for (const j of fountainJets) {
      const t = (elapsed * 0.85 + j.phase) % 1;
      const rad = 0.25 + t * 2.25;
      const y = 2.6 + Math.sin(t * Math.PI) * 1.45 - t * 1.85;
      j.mesh.position.set(Math.cos(j.angle) * rad, Math.max(0.62, y), Math.sin(j.angle) * rad);
    }

    // 4) Gentle waving European flags
    for (const f of flags) {
      const pos = f.mesh.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const factor = Math.max(0, (x + 1.35) / 2.7);
        pos.setZ(i, Math.sin(elapsed * 3.4 + x * 2.0 + f.phase) * 0.16 * factor);
      }
      pos.needsUpdate = true;
    }

    // 5) Gently drifting clouds
    for (const c of clouds) {
      c.mesh.position.x += c.speed * dt;
      if (c.mesh.position.x > 145) c.mesh.position.x = -145;
    }

    // 6) Stage disco spotlights when Jukebox is playing
    for (let i = 0; i < discoLights.length; i++) {
      const target = jukeboxPlaying ? (2.2 + Math.sin(elapsed * 6.5 + i * 2.1) * 1.2) : 0.0;
      discoLights[i].intensity += (target - discoLights[i].intensity) * Math.min(1, dt * 6);
      stageSpotLights[i].visible = Boolean(jukeboxPlaying);
    }
  }

  function isInsideShop(x, z) {
    for (const sh of SHOPS) {
      if (x > sh.x0 && x < sh.x1 && z > sh.z0 && z < sh.z1) return sh;
    }
    return null;
  }

  function clampCameraPos(target, desired) {
    const curShop = isInsideShop(target.x, target.z);
    const out = desired.clone();
    const steps = 14;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const sx = target.x + (desired.x - target.x) * t;
      const sz = target.z + (desired.z - target.z) * t;
      const sy = target.y + (desired.y - target.y) * t;
      if (sy > 9.5) continue;
      for (const sh of SHOPS) {
        if (sh === curShop) continue;
        if (sx > sh.x0 - 0.7 && sx < sh.x1 + 0.7 && sz > sh.z0 - 0.7 && sz < sh.z1 + 0.7) {
          const safeT = Math.max(0.18, (s - 1) / steps);
          out.set(
            target.x + (desired.x - target.x) * safeT,
            target.y + (desired.y - target.y) * safeT,
            target.z + (desired.z - target.z) * safeT
          );
          return out;
        }
      }
    }
    return out;
  }

  return {
    colliders,
    interactions,
    SHOPS,
    CITY_ROADS,
    INTERSECTIONS,
    CITY_PLAZAS,
    CITY_PATHS,
    PARK_LAWNS,
    MAP_BUILDINGS,
    TREE_COORDS,
    CITY_WAYPOINTS,
    COLLAB_ARTWORKS,
    STREAM_Z0,
    STREAM_Z1,
    WORLD_BOUND_R,
    doodleCanvas,
    doodleTex,
    drawDefaultDoodle,
    getGroundY,
    bridgeHeight,
    clampCameraPos,
    resolveMove(x, z, r = 0.85) {
      let rx = x;
      let rz = z;
      for (let pass = 0; pass < 2; pass++) {
        for (const c of colliders) {
          const cx = Math.max(c.minX, Math.min(c.maxX, rx));
          const cz = Math.max(c.minZ, Math.min(c.maxZ, rz));
          const dx = rx - cx;
          const dz = rz - cz;
          const d2 = dx * dx + dz * dz;
          if (d2 < r * r) {
            const d = Math.sqrt(d2);
            if (d > 1e-4) {
              const push = r - d;
              rx += (dx / d) * push;
              rz += (dz / d) * push;
            } else {
              const left = Math.abs(rx - c.minX);
              const right = Math.abs(c.maxX - rx);
              const top = Math.abs(rz - c.minZ);
              const bottom = Math.abs(c.maxZ - rz);
              const m = Math.min(left, right, top, bottom);
              if (m === left) rx = c.minX - r;
              else if (m === right) rx = c.maxX + r;
              else if (m === top) rz = c.minZ - r;
              else rz = c.maxZ + r;
            }
          }
        }
      }
      // Circular alpine valley foothill boundary clamp (spacious R = 92!)
      const dist = Math.hypot(rx, rz - 4.0);
      if (dist > WORLD_BOUND_R - r) {
        const sc = (WORLD_BOUND_R - r) / dist;
        rx *= sc;
        rz = 4.0 + (rz - 4.0) * sc;
      }
      return [rx, rz];
    },
    update,
    snapRoofs,
    isInsideShop
  };
}
