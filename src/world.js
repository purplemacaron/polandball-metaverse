import * as THREE from 'three';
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
  buildBookcase,
  buildPottedPlant
} from './models.js';
import {
  getWoodTex,
  getStoneTex,
  getRoofTileTex,
  getPlasterTex,
  getMountainRockTex,
  getGrassTex,
  getRoadTex,
  getChannelEmblemTex,
  getSignTexture,
  getBoardTexture
} from './textures.js';
import { cloneTripoAsset } from './assets.js';
import { buildPropMesh, PROP_LIST, PROP_META } from './polandball.js';

export const WORLD_BOUND_R = 50.5;
export const ROAD_Y = 0.03;
export const INTER_Y = 0.036;
export const CROSS_Y = 0.044;
export const PATH_Y = 0.055;
export const PLAZA_Y = 0.08;
export const STREAM_Z0 = 35.0;
export const STREAM_Z1 = 41.0;

// Paved asphalt ring road connecting all 7 enterable functional buildings
export const CITY_ROADS = [
  { cx: 0,    cz: -15.5, len: 74, wid: 5.2, dir: 'EW' },
  { cx: 0,    cz: 13.5,  len: 74, wid: 5.2, dir: 'EW' },
  { cx: -16.5, cz: 0,    len: 52, wid: 5.2, dir: 'NS' },
  { cx: 16.5,  cz: 0,    len: 52, wid: 5.2, dir: 'NS' }
];

export const INTERSECTIONS = [
  [-16.5, -15.5, 5.4, 5.4],
  [ 16.5, -15.5, 5.4, 5.4],
  [-16.5,  13.5, 5.4, 5.4],
  [ 16.5,  13.5, 5.4, 5.4]
];

export const CITY_PLAZAS = [
  { x0: -13.9, z0: -12.9, x1: 13.9, z1: 10.9 }
];

export const PARK_LAWNS = [
  { x0: -38, z0: -36, x1: 38, z1: 34.8 },
  { x0: -26, z0: 41.2, x1: 26, z1: 52 }
];

export const CITY_PATHS = [
  { x0: -3.4, z0: -21.0, x1: 3.4, z1: -12.5 },  // Museum walk
  { x0: -30.5, z0: -19.5, x1: -25.5, z1: -15.5 }, // Chronicles walk
  { x0: -22.5, z0: -2.4, x1: -16.5, z1: 2.4 },  // Atelier walk
  { x0: 26.0, z0: -19.5, x1: 31.0, z1: -15.5 }, // PC studio walk
  { x0: 16.5, z0: -2.4, x1: 22.0, z1: 2.4 },    // Stage walk
  { x0: -29.5, z0: 13.5, x1: -24.5, z1: 18.5 }, // Cafe walk
  { x0: 22.5, z0: 13.5, x1: 31.5, z1: 18.5 },   // Garage apron
  { x0: -3.8, z0: 10.9, x1: 3.8, z1: 35.5 },    // South bridge approach
  { x0: -8.0, z0: 41.2, x1: 8.0, z1: 48.0 }     // Overlook park walk
];

// All 7 100%-enterable functional buildings (ZERO solid filler boxes!)
export const SHOPS = [
  {
    id: 'museum',
    name: '합작 미술관',
    cx: 0, cz: -27.5, w: 22, d: 13,
    x0: -11, z0: -34, x1: 11, z1: -21,
    doorSide: 'south', doorW: 5.0, door: [0, -21],
    spawnOut: [0, -18.2],
    roofCol: 0x365b8c, mapColor: '#4c7ab8', wallCol: 0xf0ebe0
  },
  {
    id: 'chronicles',
    name: '채널 실록·규정관',
    cx: -28.0, cz: -25.5, w: 14, d: 12,
    x0: -35, z0: -31.5, x1: -21, z1: -19.5,
    doorSide: 'south', doorW: 4.0, door: [-28, -19.5],
    spawnOut: [-28, -16.8],
    roofCol: 0x8f3a2e, mapColor: '#c25444', wallCol: 0xead8c0
  },
  {
    id: 'atelier',
    name: '소품 아틀리에',
    cx: -28.5, cz: 0, w: 13, d: 14,
    x0: -35, z0: -7, x1: -22, z1: 7,
    doorSide: 'east', doorW: 4.2, door: [-22, 0],
    spawnOut: [-19.4, 0],
    roofCol: 0x7a4e8c, mapColor: '#a670ba', wallCol: 0xf6ebd8
  },
  {
    id: 'studio',
    name: '컨볼 PC·작업실',
    cx: 28.5, cz: -25.5, w: 15, d: 12,
    x0: 21, z0: -31.5, x1: 36, z1: -19.5,
    doorSide: 'south', doorW: 4.2, door: [28.5, -19.5],
    spawnOut: [28.5, -16.8],
    roofCol: 0x2c6e7a, mapColor: '#3f96a6', wallCol: 0xeef2f5
  },
  {
    id: 'stage',
    name: '쇼미더볼 스테이지',
    cx: 29.0, cz: 0, w: 15, d: 14,
    x0: 21.5, z0: -7, x1: 36.5, z1: 7,
    doorSide: 'west', doorW: 4.4, door: [21.5, 0],
    spawnOut: [19.0, 0],
    roofCol: 0xb85c24, mapColor: '#e07a3c', wallCol: 0xf4e3cf
  },
  {
    id: 'cafe',
    name: '피에로기 카페',
    cx: -27.0, cz: 24.0, w: 14, d: 11,
    x0: -34, z0: 18.5, x1: -20, z1: 29.5,
    doorSide: 'north', doorW: 4.0, door: [-27, 18.5],
    spawnOut: [-27, 16.0],
    roofCol: 0x457d4a, mapColor: '#66ad6b', wallCol: 0xf5e8d4
  },
  {
    id: 'garage',
    name: '컨볼 차고',
    cx: 27.0, cz: 24.0, w: 15, d: 11,
    x0: 19.5, z0: 18.5, x1: 34.5, z1: 29.5,
    doorSide: 'north', doorW: 6.8, door: [27, 18.5],
    spawnOut: [27, 15.8],
    roofCol: 0xb03030, mapColor: '#d94848', wallCol: 0xe8e4dc
  }
];

export const MAP_BUILDINGS = [];

export const TREE_COORDS = [
  { x: -11.5, z: -10.5 }, { x: 11.5, z: -10.5 },
  { x: -11.5, z:  8.5 },  { x: 11.5, z:  8.5 },
  { x: -17.5, z: -29.5 }, { x: 17.5, z: -29.5 },
  { x: -37.5, z: -13.0 }, { x: -37.5, z: 12.0 },
  { x:  37.5, z: -13.0 }, { x:  37.5, z: 12.0 },
  { x: -13.0, z:  28.5 }, { x: 13.0, z:  28.5 },
  { x: -13.5, z:  44.5 }, { x: 13.5, z:  44.5 },
  { x: -5.5,  z:  46.8 }, { x:  5.5, z:  46.8 }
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

  // Central Plaza ring (safely clears fountain at (0, -1) and benches/planters)
  const pN  = add('plaza_n',   0.0,  -9.0);
  const pNW = add('plaza_nw', -5.6,  -5.6);
  const pNE = add('plaza_ne',  5.6,  -5.6);
  const pW  = add('plaza_w',  -4.6,   0.0);
  const pE  = add('plaza_e',   4.6,   0.0);
  const pSW = add('plaza_sw', -5.6,   4.0);
  const pSE = add('plaza_se',  5.6,   4.0);
  const pS  = add('plaza_s',   0.0,   7.5);
  link(pN, pNW); link(pNW, pW); link(pW, pSW); link(pSW, pS);
  link(pS, pSE); link(pSE, pE); link(pE, pNE); link(pNE, pN);

  // Ring road sidewalk nodes & intersections
  const rN  = add('road_n',    0.0, -15.5);
  const rNW = add('road_nw', -16.5, -15.5);
  const rNE = add('road_ne',  16.5, -15.5);
  const rW  = add('road_w',  -16.5,   0.0);
  const rE  = add('road_e',   16.5,   0.0);
  const rSW = add('road_sw', -16.5,  13.5);
  const rS  = add('road_s',    0.0,  13.5);
  const rSE = add('road_se',  16.5,  13.5);
  const rN_W = add('road_n_w', -28.0, -15.5);
  const rN_E = add('road_n_e',  28.5, -15.5);
  const rS_W = add('road_s_w', -27.0,  13.5);
  const rS_E = add('road_s_e',  27.0,  13.5);

  link(rNW, rN); link(rN, rNE); link(rNE, rE); link(rE, rSE);
  link(rSE, rS); link(rS, rSW); link(rSW, rW); link(rW, rNW);
  link(rN_W, rNW); link(rN_E, rNE); link(rS_W, rSW); link(rS_E, rSE);
  link(pN, rN); link(pS, rS);

  // 1. Museum (door south at x=0, z=-21)
  const mDoor = add('museum_door', 0.0, -21.0);
  const mMid  = add('museum_mid',  0.0, -25.2);
  const mL    = add('museum_l',   -5.2, -26.8);
  const mR    = add('museum_r',    5.2, -26.8);
  link(rN, mDoor); link(mDoor, mMid); link(mMid, mL); link(mMid, mR);

  // 2. Chronicles & Rules Hall (door south at x=-28, z=-19.5) — rings cleanly around reading table at (-28, -24.3)
  const cDoor = add('chron_door', -28.0, -19.5);
  const cSW   = add('chron_sw',   -30.8, -22.2);
  const cSE   = add('chron_se',   -25.2, -22.2);
  const cL    = add('chron_l',    -30.8, -27.2);
  const cR    = add('chron_r',    -25.2, -27.2);
  link(rN_W, cDoor); link(cDoor, cSW); link(cDoor, cSE); link(cSW, cL); link(cSE, cR); link(cL, cR);

  // 3. Props Atelier (door east at x=-22, z=0) — center aisle cleanly between pedestals at lx=-3.4 & 0.6
  const aDoor = add('atelier_door', -22.0, 0.0);
  const aMid  = add('atelier_mid',  -25.4, 0.0);
  const aN    = add('atelier_n',    -25.4, -3.2);
  const aS    = add('atelier_s',    -25.4,  3.2);
  link(rW, aDoor); link(aDoor, aMid); link(aMid, aN); link(aMid, aS);

  // 4. PC & Drawing Studio (door south at x=28.5, z=-19.5) — center aisle between desks at lx=-4.3 & 4.3
  const stDoor = add('studio_door', 28.5, -19.5);
  const stMid  = add('studio_mid',  28.5, -24.5);
  const stBack = add('studio_back', 28.5, -28.2);
  link(rN_E, stDoor); link(stDoor, stMid); link(stMid, stBack);

  // 5. SHOW ME THE BALL Stage (door west at x=21.5, z=0)
  const sgDoor = add('stage_door', 21.5,  0.0);
  const sgMid  = add('stage_mid',  27.2,  0.0);
  const sgN    = add('stage_n',    27.2, -2.2);
  const sgS    = add('stage_s',    27.2,  2.2);
  link(rE, sgDoor); link(sgDoor, sgMid); link(sgMid, sgN); link(sgMid, sgS);

  // 6. Pierogi & Espresso Café (door north at x=-27, z=18.5)
  const cfDoor = add('cafe_door', -27.0, 18.5);
  const cfMid  = add('cafe_mid',  -27.0, 22.8);
  const cfC    = add('cafe_c',    -27.0, 25.0);
  link(rS_W, cfDoor); link(cfDoor, cfMid); link(cfMid, cfC);

  // 7. Garage (door north at x=27, z=18.5)
  const gDoor = add('garage_door', 27.0, 18.5);
  const gMid  = add('garage_mid',  27.0, 23.0);
  link(rS_E, gDoor); link(gDoor, gMid);

  // South Bridge & Overlook Park (clears SW soccer pitch & bridge parapets by 2m+)
  const sWalk = add('south_walk', 0.0, 24.5);
  const bN    = add('bridge_n',   0.0, 32.8);
  const bS    = add('bridge_s',   0.0, 45.2);
  const pkW   = add('park_w',    -6.2, 45.2);
  const pkE   = add('park_e',     6.2, 45.2);
  link(rS, sWalk); link(sWalk, bN); link(bN, bS); link(bS, pkW); link(bS, pkE);

  return nodes;
}

export const CITY_WAYPOINTS = buildWaypointGraph();

export const COLLAB_ARTWORKS = [
  {
    id: '2023',
    year: '2023',
    title: '2023 신년 세계지도 합작',
    subtitle: '아카라이브 컨트리볼 채널 제1회 대형 세계지도 합작',
    desc: '채널 유저들이 각국 컨트리볼을 직접 손그림으로 그려 완성한 2023년 신년 기념 세계지도 합작입니다.',
    url: '/art/map_2023.webp',
    aspect: 1280 / 828
  },
  {
    id: '2024',
    year: '2024',
    title: '2024 신년 세계지도 합작',
    subtitle: '더 풍부해진 고증과 깨알 디테일의 2024년 세계지도 합작',
    desc: '각 대륙과 해양의 랜드마크·소품·밈까지 총동원해 참여한 2024년 신년 세계지도 합작입니다.',
    url: '/art/map_2024.webp',
    aspect: 1280 / 963
  },
  {
    id: '2025',
    year: '2025',
    title: '2025 POLANDBALL WORLD MAP',
    subtitle: '2025년 최신 컨트리볼 채널 세계지도 합작',
    desc: '최신 트렌드와 개성 넘치는 작가진의 화풍이 한자리에 모인 2025년 신년 세계지도 합작입니다.',
    url: '/art/map_2025.webp',
    aspect: 1280 / 1018
  }
];

export function bridgeHeight(x, z) {
  if (Math.abs(x) < 4.5 && z >= STREAM_Z0 - 2 && z <= STREAM_Z1 + 2) {
    const t = Math.max(0, Math.min(1, (z - (STREAM_Z0 - 2)) / (STREAM_Z1 - STREAM_Z0 + 4)));
    return Math.sin(t * Math.PI) * 1.15;
  }
  return 0;
}

export function getGroundY(x, z) {
  if (Math.abs(x) < 4.5 && z >= STREAM_Z0 - 2 && z <= STREAM_Z1 + 2) {
    return Math.max(PATH_Y, bridgeHeight(x, z) + 0.04);
  }
  if (x >= -14.0 && x <= 14.0 && z >= -13.0 && z <= 11.0) return PLAZA_Y;
  // Raised wooden concert stage inside SHOW ME THE BALL Stage Hall
  if (x >= 29.3 && x <= 35.9 && z >= -6.1 && z <= 6.1) return 0.70;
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

  const addCol = (cx, cz, hw, hd) => colliders.push({ minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd });

  // --- Shared Doodle Easel Canvas (Live Painting in Studio!) ---
  const doodleCanvas = document.createElement('canvas');
  doodleCanvas.width = 512;
  doodleCanvas.height = 384;
  const dCtx = doodleCanvas.getContext('2d');
  const drawDefaultDoodle = () => {
    dCtx.fillStyle = '#faf6ee';
    dCtx.fillRect(0, 0, 512, 384);
    dCtx.strokeStyle = '#e2dccb';
    dCtx.lineWidth = 10;
    dCtx.strokeRect(10, 10, 492, 364);
    // Cute hand-drawn Polandball doodle default
    dCtx.save();
    dCtx.translate(256, 200);
    dCtx.beginPath();
    dCtx.arc(0, 0, 96, 0, Math.PI * 2);
    dCtx.fillStyle = '#ffffff';
    dCtx.fill();
    dCtx.beginPath();
    dCtx.arc(0, 0, 96, Math.PI, 0, false);
    dCtx.closePath();
    dCtx.fillStyle = '#da1638';
    dCtx.fill();
    dCtx.lineWidth = 7;
    dCtx.strokeStyle = '#18181b';
    dCtx.beginPath();
    dCtx.arc(0, 0, 96, 0, Math.PI * 2);
    dCtx.stroke();
    // Eyes
    dCtx.fillStyle = '#ffffff';
    for (const ex of [-30, 30]) {
      dCtx.beginPath();
      dCtx.ellipse(ex, -8, 17, 22, 0, 0, Math.PI * 2);
      dCtx.fill();
      dCtx.lineWidth = 5;
      dCtx.stroke();
    }
    dCtx.restore();
    dCtx.fillStyle = '#334155';
    dCtx.font = 'bold 26px sans-serif';
    dCtx.textAlign = 'center';
    dCtx.fillText('원 툴 금지! 자유 낙서 보드 (E)', 256, 344);
  };
  drawDefaultDoodle();
  const doodleTex = new THREE.CanvasTexture(doodleCanvas);
  doodleTex.colorSpace = THREE.SRGBColorSpace;

  // --- Base Ground & Valley Grass ---
  const grassGeo = new THREE.CircleGeometry(118, 64);
  grassGeo.rotateX(-Math.PI * 0.5);
  const grassMat = new THREE.MeshStandardMaterial({
    map: getGrassTex(14, 14),
    roughness: 0.94,
    metalness: 0.0
  });
  const grassFloor = new THREE.Mesh(grassGeo, grassMat);
  grassFloor.receiveShadow = true;
  scene.add(grassFloor);

  // --- Central Cobblestone Plaza ---
  const plazaMat = new THREE.MeshStandardMaterial({
    map: getStoneTex('cobble', 8, 7),
    roughness: 0.88,
    metalness: 0.02
  });
  const plazaMesh = new THREE.Mesh(new THREE.BoxGeometry(27.8, 0.16, 23.8), plazaMat);
  plazaMesh.position.set(0, PLAZA_Y - 0.08, -1.0);
  plazaMesh.receiveShadow = true;
  scene.add(plazaMesh);

  // Plaza curb border
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xddd4c2, roughness: 0.82 });
  for (const [cx, cz, sx, sz] of [
    [0, -12.9, 28.2, 0.45],
    [0, 10.9, 28.2, 0.45],
    [-13.9, -1.0, 0.45, 24.2],
    [13.9, -1.0, 0.45, 24.2]
  ]) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.22, sz), curbMat);
    c.position.set(cx, PLAZA_Y, cz);
    c.receiveShadow = true;
    scene.add(c);
  }

  // --- Paved Ring Road & Crosswalks ---
  for (const rd of CITY_ROADS) {
    const isEW = rd.dir === 'EW';
    const roadMat = new THREE.MeshStandardMaterial({
      map: getRoadTex(1, Math.round(rd.len / 6)),
      roughness: 0.86,
      metalness: 0.04
    });
    const w = isEW ? rd.len : rd.wid;
    const d = isEW ? rd.wid : rd.len;
    const geo = new THREE.PlaneGeometry(w, d);
    if (isEW) {
      // Rotate UV for EW lanes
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

  const interMat = new THREE.MeshStandardMaterial({ color: 0x3f4552, roughness: 0.88 });
  for (const [ix, iz, sx, sz] of INTERSECTIONS) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), interMat);
    m.rotation.x = -Math.PI * 0.5;
    m.position.set(ix, INTER_Y, iz);
    m.receiveShadow = true;
    scene.add(m);
  }

  // Paths connecting plaza, buildings, and overlook park
  const pathMat = new THREE.MeshStandardMaterial({
    map: getStoneTex('sidewalk', 2, 2),
    roughness: 0.85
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

  // --- Scenic Alpine Stream & Stone Arch Footbridge (NO boats, NO piers!) ---
  const streamBedMat = new THREE.MeshStandardMaterial({ color: 0x33658a, roughness: 0.45 });
  const streamBed = new THREE.Mesh(new THREE.PlaneGeometry(118, STREAM_Z1 - STREAM_Z0), streamBedMat);
  streamBed.rotation.x = -Math.PI * 0.5;
  streamBed.position.set(0, 0.015, (STREAM_Z0 + STREAM_Z1) * 0.5);
  scene.add(streamBed);

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.14,
    metalness: 0.05,
    transparent: true,
    opacity: 0.72,
    clearcoat: 0.7
  });
  const streamWater = new THREE.Mesh(new THREE.PlaneGeometry(118, STREAM_Z1 - STREAM_Z0 - 0.6), waterMat);
  streamWater.rotation.x = -Math.PI * 0.5;
  streamWater.position.set(0, 0.06, (STREAM_Z0 + STREAM_Z1) * 0.5);
  scene.add(streamWater);

  // Stone stream embankments
  const bankMat = new THREE.MeshStandardMaterial({ map: getStoneTex('ashlar', 14, 1), roughness: 0.85 });
  for (const bz of [STREAM_Z0 - 0.35, STREAM_Z1 + 0.35]) {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(116, 0.42, 0.7), bankMat);
    bank.position.set(0, 0.14, bz);
    bank.receiveShadow = true;
    scene.add(bank);
    if (bz === STREAM_Z0 - 0.35) {
      addCol(-32, bz, 27.5, 0.5);
      addCol(32, bz, 27.5, 0.5);
    } else {
      addCol(-32, bz, 27.5, 0.5);
      addCol(32, bz, 27.5, 0.5);
    }
  }

  // Sculpted Stone Arch Footbridge
  const bridgeGrp = new THREE.Group();
  const bridgeStoneMat = new THREE.MeshStandardMaterial({ map: getStoneTex('ashlar', 3, 2), roughness: 0.8 });
  const deckMat = new THREE.MeshStandardMaterial({ map: getStoneTex('cobble', 3, 5), roughness: 0.85 });
  const segs = 14;
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const z0 = STREAM_Z0 - 2 + t0 * (STREAM_Z1 - STREAM_Z0 + 4);
    const z1 = STREAM_Z0 - 2 + t1 * (STREAM_Z1 - STREAM_Z0 + 4);
    const h0 = bridgeHeight(0, z0);
    const h1 = bridgeHeight(0, z1);
    const len = Math.hypot(z1 - z0, h1 - h0);
    const plank = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.45, len + 0.08), deckMat);
    plank.position.set(0, (h0 + h1) * 0.5 - 0.14, (z0 + z1) * 0.5);
    plank.rotation.x = Math.atan2(h0 - h1, z1 - z0);
    plank.castShadow = true;
    plank.receiveShadow = true;
    bridgeGrp.add(plank);
    // Low parapets
    for (const sx of [-3.95, 3.95]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, len + 0.08), bridgeStoneMat);
      rail.position.set(sx, (h0 + h1) * 0.5 + 0.42, (z0 + z1) * 0.5);
      rail.rotation.x = plank.rotation.x;
      rail.castShadow = true;
      bridgeGrp.add(rail);
    }
  }
  scene.add(bridgeGrp);
  addCol(-4.1, (STREAM_Z0 + STREAM_Z1) * 0.5, 0.35, 5.2);
  addCol(4.1, (STREAM_Z0 + STREAM_Z1) * 0.5, 0.35, 5.2);

  // --- Central Tripo Fountain + Animated Water Basin & Jets ---
  const fountainWrap = new THREE.Group();
  fountainWrap.position.set(0, PLAZA_Y, -1.0);
  const tripoFountain = cloneTripoAsset('fountain', { targetHeight: 4.5, yOffset: -0.02 });
  if (tripoFountain) {
    fountainWrap.add(tripoFountain);
  } else {
    fountainWrap.add(buildSculptedFountain().group);
  }
  // Sparkling basin water ring overlay tucked cleanly inside the sculpted limestone lip
  const fWater = new THREE.Mesh(
    new THREE.CylinderGeometry(1.74, 1.74, 0.16, 28),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.12, transparent: true, opacity: 0.78, clearcoat: 0.8 })
  );
  fWater.position.y = 0.64;
  fountainWrap.add(fWater);

  // Arcing water droplet jets
  const jetMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.78 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), jetMat);
    fountainWrap.add(drop);
    fountainJets.push({ mesh: drop, angle: a, phase: i * 0.125 });
  }
  scene.add(fountainWrap);
  addCol(0, -1.0, 2.45, 2.45);
  interactions.push({
    id: 'fountain',
    kind: 'fountain',
    label: '동전 던지기 (E)',
    icon: 'fountain',
    x: 0, z: -1.0, r: 4.6
  });

  // --- ArcaLive Countryball Channel (ㄱ.) Flagpoles flanking the Museum approach ---
  const emblemTex = getChannelEmblemTex();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.25 });
  const flagMat = new THREE.MeshStandardMaterial({ map: emblemTex, side: THREE.DoubleSide, roughness: 0.75 });
  for (const fx of [-7.5, 7.5]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 8.2, 10), poleMat);
    pole.position.set(fx, PLAZA_Y + 4.1, -10.8);
    pole.castShadow = true;
    scene.add(pole);

    const finial = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.25 })
    );
    finial.position.set(fx, PLAZA_Y + 8.35, -10.8);
    scene.add(finial);

    const fMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.55, 10, 2), flagMat);
    fMesh.position.set(fx + 1.35, PLAZA_Y + 7.2, -10.8);
    fMesh.castShadow = true;
    scene.add(fMesh);
    flags.push({ mesh: fMesh, baseX: fx + 1.35, phase: fx * 0.3 });
    addCol(fx, -10.8, 0.35, 0.35);
  }

  // Plaza Street Lamps, Planters & Benches (clear of facade signs, trees, benches & kart)
  for (const [lx, lz] of [
    [-11.8, -5.0], [11.8, -5.0], [-11.8, 3.8], [11.8, 3.8],
    [-13.4, -19.4], [13.4, -19.4], [-6.0, 18.0], [6.0, 18.0],
    [-5.8, 42.5], [5.8, 42.5]
  ]) {
    const lamp = buildStreetLamp();
    lamp.position.set(lx, getGroundY(lx, lz), lz);
    scene.add(lamp);
  }
  for (const [px, pz, s] of [
    [-10.4, -6.0, 1], [10.4, -6.0, 2], [-10.4, 3.8, 3], [10.4, 3.8, 4],
    [-6.5, -20.0, 5], [6.5, -20.0, 6]
  ]) {
    const pl = buildFlowerPlanter(s);
    pl.position.set(px, getGroundY(px, pz), pz);
    scene.add(pl);
  }
  for (const [bx, bz, byaw] of [
    [-6.8, -1.0, Math.PI * 0.5], [6.8, -1.0, -Math.PI * 0.5],
    [-4.2, 6.2, Math.PI], [4.2, 6.2, Math.PI],
    [-8.0, 46.2, Math.PI], [8.0, 46.2, Math.PI]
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
      x: bx, z: bz, r: 2.3,
      seatY: by + 0.52,
      yaw: byaw
    });
  }

  // --- Helper: Build 100%-Enterable Open-Plan Functional Building ---
  function buildEnterableBuilding(cfg, floorTexVariant, roofTexHex, signSub) {
    const { cx, cz, w, d, doorSide, doorW, wallCol } = cfg;
    const hw = w * 0.5;
    const hd = d * 0.5;
    const wallH = 5.4;
    const thick = 0.48;
    const doorH = 3.55;

    const grp = new THREE.Group();
    grp.position.set(cx, 0, cz);
    scene.add(grp);

    // Interior floor slab (slightly raised so zero z-fighting with grass)
    const floorMat = new THREE.MeshStandardMaterial({
      map: getStoneTex(floorTexVariant, Math.round(w / 3), Math.round(d / 3)),
      roughness: floorTexVariant === 'marble' ? 0.35 : 0.72,
      metalness: floorTexVariant === 'marble' ? 0.08 : 0.02
    });
    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), floorMat);
    floorMesh.position.y = 0.07;
    floorMesh.receiveShadow = true;
    grp.add(floorMesh);

    const wallHex = '#' + wallCol.toString(16).padStart(6, '0');
    const wallMat = new THREE.MeshStandardMaterial({
      map: getPlasterTex(wallHex, 2, 2),
      roughness: 0.85,
      metalness: 0.02
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x3f3c38, roughness: 0.65 });
    const wainscotMat = new THREE.MeshStandardMaterial({
      map: getWoodTex('oak', 4, 1),
      roughness: 0.75
    });

    const addWallSeg = (lx, lz, sx, sz, h = wallH, yCenter = null) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, h, sz), wallMat);
      m.position.set(lx, yCenter != null ? yCenter : 0.14 + h * 0.5, lz);
      m.castShadow = true;
      m.receiveShadow = true;
      grp.add(m);
      return m;
    };

    const roofGrp = new THREE.Group();
    const fadeMats = [];
    const regFade = (mat) => {
      const m = mat.clone();
      m.transparent = true;
      m.opacity = 1.0;
      fadeMats.push(m);
      return m;
    };

    const addFullOrDoorWall = (side) => {
      const isNS = side === 'north' || side === 'south';
      const span = isNS ? w : d;
      const lx = side === 'west' ? -hw + thick * 0.5 : side === 'east' ? hw - thick * 0.5 : 0;
      const lz = side === 'north' ? -hd + thick * 0.5 : side === 'south' ? hd - thick * 0.5 : 0;
      if (side !== doorSide) {
        addWallSeg(lx, lz, isNS ? span : thick, isNS ? thick : span);
        // Subtle interior wainscot band
        const wsc = new THREE.Mesh(
          new THREE.BoxGeometry(isNS ? span - thick * 2 : thick + 0.06, 1.05, isNS ? thick + 0.06 : span - thick * 2),
          wainscotMat
        );
        wsc.position.set(lx, 0.66, lz);
        grp.add(wsc);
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
            addCol(cx + mx, cz + mz, sx * 0.5, sz * 0.5);
          }
        }
        // Stylish doorframe pillars (inside roofGrp so they fade unobstructed inside!)
        for (const dir of [-1, 1]) {
          const pOff = dir * (doorW * 0.5);
          const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, doorH + 0.25, 0.62), regFade(trimMat));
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

    // Warm interior ceiling light point (softly fills interiors!)
    const intLight = new THREE.PointLight(0xfff3d4, 1.35, Math.max(w, d) * 1.45, 1.4);
    intLight.position.set(0, 4.4, 0);
    grp.add(intLight);

    // Upper header lintel above doorway
    const isDoorNS = doorSide === 'north' || doorSide === 'south';
    const lintelH = wallH - doorH;
    const lintel = new THREE.Mesh(
      new THREE.BoxGeometry(isDoorNS ? doorW + 0.6 : thick + 0.1, lintelH, isDoorNS ? thick + 0.1 : doorW + 0.6),
      regFade(wallMat)
    );
    lintel.position.set(
      doorSide === 'west' ? -hw + thick * 0.5 : doorSide === 'east' ? hw - thick * 0.5 : 0,
      0.14 + doorH + lintelH * 0.5,
      doorSide === 'north' ? -hd + thick * 0.5 : doorSide === 'south' ? hd - thick * 0.5 : 0
    );
    roofGrp.add(lintel);

    // Building facade sign above the entrance
    const signTex = getSignTexture(cfg.name, signSub, '#1e2433', '#fde047');
    const signW = Math.min(doorW + 2.6, 7.6);
    const signMat = regFade(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45, metalness: 0.08 }));
    const signMesh = new THREE.Mesh(new THREE.BoxGeometry(signW, 1.35, 0.22), signMat);
    const sDist = isDoorNS ? hd + 0.22 : hw + 0.22;
    if (doorSide === 'south') signMesh.position.set(0, doorH + 1.12, sDist);
    else if (doorSide === 'north') { signMesh.position.set(0, doorH + 1.12, -sDist); signMesh.rotation.y = Math.PI; }
    else if (doorSide === 'east') { signMesh.position.set(sDist, doorH + 1.12, 0); signMesh.rotation.y = Math.PI * 0.5; }
    else { signMesh.position.set(-sDist, doorH + 1.12, 0); signMesh.rotation.y = -Math.PI * 0.5; }
    roofGrp.add(signMesh);

    // Striped welcoming awning over entrance
    const awnMat = regFade(new THREE.MeshStandardMaterial({ color: cfg.roofCol, roughness: 0.72 }));
    const awn = new THREE.Mesh(new THREE.BoxGeometry(isDoorNS ? doorW + 1.4 : 1.75, 0.16, isDoorNS ? 1.75 : doorW + 1.4), awnMat);
    const aOff = isDoorNS ? hd + 0.85 : hw + 0.85;
    if (doorSide === 'south') { awn.position.set(0, doorH + 0.12, aOff); awn.rotation.x = 0.28; }
    else if (doorSide === 'north') { awn.position.set(0, doorH + 0.12, -aOff); awn.rotation.x = -0.28; }
    else if (doorSide === 'east') { awn.position.set(aOff, doorH + 0.12, 0); awn.rotation.z = -0.28; }
    else { awn.position.set(-aOff, doorH + 0.12, 0); awn.rotation.z = 0.28; }
    roofGrp.add(awn);

    // Sculpted pitched tile roof overhanging walls
    const roofTileMat = regFade(new THREE.MeshStandardMaterial({
      map: getRoofTileTex(roofTexHex, Math.round(w / 2.6), Math.round(d / 2.6)),
      roughness: 0.76,
      metalness: 0.04
    }));
    const roofBase = new THREE.Mesh(new THREE.BoxGeometry(w + 1.3, 0.34, d + 1.3), regFade(trimMat));
    roofBase.position.y = 0.14 + wallH + 0.12;
    roofBase.castShadow = true;
    roofGrp.add(roofBase);

    const roofTop = new THREE.Mesh(
      new THREE.CylinderGeometry(Math.min(w, d) * 0.28, Math.max(w, d) * 0.74, 2.55, 4, 1),
      roofTileMat
    );
    roofTop.rotation.y = Math.PI * 0.25;
    roofTop.scale.set((w + 1.2) / Math.max(w, d), 1, (d + 1.2) / Math.max(w, d));
    roofTop.position.y = 0.14 + wallH + 1.52;
    roofTop.castShadow = true;
    roofGrp.add(roofTop);

    grp.add(roofGrp);
    roofGroups.push({ shop: cfg, grp: roofGrp, mats: fadeMats, alpha: 1.0 });
    return grp;
  }

  // =========================================================================
  // BUILDING 1: 합작 미술관 (World Map Collaboration Museum) — 3 REAL Maps!
  // =========================================================================
  const museumCfg = SHOPS[0];
  const museumGrp = buildEnterableBuilding(museumCfg, 'marble', '#365b8c', 'WORLD MAP GALLERY');
  const texLoader = new THREE.TextureLoader();
  const frameWoodMat = new THREE.MeshStandardMaterial({ color: 0xc99c3c, roughness: 0.34, metalness: 0.58 });
  const backingMat = new THREE.MeshStandardMaterial({ color: 0x1e2433, roughness: 0.75 });

  // Display order on North Wall: 2023 (left), 2025 (center hero), 2024 (right)
  const artSlots = [
    { art: COLLAB_ARTWORKS[0], lx: -6.9, w: 5.0 },
    { art: COLLAB_ARTWORKS[2], lx:  0.0, w: 5.8 },
    { art: COLLAB_ARTWORKS[1], lx:  6.9, w: 5.0 }
  ];
  for (const slot of artSlots) {
    const h = slot.w / slot.art.aspect;
    const frameW = slot.w + 0.44;
    const frameH = h + 0.44;
    const fGrp = new THREE.Group();
    fGrp.position.set(slot.lx, 3.08, -5.85);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(frameW, frameH, 0.22), frameWoodMat);
    frame.castShadow = true;
    fGrp.add(frame);

    const artTex = texLoader.load(slot.art.url);
    artTex.colorSpace = THREE.SRGBColorSpace;
    artTex.anisotropy = 4;
    const artMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(slot.w, h),
      new THREE.MeshBasicMaterial({ map: artTex })
    );
    artMesh.position.z = 0.13;
    fGrp.add(artMesh);

    // Crisp nameplate mounted cleanly below frame above floor
    const plateTex = getSignTexture(slot.art.title, 'E 키로 크게 보기', '#1e2433', '#fde047');
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(Math.min(3.5, slot.w * 0.72), 0.56, 0.08),
      new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.45 })
    );
    plate.position.set(0, -frameH * 0.5 - 0.34, 0.08);
    fGrp.add(plate);

    // Subtle museum gallery lamp
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.32), backingMat);
    bar.position.set(0, frameH * 0.5 + 0.20, 0.38);
    fGrp.add(bar);

    museumGrp.add(fGrp);

    interactions.push({
      id: `art_${slot.art.id}`,
      kind: 'art',
      artId: slot.art.id,
      label: `${slot.art.year} 합작 보기 (E)`,
      icon: 'art',
      x: museumCfg.cx + slot.lx,
      z: museumCfg.cz - 3.6,
      r: 3.6
    });
  }

  // Hall of Fame Trophy Pedestal on left-front gallery spot (leaves center 2025 collab unobstructed!)
  const pedMat = new THREE.MeshStandardMaterial({ map: getStoneTex('marble', 1, 2), roughness: 0.32 });
  const hofPed = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.15, 1.45), pedMat);
  hofPed.position.set(-8.4, 0.72, 2.8);
  hofPed.castShadow = true;
  museumGrp.add(hofPed);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 });
  const cupBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.22, 18), goldMat);
  cupBase.position.set(-8.4, 1.4, 2.8);
  const cupStem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.48, 14), goldMat);
  cupStem.position.set(-8.4, 1.72, 2.8);
  const cupBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.18, 0.58, 20), goldMat);
  cupBowl.position.set(-8.4, 2.2, 2.8);
  museumGrp.add(cupBase, cupStem, cupBowl);
  addCol(museumCfg.cx - 8.4, museumCfg.cz + 2.8, 0.85, 0.85);
  interactions.push({
    id: 'hof_trophy',
    kind: 'trophy',
    label: '명예의 전당 (E)',
    icon: 'trophy',
    x: museumCfg.cx - 8.4,
    z: museumCfg.cz + 2.8,
    r: 3.1
  });

  // Flanking potted plants inside museum
  for (const px of [-9.4, 9.4]) {
    const pp = buildPottedPlant();
    pp.position.set(px, 0.14, 4.8);
    museumGrp.add(pp);
  }

  // =========================================================================
  // BUILDING 2: 채널 실록·규정관 (Channel Chronicles & Rules Hall)
  // =========================================================================
  const chronCfg = SHOPS[1];
  const chronGrp = buildEnterableBuilding(chronCfg, 'terrazzo', '#8f3a2e', 'RULES & CHRONICLES');

  // Standing Rules Board (left) & Chronicles Board (right)
  for (const b of [
    { kind: 'rules', lx: -2.9, label: '채널 규정 읽기 (E)' },
    { kind: 'chronicles', lx: 2.9, label: '채널 실록 읽기 (E)' }
  ]) {
    const tex = getBoardTexture(b.kind);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.1, 0.24), frameWoodMat);
    frame.position.set(b.lx, 2.45, -4.6);
    frame.castShadow = true;
    chronGrp.add(frame);

    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(3.9, 2.8),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    screen.position.set(b.lx, 2.45, -4.46);
    chronGrp.add(screen);

    interactions.push({
      id: `lore_${b.kind}`,
      kind: 'lore',
      loreTab: b.kind,
      label: b.label,
      icon: 'lore',
      x: chronCfg.cx + b.lx,
      z: chronCfg.cz - 2.6,
      r: 3.1
    });
  }

  // Bookcases along side walls + reading table & chairs
  for (const [bx, bz, ry] of [
    [-5.8, -0.5, Math.PI * 0.5],
    [5.8, -0.5, -Math.PI * 0.5]
  ]) {
    const bc = buildBookcase();
    bc.position.set(bx, 0.14, bz);
    bc.rotation.y = ry;
    chronGrp.add(bc);
    addCol(chronCfg.cx + bx, chronCfg.cz + bz, 0.55, 1.15);
  }
  const readTbl = buildCafeTable();
  readTbl.position.set(0, 0.14, 1.2);
  readTbl.scale.set(1.4, 1.0, 1.4);
  chronGrp.add(readTbl);
  addCol(chronCfg.cx, chronCfg.cz + 1.2, 0.9, 0.9);
  for (const [cxOff, yaw] of [[-1.6, Math.PI * 0.5], [1.6, -Math.PI * 0.5]]) {
    const ch = buildCafeChair();
    ch.position.set(cxOff, 0.14, 1.2);
    ch.rotation.y = yaw;
    chronGrp.add(ch);
    interactions.push({
      id: `chron_seat_${cxOff}`,
      kind: 'seat',
      label: '독서석 앉기 (E)',
      icon: 'seat',
      x: chronCfg.cx + cxOff,
      z: chronCfg.cz + 1.2,
      r: 2.0,
      seatY: 0.62,
      yaw
    });
  }

  // =========================================================================
  // BUILDING 3: 소품 아틀리에 (Props & Hat Atelier) — 8 Live Pedestals!
  // =========================================================================
  const atelierCfg = SHOPS[2];
  const atelierGrp = buildEnterableBuilding(atelierCfg, 'terrazzo', '#7a4e8c', 'HATS & PROPS SHOP');
  const displayProps = PROP_LIST.filter(Boolean); // 8 props
  displayProps.forEach((propId, i) => {
    const col = i < 4 ? 0 : 1;
    const row = i % 4;
    const lx = col === 0 ? -3.4 : 0.6;
    const lz = -4.5 + row * 3.0;

    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.78, 0.92, 16),
      pedMat
    );
    ped.position.set(lx, 0.60, lz);
    ped.castShadow = true;
    atelierGrp.add(ped);
    addCol(atelierCfg.cx + lx, atelierCfg.cz + lz, 0.72, 0.72);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.04, 8, 24),
      goldMat
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(lx, 1.07, lz);
    atelierGrp.add(ring);

    const propObj = buildPropMesh(propId);
    // Normalize display prop placement cleanly above pedestal
    const holder = new THREE.Group();
    const box = new THREE.Box3().setFromObject(propObj);
    const sz = new THREE.Vector3();
    const ct = new THREE.Vector3();
    box.getSize(sz);
    box.getCenter(ct);
    const maxDim = Math.max(sz.x, sz.y, sz.z, 0.3);
    const sc = Math.min(1.05, 0.95 / maxDim);
    propObj.scale.setScalar(sc);
    propObj.position.set(-ct.x * sc, -box.min.y * sc, -ct.z * sc);
    holder.add(propObj);
    holder.position.set(lx, 1.24, lz);
    atelierGrp.add(holder);
    propPedestalMeshes.push({ holder, baseY: 1.24, phase: i * 0.7 });

    const meta = PROP_META[propId];
    interactions.push({
      id: `prop_${propId}`,
      kind: 'prop',
      propId,
      label: `${meta.label} 착용 (E)`,
      icon: 'prop',
      x: atelierCfg.cx + lx,
      z: atelierCfg.cz + lz,
      r: 2.15
    });
  });

  // =========================================================================
  // BUILDING 4: 컨볼 PC·작업실 (Countryball PC & Drawing Studio)
  // =========================================================================
  const studioCfg = SHOPS[3];
  const studioGrp = buildEnterableBuilding(studioCfg, 'terrazzo', '#2c6e7a', 'PC & DOODLE STUDIO');

  // 4 Dual-Monitor RGB Gaming / Drawing Desks
  const pcCoords = [
    [-4.3, -2.5, 0], [4.3, -2.5, 0],
    [-4.3,  2.2, 0], [4.3,  2.2, 0]
  ];
  pcCoords.forEach(([lx, lz, ry], i) => {
    const deskBuilt = buildGamingDesk(i);
    const desk = deskBuilt.group || deskBuilt;
    desk.position.set(lx, 0.14, lz);
    desk.rotation.y = ry;
    studioGrp.add(desk);
    addCol(studioCfg.cx + lx, studioCfg.cz + lz, 1.15, 0.56);

    const chair = buildGamingChair(i % 2 === 0 ? 0xd92638 : 0x3b82f6);
    chair.position.set(lx, 0.14, lz + 1.05);
    chair.rotation.y = ry + Math.PI;
    studioGrp.add(chair);

    interactions.push({
      id: `pc_${i}`,
      kind: 'seat',
      label: '컨볼 PC 앉기 (E)',
      icon: 'pc',
      x: studioCfg.cx + lx,
      z: studioCfg.cz + lz + 1.05,
      r: 2.1,
      seatY: 0.66,
      yaw: Math.PI
    });
  });

  // Live 3D Doodle Easel on north center wall
  const easelGrp = new THREE.Group();
  easelGrp.position.set(0, 2.35, -5.35);
  const easelFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.85, 0.18), frameWoodMat);
  easelFrame.castShadow = true;
  easelGrp.add(easelFrame);
  const easelCanvasMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.52, 2.64),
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
    z: studioCfg.cz - 3.6,
    r: 3.3
  });

  // =========================================================================
  // BUILDING 5: 쇼미더볼 스테이지 (SHOW ME THE BALL Stage & Music Hall)
  // =========================================================================
  const stageCfg = SHOPS[4];
  const stageGrp = buildEnterableBuilding(stageCfg, 'cobble', '#b85c24', 'SHOW ME THE BALL');

  // Raised wooden concert stage along east wall
  const stageFloor = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, 0.56, 12.2),
    new THREE.MeshStandardMaterial({ map: getWoodTex('oak', 3, 5), roughness: 0.6 })
  );
  stageFloor.position.set(3.6, 0.42, 0);
  stageFloor.receiveShadow = true;
  stageGrp.add(stageFloor);

  // Stage banner sign mounted HIGH on back east wall so piano lid NEVER overlaps text!
  const smbTex = getSignTexture('SHOW ME THE BALL', '컨트리볼 채널 창작 토너먼트 무대', '#1c1228', '#facc15');
  const smbBanner = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 1.48, 7.6),
    new THREE.MeshStandardMaterial({ map: smbTex, roughness: 0.4 })
  );
  smbBanner.position.set(6.8, 4.28, 0);
  stageGrp.add(smbBanner);

  // Tripo Grand Piano on north stage
  const pianoWrap = new THREE.Group();
  pianoWrap.position.set(3.2, 0.70, -3.7);
  pianoWrap.rotation.y = -Math.PI * 0.5;
  const tripoPiano = cloneTripoAsset('grand_piano', { targetLength: 2.85, yOffset: 0 });
  pianoWrap.add(tripoPiano || buildGrandPiano());
  stageGrp.add(pianoWrap);
  addCol(stageCfg.cx + 3.2, stageCfg.cz - 3.7, 1.35, 1.15);
  interactions.push({
    id: 'grand_piano',
    kind: 'piano',
    label: '피아노 연주 (E)',
    icon: 'piano',
    x: stageCfg.cx + 1.9,
    z: stageCfg.cz - 3.7,
    r: 3.1
  });

  // Tripo Retro Jukebox on south stage
  const jukeWrap = new THREE.Group();
  jukeWrap.position.set(4.2, 0.70, 3.7);
  jukeWrap.rotation.y = -Math.PI * 0.5;
  const tripoJuke = cloneTripoAsset('jukebox', { targetHeight: 2.35, yOffset: 0 });
  jukeWrap.add(tripoJuke || buildJukebox().group);
  stageGrp.add(jukeWrap);
  addCol(stageCfg.cx + 4.2, stageCfg.cz + 3.7, 0.75, 0.75);
  interactions.push({
    id: 'jukebox',
    kind: 'jukebox',
    label: '주크박스 (E)',
    icon: 'jukebox',
    x: stageCfg.cx + 2.8,
    z: stageCfg.cz + 3.7,
    r: 3.1
  });

  // SHOW ME THE BALL Center Podium & Mic
  const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 0.95, 16), new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.4 }));
  pod.position.set(1.8, 1.18, 0);
  stageGrp.add(pod);
  const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.0, 8), poleMat);
  micPole.position.set(1.8, 1.95, 0);
  stageGrp.add(micPole);
  addCol(stageCfg.cx + 1.8, stageCfg.cz, 0.85, 0.85);
  interactions.push({
    id: 'smb_stage',
    kind: 'stage',
    label: '쇼미더볼 무대 (E)',
    icon: 'stage',
    x: stageCfg.cx + 1.2,
    z: stageCfg.cz,
    r: 2.7
  });

  // Stage disco spotlights
  for (const [sz, col] of [[-3.2, 0xf472b6], [0, 0xfacc15], [3.2, 0x38bdf8]]) {
    const sl = new THREE.PointLight(col, 0.0, 14, 1.4);
    sl.position.set(1.2, 4.5, sz);
    stageGrp.add(sl);
    discoLights.push(sl);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: col }));
    orb.position.set(1.2, 4.7, sz);
    stageGrp.add(orb);
    stageSpotLights.push(orb);
  }

  // Audience lounge sofas
  for (const [sz, ry] of [[-3.0, Math.PI * 0.5], [3.0, Math.PI * 0.5]]) {
    const sofa = buildLoungeSofa(0x3b4e70);
    sofa.position.set(-3.2, 0.14, sz);
    sofa.rotation.y = ry;
    stageGrp.add(sofa);
    addCol(stageCfg.cx - 3.2, stageCfg.cz + sz, 0.65, 1.35);
    interactions.push({
      id: `stage_sofa_${sz}`,
      kind: 'seat',
      label: '관람석 앉기 (E)',
      icon: 'seat',
      x: stageCfg.cx - 3.2,
      z: stageCfg.cz + sz,
      r: 2.4,
      seatY: 0.58,
      yaw: ry
    });
  }

  // =========================================================================
  // BUILDING 6: 피에로기 & 에스프레소 카페 (Pierogi & Espresso Café)
  // =========================================================================
  const cafeCfg = SHOPS[5];
  const cafeGrp = buildEnterableBuilding(cafeCfg, 'checker', '#457d4a', 'PIEROGI & ESPRESSO');

  const counterMat = new THREE.MeshStandardMaterial({ map: getWoodTex('oak', 3, 1), roughness: 0.65 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.05, 1.25), counterMat);
  counter.position.set(0, 0.66, 3.6);
  counter.castShadow = true;
  cafeGrp.add(counter);
  addCol(cafeCfg.cx, cafeCfg.cz + 3.6, 4.15, 0.72);

  const espresso = buildCoffeeMachine();
  espresso.position.set(-1.6, 1.20, 3.55);
  cafeGrp.add(espresso);

  const pastries = buildPastryTray();
  pastries.position.set(1.4, 1.20, 3.55);
  cafeGrp.add(pastries);

  interactions.push({
    id: 'cafe_espresso',
    kind: 'coffee',
    label: '에스프레소 & 피에로기 (E)',
    icon: 'coffee',
    x: cafeCfg.cx - 0.6,
    z: cafeCfg.cz + 2.2,
    r: 3.1
  });

  // Bistro tables & sittable chairs
  for (const [tx, tz] of [[-3.5, -1.6], [3.5, -1.6]]) {
    const tbl = buildCafeTable();
    tbl.position.set(tx, 0.14, tz);
    cafeGrp.add(tbl);
    addCol(cafeCfg.cx + tx, cafeCfg.cz + tz, 0.65, 0.65);
    for (const [dx, yaw] of [[-1.05, Math.PI * 0.5], [1.05, -Math.PI * 0.5]]) {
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
        r: 1.9,
        seatY: 0.60,
        yaw
      });
    }
  }

  // =========================================================================
  // BUILDING 7: 컨볼 차고 (Countryball Garage & Vehicle Bay)
  // =========================================================================
  const garageCfg = SHOPS[6];
  const garageGrp = buildEnterableBuilding(garageCfg, 'checker', '#b03030', 'VEHICLE BAY & TUNING');

  const toolBench = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.1, 1.15),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45, metalness: 0.4 })
  );
  toolBench.position.set(-2.5, 0.69, 4.1);
  toolBench.castShadow = true;
  garageGrp.add(toolBench);
  addCol(garageCfg.cx - 2.5, garageCfg.cz + 4.1, 2.85, 0.65);

  const consoleScreen = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 1.0, 0.18),
    new THREE.MeshStandardMaterial({
      map: getSignTexture('TUNING & HORN', 'E 키로 차량 정비·클락션', '#0f172a', '#38bdf8'),
      roughness: 0.35
    })
  );
  consoleScreen.position.set(-2.5, 1.75, 4.1);
  garageGrp.add(consoleScreen);

  // Stacked stylized spare tires
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e2026, roughness: 0.9 });
  for (let i = 0; i < 3; i++) {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.19, 10, 20), tireMat);
    tire.rotation.x = Math.PI * 0.5;
    tire.position.set(5.1, 0.34 + i * 0.36, 3.8);
    tire.castShadow = true;
    garageGrp.add(tire);
  }
  addCol(garageCfg.cx + 5.1, garageCfg.cz + 3.8, 0.72, 0.72);

  interactions.push({
    id: 'garage_console',
    kind: 'garage',
    label: '차량 정비·경적 (E)',
    icon: 'garage',
    x: garageCfg.cx - 2.5,
    z: garageCfg.cz + 2.4,
    r: 3.1
  });

  // --- Town Oak Trees (Tripo GLB with fallback) ---
  TREE_COORDS.forEach((t, i) => {
    const treeWrap = new THREE.Group();
    const tripoOak = cloneTripoAsset('tree_oak', {
      targetHeight: 5.8 + (i % 3) * 0.75,
      yOffset: -0.06
    });
    if (tripoOak) {
      tripoOak.rotation.y = i * 1.15;
      treeWrap.add(tripoOak);
    } else {
      treeWrap.add(buildStylizedTree('oak', i));
    }
    treeWrap.position.set(t.x, getGroundY(t.x, t.z), t.z);
    scene.add(treeWrap);
    addCol(t.x, t.z, 0.55, 0.55);
  });

  // --- 360° Sculpted Textured Alpine Mountain Ring (Zero Empty Horizon Void!) ---
  const mtnRockMat = new THREE.MeshStandardMaterial({
    map: getMountainRockTex(2, 2),
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: true
  });

  const addPeakRing = (count, minR, maxR, minH, maxH, baseW, seedOff) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.sin(i * 3.7 + seedOff) * 0.09;
      const dist = minR + ((Math.sin(i * 5.3 + seedOff) * 0.5 + 0.5) * (maxR - minR));
      const h = minH + ((Math.cos(i * 2.9 + seedOff) * 0.5 + 0.5) * (maxH - minH));
      const rad = baseW * (0.85 + (Math.sin(i * 4.1 + seedOff) * 0.5 + 0.5) * 0.45);

      const geo = new THREE.ConeGeometry(rad, h, 7, 4);
      const pos = geo.attributes.position;
      const colors = new Float32Array(pos.count * 3);
      const cGrass = new THREE.Color(0x508344);
      const cRock = new THREE.Color(0x7c818a);
      const cSnow = new THREE.Color(0xf4f7fb);
      const tmp = new THREE.Color();

      for (let v = 0; v < pos.count; v++) {
        let vx = pos.getX(v);
        let vy = pos.getY(v);
        let vz = pos.getZ(v);
        const normH = (vy + h * 0.5) / h; // 0 bottom .. 1 tip
        if (normH > 0.05 && normH < 0.96) {
          const jitter = Math.sin(vx * 0.35 + i * 2.1 + seedOff) * Math.cos(vz * 0.35 + i) * 1.9;
          vx += jitter;
          vz += Math.cos(vy * 0.25 + i * 1.7) * 1.6;
        }
        pos.setXYZ(v, vx, vy, vz);
        if (normH < 0.34) tmp.copy(cGrass).lerp(cRock, Math.max(0, (normH - 0.14) / 0.2));
        else if (normH < 0.68) tmp.copy(cRock).lerp(cSnow, Math.max(0, (normH - 0.54) / 0.14));
        else tmp.copy(cSnow);
        colors[v * 3] = tmp.r;
        colors[v * 3 + 1] = tmp.g;
        colors[v * 3 + 2] = tmp.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.computeVertexNormals();

      const peak = new THREE.Mesh(geo, mtnRockMat);
      peak.position.set(Math.cos(a) * dist, h * 0.44 - 2.2, Math.sin(a) * dist);
      peak.rotation.y = a + i * 0.5;
      peak.receiveShadow = true;
      scene.add(peak);
    }
  };

  // Inner grassy foothills + towering outer snow-capped alpine peaks = full 360° enclosure!
  addPeakRing(20, 62, 74, 20, 32, 22, 1.3);
  addPeakRing(22, 78, 96, 38, 60, 30, 4.7);

  // Alpine Pine Forest skirt around the base of the mountains (Tripo GLB with fallback)
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const r = 49.5 + ((i % 3) * 3.8);
    const px = Math.cos(a) * r;
    const pz = Math.sin(a) * r;
    // Skip right on the stream water bed
    if (pz > STREAM_Z0 - 1.5 && pz < STREAM_Z1 + 1.5) continue;
    const pWrap = new THREE.Group();
    const tripoPine = cloneTripoAsset('tree_pine', {
      targetHeight: 7.8 + (i % 4) * 1.4,
      yOffset: -0.15,
      castShadow: false,
      receiveShadow: false
    });
    if (tripoPine) {
      tripoPine.rotation.y = i * 0.9;
      pWrap.add(tripoPine);
    } else {
      pWrap.add(buildStylizedTree('pine', i));
    }
    pWrap.position.set(px, 0, pz);
    scene.add(pWrap);
  }

  function update(dt, playerPos, elapsed, jukeboxPlaying = false) {
    // 1) Fade roof/lintel/awning/front-wall completely out when inside ANY of the 7 buildings
    for (const rg of roofGroups) {
      const sh = rg.shop;
      const inside =
        playerPos.x > sh.x0 + 0.1 && playerPos.x < sh.x1 - 0.1 &&
        playerPos.z > sh.z0 + 0.1 && playerPos.z < sh.z1 - 0.1;
      const target = inside ? 0.0 : 1.0;
      rg.alpha += (target - rg.alpha) * Math.min(1, dt * 10.5);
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
      const rad = 0.25 + t * 1.65;
      const y = 2.0 + Math.sin(t * Math.PI) * 1.55 - t * 1.35;
      j.mesh.position.set(Math.cos(j.angle) * rad, Math.max(0.6, y), Math.sin(j.angle) * rad);
    }

    // 4) Gentle waving ArcaLive Countryball Channel flags
    for (const f of flags) {
      const pos = f.mesh.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const factor = Math.max(0, (x + 1.3) / 2.6);
        pos.setZ(i, Math.sin(elapsed * 3.6 + x * 2.1 + f.phase) * 0.16 * factor);
      }
      pos.needsUpdate = true;
    }

    // 5) Stage disco spotlights when Jukebox is playing
    for (let i = 0; i < discoLights.length; i++) {
      const target = jukeboxPlaying ? (2.2 + Math.sin(elapsed * 6.5 + i * 2.1) * 1.2) : 0.0;
      discoLights[i].intensity += (target - discoLights[i].intensity) * Math.min(1, dt * 6);
      stageSpotLights[i].visible = jukeboxPlaying || false;
    }
  }

  function isInsideShop(x, z) {
    for (const sh of SHOPS) {
      if (x > sh.x0 && x < sh.x1 && z > sh.z0 && z < sh.z1) return sh;
    }
    return null;
  }

  // Pull camera cleanly forward if the ray from target -> desired enters another building's solid walls
  function clampCameraPos(target, desired) {
    const curShop = isInsideShop(target.x, target.z);
    const out = desired.clone();
    const steps = 14;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const sx = target.x + (desired.x - target.x) * t;
      const sz = target.z + (desired.z - target.z) * t;
      const sy = target.y + (desired.y - target.y) * t;
      if (sy > 8.0) continue;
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
      // Circular alpine valley foothill boundary clamp
      const dist = Math.hypot(rx, rz - 1.5);
      if (dist > WORLD_BOUND_R - r) {
        const sc = (WORLD_BOUND_R - r) / dist;
        rx *= sc;
        rz = 1.5 + (rz - 1.5) * sc;
      }
      return [rx, rz];
    },
    update,
    isInsideShop
  };
}
