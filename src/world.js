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
  getStoneBumpTex,
  getLimestoneWallTex,
  getWallBumpTex,
  getRoofTileTex,
  getRoofBumpTex,
  getGrassTex,
  getGrassBumpTex,
  getPromenadeTex,
  getPromenadeBumpTex,
  getNationalFlagTex,
  getBoardTexture,
  getWindowTex,
  getShutterTex,
  getWaterTex,
  getMountainRockTex,
  getFlowerClockTex
} from './textures.js';
import { buildPropMesh, PROP_LIST, PROP_META } from './polandball.js';

export const WORLD_BOUND_R = 94.0;
export const ROAD_Y = 0.035;
export const INTER_Y = 0.042;
export const PATH_Y = 0.055;
export const PLAZA_Y = 0.08;
export const STREAM_Z0 = 55.0;
export const STREAM_Z1 = 63.0;

// 100% Continuous Closed-Loop European Stone Promenades (ZERO dark asphalt roads, ZERO dead-end stubs!)
export const CITY_ROADS = [
  // Inner Grand Ring Promenade around Place des Nations (x = ±32, z = -28 / +26)
  { cx: 0,     cz: -28.0, len: 64.0, wid: 7.4, dir: 'EW' },
  { cx: 0,     cz:  26.0, len: 64.0, wid: 7.4, dir: 'EW' },
  { cx: -32.0, cz:  -1.0, len: 54.0, wid: 7.4, dir: 'NS' },
  { cx:  32.0, cz:  -1.0, len: 54.0, wid: 7.4, dir: 'NS' },
  // Continuous Twin Lakeside Bridge Avenues connecting North Ring -> South Lake Geneva Promenade (z = 73)
  { cx: -32.0, cz:  49.5, len: 47.0, wid: 7.0, dir: 'NS' },
  { cx:  32.0, cz:  49.5, len: 47.0, wid: 7.0, dir: 'NS' },
  { cx:   0.0, cz:  73.0, len: 64.0, wid: 7.0, dir: 'EW' },
  // Clean corner spur walkways connecting directly to NW/NE/SW/SE building forecourts (flush, no cutoff stubs!)
  { cx: -40.0, cz: -28.0, len: 16.0, wid: 6.4, dir: 'EW' },
  { cx:  40.0, cz: -28.0, len: 16.0, wid: 6.4, dir: 'EW' },
  { cx: -40.0, cz:  26.0, len: 16.0, wid: 6.4, dir: 'EW' },
  { cx:  40.0, cz:  26.0, len: 16.0, wid: 6.4, dir: 'EW' }
];

export const INTERSECTIONS = [
  [-32.0, -28.0, 7.6, 7.6],
  [ 32.0, -28.0, 7.6, 7.6],
  [-32.0,  26.0, 7.6, 7.6],
  [ 32.0,  26.0, 7.6, 7.6],
  [-32.0,  73.0, 7.4, 7.4],
  [ 32.0,  73.0, 7.4, 7.4]
];

export const CITY_PLAZAS = [
  { x0: -21.0, z0: -19.0, x1: 21.0, z1: 17.0 }
];

export const PARK_LAWNS = [
  { x0: -80, z0: -74, x1: 80, z1: 54.6 },
  { x0: -60, z0: 63.4, x1: 60, z1: 88 }
];

export const CITY_PATHS = [
  { x0: -5.0, z0: -38.5, x1: 5.0, z1: -18.8 },     // Palais des Nations grand avenue
  { x0: -52.5, z0: -35.5, x1: -43.5, z1: -24.8 },  // Archives forecourt
  { x0: -42.5, z0: -5.4, x1: -20.8, z1: 1.4 },     // Saint-Pierre Atelier avenue
  { x0: 43.5, z0: -35.5, x1: 52.5, z1: -24.8 },    // Leman Studio forecourt
  { x0: 20.8, z0: -5.4, x1: 41.5, z1: 1.4 },       // Victoria Hall avenue
  { x0: -52.5, z0: 22.8, x1: -43.5, z1: 33.8 },    // Bourg-de-Four Cafe terrace
  { x0: 39.0, z0: 22.8, x1: 56.5, z1: 33.8 },      // Geneva Coach House apron
  { x0: -4.6, z0: 16.8, x1: 4.6, z1: 55.5 },       // Central Pont du Mont-Blanc walk
  { x0: -11.5, z0: 63.0, x1: 11.5, z1: 78.5 },     // Lake Geneva Overlook Gazebo terrace
  { x0: 11.5, z0: 26.0, x1: 20.5, z1: 35.6 }       // PolchMind Hall forecourt
];

// 7 Authentic Geneva-Motif 2-Story European Buildings (100% Enterable Ground Floor!)
export const SHOPS = [
  {
    id: 'museum',
    name: '팔레 데 나시옹 · 합작 미술관',
    cx: 0, cz: -46.0, w: 28, d: 16,
    x0: -14, z0: -54, x1: 14, z1: -38,
    doorSide: 'south', doorW: 6.4, door: [0, -38],
    spawnOut: [0, -34.2],
    roofCol: 0x3b4f6b, roofHex: '#3b4f6b', wallCol: 0xf4eee2, shutterCol: 0x3a4a5e,
    style: 'palais'
  },
  {
    id: 'chronicles',
    name: '제네바 기록관',
    cx: -48.0, cz: -42.0, w: 18, d: 14,
    x0: -57, z0: -49, x1: -39, z1: -35,
    doorSide: 'south', doorW: 4.8, door: [-48, -35],
    spawnOut: [-48, -31.6],
    roofCol: 0x8f4338, roofHex: '#8f4338', wallCol: 0xf2e6d4, shutterCol: 0x4b5848,
    style: 'clocktower'
  },
  {
    id: 'atelier',
    name: '생피에르 아틀리에',
    cx: -50.0, cz: -2.0, w: 16, d: 16,
    x0: -58, z0: -10, x1: -42, z1: 6,
    doorSide: 'east', doorW: 5.0, door: [-42, -2],
    spawnOut: [-38.4, -2],
    roofCol: 0x4f566b, roofHex: '#4f566b', wallCol: 0xf5e8d6, shutterCol: 0x3d5c54,
    style: 'mansard'
  },
  {
    id: 'studio',
    name: '레만 작업실',
    cx: 48.0, cz: -42.0, w: 18, d: 14,
    x0: 39, z0: -49, x1: 57, z1: -35,
    doorSide: 'south', doorW: 4.8, door: [48, -35],
    spawnOut: [48, -31.6],
    roofCol: 0x3d5968, roofHex: '#3d5968', wallCol: 0xefeae0, shutterCol: 0x2f4352,
    style: 'mansard'
  },
  {
    id: 'stage',
    name: '빅토리아 홀',
    cx: 50.0, cz: -2.0, w: 18, d: 16,
    x0: 41, z0: -10, x1: 59, z1: 6,
    doorSide: 'west', doorW: 5.2, door: [41, -2],
    spawnOut: [37.4, -2],
    roofCol: 0x5c4654, roofHex: '#5c4654', wallCol: 0xf6eedf, shutterCol: 0x72383e,
    style: 'concert'
  },
  {
    id: 'cafe',
    name: '카페 뒤 부르드푸르',
    cx: -48.0, cz: 40.0, w: 17, d: 13,
    x0: -56.5, z0: 33.5, x1: -39.5, z1: 46.5,
    doorSide: 'north', doorW: 4.8, door: [-48, 33.5],
    spawnOut: [-48, 30.0],
    roofCol: 0x4a6b53, roofHex: '#4a6b53', wallCol: 0xf7ebd8, shutterCol: 0x3a5a44,
    style: 'cafe'
  },
  {
    id: 'garage',
    name: '제네바 차고',
    cx: 48.0, cz: 40.0, w: 18, d: 13,
    x0: 39, z0: 33.5, x1: 57, z1: 46.5,
    doorSide: 'north', doorW: 7.4, door: [48, 33.5],
    spawnOut: [48, 30.0],
    roofCol: 0x8e3a3c, roofHex: '#8e3a3c', wallCol: 0xede6da, shutterCol: 0x3b404c,
    style: 'coachhouse'
  },
  {
    id: 'polchmind',
    name: '폴치마인드 홀',
    cx: 16.0, cz: 41.0, w: 15, d: 12,
    x0: 8.5, z0: 35.0, x1: 23.5, z1: 47.0,
    doorSide: 'north', doorW: 5.0, door: [16.0, 35.0],
    spawnOut: [16.0, 31.6],
    roofCol: 0xb8372e, roofHex: '#b8372e', wallCol: 0xf9f1e4, shutterCol: 0x2b4b6f,
    style: 'mansard'
  }
];

export const MAP_BUILDINGS = [];

export const TREE_COORDS = [
  { x: -18.5, z: -16.0 }, { x: 18.5, z: -16.0 },
  { x: -18.5, z:  14.0 }, { x: 18.5, z:  14.0 },
  { x: -24.5, z: -46.0 }, { x: 24.5, z: -46.0 },
  { x: -65.0, z: -20.0 }, { x: -65.0, z: 16.0 },
  { x:  65.0, z: -20.0 }, { x:  65.0, z: 16.0 },
  { x: -24.0, z: -12.0 }, { x: -24.0, z: 10.0 },
  { x:  24.0, z: -12.0 }, { x:  24.0, z: 10.0 },
  { x: -24.0, z:  47.5 }, { x:  25.5, z: 49.0 },
  { x: -22.0, z:  67.5 }, { x:  22.0, z: 67.5 },
  { x: -42.0, z:  72.0 }, { x:  44.0, z: 69.0 },
  { x: -14.0, z:  81.5 }, { x:  14.0, z: 81.5 }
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

  // Central Place des Nations ring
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

  // Continuous Stone Ring Promenade intersections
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

  // 1. Palais des Nations Museum
  const mDoor = add('museum_door',  0.0, -38.0);
  const mMid  = add('museum_mid',   0.0, -44.0);
  const mL    = add('museum_l',    -7.0, -47.0);
  const mR    = add('museum_r',     7.0, -47.0);
  link(rN, mDoor); link(mDoor, mMid); link(mMid, mL); link(mMid, mR);

  // 2. Geneva Archives (Chronicles & Rules)
  const cDoor = add('chron_door', -48.0, -35.0);
  const cSW   = add('chron_sw',   -52.0, -38.0);
  const cSE   = add('chron_se',   -44.0, -38.0);
  const cNW   = add('chron_nw',   -52.0, -44.5);
  const cNE   = add('chron_ne',   -44.0, -44.5);
  link(rN_W, cDoor); link(cDoor, cSW); link(cDoor, cSE);
  link(cSW, cNW); link(cSE, cNE); link(cNW, cNE);

  // 3. Saint-Pierre Atelier (Props & Country Fitting)
  const aDoor = add('atelier_door', -42.0, -2.0);
  const aMid  = add('atelier_mid',  -46.8, -2.0);
  const aN    = add('atelier_n',    -46.8, -6.2);
  const aS    = add('atelier_s',    -46.8,  2.2);
  link(rW, aDoor); link(aDoor, aMid); link(aMid, aN); link(aMid, aS);

  // 4. Leman Studio (PC + Doodle + Flag Quiz)
  const stDoor = add('studio_door', 48.0, -35.0);
  const stMid  = add('studio_mid',  48.0, -41.0);
  const stBack = add('studio_back', 48.0, -45.5);
  link(rN_E, stDoor); link(stDoor, stMid); link(stMid, stBack);

  // 5. Victoria Hall Stage
  const sgDoor = add('stage_door', 41.0, -2.0);
  const sgMid  = add('stage_mid',  47.5, -2.0);
  const sgN    = add('stage_n',    47.5, -5.0);
  const sgS    = add('stage_s',    47.5,  1.0);
  link(rE, sgDoor); link(sgDoor, sgMid); link(sgMid, sgN); link(sgMid, sgS);

  // 6. Cafe du Bourg-de-Four
  const cfDoor = add('cafe_door', -48.0, 33.5);
  const cfMid  = add('cafe_mid',  -48.0, 38.5);
  const cfC    = add('cafe_c',    -48.0, 41.2);
  link(rS_W, cfDoor); link(cfDoor, cfMid); link(cfMid, cfC);

  // 7. Geneva Garage
  const gDoor = add('garage_door', 48.0, 33.5);
  const gMid  = add('garage_mid',  48.0, 39.0);
  link(rS_E, gDoor); link(gDoor, gMid);

  // 8. PolchMind Hall
  const pmRoad = add('road_pm',    16.0, 26.0);
  const pmDoor = add('pm_door',    16.0, 35.0);
  const pmMid  = add('pm_mid',     16.0, 41.0);
  link(rS, pmRoad); link(pmRoad, rSE); link(pmRoad, pmDoor); link(pmDoor, pmMid);

  // Continuous South Promenade, Triple Arch Bridges & Lake Geneva Overlook
  const sWalk  = add('south_walk',   0.0, 40.0);
  const bN     = add('bridge_n',     0.0, 51.5);
  const bS     = add('bridge_s',     0.0, 67.0);
  const pkW    = add('park_w',     -10.0, 73.0);
  const pkE    = add('park_e',      10.0, 73.0);
  const wbN    = add('wbridge_n',  -32.0, 51.5);
  const wbS    = add('wbridge_s',  -32.0, 73.0);
  const ebN    = add('ebridge_n',   32.0, 51.5);
  const ebS    = add('ebridge_s',   32.0, 73.0);
  link(rS, sWalk); link(sWalk, bN); link(bN, bS);
  link(bS, pkW); link(bS, pkE);
  link(rSW, wbN); link(wbN, wbS); link(wbS, pkW);
  link(rSE, ebN); link(ebN, ebS); link(pkE, ebS);

  return nodes;
}

export const CITY_WAYPOINTS = buildWaypointGraph();

export const COLLAB_ARTWORKS = [
  {
    id: '2023',
    year: '2023',
    title: '2023 신년 세계지도 합작',
    subtitle: '제1회 대형 세계지도 합작',
    desc: '각국 대표들이 손그림으로 완성한 2023년 신년 세계지도 합작입니다.',
    url: '/art/map_2023.webp',
    aspect: 1280 / 828
  },
  {
    id: '2024',
    year: '2024',
    title: '2024 신년 세계지도 합작',
    subtitle: '2024년 세계지도 합작',
    desc: '각 대륙과 해양의 고증과 소품이 어우러진 2024년 신년 세계지도 합작입니다.',
    url: '/art/map_2024.webp',
    aspect: 1280 / 963
  },
  {
    id: '2025',
    year: '2025',
    title: '2025 POLANDBALL WORLD MAP',
    subtitle: '2025년 최신 세계지도 합작',
    desc: '다채로운 화풍과 디테일이 집약된 2025년 신년 세계지도 합작입니다.',
    url: '/art/map_2025.webp',
    aspect: 1280 / 1018
  }
];

export function bridgeHeight(x, z) {
  const onMain  = Math.abs(x) < 4.8 && z >= STREAM_Z0 - 2.4 && z <= STREAM_Z1 + 2.4;
  const onEast  = Math.abs(x - 32.0) < 4.2 && z >= STREAM_Z0 - 2.4 && z <= STREAM_Z1 + 2.4;
  const onWest  = Math.abs(x + 32.0) < 4.2 && z >= STREAM_Z0 - 2.4 && z <= STREAM_Z1 + 2.4;
  if (onMain || onEast || onWest) {
    const t = Math.max(0, Math.min(1, (z - (STREAM_Z0 - 2.4)) / (STREAM_Z1 - STREAM_Z0 + 4.8)));
    return Math.sin(t * Math.PI) * 1.25;
  }
  return 0;
}

export function getGroundY(x, z) {
  const bh = bridgeHeight(x, z);
  if (bh > 0.001) return Math.max(PATH_Y, bh + 0.04);
  if (x >= -21.0 && x <= 21.0 && z >= -19.0 && z <= 17.0) return PLAZA_Y;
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
  const jetEauDrops = [];
  const flags = [];
  const stageSpotLights = [];
  const clouds = [];
  let clockHourHand = null;
  let clockMinHand = null;

  const addCol = (cx, cz, hw, hd) => colliders.push({ minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd });

  // --- Clean Fluffy Stylized Clouds Drifting Over Geneva ---
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 + 0.2;
    const rad = 58 + (i % 3) * 32;
    const cl = buildStylizedCloud(1.3 + (i % 3) * 0.42);
    const cy = 46 + (i % 4) * 6;
    cl.position.set(Math.cos(ang) * rad, cy, Math.sin(ang) * rad);
    cl.rotation.y = ang + 1.1;
    scene.add(cl);
    clouds.push({ mesh: cl, speed: 0.5 + (i % 3) * 0.2 });
  }

  // --- Shared Museum & Studio Drawing Canvas (640x480, synced & persisted across lobby!) ---
  const DOODLE_W = 640;
  const DOODLE_H = 480;
  const doodleCanvas = document.createElement('canvas');
  doodleCanvas.width = DOODLE_W;
  doodleCanvas.height = DOODLE_H;
  const dCtx = doodleCanvas.getContext('2d');
  const drawDefaultDoodle = () => {
    dCtx.fillStyle = '#faf7f0';
    dCtx.fillRect(0, 0, DOODLE_W, DOODLE_H);
    dCtx.save();
    dCtx.translate(DOODLE_W * 0.5, DOODLE_H * 0.48);
    dCtx.beginPath(); dCtx.arc(0, 0, 108, 0, Math.PI * 2); dCtx.fillStyle = '#ffffff'; dCtx.fill();
    dCtx.beginPath(); dCtx.arc(0, 0, 108, Math.PI, 0, false); dCtx.closePath(); dCtx.fillStyle = '#d52b1e'; dCtx.fill();
    dCtx.lineWidth = 5; dCtx.strokeStyle = '#18181b';
    dCtx.beginPath(); dCtx.arc(0, 0, 108, 0, Math.PI * 2); dCtx.stroke();
    dCtx.fillStyle = '#ffffff';
    for (const ex of [-34, 34]) {
      dCtx.beginPath(); dCtx.ellipse(ex, -10, 19, 24, 0, 0, Math.PI * 2); dCtx.fill();
      dCtx.lineWidth = 4.5; dCtx.strokeStyle = '#18181b'; dCtx.stroke();
    }
    dCtx.restore();
  };
  drawDefaultDoodle();
  const doodleTex = new THREE.CanvasTexture(doodleCanvas);
  doodleTex.colorSpace = THREE.SRGBColorSpace;
  doodleTex.anisotropy = 8;

  function applyDoodleOp(op) {
    if (!op) return;
    if (op.t === 'clear') {
      dCtx.fillStyle = '#faf7f0';
      dCtx.fillRect(0, 0, DOODLE_W, DOODLE_H);
    } else {
      dCtx.save();
      dCtx.strokeStyle = op.t === 'erase' ? '#faf7f0' : (op.col || '#18181b');
      dCtx.lineWidth = Math.max(2, Math.min(40, Number(op.sz) || 8));
      dCtx.lineCap = 'round';
      dCtx.lineJoin = 'round';
      dCtx.beginPath();
      dCtx.moveTo(Number(op.x0) || 0, Number(op.y0) || 0);
      dCtx.lineTo(Number(op.x1) || 0, Number(op.y1) || 0);
      dCtx.stroke();
      dCtx.restore();
    }
    doodleTex.needsUpdate = true;
  }

  function replayDoodleOps(ops) {
    if (!Array.isArray(ops) || ops.length === 0) return;
    for (const op of ops) applyDoodleOp(op);
  }

  // --- Shared Plaza Ground Paint & Water Eraser Layer (42m x 36m over Place des Nations!) ---
  const PLAZA_X0 = -21.0, PLAZA_X1 = 21.0;
  const PLAZA_Z0 = -19.0, PLAZA_Z1 = 17.0;
  const PLAZA_CW = 840, PLAZA_CH = 720;
  const plazaPaintCanvas = document.createElement('canvas');
  plazaPaintCanvas.width = PLAZA_CW;
  plazaPaintCanvas.height = PLAZA_CH;
  const pCtx = plazaPaintCanvas.getContext('2d');
  const plazaPaintTex = new THREE.CanvasTexture(plazaPaintCanvas);
  plazaPaintTex.colorSpace = THREE.SRGBColorSpace;
  plazaPaintTex.anisotropy = 8;

  function isOnPlaza(x, z) {
    return x >= PLAZA_X0 + 0.35 && x <= PLAZA_X1 - 0.35 && z >= PLAZA_Z0 + 0.35 && z <= PLAZA_Z1 - 0.35;
  }

  function applyPlazaOp(op) {
    if (!op) return;
    if (op.t === 'clear') {
      pCtx.clearRect(0, 0, PLAZA_CW, PLAZA_CH);
      plazaPaintTex.needsUpdate = true;
      return;
    }
    const u0 = ((Number(op.x0) - PLAZA_X0) / (PLAZA_X1 - PLAZA_X0)) * PLAZA_CW;
    const v0 = ((Number(op.z0) - PLAZA_Z0) / (PLAZA_Z1 - PLAZA_Z0)) * PLAZA_CH;
    const u1 = ((Number(op.x1) - PLAZA_X0) / (PLAZA_X1 - PLAZA_X0)) * PLAZA_CW;
    const v1 = ((Number(op.z1) - PLAZA_Z0) / (PLAZA_Z1 - PLAZA_Z0)) * PLAZA_CH;
    const pxW = Math.max(6, Math.min(80, (Number(op.sz) || 0.85) * 20));

    pCtx.save();
    pCtx.lineCap = 'round';
    pCtx.lineJoin = 'round';
    if (op.t === 'water') {
      pCtx.globalCompositeOperation = 'destination-out';
      pCtx.strokeStyle = 'rgba(0,0,0,1)';
      pCtx.lineWidth = pxW * 1.45;
      pCtx.beginPath();
      pCtx.moveTo(u0, v0);
      pCtx.lineTo(u1, v1);
      pCtx.stroke();
      pCtx.fillStyle = 'rgba(0,0,0,1)';
      pCtx.beginPath();
      pCtx.arc(u1, v1, pxW * 0.72, 0, Math.PI * 2);
      pCtx.fill();
    } else {
      pCtx.globalCompositeOperation = 'source-over';
      pCtx.strokeStyle = op.col || '#d52b1e';
      pCtx.fillStyle = op.col || '#d52b1e';
      pCtx.globalAlpha = 0.88;
      pCtx.lineWidth = pxW;
      pCtx.beginPath();
      pCtx.moveTo(u0, v0);
      pCtx.lineTo(u1, v1);
      pCtx.stroke();
      pCtx.beginPath();
      pCtx.arc(u1, v1, pxW * 0.5, 0, Math.PI * 2);
      pCtx.fill();
    }
    pCtx.restore();
    plazaPaintTex.needsUpdate = true;
  }

  function replayPlazaOps(ops) {
    if (!Array.isArray(ops) || ops.length === 0) return;
    for (const op of ops) applyPlazaOp(op);
  }

  // --- Base Sunlit Painterly Alpine Meadow ---
  const grassGeo = new THREE.CircleGeometry(210, 72);
  grassGeo.rotateX(-Math.PI * 0.5);
  const grassFloor = new THREE.Mesh(
    grassGeo,
    new THREE.MeshStandardMaterial({
      map: getGrassTex(32, 32),
      roughness: 0.90,
      metalness: 0.0
    })
  );
  grassFloor.receiveShadow = true;
  scene.add(grassFloor);

  // Decorative wildflower & botanical clusters on open lawns
  const tuftMat = new THREE.MeshStandardMaterial({ color: 0x4f8e3d, roughness: 0.85 });
  const petalMats = [
    new THREE.MeshStandardMaterial({ color: 0xfff8dc, roughness: 0.65 }),
    new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.65 }),
    new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.65 }),
    new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.65 })
  ];
  function isClearLawnForBush(fx, fz) {
    const pad = 2.1;
    // Exclude lake & embankments
    if (fz > STREAM_Z0 - 3.8 && fz < STREAM_Z1 + 3.8) return false;
    // Exclude central plaza
    for (const pl of CITY_PLAZAS) {
      if (fx > pl.x0 - pad && fx < pl.x1 + pad && fz > pl.z0 - pad && fz < pl.z1 + pad) return false;
    }
    // Exclude ALL stone roads & spur walkways
    for (const rd of CITY_ROADS) {
      const hw = (rd.dir === 'EW' ? rd.len : rd.wid) * 0.5 + pad;
      const hh = (rd.dir === 'EW' ? rd.wid : rd.len) * 0.5 + pad;
      if (fx > rd.cx - hw && fx < rd.cx + hw && fz > rd.cz - hh && fz < rd.cz + hh) return false;
    }
    // Exclude ALL intersections
    for (const [ix, iz, sx, sz] of INTERSECTIONS) {
      if (fx > ix - sx * 0.5 - pad && fx < ix + sx * 0.5 + pad && fz > iz - sz * 0.5 - pad && fz < iz + sz * 0.5 + pad) return false;
    }
    // Exclude ALL building paths, forecourts & central bridge walk
    for (const p of CITY_PATHS) {
      if (fx > p.x0 - pad && fx < p.x1 + pad && fz > p.z0 - pad && fz < p.z1 + pad) return false;
    }
    // Exclude ALL buildings
    for (const sh of SHOPS) {
      if (fx > sh.x0 - 2.8 && fx < sh.x1 + 2.8 && fz > sh.z0 - 2.8 && fz < sh.z1 + 2.8) return false;
    }
    // Exclude SW Mini Soccer Pitch, East Trampoline, Flower Clock, Fishing Pier & Hot-Air Balloon
    if (fx > -25.5 && fx < -6.5 && fz > 33.5 && fz < 48.0) return false;
    if (Math.hypot(fx - 16.0, fz - 68.5) < 6.0) return false;
    if (Math.hypot(fx - (-16.0), fz - 67.5) < 5.8) return false;
    if (Math.hypot(fx - 18.0, fz - (-34.0)) < 6.0) return false;
    return true;
  }

  for (let i = 0; i < 64; i++) {
    const a = i * 2.39996;
    const r = 34 + ((i * 19) % 48);
    const fx = Math.cos(a) * r;
    const fz = Math.sin(a) * r;
    if (!isClearLawnForBush(fx, fz)) continue;
    const patch = new THREE.Group();
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), tuftMat);
    bush.scale.set(1.25, 0.50, 1.25);
    bush.position.y = 0.14;
    patch.add(bush);
    for (let k = 0; k < 3; k++) {
      const ka = k * 2.1 + i;
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 6), petalMats[(i + k) % petalMats.length]);
      fl.position.set(Math.cos(ka) * 0.22, 0.34, Math.sin(ka) * 0.22);
      patch.add(fl);
    }
    patch.position.set(fx, 0.02, fz);
    scene.add(patch);
  }

  // --- Central Place des Nations Grand Textured Travertine Plaza ---
  const plazaMat = new THREE.MeshStandardMaterial({
    map: getStoneTex('plaza', 10, 9),
    bumpMap: getStoneBumpTex('plaza', 10, 9),
    bumpScale: 0.11,
    roughness: 0.80,
    metalness: 0.02
  });
  const plazaMesh = new THREE.Mesh(new THREE.BoxGeometry(42.0, 0.16, 36.0), plazaMat);
  plazaMesh.position.set(0, PLAZA_Y - 0.08, -1.0);
  plazaMesh.receiveShadow = true;
  scene.add(plazaMesh);

  const plazaPaintMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(42.0, 36.0),
    new THREE.MeshBasicMaterial({
      map: plazaPaintTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1
    })
  );
  plazaPaintMesh.rotation.x = -Math.PI * 0.5;
  plazaPaintMesh.position.set(0, PLAZA_Y + 0.018, -1.0);
  scene.add(plazaPaintMesh);

  const curbMat = new THREE.MeshStandardMaterial({
    map: getStoneTex('ashlar', 14, 1),
    bumpMap: getStoneBumpTex('ashlar', 14, 1),
    bumpScale: 0.08,
    roughness: 0.78
  });
  for (const [cx, cz, sx, sz] of [
    [0, -19.0, 42.6, 0.55], [0, 17.0, 42.6, 0.55],
    [-21.0, -1.0, 0.55, 36.6], [21.0, -1.0, 0.55, 36.6]
  ]) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.22, sz), curbMat);
    c.position.set(cx, PLAZA_Y, cz);
    c.receiveShadow = true;
    scene.add(c);
  }

  // --- 100% Continuous Textured European Cobblestone Promenades (NO dark asphalt roads!) ---
  for (const rd of CITY_ROADS) {
    const isEW = rd.dir === 'EW';
    const repY = Math.max(2, Math.round(rd.len / 7.5));
    const promMat = new THREE.MeshStandardMaterial({
      map: getPromenadeTex(1, repY),
      bumpMap: getPromenadeBumpTex(1, repY),
      bumpScale: 0.14,
      roughness: 0.82,
      metalness: 0.02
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
    const mesh = new THREE.Mesh(geo, promMat);
    mesh.position.set(rd.cx, ROAD_Y, rd.cz);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  // Sculpted stone junction medallions at every intersection so corners blend seamlessly
  const interMat = new THREE.MeshStandardMaterial({
    map: getStoneTex('plaza', 2, 2),
    bumpMap: getStoneBumpTex('plaza', 2, 2),
    bumpScale: 0.11,
    roughness: 0.80
  });
  for (const [ix, iz, sx, sz] of INTERSECTIONS) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), interMat);
    m.rotation.x = -Math.PI * 0.5;
    m.position.set(ix, INTER_Y, iz);
    m.receiveShadow = true;
    scene.add(m);
  }

  // Textured stone walkways connecting plaza, all 7 buildings & lakeside overlook
  const pathMat = new THREE.MeshStandardMaterial({
    map: getStoneTex('sidewalk', 3, 3),
    bumpMap: getStoneBumpTex('plaza', 3, 3),
    bumpScale: 0.09,
    roughness: 0.82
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

  // --- Lake Geneva Waterfront (Lac Léman) + Animated Textured Water + Triple Stone Arch Bridges ---
  const lakeBed = new THREE.Mesh(
    new THREE.PlaneGeometry(215, STREAM_Z1 - STREAM_Z0),
    new THREE.MeshStandardMaterial({ color: 0x1e5676, roughness: 0.6 })
  );
  lakeBed.rotation.x = -Math.PI * 0.5;
  lakeBed.position.set(0, 0.015, (STREAM_Z0 + STREAM_Z1) * 0.5);
  scene.add(lakeBed);

  const lakeWaterTex = getWaterTex(16, 4);
  const waterMat = new THREE.MeshStandardMaterial({
    map: lakeWaterTex,
    bumpMap: lakeWaterTex,
    bumpScale: 0.08,
    roughness: 0.18,
    metalness: 0.10,
    transparent: true,
    opacity: 0.88
  });
  const lakeWater = new THREE.Mesh(new THREE.PlaneGeometry(215, STREAM_Z1 - STREAM_Z0 - 0.6), waterMat);
  lakeWater.rotation.x = -Math.PI * 0.5;
  lakeWater.position.set(0, 0.06, (STREAM_Z0 + STREAM_Z1) * 0.5);
  scene.add(lakeWater);

  // Dressed limestone lakeside embankments with clean openings for ALL THREE Arch Bridges (x = -32, 0, +32)
  const bankMat = new THREE.MeshStandardMaterial({
    map: getStoneTex('ashlar', 18, 1),
    bumpMap: getStoneBumpTex('ashlar', 18, 1),
    bumpScale: 0.12,
    roughness: 0.80
  });
  for (const bz of [STREAM_Z0 - 0.4, STREAM_Z1 + 0.4]) {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(205, 0.50, 0.85), bankMat);
    bank.position.set(0, 0.18, bz);
    bank.receiveShadow = true;
    scene.add(bank);
    for (const [bx, hw] of [[-68.0, 31.8], [-16.2, 11.4], [16.2, 11.4], [68.0, 31.8]]) {
      colliders.push({ minX: bx - hw, maxX: bx + hw, minZ: bz - 0.55, maxZ: bz + 0.55, waterBank: true });
    }
  }

  function buildArchBridge(bx, width) {
    const bGrp = new THREE.Group();
    const bStone = new THREE.MeshStandardMaterial({
      map: getStoneTex('ashlar', 3, 2),
      bumpMap: getStoneBumpTex('ashlar', 3, 2),
      bumpScale: 0.11,
      roughness: 0.78
    });
    const bDeck = new THREE.MeshStandardMaterial({
      map: getStoneTex('plaza', 2, 4),
      bumpMap: getStoneBumpTex('plaza', 2, 4),
      bumpScale: 0.10,
      roughness: 0.82
    });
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
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.92, len + 0.08), bStone);
        rail.position.set(bx + s * (width * 0.5 - 0.22), (h0 + h1) * 0.5 + 0.46, (z0 + z1) * 0.5);
        rail.rotation.x = plank.rotation.x;
        rail.castShadow = true;
        bGrp.add(rail);
      }
    }
    scene.add(bGrp);
    addCol(bx - (width * 0.5 - 0.15), (STREAM_Z0 + STREAM_Z1) * 0.5, 0.35, zSpan * 0.5);
    addCol(bx + (width * 0.5 - 0.15), (STREAM_Z0 + STREAM_Z1) * 0.5, 0.35, zSpan * 0.5);
  }
  buildArchBridge(-32.0, 8.0);
  buildArchBridge(0.0, 9.2);
  buildArchBridge(32.0, 8.0);

  // Iconic Geneva Jet d'Eau towering fountain column rising out of Lake Geneva!
  const jetEauGrp = new THREE.Group();
  jetEauGrp.position.set(16.0, 0.06, 59.0);
  const jetBase = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 0.5, 16), bankMat);
  jetBase.position.y = 0.2;
  jetEauGrp.add(jetBase);
  const jetPlumeMat = new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.78 });
  const jetCore = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.28, 22.0, 14), jetPlumeMat);
  jetCore.position.y = 11.2;
  jetEauGrp.add(jetCore);
  const mistMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 });
  for (let i = 0; i < 12; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.32 + (i % 3) * 0.16, 8, 6), mistMat);
    jetEauGrp.add(drop);
    jetEauDrops.push({ mesh: drop, phase: i / 12, ang: i * 1.1 });
  }
  scene.add(jetEauGrp);

  // Iconic Geneva Horloge Fleurie (Lakeside Flower Clock) with live ticking hands!
  const clockGrp = new THREE.Group();
  clockGrp.position.set(-16.0, 0.04, 67.5);
  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.85, 0.42, 28), curbMat);
  clockRim.position.y = 0.21;
  clockGrp.add(clockRim);
  const clockDial = new THREE.Mesh(
    new THREE.CircleGeometry(3.45, 28),
    new THREE.MeshStandardMaterial({ map: getFlowerClockTex(), roughness: 0.75 })
  );
  clockDial.rotation.x = -Math.PI * 0.5;
  clockDial.position.y = 0.43;
  clockGrp.add(clockDial);
  const handMat = new THREE.MeshStandardMaterial({ color: 0x1e222b, metalness: 0.5, roughness: 0.3 });
  clockHourHand = new THREE.Group();
  clockHourHand.position.y = 0.48;
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 1.8), handMat);
  hBar.position.z = -0.75;
  clockHourHand.add(hBar);
  clockGrp.add(clockHourHand);

  clockMinHand = new THREE.Group();
  clockMinHand.position.y = 0.52;
  const mBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 2.65), handMat);
  mBar.position.z = -1.15;
  clockMinHand.add(mBar);
  clockGrp.add(clockMinHand);
  scene.add(clockGrp);
  addCol(-16.0, 67.5, 3.6, 3.6);
  interactions.push({
    id: 'flower_clock',
    kind: 'flowerClock',
    label: '제네바 꽃시계 종 울리기 (E)',
    icon: 'music',
    x: -16.0, z: 67.5, r: 5.4
  });

  // --- Central Place des Nations Stylized Fountain ---
  const fountainWrap = new THREE.Group();
  fountainWrap.position.set(0, PLAZA_Y, -1.0);
  fountainWrap.add(buildSculptedFountain().group);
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

  // --- Plaza PolchMind Studio Stand on NE Plaza (Direct Plaza Entry + Polandball Mascot) ---
  const cmGrp = new THREE.Group();
  cmGrp.position.set(12.2, PLAZA_Y, -12.2);
  cmGrp.rotation.y = -Math.PI * 0.25;
  const cmWood = new THREE.MeshStandardMaterial({ map: getWoodTex('oak', 1, 2), roughness: 0.7 });
  for (const sx of [-0.95, 0.95]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.8, 0.12), cmWood);
    leg.position.set(sx, 1.4, 0);
    leg.castShadow = true;
    cmGrp.add(leg);
  }
  const cmBoard = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 1.85, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.45 })
  );
  cmBoard.position.set(0, 2.25, 0.04);
  cmBoard.castShadow = true;
  cmGrp.add(cmBoard);
  const cmFaceCv = document.createElement('canvas');
  cmFaceCv.width = 512; cmFaceCv.height = 384;
  const cf = cmFaceCv.getContext('2d');
  cf.fillStyle = '#faf7f0'; cf.fillRect(0, 0, 512, 384);
  cf.fillStyle = '#d52b1e'; cf.font = '800 54px "Noto Sans KR", sans-serif';
  cf.textAlign = 'center'; cf.textBaseline = 'middle';
  cf.fillText('폴치마인드', 256, 130);
  cf.fillStyle = '#334155'; cf.font = '700 30px "Noto Sans KR", sans-serif';
  cf.fillText('광장에서 바로 열기 (E)', 256, 210);
  const cmFaceTex = new THREE.CanvasTexture(cmFaceCv);
  cmFaceTex.colorSpace = THREE.SRGBColorSpace;
  const plazaMascotImg = new Image();
  plazaMascotImg.onload = () => {
    cf.drawImage(plazaMascotImg, 212, 250, 88, 88);
    cmFaceTex.needsUpdate = true;
  };
  plazaMascotImg.src = '/art/polandball_mascot.webp';
  const cmScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.28, 1.66), new THREE.MeshBasicMaterial({ map: cmFaceTex }));
  cmScreen.position.set(0, 2.25, 0.11);
  cmGrp.add(cmScreen);
  scene.add(cmGrp);
  addCol(12.2, -12.2, 1.25, 0.9);
  interactions.push({
    id: 'plaza_catchmind',
    kind: 'catchmind',
    label: '폴치마인드 열기 (E)',
    icon: 'catchmind',
    x: 11.2, z: -11.2, r: 3.6
  });

  // --- Geneva Hero Switzerland (CH) & UN Flagpoles + World Avenue of Flags (Allée des Drapeaux) ---
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xe6eaf0, metalness: 0.55, roughness: 0.32 });
  const finialMat = new THREE.MeshStandardMaterial({ color: 0xe8b948, metalness: 0.72, roughness: 0.28 });
  const flagpoleSpecs = [
    // Centerpiece towering Switzerland & United Nations hero flags flanking Palais des Nations!
    { x: -10.0, z: -17.0, code: 'CH', h: 10.4, fw: 3.1, fh: 2.05 },
    { x:  10.0, z: -17.0, code: 'UN', h: 10.4, fw: 3.1, fh: 2.05 },
    // Allée des Drapeaux: Diverse world nations gathered in Geneva!
    { x: -18.5, z: -12.5, code: 'PL', h: 8.6, fw: 2.6, fh: 1.72 },
    { x:  18.5, z: -12.5, code: 'KR', h: 8.6, fw: 2.6, fh: 1.72 },
    { x: -18.5, z:  -5.0, code: 'US', h: 8.6, fw: 2.6, fh: 1.72 },
    { x:  18.5, z:  -5.0, code: 'GB', h: 8.6, fw: 2.6, fh: 1.72 },
    { x: -18.5, z:   2.5, code: 'FR', h: 8.6, fw: 2.6, fh: 1.72 },
    { x:  18.5, z:   2.5, code: 'DE', h: 8.6, fw: 2.6, fh: 1.72 },
    { x: -18.5, z:  10.0, code: 'JP', h: 8.6, fw: 2.6, fh: 1.72 },
    { x:  18.5, z:  10.0, code: 'IT', h: 8.6, fw: 2.6, fh: 1.72 },
    // Flanking the Palais des Nations forecourt
    { x: -9.5,  z: -34.2, code: 'CA', h: 8.6, fw: 2.5, fh: 1.66 },
    { x:  9.5,  z: -34.2, code: 'BR', h: 8.6, fw: 2.5, fh: 1.66 }
  ];
  for (const fp of flagpoleSpecs) {
    const gy = getGroundY(fp.x, fp.z);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.44, 12), curbMat);
    base.position.set(fp.x, gy + 0.22, fp.z);
    scene.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.115, fp.h, 10), poleMat);
    pole.position.set(fp.x, gy + fp.h * 0.5 + 0.2, fp.z);
    pole.castShadow = true;
    scene.add(pole);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), finialMat);
    finial.position.set(fp.x, gy + fp.h + 0.35, fp.z);
    scene.add(finial);

    const fMat = new THREE.MeshStandardMaterial({
      map: getNationalFlagTex(fp.code),
      side: THREE.DoubleSide,
      roughness: 0.72
    });
    const fMesh = new THREE.Mesh(new THREE.PlaneGeometry(fp.fw, fp.fh, 10, 2), fMat);
    fMesh.position.set(fp.x + fp.fw * 0.5 + 0.06, gy + fp.h - fp.fh * 0.52, fp.z);
    fMesh.castShadow = true;
    scene.add(fMesh);
    flags.push({ mesh: fMesh, fw: fp.fw, phase: fp.x * 0.17 + fp.z * 0.11 });
    addCol(fp.x, fp.z, 0.45, 0.45);
  }

  // --- Plaza Hedges, Streetlamps, Flower Planters, Benches & Lakeside Gazebo ---
  for (const [hx, hz, len] of [
    [-14.5, -18.2, 4.8], [14.5, -18.2, 4.8],
    [-14.5,  16.2, 4.8], [14.5,  16.2, 4.8]
  ]) {
    const h = buildHedge(len);
    h.position.set(hx, PLAZA_Y, hz);
    scene.add(h);
    addCol(hx, hz, len * 0.5, 0.48);
  }

  for (const [lx, lz] of [
    [-15.5, -13.0], [15.5, -13.0], [-15.5, 11.0], [15.5, 11.0],
    [-19.5, -33.5], [19.5, -33.5], [-8.0, 32.0], [8.0, 32.0],
    [-8.5, 65.5], [8.5, 65.5]
  ]) {
    const lamp = buildStreetLamp();
    lamp.position.set(lx, getGroundY(lx, lz), lz);
    scene.add(lamp);
  }

  for (const [px, pz, s] of [
    [-14.2, -6.5, 1], [14.2, -6.5, 2], [-14.2, 5.5, 3], [14.2, 5.5, 4],
    [-11.5, -36.5, 5], [11.5, -36.5, 6], [-8.0, 75.5, 7], [8.0, 75.5, 8]
  ]) {
    const pl = buildFlowerPlanter(s);
    pl.position.set(px, getGroundY(px, pz), pz);
    scene.add(pl);
  }

  // Southern Lake Geneva Overlook Octagonal Gazebo + World Capital Quiz Kiosk
  const gazebo = buildGazebo();
  gazebo.position.set(0, PATH_Y, 74.0);
  scene.add(gazebo);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    addCol(Math.cos(a) * 3.25, 74.0 + Math.sin(a) * 3.25, 0.25, 0.25);
  }
  const capPed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.56, 1.15, 16),
    new THREE.MeshStandardMaterial({ color: 0xe8e2d5, roughness: 0.55 })
  );
  capPed.position.set(0, PATH_Y + 0.58, 74.0);
  scene.add(capPed);
  const capOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.44, 0),
    new THREE.MeshStandardMaterial({ color: 0xd52b1e, metalness: 0.35, roughness: 0.28 })
  );
  capOrb.position.set(0, PATH_Y + 1.65, 74.0);
  scene.add(capOrb);
  interactions.push({
    id: 'minigame_capital',
    kind: 'capitalQuiz',
    label: '세계 수도 퀴즈 (E)',
    icon: 'capital',
    x: 0, z: 74.0, r: 3.6
  });

  // --- NEW CONTENT 2: Alpine Trampoline Pad (알프스 점핑 트램펄린) on East Lawn ---
  const TRAMPOLINE_POS = { x: 16.0, z: 68.5, r: 3.1 };
  const trampGrp = new THREE.Group();
  trampGrp.position.set(TRAMPOLINE_POS.x, 0.04, TRAMPOLINE_POS.z);
  const trampRim = new THREE.Mesh(
    new THREE.TorusGeometry(2.85, 0.32, 12, 32),
    new THREE.MeshStandardMaterial({ color: 0xd52b1e, roughness: 0.42 })
  );
  trampRim.rotation.x = Math.PI * 0.5;
  trampRim.position.y = 0.58;
  trampRim.castShadow = true;
  trampGrp.add(trampRim);
  const trampMat = new THREE.Mesh(
    new THREE.CylinderGeometry(2.72, 2.72, 0.14, 28),
    new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.65 })
  );
  trampMat.position.y = 0.56;
  trampGrp.add(trampMat);
  // Crisp white Swiss cross painted on trampoline center
  const crossMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const cH = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.03, 0.52), crossMat);
  cH.position.y = 0.64;
  const cV = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.03, 1.7), crossMat);
  cV.position.y = 0.64;
  trampGrp.add(cH, cV);
  for (let i = 0; i < 6; i++) {
    const la = (i / 6) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.56, 8), poleMat);
    leg.position.set(Math.cos(la) * 2.65, 0.28, Math.sin(la) * 2.65);
    trampGrp.add(leg);
  }
  scene.add(trampGrp);
  interactions.push({
    id: 'alpine_trampoline',
    kind: 'trampoline',
    label: '트램펄린 점프 (E)',
    icon: 'sparkle',
    x: TRAMPOLINE_POS.x, z: TRAMPOLINE_POS.z, r: 4.0
  });

  // --- NEW CONTENT 3: Geneva Hot-Air Balloon Ride (제네바 열기구 전망대) ---
  const BALLOON_POS = { x: 18.0, z: -34.0, baseY: 0.06, topY: 26.0 };
  const balloonGrp = new THREE.Group();
  balloonGrp.position.set(BALLOON_POS.x, BALLOON_POS.baseY, BALLOON_POS.z);
  const basketMat = new THREE.MeshStandardMaterial({ map: getWoodTex('oak', 2, 2), roughness: 0.8 });
  const basket = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.25, 2.4), basketMat);
  basket.position.y = 0.68;
  basket.castShadow = true;
  balloonGrp.add(basket);
  for (const [rx, rz] of [[-1.05, -1.05], [1.05, -1.05], [-1.05, 1.05], [1.05, 1.05]]) {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.6, 6), poleMat);
    rope.position.set(rx, 3.0, rz);
    balloonGrp.add(rope);
  }
  const envGeo = new THREE.SphereGeometry(3.8, 24, 18);
  const envMat = new THREE.MeshStandardMaterial({ color: 0xd52b1e, roughness: 0.52 });
  const envelope = new THREE.Mesh(envGeo, envMat);
  envelope.scale.set(1.0, 1.22, 1.0);
  envelope.position.y = 8.4;
  envelope.castShadow = true;
  balloonGrp.add(envelope);
  const bandRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.78, 0.36, 10, 28),
    new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.5 })
  );
  bandRing.rotation.x = Math.PI * 0.5;
  bandRing.position.y = 8.4;
  balloonGrp.add(bandRing);
  // Burner assembly & glowing flame cone
  const burnerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.06, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 })
  );
  burnerRing.rotation.x = Math.PI * 0.5;
  burnerRing.position.y = 3.55;
  balloonGrp.add(burnerRing);
  const balloonFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 1.35, 10),
    new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.9 })
  );
  balloonFlame.position.y = 4.25;
  balloonFlame.visible = false;
  balloonGrp.add(balloonFlame);
  const balloonLight = new THREE.PointLight(0xff7b1c, 0, 12);
  balloonLight.position.y = 4.3;
  balloonGrp.add(balloonLight);
  scene.add(balloonGrp);
  interactions.push({
    id: 'geneva_balloon',
    kind: 'balloon',
    label: '제네바 열기구 탑승 (E)',
    icon: 'balloon',
    x: BALLOON_POS.x, z: BALLOON_POS.z, r: 5.5
  });

  // --- Interactive Lakefront Scenic Telescope (제네바 호수 전망 망원경) ---
  const TELESCOPE_POS = { x: -14.5, z: -33.5 };
  const teleGrp = new THREE.Group();
  teleGrp.position.set(TELESCOPE_POS.x, 0.04, TELESCOPE_POS.z);
  teleGrp.rotation.y = Math.PI;
  const teleMetal = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.72, roughness: 0.28 });
  const teleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.2, 14), poleMat);
  teleBase.position.y = 0.1;
  const telePost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.35, 12), poleMat);
  telePost.position.y = 0.85;
  const teleBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.95, 14), teleMetal);
  teleBarrel.rotation.x = Math.PI * 0.5 - 0.12;
  teleBarrel.position.set(0, 1.56, 0.08);
  teleGrp.add(teleBase, telePost, teleBarrel);
  scene.add(teleGrp);
  addCol(TELESCOPE_POS.x, TELESCOPE_POS.z, 0.55, 0.55);
  interactions.push({
    id: 'lake_telescope',
    kind: 'telescope',
    label: '호수 전망 망원경 보기 (E)',
    icon: 'sparkle',
    x: TELESCOPE_POS.x, z: TELESCOPE_POS.z, r: 2.8
  });

  // --- European Directional Building Signposts (건물 이름 이정표) ---
  const spPostMat = new THREE.MeshStandardMaterial({ color: 0x242c38, metalness: 0.65, roughness: 0.35 });
  const spGoldMat = new THREE.MeshStandardMaterial({ color: 0xd9a84e, metalness: 0.72, roughness: 0.28 });
  const spPostGeo = new THREE.CylinderGeometry(0.065, 0.085, 3.35, 10);
  const spBaseGeo = new THREE.CylinderGeometry(0.18, 0.24, 0.22, 10);
  const spFinialGeo = new THREE.SphereGeometry(0.11, 10, 8);

  function makeSignBladeTex(label, sub = '') {
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 128;
    const c = cv.getContext('2d');
    c.fillStyle = '#1b2434';
    c.fillRect(0, 0, 512, 128);
    c.fillStyle = '#d52b1e';
    c.fillRect(0, 0, 14, 128);
    c.fillStyle = '#faf6ee';
    c.font = sub ? '800 42px "Noto Sans KR", sans-serif' : '800 46px "Noto Sans KR", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(label, 260, sub ? 48 : 66);
    if (sub) {
      c.fillStyle = '#cbd5e1';
      c.font = '700 24px "Noto Sans KR", sans-serif';
      c.fillText(sub, 260, 96);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function addDirectionalSignpost(x, z, arms) {
    const grp = new THREE.Group();
    grp.position.set(x, getGroundY(x, z), z);
    const post = new THREE.Mesh(spPostGeo, spPostMat);
    post.position.y = 1.68;
    const base = new THREE.Mesh(spBaseGeo, spPostMat);
    base.position.y = 0.11;
    const finial = new THREE.Mesh(spFinialGeo, spGoldMat);
    finial.position.y = 3.42;
    grp.add(post, base, finial);

    arms.forEach((arm, idx) => {
      const bladeWrap = new THREE.Group();
      const y = 3.05 - idx * 0.42;
      bladeWrap.position.y = y;
      const yaw = Math.atan2(arm.tx - x, arm.tz - z) - Math.PI * 0.5;
      bladeWrap.rotation.y = yaw;

      const tex = makeSignBladeTex(arm.label);
      const faceMat = new THREE.MeshBasicMaterial({ map: tex });
      const sideMat = spPostMat;
      // Box pointing along +X (center at +0.92 from post)
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(1.72, 0.34, 0.06),
        [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat]
      );
      blade.position.x = 0.90;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.28, 4), spGoldMat);
      tip.rotation.z = -Math.PI * 0.5;
      tip.rotation.x = Math.PI * 0.25;
      tip.position.x = 1.88;
      bladeWrap.add(blade, tip);
      grp.add(bladeWrap);
    });

    scene.add(grp);
    addCol(x, z, 0.28, 0.28);
  }

  // 4 Key Crossroads Directional Signposts pointing directly toward each building
  addDirectionalSignpost(-10.5, -13.5, [
    { label: '합작 미술관', tx: 0, tz: -46 },
    { label: '제네바 기록관', tx: -48, tz: -42 },
    { label: '생피에르 아틀리에', tx: -50, tz: -2 }
  ]);
  addDirectionalSignpost(10.5, -13.5, [
    { label: '합작 미술관', tx: 0, tz: -46 },
    { label: '레만 작업실', tx: 48, tz: -42 },
    { label: '빅토리아 홀', tx: 50, tz: -2 }
  ]);
  addDirectionalSignpost(-6.2, 18.2, [
    { label: '카페 뒤 부르드푸르', tx: -48, tz: 40 },
    { label: '미니 축구장', tx: -16, tz: 41 },
    { label: '폴치마인드 홀', tx: 16, tz: 41 }
  ]);
  addDirectionalSignpost(6.2, 29.5, [
    { label: '폴치마인드 홀', tx: 16, tz: 41 },
    { label: '제네바 차고', tx: 48, tz: 40 },
    { label: '제네바 호수', tx: 0, tz: 74 }
  ]);

  // Entrance Name Signposts beside each of the 8 enterable buildings
  const entranceShortNames = {
    museum: ['팔레 데 나시옹', '합작 미술관'],
    chronicles: ['제네바 기록관', '채널 규정 · 실록'],
    atelier: ['생피에르 아틀리에', '소품 피팅룸'],
    studio: ['레만 작업실', '국기 퀴즈 · 낙서'],
    stage: ['빅토리아 홀', '그랜드 피아노 · 무대'],
    cafe: ['카페 뒤 부르드푸르', '기억력 게임 · 카페'],
    garage: ['제네바 차고', '차량 · 레이스'],
    polchmind: ['폴치마인드 홀', '그림 맞히기 스튜디오']
  };
  for (const sh of SHOPS) {
    const pair = entranceShortNames[sh.id] || [sh.name, ''];
    const [dx, dz] = sh.door;
    let sx = dx, sz = dz, syaw = 0;
    if (sh.doorSide === 'south') { sx = dx + sh.doorW * 0.5 + 1.35; sz = dz + 1.1; syaw = 0; }
    else if (sh.doorSide === 'north') { sx = dx - sh.doorW * 0.5 - 1.35; sz = dz - 1.1; syaw = Math.PI; }
    else if (sh.doorSide === 'east') { sx = dx + 1.1; sz = dz + sh.doorW * 0.5 + 1.35; syaw = Math.PI * 0.5; }
    else if (sh.doorSide === 'west') { sx = dx - 1.1; sz = dz - sh.doorW * 0.5 - 1.35; syaw = -Math.PI * 0.5; }

    const sGrp = new THREE.Group();
    sGrp.position.set(sx, getGroundY(sx, sz), sz);
    sGrp.rotation.y = syaw;
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.3, 8), spPostMat);
    p1.position.set(-0.92, 1.15, 0);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.3, 8), spPostMat);
    p2.position.set(0.92, 1.15, 0);
    const bTex = makeSignBladeTex(pair[0], pair[1]);
    const bFace = new THREE.MeshBasicMaterial({ map: bTex });
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(2.12, 0.66, 0.08),
      [spPostMat, spPostMat, spGoldMat, spPostMat, bFace, bFace]
    );
    board.position.y = 1.92;
    sGrp.add(p1, p2, board);
    scene.add(sGrp);
    addCol(sx, sz, 0.95, 0.25);
  }

  // --- NEW CONTENT 4: Live 3D Soccer Scoreboard beside SW Mini Soccer Pitch ---
  const sbCanvas = document.createElement('canvas');
  sbCanvas.width = 512;
  sbCanvas.height = 192;
  const sbCtx = sbCanvas.getContext('2d');
  const sbTex = new THREE.CanvasTexture(sbCanvas);
  sbTex.colorSpace = THREE.SRGBColorSpace;
  function updateSoccerScoreboard(leftScore = 0, rightScore = 0) {
    sbCtx.fillStyle = '#141822';
    sbCtx.fillRect(0, 0, 512, 192);
    sbCtx.fillStyle = '#d52b1e';
    sbCtx.fillRect(20, 24, 190, 144);
    sbCtx.fillStyle = '#2563eb';
    sbCtx.fillRect(302, 24, 190, 144);
    sbCtx.fillStyle = '#ffffff';
    sbCtx.font = '800 96px "Noto Sans KR", sans-serif';
    sbCtx.textAlign = 'center';
    sbCtx.textBaseline = 'middle';
    sbCtx.fillText(String(leftScore), 115, 100);
    sbCtx.fillText(':', 256, 94);
    sbCtx.fillText(String(rightScore), 397, 100);
    sbTex.needsUpdate = true;
  }
  updateSoccerScoreboard(0, 0);
  const sbGrp = new THREE.Group();
  sbGrp.position.set(-16.0, 0.04, 35.3);
  for (const sx of [-1.45, 1.45]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 8), poleMat);
    leg.position.set(sx, 1.1, 0);
    sbGrp.add(leg);
  }
  const sbBox = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 1.4, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.4 })
  );
  sbBox.position.set(0, 2.45, 0);
  sbBox.castShadow = true;
  sbGrp.add(sbBox);
  const sbFace = new THREE.Mesh(new THREE.PlaneGeometry(3.38, 1.24), new THREE.MeshBasicMaterial({ map: sbTex }));
  sbFace.position.set(0, 2.45, 0.13);
  sbGrp.add(sbFace);
  scene.add(sbGrp);
  addCol(-16.0, 35.3, 1.85, 0.35);
  interactions.push({
    id: 'soccer_scoreboard_reset',
    kind: 'resetSoccerScore',
    label: '축구 점수판 초기화 (E)',
    icon: 'sparkle',
    x: -16.0, z: 35.3, r: 3.6
  });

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

  // =========================================================================
  // AUTHENTIC 2-STORY EUROPEAN / GENEVA ARCHITECTURE BUILDER (NO ROBLOX BOXES!)
  // =========================================================================
  const winGlassMat = new THREE.MeshStandardMaterial({ map: getWindowTex(), roughness: 0.22, metalness: 0.08 });
  const limestoneTrimMat = new THREE.MeshStandardMaterial({
    map: getStoneTex('sidewalk', 2, 2),
    bumpMap: getStoneBumpTex('plaza', 2, 2),
    bumpScale: 0.07,
    color: 0xf4ede0,
    roughness: 0.76
  });
  const corniceMat = new THREE.MeshStandardMaterial({
    map: getStoneTex('ashlar', 3, 1),
    bumpMap: getStoneBumpTex('ashlar', 3, 1),
    bumpScale: 0.08,
    color: 0xebe2d2,
    roughness: 0.74
  });
  const plinthMat = new THREE.MeshStandardMaterial({
    map: getStoneTex('ashlar', 4, 1),
    bumpMap: getStoneBumpTex('ashlar', 4, 1),
    bumpScale: 0.12,
    roughness: 0.82
  });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x262a33, roughness: 0.42, metalness: 0.68 });
  const flowerRedMat = new THREE.MeshStandardMaterial({ color: 0xd93848, roughness: 0.75 });
  const flowerLeafMat = new THREE.MeshStandardMaterial({ color: 0x45883e, roughness: 0.82 });

  function makeFrenchWindowUnit(shutterMat, withBalcony = false) {
    const wg = new THREE.Group();
    const pane = new THREE.Mesh(new THREE.BoxGeometry(1.56, 2.35, 0.12), winGlassMat);
    wg.add(pane);
    // Molded stone surround + arched keystone top
    const topMolding = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.22, 0.24), limestoneTrimMat);
    topMolding.position.set(0, 1.24, 0.05);
    wg.add(topMolding);
    const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.28), corniceMat);
    keystone.position.set(0, 1.26, 0.07);
    wg.add(keystone);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.18, 0.36), limestoneTrimMat);
    sill.position.set(0, -1.24, 0.12);
    wg.add(sill);
    // Flanking European wooden shutters
    for (const s of [-1, 1]) {
      const shut = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.34, 0.08), shutterMat);
      shut.position.set(s * 1.02, 0, 0.04);
      wg.add(shut);
    }
    if (withBalcony) {
      // Wrought-iron Juliette balcony + flower box!
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.06, 0.06), ironMat);
      railTop.position.set(0, -0.58, 0.34);
      wg.add(railTop);
      const railBot = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.05, 0.05), ironMat);
      railBot.position.set(0, -1.10, 0.34);
      wg.add(railBot);
      for (let b = -3; b <= 3; b++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.54, 0.04), ironMat);
        bar.position.set(b * 0.27, -0.84, 0.34);
        wg.add(bar);
      }
      const fBox = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.22, 0.24), flowerLeafMat);
      fBox.position.set(0, -1.04, 0.22);
      wg.add(fBox);
      for (const fx of [-0.42, 0, 0.42]) {
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 6), flowerRedMat);
        fl.position.set(fx, -0.90, 0.24);
        wg.add(fl);
      }
    }
    return wg;
  }

  function buildEnterableBuilding(cfg, floorTexVariant) {
    const { cx, cz, w, d, doorSide, doorW, wallCol, roofCol, roofHex, shutterCol, style } = cfg;
    const hw = w * 0.5;
    const hd = d * 0.5;
    const gH = style === 'palais' ? 5.8 : 5.2;  // 1st floor (100% enterable!)
    const uH = style === 'palais' ? 4.2 : 3.5;  // 2nd floor European upper story (fades cleanly when indoors!)
    const totalH = gH + uH;
    const thick = 0.54;
    const doorH = style === 'palais' ? 4.2 : 3.75;

    const grp = new THREE.Group();
    grp.position.set(cx, 0, cz);
    scene.add(grp);

    // Rusticated European stone foundation plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.65, 0.52, d + 0.65), plinthMat);
    plinth.position.y = 0.22;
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
    const wallRepX = Math.max(2, Math.round(w / 7.5));
    const wallMat = new THREE.MeshStandardMaterial({
      map: getLimestoneWallTex(wallHex, wallRepX, 2),
      bumpMap: getWallBumpTex(wallRepX, 2),
      bumpScale: 0.12,
      roughness: 0.80,
      metalness: 0.01
    });
    const shutterHex = '#' + (shutterCol || 0x3b4856).toString(16).padStart(6, '0');
    const shutterMat = new THREE.MeshStandardMaterial({
      map: getShutterTex(shutterHex),
      roughness: 0.72
    });
    const wainscotMat = new THREE.MeshStandardMaterial({ map: getWoodTex('oak', 4, 1), roughness: 0.74 });

    const roofGrp = new THREE.Group();
    const fadeMats = [];
    const regFade = (mat) => {
      const m = mat.clone();
      m.transparent = true;
      m.opacity = 1.0;
      fadeMats.push(m);
      return m;
    };

    const fWallMat = regFade(wallMat);
    const fTrimMat = regFade(limestoneTrimMat);
    const fCorniceMat = regFade(corniceMat);
    const fShutterMat = regFade(shutterMat);
    const fWinMat = regFade(winGlassMat);
    const fIronMat = regFade(ironMat);

    // Place tall French windows along any exterior wall side
    const placeWallWindows = (targetGrp, side, span, yCenter, withBalcony, useFade) => {
      const count = span >= 24 ? 5 : span >= 16 ? 3 : 2;
      const spacing = span / (count + 1);
      for (let i = 1; i <= count; i++) {
        const off = -span * 0.5 + i * spacing;
        const unit = makeFrenchWindowUnit(useFade ? fShutterMat : shutterMat, withBalcony);
        if (useFade) {
          unit.traverse((c) => {
            if (!c.isMesh) return;
            if (c.material === winGlassMat) c.material = fWinMat;
            else if (c.material === limestoneTrimMat) c.material = fTrimMat;
            else if (c.material === corniceMat) c.material = fCorniceMat;
            else if (c.material === ironMat) c.material = fIronMat;
          });
        }
        if (side === 'north') { unit.position.set(off, yCenter, -hd - 0.04); unit.rotation.y = Math.PI; }
        else if (side === 'south') { unit.position.set(off, yCenter, hd + 0.04); }
        else if (side === 'east') { unit.position.set(hw + 0.04, yCenter, off); unit.rotation.y = Math.PI * 0.5; }
        else { unit.position.set(-hw - 0.04, yCenter, off); unit.rotation.y = -Math.PI * 0.5; }
        targetGrp.add(unit);
      }
    };

    // Build Ground Floor 4 walls (door wall fades inside roofGrp; 3 solid walls stay with crisp interior wainscoting)
    const addGroundWall = (side) => {
      const isNS = side === 'north' || side === 'south';
      const span = isNS ? w : d;
      const lx = side === 'west' ? -hw + thick * 0.5 : side === 'east' ? hw - thick * 0.5 : 0;
      const lz = side === 'north' ? -hd + thick * 0.5 : side === 'south' ? hd - thick * 0.5 : 0;
      if (side !== doorSide) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(isNS ? span : thick, gH, isNS ? thick : span), wallMat);
        m.position.set(lx, 0.14 + gH * 0.5, lz);
        m.castShadow = true;
        m.receiveShadow = true;
        grp.add(m);
        const wscThick = 0.08;
        const wsc = new THREE.Mesh(
          new THREE.BoxGeometry(isNS ? span - thick * 2 : wscThick, 1.08, isNS ? wscThick : span - thick * 2),
          wainscotMat
        );
        const wscX = side === 'west' ? lx + thick * 0.5 + wscThick * 0.45 : side === 'east' ? lx - thick * 0.5 - wscThick * 0.45 : lx;
        const wscZ = side === 'north' ? lz + thick * 0.5 + wscThick * 0.45 : side === 'south' ? lz - thick * 0.5 - wscThick * 0.45 : lz;
        wsc.position.set(wscX, 0.68, wscZ);
        grp.add(wsc);
        placeWallWindows(grp, side, span, 2.95, false, false);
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
            const seg = new THREE.Mesh(new THREE.BoxGeometry(sx, gH, sz), fWallMat);
            seg.position.set(mx, 0.14 + gH * 0.5, mz);
            seg.castShadow = true;
            seg.receiveShadow = true;
            roofGrp.add(seg);
            // Flanking tall French windows on ground-floor facade!
            if (segLen >= 3.2) {
              const winUnit = makeFrenchWindowUnit(fShutterMat, false);
              winUnit.traverse((c) => {
                if (!c.isMesh) return;
                if (c.material === winGlassMat) c.material = fWinMat;
                else if (c.material === limestoneTrimMat) c.material = fTrimMat;
                else if (c.material === corniceMat) c.material = fCorniceMat;
              });
              if (side === 'south') winUnit.position.set(mx, 2.85, hd + 0.04);
              else if (side === 'north') { winUnit.position.set(mx, 2.85, -hd - 0.04); winUnit.rotation.y = Math.PI; }
              else if (side === 'east') { winUnit.position.set(hw + 0.04, 2.85, mz); winUnit.rotation.y = Math.PI * 0.5; }
              else { winUnit.position.set(-hw - 0.04, 2.85, mz); winUnit.rotation.y = -Math.PI * 0.5; }
              roofGrp.add(winUnit);
            }
            addCol(cx + mx, cz + mz, sx * 0.5, sz * 0.5);
          }
        }
        // Sculpted Limestone Archway Door Pillars
        for (const dir of [-1, 1]) {
          const pOff = dir * (doorW * 0.5);
          const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.56, doorH + 0.35, 0.78), fTrimMat);
          pillar.position.set(isNS ? pOff : lx, 0.14 + doorH * 0.5, isNS ? lz : pOff);
          if (!isNS) pillar.rotation.y = Math.PI * 0.5;
          pillar.castShadow = true;
          roofGrp.add(pillar);
        }
      }
    };

    addGroundWall('north'); addGroundWall('south'); addGroundWall('east'); addGroundWall('west');

    // Ground-floor corner stone quoins
    for (const [qx, qz] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) {
      const q = new THREE.Mesh(new THREE.BoxGeometry(0.76, gH + 0.16, 0.76), limestoneTrimMat);
      q.position.set(qx, 0.14 + gH * 0.5, qz);
      q.castShadow = true;
      grp.add(q);
    }

    // Warm interior ceiling light
    const intLight = new THREE.PointLight(0xfff4da, 1.5, Math.max(w, d) * 1.6, 1.35);
    intLight.position.set(0, gH - 0.7, 0);
    grp.add(intLight);

    // Header lintel above doorway
    const isDoorNS = doorSide === 'north' || doorSide === 'south';
    const lintelH = gH - doorH;
    const lintel = new THREE.Mesh(
      new THREE.BoxGeometry(isDoorNS ? doorW + 0.8 : thick + 0.14, lintelH, isDoorNS ? thick + 0.14 : doorW + 0.8),
      fWallMat
    );
    lintel.position.set(
      doorSide === 'west' ? -hw + thick * 0.5 : doorSide === 'east' ? hw - thick * 0.5 : 0,
      0.14 + doorH + lintelH * 0.5,
      doorSide === 'north' ? -hd + thick * 0.5 : doorSide === 'south' ? hd - thick * 0.5 : 0
    );
    roofGrp.add(lintel);

    // =========================================================================
    // 2ND STORY EUROPEAN UPPER FACADE + BELT CORNICE + FRENCH BALCONIES (in roofGrp!)
    // =========================================================================
    const beltCornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.85, 0.42, d + 0.85), fCorniceMat);
    beltCornice.position.y = 0.14 + gH + 0.10;
    beltCornice.castShadow = true;
    roofGrp.add(beltCornice);

    const upperBody = new THREE.Mesh(new THREE.BoxGeometry(w, uH, d), fWallMat);
    upperBody.position.y = 0.14 + gH + 0.25 + uH * 0.5;
    upperBody.castShadow = true;
    upperBody.receiveShadow = true;
    roofGrp.add(upperBody);

    // Upper corner quoins
    for (const [qx, qz] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) {
      const uq = new THREE.Mesh(new THREE.BoxGeometry(0.76, uH, 0.76), fTrimMat);
      uq.position.set(qx, 0.14 + gH + 0.25 + uH * 0.5, qz);
      roofGrp.add(uq);
    }

    // Upper-story tall French windows with Juliette balconies & flower boxes on ALL 4 facades!
    const upperWinY = 0.14 + gH + 0.25 + uH * 0.52;
    for (const side of ['north', 'south', 'east', 'west']) {
      placeWallWindows(roofGrp, side, (side === 'north' || side === 'south') ? w : d, upperWinY, true, true);
    }

    // Crown entablature cornice beneath the European Mansard roof
    const crownCornice = new THREE.Mesh(new THREE.BoxGeometry(w + 1.3, 0.48, d + 1.3), fCorniceMat);
    crownCornice.position.y = 0.14 + totalH + 0.34;
    crownCornice.castShadow = true;
    roofGrp.add(crownCornice);

    // Architectural entrance portico (Palais des Nations 2-story Classical Colonnade + Pediment!) OR striped café awning
    if (style === 'palais') {
      // Grand 2-story Neoclassical Colonnade + Classical Triangular Pediment!
      const colH = totalH + 0.1;
      for (const px of [-6.8, -4.4, -2.2, 2.2, 4.4, 6.8]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, colH, 16), fTrimMat);
        col.position.set(px, 0.14 + colH * 0.5, hd + 1.95);
        col.castShadow = true;
        roofGrp.add(col);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.28, 0.92), fCorniceMat);
        cap.position.set(px, 0.14 + colH + 0.05, hd + 1.95);
        roofGrp.add(cap);
      }
      const entab = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.72, 2.6), fCorniceMat);
      entab.position.set(0, 0.14 + colH + 0.46, hd + 1.45);
      roofGrp.add(entab);
      // Classical Triangular Pediment!
      const pedShape = new THREE.Shape();
      pedShape.moveTo(-7.8, 0);
      pedShape.lineTo(7.8, 0);
      pedShape.lineTo(0, 2.85);
      pedShape.closePath();
      const pedGeo = new THREE.ExtrudeGeometry(pedShape, { depth: 2.3, bevelEnabled: false });
      const ped = new THREE.Mesh(pedGeo, fTrimMat);
      ped.position.set(0, 0.14 + colH + 0.80, hd + 0.30);
      ped.castShadow = true;
      roofGrp.add(ped);
    } else if (style === 'cafe' || style === 'mansard') {
      const awnMat = regFade(new THREE.MeshStandardMaterial({ color: roofCol, roughness: 0.74 }));
      const awn = new THREE.Mesh(new THREE.BoxGeometry(isDoorNS ? doorW + 2.0 : 2.1, 0.18, isDoorNS ? 2.1 : doorW + 2.0), awnMat);
      const aOff = isDoorNS ? hd + 1.0 : hw + 1.0;
      if (doorSide === 'south') { awn.position.set(0, doorH + 0.12, aOff); awn.rotation.x = 0.26; }
      else if (doorSide === 'north') { awn.position.set(0, doorH + 0.12, -aOff); awn.rotation.x = -0.26; }
      else if (doorSide === 'east') { awn.position.set(aOff, doorH + 0.12, 0); awn.rotation.z = -0.26; }
      else { awn.position.set(-aOff, doorH + 0.12, 0); awn.rotation.z = 0.26; }
      roofGrp.add(awn);
    }

    // Authentic 2-Tier European Mansard Slate/Terracotta Roof + Arched Dormer Windows!
    const roofRepX = Math.round(w / 2.6);
    const roofRepY = Math.round(d / 2.6);
    const roofTileMat = regFade(new THREE.MeshStandardMaterial({
      map: getRoofTileTex(roofHex, roofRepX, roofRepY),
      bumpMap: getRoofBumpTex(roofRepX, roofRepY),
      bumpScale: 0.16,
      roughness: 0.70,
      metalness: 0.06
    }));
    const mansardH = style === 'palais' ? 2.8 : 2.6;
    const mansardGeo = new THREE.CylinderGeometry(0.68, 1.0, mansardH, 4, 1);
    mansardGeo.rotateY(Math.PI * 0.25);
    const mansardMesh = new THREE.Mesh(mansardGeo, roofTileMat);
    mansardMesh.scale.set((w + 1.15) / Math.SQRT2, 1, (d + 1.15) / Math.SQRT2);
    mansardMesh.position.y = 0.14 + totalH + 0.56 + mansardH * 0.5;
    mansardMesh.castShadow = true;
    roofGrp.add(mansardMesh);

    // Upper European zinc crest ridge & decorative balustrade cap
    const ridgeCap = new THREE.Mesh(
      new THREE.BoxGeometry((w + 1.15) * 0.68, 0.34, (d + 1.15) * 0.68),
      fCorniceMat
    );
    ridgeCap.position.y = 0.14 + totalH + 0.56 + mansardH + 0.12;
    roofGrp.add(ridgeCap);

    // Cute European Dormer Attic Windows projecting out of the Mansard slope!
    const dormerY = 0.14 + totalH + 0.56 + mansardH * 0.45;
    const addDormer = (dx, dz, ry) => {
      const dm = new THREE.Group();
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.48, 1.15), fTrimMat);
      dm.add(box);
      const dw = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.08, 0.12), fWinMat);
      dw.position.z = 0.54;
      dm.add(dw);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.62, 4), roofTileMat);
      cap.rotation.y = Math.PI * 0.25;
      cap.position.y = 1.02;
      dm.add(cap);
      dm.position.set(dx, dormerY, dz);
      dm.rotation.y = ry;
      roofGrp.add(dm);
    };
    if (isDoorNS) {
      const signZ = doorSide === 'south' ? 1 : -1;
      for (const dx of (w >= 24 ? [-8.5, 8.5] : [-4.2, 4.2])) {
        addDormer(dx, signZ * (hd * 0.85), signZ > 0 ? 0 : Math.PI);
      }
    } else {
      const signX = doorSide === 'east' ? 1 : -1;
      for (const dz of [-4.2, 4.2]) {
        addDormer(signX * (hw * 0.85), dz, signX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
      }
    }

    // Special Geneva Roofline Motifs: Clock Tower Cupola on Archives, Stone Chimneys on others!
    if (style === 'clocktower') {
      const towerBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.6, 3.4), fTrimMat);
      towerBase.position.set(0, 0.14 + totalH + mansardH + 2.1, 0);
      roofGrp.add(towerBase);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(2.5, 3.4, 4), roofTileMat);
      spire.rotation.y = Math.PI * 0.25;
      spire.position.set(0, 0.14 + totalH + mansardH + 5.5, 0);
      roofGrp.add(spire);
      const dial = new THREE.Mesh(new THREE.CircleGeometry(0.92, 20), regFade(new THREE.MeshBasicMaterial({ color: 0xfefcf6 })));
      dial.position.set(0, 0.14 + totalH + mansardH + 2.2, 1.72);
      roofGrp.add(dial);
    } else if (style !== 'palais') {
      for (const sx of [-1, 1]) {
        const chim = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.3, 1.1), fTrimMat);
        chim.position.set(sx * hw * 0.48, 0.14 + totalH + mansardH + 1.0, -hd * 0.34);
        roofGrp.add(chim);
      }
    }

    grp.add(roofGrp);
    roofGroups.push({ shop: cfg, grp: roofGrp, mats: fadeMats, alpha: 1.0 });
    return grp;
  }

  // =========================================================================
  // BUILDING 1: 팔레 데 나시옹 · 합작 미술관 (Palais des Nations Museum)
  // =========================================================================
  const museumCfg = SHOPS[0];
  const museumGrp = buildEnterableBuilding(museumCfg, 'marble');
  const texLoader = new THREE.TextureLoader();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x222630, roughness: 0.38, metalness: 0.22 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b83e, metalness: 0.75, roughness: 0.24 });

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
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(slot.w, h), new THREE.MeshBasicMaterial({ map: artTex }));
    artMesh.position.z = 0.115;
    fGrp.add(artMesh);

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
  // Shared Interactive Museum Drawing Canvas (공유 그림판 캔버스)
  const mCanvasGrp = new THREE.Group();
  mCanvasGrp.position.set(8.6, 0.14, 2.2);
  mCanvasGrp.rotation.y = -0.52;
  const standWood = new THREE.MeshStandardMaterial({ map: getWoodTex('dark', 1, 2), roughness: 0.65 });
  for (const sx of [-1.6, 1.6]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.6, 0.16), standWood);
    leg.position.set(sx, 1.8, -0.05);
    leg.rotation.x = -0.08;
    leg.castShadow = true;
    mCanvasGrp.add(leg);
  }
  const backLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.3, 0.16), standWood);
  backLeg.position.set(0, 1.55, -0.95);
  backLeg.rotation.x = 0.42;
  mCanvasGrp.add(backLeg);
  const tray = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 0.46), standWood);
  tray.position.set(0, 1.12, 0.18);
  mCanvasGrp.add(tray);
  const mFrame = new THREE.Mesh(new THREE.BoxGeometry(4.64, 3.48, 0.16), frameMat);
  mFrame.position.set(0, 2.90, 0.0);
  mFrame.castShadow = true;
  mCanvasGrp.add(mFrame);
  const mCanvasPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(4.36, 3.27),
    new THREE.MeshBasicMaterial({ map: doodleTex })
  );
  mCanvasPlane.position.set(0, 2.90, 0.09);
  mCanvasGrp.add(mCanvasPlane);
  museumGrp.add(mCanvasGrp);
  addCol(museumCfg.cx + 8.6, museumCfg.cz + 2.2, 2.0, 1.2);
  interactions.push({
    id: 'museum_doodle',
    kind: 'doodle',
    label: '공유 그림판 그리기 (E)',
    icon: 'doodle',
    x: museumCfg.cx + 7.2,
    z: museumCfg.cz + 3.4,
    r: 3.9
  });

  for (const px of [-12.2, 12.2]) {
    const pp = buildPottedPlant();
    pp.position.set(px, 0.14, 6.0);
    museumGrp.add(pp);
  }

  // =========================================================================
  // BUILDING 2: 제네바 기록관 (Channel Rules & Chronicles Archive)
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
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.92, 3.40), new THREE.MeshBasicMaterial({ map: tex }));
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
  // BUILDING 3: 생피에르 아틀리에 (Costume Props + 16-Country Fitting Mirror!)
  // =========================================================================
  const atelierCfg = SHOPS[2];
  const atelierGrp = buildEnterableBuilding(atelierCfg, 'terrazzo');

  // Grand Atelier Costume & Country Fitting Mirror on West Back Wall (users MUST come here to change country/costume!)
  const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.6, 4.2), goldMat);
  mirrorFrame.position.set(-7.15, 2.25, 0);
  atelierGrp.add(mirrorFrame);
  const mirrorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 3.2),
    new THREE.MeshStandardMaterial({ color: 0xcbe3f5, roughness: 0.10, metalness: 0.65 })
  );
  mirrorGlass.rotation.y = Math.PI * 0.5;
  mirrorGlass.position.set(-7.01, 2.25, 0);
  atelierGrp.add(mirrorGlass);
  interactions.push({
    id: 'atelier_fitting',
    kind: 'atelierFitting',
    label: '국가·코스튬 갈아입기 (E)',
    icon: 'prop',
    x: atelierCfg.cx - 5.2,
    z: atelierCfg.cz,
    r: 3.4
  });

  const displayProps = PROP_LIST.filter(Boolean);
  displayProps.forEach((propId, i) => {
    const col = i < 4 ? 0 : 1;
    const row = i % 4;
    const lx = col === 0 ? -3.4 : 1.4;
    const lz = -5.1 + row * 3.4;

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.94, 18), pedMat);
    ped.position.set(lx, 0.61, lz);
    ped.castShadow = true;
    atelierGrp.add(ped);
    addCol(atelierCfg.cx + lx, atelierCfg.cz + lz, 0.74, 0.74);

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
      r: 2.25
    });
  });

  // =========================================================================
  // BUILDING 4: 레만 작업실 (PC + Live Doodle + MINI-GAME 1: World Flag Quiz!)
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

    const chair = buildGamingChair(i % 2 === 0 ? 0xd52b1e : 0x3b82f6);
    chair.position.set(lx, 0.14, lz + 1.08);
    chair.rotation.y = ry + Math.PI;
    studioGrp.add(chair);

    interactions.push({
      id: `pc_${i}`,
      kind: 'seat',
      label: '작업실 PC 앉기 (E)',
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
  easelGrp.position.set(-1.9, 2.65, -6.25);
  const easelFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.85, 0.18), frameMat);
  easelFrame.castShadow = true;
  easelGrp.add(easelFrame);
  const easelCanvasMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.52, 2.64), new THREE.MeshBasicMaterial({ map: doodleTex }));
  easelCanvasMesh.position.z = 0.10;
  easelGrp.add(easelCanvasMesh);
  studioGrp.add(easelGrp);
  interactions.push({
    id: 'studio_doodle',
    kind: 'doodle',
    label: '손그림 낙서하기 (E)',
    icon: 'doodle',
    x: studioCfg.cx - 1.9,
    z: studioCfg.cz - 4.0,
    r: 3.1
  });

  // MINI-GAME 1: World Flag Quiz Terminal (clean sign-free architectural kiosk + globe)
  const quizStand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.62, 1.35, 16),
    new THREE.MeshStandardMaterial({ color: 0xe6e0d4, roughness: 0.55 })
  );
  quizStand.position.set(2.3, 0.82, -5.85);
  quizStand.castShadow = true;
  studioGrp.add(quizStand);
  const quizGlobe = new THREE.Mesh(
    new THREE.SphereGeometry(0.54, 24, 18),
    new THREE.MeshStandardMaterial({ map: getNationalFlagTex('UN'), roughness: 0.35 })
  );
  quizGlobe.position.set(2.3, 2.02, -5.85);
  quizGlobe.castShadow = true;
  studioGrp.add(quizGlobe);
  interactions.push({
    id: 'minigame_quiz',
    kind: 'flagQuiz',
    label: '세계 국기 퀴즈 미니게임 (E)',
    icon: 'game',
    x: studioCfg.cx + 2.3,
    z: studioCfg.cz - 4.0,
    r: 3.2
  });

  // =========================================================================
  // BUILDING 5: 빅토리아 홀 (Victoria Hall Concert & Show Stage)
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
    label: '무대 축하 이벤트 (E)',
    icon: 'stage',
    x: stageCfg.cx + 1.4,
    z: stageCfg.cz,
    r: 2.8
  });

  for (const [sz, col] of [[-3.8, 0xf472b6], [0, 0xfacc15], [3.8, 0x38bdf8]]) {
    const sl = new THREE.PointLight(col, 0.0, 16, 1.4);
    sl.position.set(1.8, 4.5, sz);
    stageGrp.add(sl);
    discoLights.push(sl);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: col }));
    orb.position.set(1.8, 4.7, sz);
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
  // BUILDING 6: 카페 뒤 부르드푸르 (Cafe + MINI-GAME 2: Flag Memory Card Match!)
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

  // Left table: Classic bistro seating | Right table: MINI-GAME 2 (Memory Card Game Table!)
  const bistroTbl = buildCafeTable();
  bistroTbl.position.set(-4.2, 0.14, -1.8);
  cafeGrp.add(bistroTbl);
  addCol(cafeCfg.cx - 4.2, cafeCfg.cz - 1.8, 0.7, 0.7);
  for (const [dx, yaw] of [[-1.1, Math.PI * 0.5], [1.1, -Math.PI * 0.5]]) {
    const ch = buildCafeChair();
    ch.position.set(-4.2 + dx, 0.14, -1.8);
    ch.rotation.y = yaw;
    cafeGrp.add(ch);
    interactions.push({
      id: `cafe_seat_${dx}`,
      kind: 'seat',
      label: '카페 앉기 (E)',
      icon: 'seat',
      x: cafeCfg.cx - 4.2 + dx,
      z: cafeCfg.cz - 1.8,
      r: 2.0,
      seatY: 0.60,
      yaw
    });
  }

  // Right table: Flag Memory Card Match Mini-Game!
  const gameTbl = buildCafeTable();
  gameTbl.position.set(4.2, 0.14, -1.8);
  gameTbl.scale.set(1.25, 1.0, 1.25);
  cafeGrp.add(gameTbl);
  const cardBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.04, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x2a6a4a, roughness: 0.6 })
  );
  cardBoard.position.set(4.2, 0.96, -1.8);
  cafeGrp.add(cardBoard);
  addCol(cafeCfg.cx + 4.2, cafeCfg.cz - 1.8, 0.85, 0.85);
  interactions.push({
    id: 'minigame_memory',
    kind: 'memoryGame',
    label: '국기 카드 짝맞추기 (E)',
    icon: 'game',
    x: cafeCfg.cx + 4.2,
    z: cafeCfg.cz - 1.8,
    r: 2.8
  });

  // =========================================================================
  // BUILDING 7: 제네바 차고 (Garage + MINI-GAME 3: Lakeside Time-Attack Race!)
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
    new THREE.BoxGeometry(2.2, 0.95, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.4 })
  );
  consoleScreen.position.set(-2.8, 1.80, 4.6);
  garageGrp.add(consoleScreen);
  const consoleGlow = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.68, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.55, roughness: 0.2 })
  );
  consoleGlow.position.set(-2.8, 1.80, 4.50);
  garageGrp.add(consoleGlow);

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

  // MINI-GAME 3: Geneva Checkpoint Time-Attack Start Arch (clean checkered racing gantry, ZERO text sign!)
  const raceStartGrp = new THREE.Group();
  raceStartGrp.position.set(36.0, ROAD_Y, 26.0);
  const archPostMat = new THREE.MeshStandardMaterial({ color: 0xd52b1e, roughness: 0.42 });
  for (const sz of [-3.6, 3.6]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.6, 12), archPostMat);
    post.position.set(0, 2.3, sz);
    post.castShadow = true;
    raceStartGrp.add(post);
  }
  const archWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  for (let ci = 0; ci < 8; ci++) {
    const tile = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.64, 0.94),
      ci % 2 === 0 ? archPostMat : archWhiteMat
    );
    tile.position.set(0, 4.42, -3.29 + ci * 0.94);
    tile.castShadow = true;
    raceStartGrp.add(tile);
  }
  scene.add(raceStartGrp);
  interactions.push({
    id: 'minigame_race',
    kind: 'raceStart',
    label: '타임어택 레이스 시작 (E)',
    icon: 'race',
    x: 36.0,
    z: 26.0,
    r: 4.6
  });

  // =========================================================================
  // BUILDING 8: 폴치마인드 홀 (PolchMind Studio Hall — Single Grand Stage + Polandball Mascot!)
  // =========================================================================
  const pmCfg = SHOPS[7];
  const pmGrp = buildEnterableBuilding(pmCfg, 'marble');

  // Cozy crimson-and-ivory studio carpet in the center of PolchMind Hall
  const pmRug = new THREE.Mesh(
    new THREE.PlaneGeometry(9.4, 6.2),
    new THREE.MeshStandardMaterial({ color: 0xb8372e, roughness: 0.92 })
  );
  pmRug.rotation.x = -Math.PI * 0.5;
  pmRug.position.set(0, 0.16, 0.4);
  pmRug.receiveShadow = true;
  pmGrp.add(pmRug);
  const pmRugInner = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 5.3),
    new THREE.MeshStandardMaterial({ color: 0xf6efe3, roughness: 0.90 })
  );
  pmRugInner.rotation.x = -Math.PI * 0.5;
  pmRugInner.position.set(0, 0.165, 0.4);
  pmGrp.add(pmRugInner);

  // Giant live PolchMind projection screen on the South back wall
  const pmScreenCanvas = document.createElement('canvas');
  pmScreenCanvas.width = 560;
  pmScreenCanvas.height = 380;
  const pmSCtx = pmScreenCanvas.getContext('2d');
  const drawPmIdleScreen = () => {
    pmSCtx.fillStyle = '#faf7f0';
    pmSCtx.fillRect(0, 0, 560, 380);
    pmSCtx.fillStyle = '#d52b1e';
    pmSCtx.fillRect(0, 0, 560, 14);
    pmSCtx.fillStyle = '#1e2430';
    pmSCtx.font = '800 46px "Noto Sans KR", sans-serif';
    pmSCtx.textAlign = 'center';
    pmSCtx.textBaseline = 'middle';
    pmSCtx.fillText('폴치마인드', 280, 162);
    pmSCtx.fillStyle = '#64748b';
    pmSCtx.font = '700 24px "Noto Sans KR", sans-serif';
    pmSCtx.fillText('현대 · 역사적 국가 그림 퀴즈 (E)', 280, 224);
  };
  drawPmIdleScreen();
  const pmScreenTex = new THREE.CanvasTexture(pmScreenCanvas);
  pmScreenTex.colorSpace = THREE.SRGBColorSpace;

  const pmWallFrame = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.6, 0.22), frameMat);
  pmWallFrame.position.set(0, 2.85, 5.25);
  pmWallFrame.castShadow = true;
  pmGrp.add(pmWallFrame);
  const pmWallScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 4.3),
    new THREE.MeshBasicMaterial({ map: pmScreenTex })
  );
  pmWallScreen.rotation.y = Math.PI;
  pmWallScreen.position.set(0, 2.85, 5.12);
  pmGrp.add(pmWallScreen);

  // Framed hand-drawn Polandball Mascot Posters on East & West gallery walls!
  const mascotTex = texLoader.load('/art/polandball_mascot.webp');
  mascotTex.colorSpace = THREE.SRGBColorSpace;
  for (const [mx, ry] of [[-7.08, Math.PI * 0.5], [7.08, -Math.PI * 0.5]]) {
    const mf = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.5, 2.5), frameMat);
    mf.position.set(mx, 2.8, -1.2);
    pmGrp.add(mf);
    const mp = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 2.2),
      new THREE.MeshBasicMaterial({ map: mascotTex, transparent: true })
    );
    mp.rotation.y = ry;
    mp.position.set(mx + (mx < 0 ? 0.09 : -0.09), 2.8, -1.2);
    pmGrp.add(mp);
  }

  // Single Grand Central PolchMind Studio Table (unified 1-room game!)
  const pmMainTbl = buildCafeTable();
  pmMainTbl.position.set(0, 0.14, 0.5);
  pmMainTbl.scale.set(1.65, 1.0, 1.45);
  pmGrp.add(pmMainTbl);
  const pmRim = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.05, 1.25),
    new THREE.MeshStandardMaterial({ color: 0xd52b1e, roughness: 0.35 })
  );
  pmRim.position.set(0, 0.94, 0.5);
  pmGrp.add(pmRim);
  const pmPad = new THREE.Mesh(
    new THREE.BoxGeometry(1.60, 0.06, 1.12),
    new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.4 })
  );
  pmPad.position.set(0, 0.98, 0.5);
  pmGrp.add(pmPad);
  addCol(pmCfg.cx, pmCfg.cz + 0.5, 1.2, 1.0);
  interactions.push({
    id: 'polchmind_main',
    kind: 'catchmind',
    label: '폴치마인드 참여·관전 (E)',
    icon: 'catchmind',
    x: pmCfg.cx,
    z: pmCfg.cz + 0.5,
    r: 3.4
  });

  // Spectator lounge sofas facing the giant live screen
  for (const [sx, ry] of [[-5.2, Math.PI * 0.32], [5.2, -Math.PI * 0.32]]) {
    const sofa = buildLoungeSofa(0x3a4a63);
    sofa.position.set(sx, 0.14, 1.4);
    sofa.rotation.y = ry;
    pmGrp.add(sofa);
    addCol(pmCfg.cx + sx, pmCfg.cz + 1.4, 0.95, 1.15);
  }
  for (const px of [-5.8, 5.8]) {
    const pp = buildPottedPlant();
    pp.position.set(px, 0.14, -4.4);
    pmGrp.add(pp);
  }

  // --- Unified Stylized Town Trees ---
  TREE_COORDS.forEach((t, i) => {
    const tree = buildStylizedTree('oak', i * 1.7, true);
    tree.scale.setScalar(0.92 + (i % 3) * 0.14);
    tree.position.set(t.x, getGroundY(t.x, t.z), t.z);
    tree.rotation.y = i * 1.15;
    scene.add(tree);
    addCol(t.x, t.z, 0.65, 0.65);
  });

  // --- 360° Continuous Sculpted Alpine Mountain Panorama (Swiss Alps & Mont Blanc — ZERO spiky Roblox cones!) ---
  const mtnRockTex = getMountainRockTex(22, 2);
  const buildAlpineRidgeRing = (radius, baseH, peakAmp, segsA, segsH, seed, tintSnow, tintRock, tintFoot) => {
    const geo = new THREE.BufferGeometry();
    const verts = [];
    const uvs = [];
    const cols = [];
    const indices = [];
    const cFoot = new THREE.Color(tintFoot);
    const cRock = new THREE.Color(tintRock);
    const cSnow = new THREE.Color(tintSnow);
    const tmp = new THREE.Color();

    for (let ia = 0; ia <= segsA; ia++) {
      const u = ia / segsA;
      const a = u * Math.PI * 2;
      // Smooth multi-octave Alpine ridge skyline silhouette
      const ridgeH =
        baseH +
        Math.sin(a * 4 + seed) * peakAmp * 0.42 +
        Math.cos(a * 7 + seed * 1.7) * peakAmp * 0.28 +
        Math.sin(a * 13 + seed * 2.3) * peakAmp * 0.16 +
        Math.cos(a * 21 + seed * 0.9) * peakAmp * 0.08 +
        Math.abs(Math.sin(a * 3 + seed * 0.6)) * peakAmp * 0.22;

      for (let ih = 0; ih <= segsH; ih++) {
        const v = ih / segsH;
        // Natural foothill base rising outward to distant Alpine peaks
        const slopeR = radius + v * 30.0 + Math.sin(a * 9 + v * 4 + seed) * (1 - v * 0.4) * 4.5;
        const y = -2.0 + Math.pow(v, 1.15) * ridgeH;
        verts.push(Math.cos(a) * slopeR, y, Math.sin(a) * slopeR);
        uvs.push(u, v);

        const snowLine = 0.64 + Math.sin(a * 11 + seed) * 0.07;
        if (v < 0.30) tmp.copy(cFoot).lerp(cRock, v / 0.30);
        else if (v < snowLine) tmp.copy(cRock).lerp(cSnow, Math.max(0, (v - (snowLine - 0.16)) / 0.16) * 0.35);
        else tmp.copy(cRock).lerp(cSnow, Math.min(1, (v - snowLine) / 0.14));
        cols.push(tmp.r, tmp.g, tmp.b);
      }
    }

    const rowLen = segsH + 1;
    for (let ia = 0; ia < segsA; ia++) {
      for (let ih = 0; ih < segsH; ih++) {
        const a = ia * rowLen + ih;
        const b = (ia + 1) * rowLen + ih;
        const c = (ia + 1) * rowLen + (ih + 1);
        const d = ia * rowLen + (ih + 1);
        indices.push(a, d, b, b, d, c);
      }
    }

    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      map: mtnRockTex,
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.0,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
  };

  // Near verdant Alpine foothills + distant majestic snow-capped Mont Blanc peaks
  buildAlpineRidgeRing(116, 26, 18, 96, 8, 1.4, 0xf2f7fc, 0x627c6e, 0x4f8446);
  buildAlpineRidgeRing(156, 56, 36, 112, 10, 4.1, 0xf9fcff, 0x7c90a8, 0x5c7c6a);

  // Stylized Alpine Evergreen Forest grounded cleanly on valley perimeter
  for (let i = 0; i < 38; i++) {
    const a = (i / 38) * Math.PI * 2;
    const r = 86.0 + ((i % 3) * 2.4);
    const px = Math.cos(a) * r;
    const pz = Math.sin(a) * r;
    if (pz > STREAM_Z0 - 2.8 && pz < STREAM_Z1 + 2.8) continue;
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

  let lastClockSec = -1;
  function update(dt, playerPos, elapsed, jukeboxPlaying = false) {
    // Shimmering animated Lake Geneva water flow
    lakeWaterTex.offset.x = (elapsed * 0.035) % 1;
    lakeWaterTex.offset.y = Math.sin(elapsed * 0.4) * 0.04;

    // 1) Cutaway 2nd-story & roof smoothly when inside ANY building (skip unchanged roofs)
    for (const rg of roofGroups) {
      const sh = rg.shop;
      const inside =
        playerPos.x > sh.x0 + 0.1 && playerPos.x < sh.x1 - 0.1 &&
        playerPos.z > sh.z0 + 0.1 && playerPos.z < sh.z1 - 0.1;
      const target = inside ? 0.0 : 1.0;
      if (rg.alpha === target) continue;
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

    // 3) Plaza fountain droplets
    for (const j of fountainJets) {
      const t = (elapsed * 0.85 + j.phase) % 1;
      const rad = 0.25 + t * 2.25;
      const y = 2.6 + Math.sin(t * Math.PI) * 1.45 - t * 1.85;
      j.mesh.position.set(Math.cos(j.angle) * rad, Math.max(0.62, y), Math.sin(j.angle) * rad);
    }

    // 4) Iconic Geneva Jet d'Eau rising water plume spray
    for (const d of jetEauDrops) {
      const t = (elapsed * 0.65 + d.phase) % 1;
      const spread = 0.45 + t * 2.6;
      const y = t < 0.55 ? (t / 0.55) * 23.0 : 23.0 - ((t - 0.55) / 0.45) * 20.5;
      d.mesh.position.set(Math.cos(d.ang + elapsed * 0.4) * spread, Math.max(0.4, y), Math.sin(d.ang + elapsed * 0.4) * spread);
    }

    // 5) Real-time Flower Clock hands (update 1x/sec instead of allocating Date every frame)
    const clockSec = Math.floor(elapsed);
    if (clockHourHand && clockMinHand && clockSec !== lastClockSec) {
      lastClockSec = clockSec;
      const now = new Date();
      const mins = now.getMinutes() + now.getSeconds() / 60;
      const hrs = (now.getHours() % 12) + mins / 60;
      clockMinHand.rotation.y = -(mins / 60) * Math.PI * 2;
      clockHourHand.rotation.y = -(hrs / 12) * Math.PI * 2;
    }

    // 6) Waving Geneva & World flags
    for (const f of flags) {
      const pos = f.mesh.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const factor = Math.max(0, (x + f.fw * 0.5) / f.fw);
        pos.setZ(i, Math.sin(elapsed * 3.4 + x * 2.0 + f.phase) * 0.16 * factor);
      }
      pos.needsUpdate = true;
    }

    // 7) Drifting clouds
    for (const c of clouds) {
      c.mesh.position.x += c.speed * dt;
      if (c.mesh.position.x > 150) c.mesh.position.x = -150;
    }

    // 7b) Spin Gazebo Capital Quiz crystal & gently sway Hot-Air Balloon
    capOrb.rotation.y = elapsed * 1.4;
    capOrb.position.y = PATH_Y + 1.65 + Math.sin(elapsed * 2.4) * 0.12;
    balloonGrp.rotation.y = Math.sin(elapsed * 0.35) * 0.18;

    // 8) Stage disco spotlights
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
      if (sy > 12.5) continue;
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
    JET_EAU_POS: { x: 16.0, z: 59.0 },
    TRAMPOLINE_POS,
    BALLOON_POS,
    balloonGrp,
    balloonFlame,
    balloonLight,
    TELESCOPE_POS,
    updateSoccerScoreboard,
    pmScreenCanvas,
    pmScreenTex,
    isInWater(x, z) {
      if (z <= STREAM_Z0 + 0.35 || z >= STREAM_Z1 - 0.35) return false;
      if (Math.abs(x) < 4.5 || Math.abs(x + 32.0) < 4.5 || Math.abs(x - 32.0) < 4.5) return false;
      return true;
    },
    doodleCanvas,
    doodleTex,
    drawDefaultDoodle,
    applyDoodleOp,
    replayDoodleOps,
    plazaPaintCanvas,
    plazaPaintTex,
    plazaPaintMesh,
    isOnPlaza,
    applyPlazaOp,
    replayPlazaOps,
    getGroundY,
    bridgeHeight,
    clampCameraPos,
    resolveMove(x, z, r = 0.85, allowWater = false) {
      let rx = x;
      let rz = z;
      for (let pass = 0; pass < 2; pass++) {
        for (const c of colliders) {
          if (allowWater && c.waterBank) continue;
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
