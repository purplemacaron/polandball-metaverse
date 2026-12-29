import './style.css';
import * as THREE from 'three';
import { buildWorld, PLAZA_Y } from './world.js';
import { createCountryball, EXPR_LIST, COUNTRY_LIST, COUNTRY_NAMES, NPC_HIT_LINES } from './polandball.js';
import { EXTRA_CODES } from './worldFlags.js';
import { getNationalFlagTex } from './textures.js';
import { createVehicles } from './vehicles.js';
import { createActivities } from './activities.js';
import { loadLocalProfile, saveLocalProfile, createNetwork } from './network.js';
import { createMinimap } from './minimap.js';
import { createUI } from './ui.js';

function showWebGLFail(msg) {
  const el = document.getElementById('webgl-fail');
  const txt = document.getElementById('webgl-fail-msg');
  if (el) {
    el.classList.remove('hidden');
    el.style.display = 'flex';
  }
  if (txt) txt.textContent = msg || 'WebGL unavailable';
}

function createRenderer(canvas) {
  try {
    return new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false });
  } catch {
    try {
      return new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'default' });
    } catch (err) {
      showWebGLFail(err?.message || 'WebGL initialization failed');
      return null;
    }
  }
}

function buildSkyEnvironment(renderer) {
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    const envGeo = new THREE.SphereGeometry(20, 24, 14);
    const envMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: `
        varying vec3 vD;
        void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        varying vec3 vD;
        void main() {
          float h = clamp(vD.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 ground = vec3(0.46, 0.52, 0.42);
          vec3 horizon = vec3(0.96, 0.92, 0.85);
          vec3 zenith = vec3(0.32, 0.62, 0.92);
          vec3 col = mix(ground, horizon, smoothstep(0.30, 0.52, h));
          col = mix(col, zenith, smoothstep(0.52, 0.96, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    envScene.add(new THREE.Mesh(envGeo, envMat));
    const rt = pmrem.fromScene(envScene, 0.04);
    envGeo.dispose(); envMat.dispose(); pmrem.dispose();
    return rt.texture;
  } catch {
    return null;
  }
}

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function boot() {
  const canvas = document.getElementById('world');
  const renderer = createRenderer(canvas);
  if (!renderer) return;

  const isMobile =
    (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches) ||
    navigator.maxTouchPoints > 0;
  if (isMobile) document.body.classList.add('touch-mode');
  window.addEventListener('touchstart', () => document.body.classList.add('touch-mode'), { once: true, passive: true });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8bc4ef);
  scene.fog = new THREE.Fog(0xdcebf8, 120, 290);

  const envTex = buildSkyEnvironment(renderer);
  if (envTex) {
    scene.environment = envTex;
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.54;
  }

  const camera = new THREE.PerspectiveCamera(54, window.innerWidth / Math.max(1, window.innerHeight), 0.25, 560);

  // Warm golden-afternoon Alpine-Geneva sunlit lighting
  const hemi = new THREE.HemisphereLight(0xf8fcff, 0x7c8f5e, 0.92);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff1d4, 1.76);
  sun.position.set(82, 92, 74);
  sun.castShadow = true;
  const shadowRes = isMobile ? 1024 : 1536;
  sun.shadow.mapSize.set(shadowRes, shadowRes);
  sun.shadow.camera.near = 15;
  sun.shadow.camera.far = 320;
  sun.shadow.camera.left = -92;
  sun.shadow.camera.right = 92;
  sun.shadow.camera.top = 92;
  sun.shadow.camera.bottom = -92;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xc2e2fc, 0.40);
  fill.position.set(-72, 46, -64);
  scene.add(fill);

  // Wait briefly for crisp Korean webfont before painting 3D European architectural plaques
  if (document.fonts && document.fonts.ready) {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]);
  }

  const worldData = buildWorld(scene);
  const vehicles = createVehicles(scene);
  let network = null;
  const activities = createActivities(scene, worldData, {
    onBallSync: (ballState) => {
      network?.emitWorldOp({ type: 'ball', ...ballState });
    },
    onScoreSync: (scoreState) => {
      network?.emitWorldOp({ type: 'score', ...scoreState });
    }
  });

  // Local player avatar
  const profile = loadLocalProfile();
  const playerBall = createCountryball(profile.country, 'Happy', profile.prop || '');
  const playerScale = 0.94;
  playerBall.root.scale.setScalar(playerScale);
  scene.add(playerBall.root);

  const player = {
    id: profile.id,
    x: 0,
    y: PLAZA_Y,
    z: 11.5,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw: 0,
    scale: playerScale,
    expr: 'Happy',
    prop: profile.prop || '',
    activity: '',
    riding: null,
    grounded: true,
    jumpsLeft: 2,
    inWater: false,
    danceTimer: 0,
    geyserCd: 0,
    trampCd: 0,
    balloonRide: false,
    balloonAlt: 14.0,
    telescopeView: false,
    splashCd: 0,
    hopPhase: 0,
    squash: 0,
    lean: 0,
    blinkT: 0,
    nextBlink: 2.8,
    bubbleText: '',
    bubbleTimer: 0,
    punchT: 0
  };
  playerBall.root.position.set(player.x, player.y, player.z);
  playerBall.root.rotation.y = player.yaw;

  // 48 International Geneva Delegates — Pure country names, interactive E-key dialogue, punchable!
  const npcDefaultProps = {
    GB: 'tophat_monocle',
    US: 'sunglasses',
    FR: 'beret'
  };
  const npcExprs = ['Happy', 'Joy', 'Neutral', 'Wink'];
  const wps = worldData.CITY_WAYPOINTS;
  const allWpIds = shuffleArray(wps.map((_, idx) => idx));
  const chosenSpawnWps = [];
  // 16 core delegates + 32 random extra world delegates every session (48 NPCs total)
  const NPC_EXTRA_COUNT = 32;
  const npcCountryList = [...COUNTRY_LIST, ...shuffleArray(EXTRA_CODES).slice(0, NPC_EXTRA_COUNT)];
  for (const idx of allWpIds) {
    if (chosenSpawnWps.length >= npcCountryList.length) break;
    const cand = wps[idx];
    const tooClose = chosenSpawnWps.some((prevIdx) => Math.hypot(wps[prevIdx].x - cand.x, wps[prevIdx].z - cand.z) < 9.5);
    if (!tooClose) chosenSpawnWps.push(idx);
  }
  for (const idx of allWpIds) {
    if (chosenSpawnWps.length >= npcCountryList.length) break;
    if (!chosenSpawnWps.includes(idx)) chosenSpawnWps.push(idx);
  }

  const npcs = npcCountryList.map((country, i) => {
    const startIdx = chosenSpawnWps[i % chosenSpawnWps.length];
    const startNode = wps[startIdx];
    const sx = startNode.x;
    const sz = startNode.z;
    const expr = npcExprs[i % npcExprs.length];
    const ball = createCountryball(country, expr, npcDefaultProps[country] || '');
    const sc = 0.85 + (i % 3) * 0.035;
    ball.root.scale.setScalar(sc);
    const gy = worldData.getGroundY(sx, sz);
    ball.root.position.set(sx, gy, sz);
    scene.add(ball.root);
    return {
      country,
      name: COUNTRY_NAMES[country] || country,
      expr,
      x: sx,
      y: gy,
      z: sz,
      yaw: Math.random() * Math.PI * 2,
      curWp: startIdx,
      prevWp: -1,
      stuckTime: 0,
      wait: 0.4 + Math.random() * 2.0,
      talkFreeze: 0,
      dlgIdx: 0,
      hopPhase: Math.random() * Math.PI * 2,
      blinkT: 0,
      nextBlink: 2.0 + Math.random() * 4.0,
      speed: 2.0 + Math.random() * 0.85,
      hitStun: 0, kbx: 0, kbz: 0, air: 0, airV: 0, spin: 0, spinA: 0,
      hitCount: 0, bubbleText: '', bubbleTimer: 0,
      ball
    };
  });

  // Remote real players (Trystero WebRTC P2P + BroadcastChannel + Vercel /api/presence)
  const remoteBalls = new Map();
  let ui = null;

  function triggerRemoteWorldEvent(ev) {
    if (!ev || !ev.kind) return;
    const pos = { x: Number(ev.x) || 0, y: Number(ev.y) || 0, z: Number(ev.z) || 0 };
    if (ev.kind === 'fireworks') activities.launchFireworks(pos);
    else if (ev.kind === 'fountain') activities.tossFountainSparkle();
    else if (ev.kind === 'trophy') activities.celebrateTrophy(pos);
    else if (ev.kind === 'stage') activities.celebrateStage(pos);
    else if (ev.kind === 'flowerClock') activities.chimeFlowerClock(pos);
    else if (ev.kind === 'npcHit') {
      activities.spawnParticle(pos.x, pos.y + 1.1, pos.z, 'sparkle', 8, 2.0);
      activities.spawnParticle(pos.x, pos.y + 0.5, pos.z, 'dust', 4, 1.3);
    }
  }

  network = createNetwork({
    profile,
    onChatMessage: (msg) => {
      ui?.addChatMessage(msg.country, msg.nick, msg.text);
      const r = network.remotePlayers.get(msg.id);
      if (r) {
        r.bubbleText = msg.text;
        r.bubbleTimer = 6.5;
      }
    },
    onRemoteUpdate: (remoteMap) => {
      for (const [id, r] of remoteMap.entries()) {
        if (!remoteBalls.has(id)) {
          const b = createCountryball(r.country, r.expr, r.prop || '');
          b.root.scale.setScalar(0.94);
          b.root.position.set(r.x, r.y, r.z);
          scene.add(b.root);
          remoteBalls.set(id, b);
        }
      }
      for (const [id, b] of remoteBalls.entries()) {
        if (!remoteMap.has(id)) {
          scene.remove(b.root);
          remoteBalls.delete(id);
        }
      }
      ui?.setPeerCount(1 + remoteMap.size, network?.getStatusMode?.());
    },
    onStatusChange: ({ peerCount, mode }) => {
      ui?.setPeerCount(peerCount, mode);
    },
    onWorldOp: (op) => {
      if (!op) return;
      if (op.type === 'doodle') {
        worldData.applyDoodleOp(op);
        ui?.refreshDoodleModalIfOpen?.();
      } else if (op.type === 'plaza') {
        worldData.applyPlazaOp(op);
        if (op.t === 'water') activities.emitWaterFx(op.x1, op.z1);
        else if (op.t === 'paint') activities.emitPaintFx(op.x1, op.z1, op.col);
      } else if (op.type === 'vehicle') {
        vehicles.applyRemoteVehicle(op, player.riding);
      } else if (op.type === 'ball') {
        activities.applyRemoteBall(op);
      } else if (op.type === 'score') {
        activities.applyRemoteScore(op);
      } else if (op.type === 'cm') {
        ui?.applyRemoteCatchmindOp?.(op);
      } else if (op.type === 'jukebox') {
        activities.setJukeboxPlaying(Boolean(op.playing));
      } else if (op.type === 'event') {
        triggerRemoteWorldEvent(op);
      }
    },
    onWorldSnapshot: (snap) => {
      if (!snap) return;
      if (Array.isArray(snap.doodleOps) && snap.doodleOps.length > 0) {
        worldData.replayDoodleOps(snap.doodleOps);
        ui?.refreshDoodleModalIfOpen?.();
      }
      if (Array.isArray(snap.plazaOps) && snap.plazaOps.length > 0) {
        worldData.replayPlazaOps(snap.plazaOps);
      }
      if (snap.vehicles && typeof snap.vehicles === 'object') {
        for (const vState of Object.values(snap.vehicles)) {
          vehicles.applyRemoteVehicle(vState, player.riding);
        }
      }
      if (snap.ball) activities.applyRemoteBall(snap.ball);
      if (snap.score) activities.applyRemoteScore(snap.score);
      if (snap.catchmind) ui?.applyRemoteCatchmindSnapshot?.(snap.catchmind);
      if (snap.jukebox && typeof snap.jukebox.playing === 'boolean') {
        activities.setJukeboxPlaying(snap.jukebox.playing);
      }
    }
  });

  // Hydrate cached museum canvas & plaza paint immediately on boot
  const initWorld = network.getInitialWorldOps();
  if (initWorld.doodleOps.length > 0) worldData.replayDoodleOps(initWorld.doodleOps);
  if (initWorld.plazaOps.length > 0) worldData.replayPlazaOps(initWorld.plazaOps);

  // Camera state
  let camYaw = 0.08;
  let camPitch = 0.22;
  let camDist = 11.6;
  let targetCamDist = 11.6;
  let overviewMode = false;
  const camTarget = new THREE.Vector3(player.x, player.y + 2.0, player.z);
  const camPos = new THREE.Vector3(1.2, 5.2, 20.2);
  const _camTargetDest = new THREE.Vector3();
  const _camDesired = new THREE.Vector3();
  const _teleEye = new THREE.Vector3();
  const _teleLook = new THREE.Vector3();
  let lastMinimapMs = 0;
  let lastModalRenderMs = 0;

  function findNearbyAction() {
    if (player.telescopeView) return { kind: 'exitTelescope', icon: 'exit', label: '망원경 닫기 (E)' };
    if (player.balloonRide) return { kind: 'exitBalloon', icon: 'exit', label: '열기구 내리기 (E)' };
    if (player.riding) return { kind: 'exitVehicle', icon: 'exit', label: '내리기 (E)' };
    if (activities.getState().sittingSpot) return { kind: 'standUp', icon: 'exit', label: '일어나기 (E)' };
    if (activities.getState().pianoOpen) return { kind: 'closePiano', icon: 'exit', label: '피아노 닫기 (E)' };

    let bestInt = null;
    let bestIntD = Infinity;
    for (const it of worldData.interactions) {
      const ix = it.kind === 'balloon' && worldData.balloonGrp ? worldData.balloonGrp.position.x : it.x;
      const iz = it.kind === 'balloon' && worldData.balloonGrp ? worldData.balloonGrp.position.z : it.z;
      const d = Math.hypot(player.x - ix, player.z - iz);
      if (d < it.r && d < bestIntD) {
        bestInt = it;
        bestIntD = d;
      }
    }
    if (bestInt) return bestInt;

    // Interactive International Delegates (Pure Country Names!)
    let bestNpc = null;
    let bestNpcD = Infinity;
    for (const n of npcs) {
      const d = Math.hypot(player.x - n.x, player.z - n.z);
      if (d < 3.4 && d < bestNpcD) {
        bestNpc = n;
        bestNpcD = d;
      }
    }
    if (bestNpc) {
      return {
        kind: 'npcTalk',
        icon: 'talk',
        npc: bestNpc,
        label: `${COUNTRY_NAMES[bestNpc.country]}와 대화 (E)`
      };
    }

    let bestCar = null;
    let bestCarD = Infinity;
    for (const v of vehicles.list) {
      const range = v.type === 'bus' ? 5.2 : 4.2;
      const d = Math.hypot(player.x - v.x, player.z - v.z);
      if (d < range && d < bestCarD) { bestCar = v; bestCarD = d; }
    }
    if (bestCar) return { kind: 'board', icon: 'car', label: '탑승하기 (E)', vehicle: bestCar };
    return null;
  }

  function applyProp(nextProp) {
    profile.prop = nextProp || '';
    player.prop = profile.prop;
    playerBall.setProp(profile.prop);
    saveLocalProfile(profile.nick, profile.country, profile.prop);
    ui?.setPropUI(profile.prop);
  }

  function triggerAction() {
    if (ui.isDialogueOpen()) {
      ui.advanceNpcDialogue();
      return;
    }
    if (ui.isModalOpen()) {
      ui.closeModals();
      return;
    }
    const act = findNearbyAction();
    if (!act) return;
    if (act.kind === 'exitVehicle') {
      const v = player.riding;
      player.riding = null;
    player.balloonRide = false;
    player.telescopeView = false;
      const sideX = Math.cos(v.yaw) * (v.colR + 1.45);
      const sideZ = -Math.sin(v.yaw) * (v.colR + 1.45);
      const [rx, rz] = worldData.resolveMove(v.x + sideX, v.z + sideZ, 0.88);
      player.x = rx; player.z = rz;
      player.y = worldData.getGroundY(rx, rz);
      player.vy = 0;
      player.activity = '';
      activities.spawnParticle(player.x, player.y + 0.5, player.z, 'dust', 3, 1.0);
      network.emitWorldOp({
        type: 'vehicle', vid: v.id,
        x: Number(v.x.toFixed(2)), y: Number(v.y.toFixed(2)), z: Number(v.z.toFixed(2)),
        yaw: Number(v.yaw.toFixed(2)), speed: 0, driverId: ''
      });
    } else if (act.kind === 'standUp') {
      activities.standUp();
      activities.setPianoOpen(false);
      player.y = worldData.getGroundY(player.x, player.z);
      player.activity = '';
    } else if (act.kind === 'closePiano') {
      activities.setPianoOpen(false);
      player.activity = '';
    } else if (act.kind === 'npcTalk') {
      ui.openNpcDialogue(act.npc);
      activities.spawnParticle(act.npc.x, act.npc.y + 1.7, act.npc.z, 'sparkle', 4, 1.3);
    } else if (act.kind === 'atelierFitting') {
      ui.openAtelierModal();
    } else if (act.kind === 'exitTelescope') {
      player.telescopeView = false;
      player.activity = '';
    } else if (act.kind === 'telescope') {
      activities.standUp();
      activities.setPianoOpen(false);
      player.telescopeView = true;
      player.activity = 'telescope';
      activities.playTone(659.25, 0.12, 'sine', 0.08);
    } else if (act.kind === 'resetSoccerScore') {
      activities.resetSoccerScore();
    } else if (act.kind === 'trampoline') {
      player.vy = 22.0;
      player.grounded = false;
      player.jumpsLeft = 1;
      player.trampCd = 0.7;
      player.squash = -0.32;
      activities.spawnParticle(worldData.TRAMPOLINE_POS.x, 1.0, worldData.TRAMPOLINE_POS.z, 'sparkle', 12, 2.2);
      activities.playTone(330, 0.14, 'triangle', 0.10);
      setTimeout(() => activities.playTone(660, 0.20, 'triangle', 0.10), 60);
    } else if (act.kind === 'exitBalloon') {
      player.balloonRide = false;
      player.activity = '';
      const bx = worldData.balloonGrp ? worldData.balloonGrp.position.x : worldData.BALLOON_POS.x;
      const bz = worldData.balloonGrp ? worldData.balloonGrp.position.z : worldData.BALLOON_POS.z;
      const [rx, rz] = worldData.resolveMove(bx - 2.6, bz, 0.9, true);
      player.x = rx;
      player.z = rz;
      player.y = worldData.getGroundY(rx, rz);
      player.vy = 0;
      player.grounded = true;
    } else if (act.kind === 'balloon') {
      activities.standUp();
      activities.setPianoOpen(false);
      player.riding = null;
      player.telescopeView = false;
      player.balloonRide = true;
      player.balloonAlt = Math.max(13.5, (worldData.balloonGrp?.position.y || 0.06) + 12.0);
      player.activity = 'balloon';
      activities.playTone(523.25, 0.16, 'sine', 0.09);
      setTimeout(() => activities.playTone(659.25, 0.18, 'sine', 0.09), 90);
      const bx = worldData.balloonGrp ? worldData.balloonGrp.position.x : worldData.BALLOON_POS.x;
      const by = worldData.balloonGrp ? worldData.balloonGrp.position.y : 0.06;
      const bz = worldData.balloonGrp ? worldData.balloonGrp.position.z : worldData.BALLOON_POS.z;
      activities.spawnParticle(bx, by + 3.5, bz, 'sparkle', 10, 1.8);
    } else if (act.kind === 'capitalQuiz') {
      ui.openCapitalQuizModal();
    } else if (act.kind === 'catchmind') {
      ui.openCatchmindModal(false);
    } else if (act.kind === 'flagQuiz') {
      ui.openQuizModal();
    } else if (act.kind === 'memoryGame') {
      ui.openMemoryModal();
    } else if (act.kind === 'raceStart') {
      activities.startRace(player);
    } else if (act.kind === 'flowerClock') {
      activities.chimeFlowerClock(player);
      network.emitWorldOp({ type: 'event', kind: 'flowerClock', x: -16.0, y: 1.5, z: 67.5 });
    } else if (act.kind === 'art') {
      ui.openArtViewer(act.artId);
    } else if (act.kind === 'lore') {
      ui.openLoreModal(act.loreTab);
    } else if (act.kind === 'doodle') {
      ui.openDoodleModal();
    } else if (act.kind === 'prop') {
      const next = player.prop === act.propId ? '' : act.propId;
      applyProp(next);
      activities.spawnParticle(player.x, player.y + 1.7, player.z, 'sparkle', 7, 1.5);
    } else if (act.kind === 'trophy') {
      activities.celebrateTrophy(player);
      network.emitWorldOp({ type: 'event', kind: 'trophy', x: -10.5, y: 2.0, z: -42.2 });
    } else if (act.kind === 'stage') {
      activities.celebrateStage(player);
      network.emitWorldOp({ type: 'event', kind: 'stage', x: 52.2, y: 2.0, z: -2.0 });
    } else if (act.kind === 'garage') {
      activities.tuneGarage(player, () => {
        const list = vehicles.resetParkedVehicles(player.riding) || [];
        for (const v of list) {
          network.emitWorldOp({
            type: 'vehicle', vid: v.id,
            x: Number(v.x.toFixed(2)), y: Number(v.y.toFixed(2)), z: Number(v.z.toFixed(2)),
            yaw: Number(v.yaw.toFixed(2)), speed: 0, driverId: ''
          });
        }
      });
    } else if (act.kind === 'coffee') {
      activities.orderCafeTreat(player);
    } else if (act.kind === 'sit' || act.kind === 'seat') {
      const seated = activities.sitAt(act, player);
      player.activity = seated ? 'sit' : '';
    } else if (act.kind === 'piano') {
      const open = !activities.getState().pianoOpen;
      activities.setPianoOpen(open);
      player.activity = open ? 'piano' : '';
      if (open) {
        player.yaw = -Math.PI * 0.5;
        activities.playPianoNote(0, player);
      }
    } else if (act.kind === 'jukebox') {
      const playing = activities.toggleJukebox(player);
      player.activity = playing ? 'music' : '';
      network.emitWorldOp({ type: 'jukebox', playing });
    } else if (act.kind === 'fountain') {
      activities.tossFountainSparkle();
      network.emitWorldOp({ type: 'event', kind: 'fountain', x: 0, y: PLAZA_Y + 2.0, z: -1.0 });
    } else if (act.kind === 'board') {
      activities.standUp();
      activities.setPianoOpen(false);
      player.riding = act.vehicle;
      player.activity = act.vehicle.type;
      activities.spawnParticle(act.vehicle.x, act.vehicle.y + 1.2, act.vehicle.z, 'dust', 3, 1.0);
    }
  }

  function warpTo(wx, wz) {
    const [rx, rz] = worldData.resolveMove(wx, wz, 0.9, true);
    activities.standUp();
    activities.setPianoOpen(false);
    ui.closeNpcDialogue();
    ui.closeModals();
    player.riding = null;
    player.balloonRide = false;
    player.x = rx; player.z = rz;
    player.inWater = worldData.isInWater(rx, rz);
    player.y = player.inWater ? 0.06 : worldData.getGroundY(rx, rz);
    player.vx = 0; player.vy = 0; player.vz = 0;
    player.grounded = !player.inWater;
    player.jumpsLeft = 2;
    player.danceTimer = 0;
    player.activity = player.inWater ? 'swim' : '';
    worldData.snapRoofs(player);
    activities.spawnParticle(rx, player.y + 1.0, rz, 'sparkle', 5, 1.3);
    return [rx, rz];
  }

  function doJump() {
    if (player.balloonRide) {
      player.balloonAlt = Math.min(32, (player.balloonAlt || 14) + 3.2);
      activities.playTone(392, 0.12, 'triangle', 0.08);
      if (worldData.balloonGrp) {
        activities.spawnParticle(worldData.balloonGrp.position.x, worldData.balloonGrp.position.y + 4.0, worldData.balloonGrp.position.z, 'sparkle', 5, 1.4);
      }
      return;
    }
    if (player.riding) {
      activities.triggerHorn(player);
      const v = player.riding;
      if ((v.hopY || 0) <= 0.05) {
        v.hopVy = 5.4;
        activities.spawnParticle(v.x, v.y + 0.3, v.z, 'dust', 4, 1.1);
      }
      return;
    }
    if (activities.getState().sittingSpot) {
      activities.standUp();
      activities.setPianoOpen(false);
      player.y = worldData.getGroundY(player.x, player.z);
      player.activity = '';
      player.jumpsLeft = 2;
      return;
    }
    if (player.inWater && player.y <= 0.45) {
      player.vy = 9.8;
      player.grounded = false;
      player.jumpsLeft = 1;
      player.squash = -0.20;
      activities.spawnParticle(player.x, 0.35, player.z, 'sparkle', 6, 1.3);
      activities.playTone(440, 0.14, 'sine', 0.08);
    } else if (player.grounded) {
      player.vy = 8.6;
      player.grounded = false;
      player.jumpsLeft = 1;
      player.squash = -0.18;
    } else if (player.jumpsLeft > 0) {
      player.vy = 8.8;
      player.jumpsLeft = 0;
      player.squash = -0.22;
      activities.spawnParticle(player.x, player.y + 0.15, player.z, 'sparkle', 5, 1.1);
      activities.spawnParticle(player.x, player.y + 0.10, player.z, 'dust', 3, 0.8);
      activities.playTone(620, 0.12, 'triangle', 0.07);
    }
  }

  // --- Punch the delegates! (F key / punch button). Every 5th hit sends the NPC flying. ---
  let hitTotal = 0;
  function hitNpc(n, power = 1, fromPos = player, isChain = false) {
    const dx = n.x - fromPos.x, dz = n.z - fromPos.z;
    const len = Math.hypot(dx, dz) || 1;
    n.hitCount++;
    hitTotal++;
    const ko = n.hitCount % 5 === 0;
    const force = (ko ? 17 : 9.5) * power;
    n.kbx = (dx / len) * force;
    n.kbz = (dz / len) * force;
    n.hitStun = ko ? 2.8 : 1.5;
    n.airV = ko ? 10.5 : 3.2;
    n.air = 0.01;
    n.spin = (Math.random() < 0.5 ? -1 : 1) * (ko ? 22 : 12);
    n.talkFreeze = 0;
    if (!isChain && ui.isDialogueOpen()) ui.closeNpcDialogue();
    const line = ko
      ? '으아아아아~~! 별이 됐어요!'
      : isChain
        ? '도미노 충돌!!'
        : NPC_HIT_LINES[Math.floor(Math.random() * NPC_HIT_LINES.length)];
    n.bubbleText = line;
    n.bubbleTimer = 2.6;
    activities.spawnParticle(n.x, n.y + 1.1, n.z, 'sparkle', ko ? 16 : 8, 2.0);
    activities.spawnParticle(n.x, n.y + 0.5, n.z, 'dust', ko ? 8 : 4, 1.3);
    if (ko) activities.spawnParticle(n.x, n.y + 1.6, n.z, 'confetti', 14, 2.6);
    activities.playTone(ko ? 130 : isChain ? 240 : 170, ko ? 0.26 : 0.16, 'square', ko ? 0.11 : 0.09);
    setTimeout(() => activities.playTone(ko ? 880 : 320, 0.14, 'triangle', 0.07), 70);
    if (!isChain) {
      network.emitWorldOp({ type: 'event', kind: 'npcHit', x: Number(n.x.toFixed(2)), y: Number(n.y.toFixed(2)), z: Number(n.z.toFixed(2)) });
    }
    ui.showToast(
      ko ? `KO! ${n.name} 날아갔다 (누적 ${hitTotal}대)`
        : isChain ? `연쇄 타격! ${n.name} 충돌 (누적 ${hitTotal}대)`
        : `${n.name} 펀치! 누적 ${hitTotal}대`,
      1600
    );
  }

  function punchNpc() {
    if (player.riding || ui.isModalOpen() || ui.isDialogueOpen()) return;
    activities.standUp();
    player.punchT = 0.32;
    player.squash = -0.26;
    player.activity = 'punch';
    const fx = Math.sin(player.yaw), fz = Math.cos(player.yaw);
    let best = null, bestScore = Infinity;
    for (const n of npcs) {
      if (n.hitStun > 0.9) continue;
      const dx = n.x - player.x, dz = n.z - player.z;
      const d = Math.hypot(dx, dz);
      if (d > 4.2) continue;
      const facing = d < 0.01 ? 1 : (dx * fx + dz * fz) / d;
      if (facing < -0.2 && d > 3.5) continue;
      const score = d - facing * 1.1;
      if (score < bestScore) { best = n; bestScore = score; }
    }
    if (best) {
      player.yaw = Math.atan2(best.x - player.x, best.z - player.z);
    }
    const pfx = Math.sin(player.yaw), pfz = Math.cos(player.yaw);
    activities.spawnParticle(player.x + pfx * 1.2, player.y + 0.9, player.z + pfz * 1.2, 'dust', 3, 0.9);
    activities.playTone(260, 0.07, 'sawtooth', 0.05);
    if (best) hitNpc(best);
    else ui.showToast('근처에 때릴 NPC가 없어요', 900);
    setTimeout(() => { if (player.activity === 'punch') player.activity = ''; }, 380);
  }

  function handleSandbox(kind) {
    if (kind === 'punch') {
      punchNpc();
      return;
    }
    if (kind === 'fireworks') {
      activities.launchFireworks(player);
      player.activity = 'party';
      network.emitWorldOp({ type: 'event', kind: 'fireworks', x: Number(player.x.toFixed(2)), y: Number(player.y.toFixed(2)), z: Number(player.z.toFixed(2)) });
    } else if (kind === 'ball') {
      activities.summonSoccerBall(player);
    } else if (kind === 'dance') {
      activities.standUp();
      activities.setPianoOpen(false);
      player.danceTimer = 4.2;
      player.activity = 'dance';
      player.expr = 'Joy';
      playerBall.setExpr('Joy');
      ui?.setExprUI('Joy');
      activities.spawnParticle(player.x, player.y + 1.4, player.z, 'sparkle', 7, 1.4);
      activities.playTone(587.33, 0.15, 'triangle', 0.09);
    } else if (kind === 'sitHere') {
      if (player.riding) return;
      if (activities.getState().sittingSpot) {
        activities.standUp();
        player.y = worldData.getGroundY(player.x, player.z);
        player.activity = '';
      } else {
        const gy = player.inWater ? 0.06 : worldData.getGroundY(player.x, player.z);
        activities.sitAt({ x: player.x, z: player.z, seatY: gy, yaw: player.yaw }, player);
        player.activity = 'sit';
      }
    } else if (kind === 'summonCar') {
      const v = vehicles.summonVehicle(player, worldData);
      if (v) {
        activities.spawnParticle(v.x, v.y + 1.2, v.z, 'sparkle', 8, 1.5);
        activities.playTone(440, 0.16, 'triangle', 0.09);
        network.emitWorldOp({
          type: 'vehicle', vid: v.id,
          x: Number(v.x.toFixed(2)), y: Number(v.y.toFixed(2)), z: Number(v.z.toFixed(2)),
          yaw: Number(v.yaw.toFixed(2)), speed: 0, driverId: ''
        });
      }
    }
  }

  const minimap = createMinimap({
    canvas: document.getElementById('minimap'),
    compassEl: document.getElementById('compass-needle'),
    worldData,
    onWarp: warpTo
  });

  let plazaPaintState = { tool: 'none', color: '#d52b1e', size: 1.15 };
  let lastTrailX = null, lastTrailZ = null;

  function applyLocalPlazaStroke(t, x0, z0, x1, z1, col, sz) {
    const op = {
      type: 'plaza',
      t,
      x0: Number(x0.toFixed(2)),
      z0: Number(z0.toFixed(2)),
      x1: Number(x1.toFixed(2)),
      z1: Number(z1.toFixed(2)),
      col,
      sz
    };
    worldData.applyPlazaOp(op);
    network.emitWorldOp(op);
    if (t === 'water') activities.emitWaterFx(x1, z1);
    else activities.emitPaintFx(x1, z1, col);
  }

  ui = createUI({
    profile,
    worldData,
    onExprChange: (expr) => {
      player.expr = expr;
      playerBall.setExpr(expr);
    },
    onChatSubmit: (text) => {
      const msg = network.sendChat(text);
      if (msg) {
        ui.addChatMessage(profile.country, profile.nick, msg.text);
        player.bubbleText = msg.text;
        player.bubbleTimer = 6.5;
      }
    },
    onProfileChange: (nextNick, nextCountry) => {
      profile.nick = nextNick;
      profile.country = nextCountry;
      saveLocalProfile(profile.nick, profile.country, profile.prop);
      playerBall.setCountry(profile.country);
      ui?.setCountryUI(profile.country);
    },
    onPropChange: (nextProp) => applyProp(nextProp),
    onToggleOverview: () => {
      overviewMode = !overviewMode;
      targetCamDist = overviewMode ? 58 : 12.2;
      camPitch = overviewMode ? 0.68 : 0.22;
    },
    onToggleMapZoom: () => minimap.toggleZoom(),
    onToggleBgm: () => activities.toggleBgm(),
    onPianoNote: (idx) => activities.playPianoNote(idx, player),
    onCancelRace: () => activities.cancelRace(),
    onSandboxAction: (kind) => handleSandbox(kind),
    onDoodleOp: (op) => network.emitWorldOp(op),
    onPlazaToolChange: (st) => {
      plazaPaintState = st;
      lastTrailX = null;
      lastTrailZ = null;
    },
    onCatchmindOp: (op) => network.emitWorldOp(op),
    onPlazaClear: () => {
      const op = { type: 'plaza', t: 'clear' };
      worldData.applyPlazaOp(op);
      network.emitWorldOp(op);
      activities.emitWaterFx(0, -1);
      activities.playTone(587.33, 0.16, 'sine', 0.08);
    },
    onSound: (freq, dur) => activities.playTone(freq, dur, 'triangle', 0.09)
  });

  ui.setBgmMutedUI(activities.isBgmMuted());
  ui.setPeerCount(network.getPeerCount(), network.getStatusMode());
  ui.initPianoBar(activities.PIANO_NOTES);
  ui.btnAction.addEventListener('click', (e) => {
    e.stopPropagation();
    triggerAction();
  });

  // Resilient BGM unlock: try immediately at boot AND retry on click/touchend/pointerup/keydown until playback actually starts!
  const unlockEvents = ['click', 'touchend', 'pointerup', 'keydown'];
  const tryUnlockBgm = () => {
    activities.unlockBgm().then((started) => {
      if (started) {
        unlockEvents.forEach((ev) => window.removeEventListener(ev, tryUnlockBgm, true));
      }
    });
  };
  unlockEvents.forEach((ev) => window.addEventListener(ev, tryUnlockBgm, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) activities.unlockBgm();
  });
  tryUnlockBgm();

  // Keyboard controls (ALL interactions unified on E key, M toggles BGM!)
  const keys = new Set();
  window.addEventListener('keydown', (e) => {
    if (ui.isTyping()) return;
    if (e.code === 'Escape') {
      ui.closeHub();
      ui.closeNpcDialogue();
      ui.closeModals();
      activities.setPianoOpen(false);
      return;
    }
    if (e.code === 'KeyM') {
      const muted = activities.toggleBgm();
      ui.setBgmMutedUI(muted);
      return;
    }
    if (ui.isDialogueOpen()) {
      if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        ui.advanceNpcDialogue();
      }
      return;
    }
    if (ui.isModalOpen()) {
      if (e.code === 'KeyE') ui.closeModals();
      return;
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    keys.add(e.code);

    if (e.code === 'KeyE') {
      triggerAction();
    } else if (e.code === 'Enter') {
      e.preventDefault();
      ui.openHub('chat');
    } else if (e.code === 'Tab') {
      e.preventDefault();
      if (ui.isHubOpen()) ui.closeHub();
      else ui.openHub();
    } else if (e.code === 'KeyV') {
      overviewMode = !overviewMode;
      targetCamDist = overviewMode ? 58 : 12.2;
      camPitch = overviewMode ? 0.68 : 0.22;
    } else if (e.code === 'KeyF') {
      if (!e.repeat) punchNpc();
    } else if (e.code === 'KeyP') {
      ui.setPlazaTool(plazaPaintState.tool === 'paint' ? 'none' : 'paint');
    } else if (e.code === 'KeyO') {
      ui.setPlazaTool(plazaPaintState.tool === 'water' ? 'none' : 'water');
    } else if (e.code === 'KeyR') {
      overviewMode = false;
      camYaw = 0.08; camPitch = 0.22; targetCamDist = 12.2;
    } else if (e.code === 'Space') {
      if (!e.repeat) doJump();
    } else if (e.code.startsWith('Digit')) {
      const idx = Number(e.code.slice(5)) - 1;
      if (idx >= 0 && idx < 8) {
        if (activities.getState().pianoOpen) activities.playPianoNote(idx, player);
        else if (EXPR_LIST[idx]) {
          player.expr = EXPR_LIST[idx];
          playerBall.setExpr(player.expr);
          ui.setExprUI(player.expr);
        }
      }
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  // Unified Pointer Events: Plaza Paint/Water Raycast + Camera Orbit & Pinch Zoom
  const camPointers = new Map();
  let lastPinchDist = 0;
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let paintPointerId = null;
  let lastPaintHit = null;

  function hitPlazaGround(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    pointerNdc.x = ((clientX - r.left) / r.width) * 2 - 1;
    pointerNdc.y = -((clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObject(worldData.plazaPaintMesh, false);
    if (!hits.length) return null;
    const pt = hits[0].point;
    if (!worldData.isOnPlaza(pt.x, pt.z)) return null;
    return { x: pt.x, z: pt.z };
  }

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    if (plazaPaintState.tool !== 'none' && e.button === 0 && camPointers.size === 0) {
      const hit = hitPlazaGround(e.clientX, e.clientY);
      if (hit) {
        paintPointerId = e.pointerId;
        lastPaintHit = hit;
        try { canvas.setPointerCapture(e.pointerId); } catch {}
        applyLocalPlazaStroke(
          plazaPaintState.tool,
          hit.x, hit.z, hit.x + 0.02, hit.z + 0.02,
          plazaPaintState.color, plazaPaintState.size
        );
        return;
      }
    }
    camPointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    if (camPointers.size === 2) {
      const [a, b] = Array.from(camPointers.values());
      lastPinchDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (paintPointerId === e.pointerId && plazaPaintState.tool !== 'none') {
      const hit = hitPlazaGround(e.clientX, e.clientY);
      if (hit && lastPaintHit) {
        if (Math.hypot(hit.x - lastPaintHit.x, hit.z - lastPaintHit.z) >= 0.22) {
          applyLocalPlazaStroke(
            plazaPaintState.tool,
            lastPaintHit.x, lastPaintHit.z, hit.x, hit.z,
            plazaPaintState.color, plazaPaintState.size
          );
          lastPaintHit = hit;
        }
      }
      return;
    }
    const prev = camPointers.get(e.pointerId);
    if (!prev) return;
    if (camPointers.size === 1) {
      const sensX = prev.type === 'touch' ? 0.0068 : 0.0056;
      const sensY = prev.type === 'touch' ? 0.0054 : 0.0048;
      camYaw -= (e.clientX - prev.x) * sensX;
      camPitch = Math.max(0.08, Math.min(1.18, camPitch + (e.clientY - prev.y) * sensY));
      prev.x = e.clientX;
      prev.y = e.clientY;
    } else if (camPointers.size >= 2) {
      prev.x = e.clientX;
      prev.y = e.clientY;
      const [a, b] = Array.from(camPointers.values());
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastPinchDist > 8) {
        overviewMode = false;
        targetCamDist = Math.max(5.5, Math.min(64, targetCamDist - (d - lastPinchDist) * 0.055));
      }
      lastPinchDist = d;
    }
  });
  const endCamPtr = (e) => {
    if (paintPointerId === e.pointerId) {
      paintPointerId = null;
      lastPaintHit = null;
      return;
    }
    camPointers.delete(e.pointerId);
    if (camPointers.size < 2) lastPinchDist = 0;
  };
  canvas.addEventListener('pointerup', endCamPtr);
  canvas.addEventListener('pointercancel', endCamPtr);

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    overviewMode = false;
    targetCamDist = Math.max(5.5, Math.min(64, targetCamDist + e.deltaY * 0.016));
  }, { passive: false });

  // Mobile Virtual Analog Joystick + Jump Button
  let joyX = 0, joyY = 0, joyId = null;
  const joyPad = document.getElementById('joy-pad');
  const joyKnob = document.getElementById('joy-knob');
  const maxJoyR = 28;
  const updateJoy = (clientX, clientY) => {
    const r = joyPad.getBoundingClientRect();
    const dx = clientX - (r.left + r.width * 0.5);
    const dy = clientY - (r.top + r.height * 0.5);
    const len = Math.hypot(dx, dy);
    const cl = Math.min(maxJoyR, len);
    const ang = Math.atan2(dy, dx);
    const kx = len > 0.1 ? Math.cos(ang) * cl : 0;
    const ky = len > 0.1 ? Math.sin(ang) * cl : 0;
    joyKnob.style.transform = `translate(${kx}px, ${ky}px)`;
    joyX = kx / maxJoyR; joyY = ky / maxJoyR;
  };
  joyPad.addEventListener('pointerdown', (e) => { e.stopPropagation(); joyId = e.pointerId; joyPad.setPointerCapture(e.pointerId); updateJoy(e.clientX, e.clientY); });
  joyPad.addEventListener('pointermove', (e) => { if (e.pointerId === joyId) updateJoy(e.clientX, e.clientY); });
  const resetJoy = (e) => {
    if (e.pointerId !== joyId) return;
    joyId = null; joyX = 0; joyY = 0; joyKnob.style.transform = 'translate(0px, 0px)';
  };
  joyPad.addEventListener('pointerup', resetJoy);
  joyPad.addEventListener('pointercancel', resetJoy);

  document.getElementById('btn-touch-jump').addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    doJump();
  });
  document.getElementById('btn-touch-punch')?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    punchNpc();
  });

  window.addEventListener('resize', () => {
    const w = window.innerWidth, h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  });

  function shortestAngleDiff(a, b) {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  let prevMs = performance.now();
  let time = 0;
  let lastNetMs = 0;
  const overlayPlayers = [];

  // Automated verification hooks
  window.__PB_DEBUG__ = {
    warpTo,
    setCam: (yaw, pitch, dist) => {
      overviewMode = false;
      camYaw = yaw; camPitch = pitch; targetCamDist = dist; camDist = dist;
    },
    getCamYaw: () => camYaw,
    getCamPitch: () => camPitch,
    triggerAction,
    doJump,
    triggerSandbox: (kind) => handleSandbox(kind),
    flagDataUrl: (code) => getNationalFlagTex(code).image.toDataURL('image/png'),
    npcPos: (idx) => ({ x: npcs[idx].x, z: npcs[idx].z }),
    getPlayerYaw: () => player.yaw,
    getPlayer: () => ({
      x: player.x, y: player.y, z: player.z, vy: player.vy,
      country: profile.country, prop: player.prop, riding: player.riding?.id || null,
      inWater: player.inWater, jumpsLeft: player.jumpsLeft, danceTimer: player.danceTimer,
      activity: player.activity
    }),
    getState: () => ({
      bgmMuted: activities.isBgmMuted(),
      bgmPlaying: activities.isBgmPlaying(),
      npcCount: npcs.length,
      shopCount: worldData.SHOPS.length,
      inside: worldData.isInsideShop(player.x, player.z)?.id || null,
      remoteCount: network.remotePlayers.size,
      peerCount: network.getPeerCount(),
      netMode: network.getStatusMode(),
      roomId: network.roomId,
      race: activities.getRaceState()
    }),
    setCountry: (code) => {
      profile.country = code;
      playerBall.setCountry(code);
      ui.setCountryUI(code);
    },
    boardVehicle: (id) => {
      const v = vehicles.list.find((c) => c.id === id);
      if (!v) return false;
      player.riding = v;
      player.x = v.x; player.y = v.y + v.seatY; player.z = v.z; player.yaw = v.yaw;
      return true;
    },
    openHub: (tab) => ui.openHub(tab),
    closeHub: () => ui.closeHub(),
    openArt: (id) => ui.openArtViewer(id),
    openLore: (tab) => ui.openLoreModal(tab),
    openDoodle: () => ui.openDoodleModal(),
    openAtelier: () => ui.openAtelierModal(),
    openQuiz: () => ui.openQuizModal(),
    openCapitalQuiz: () => ui.openCapitalQuizModal(),
    openMemory: () => ui.openMemoryModal(),
    startRace: () => activities.startRace(player),
    cancelRace: () => activities.cancelRace(),
    talkNearestNpc: (countryCode) => {
      const npc = countryCode ? npcs.find((n) => n.country === countryCode) || npcs[0] : npcs[0];
      if (!npc) return null;
      warpTo(npc.x, npc.z + 2.1);
      ui.openNpcDialogue(npc);
      return npc.name;
    },
    sendChat: (txt) => {
      const msg = network.sendChat(txt);
      if (msg) {
        ui.addChatMessage(profile.country, profile.nick, msg.text);
        player.bubbleText = msg.text;
        player.bubbleTimer = 6.5;
      }
      return msg;
    },
    getRemoteCount: () => network.remotePlayers.size,
    closeModals: () => { ui.closeNpcDialogue(); ui.closeModals(); },
    getNPCs: () => npcs.map((n) => ({ country: n.country, name: n.name, x: n.x, z: n.z, wp: wps[n.curWp]?.id, stuckTime: n.stuckTime, hitCount: n.hitCount, hitStun: n.hitStun, bubbleText: n.bubbleText })),
    auditGraph: () => {
      const badEdges = [];
      for (let i = 0; i < wps.length; i++) {
        const a = wps[i];
        for (const j of a.neighbors) {
          if (j <= i) continue;
          const b = wps[j];
          for (let s = 1; s < 16; s++) {
            const t = s / 16;
            const px = a.x + (b.x - a.x) * t;
            const pz = a.z + (b.z - a.z) * t;
            const [rx, rz] = worldData.resolveMove(px, pz, 0.72);
            if (Math.hypot(rx - px, rz - pz) > 0.15) {
              badEdges.push({ from: a.id, to: b.id, px: +px.toFixed(2), pz: +pz.toFixed(2), drift: +Math.hypot(rx - px, rz - pz).toFixed(2) });
              break;
            }
          }
        }
      }
      return { nodes: wps.length, badEdges };
    },
    stepWorld: (secs, dtStep = 0.05) => {
      const n = Math.ceil(secs / dtStep);
      for (let k = 0; k < n; k++) {
        time += dtStep;
        updateNPCs(dtStep);
        worldData.update(dtStep, player, time, activities.getState().jukeboxPlaying);
      }
    }
  };

  function pickBestNeighbor(npcIdx, curIdx, prevIdx) {
    const node = wps[curIdx];
    const candidates = node.neighbors.length ? node.neighbors : [curIdx];
    let bestIdx = candidates[0];
    let bestScore = Infinity;
    for (const cIdx of candidates) {
      const c = wps[cIdx];
      let score = Math.random() * 1.4;
      if (cIdx === prevIdx && candidates.length > 1) score += 4.5;
      // Strongly penalize waypoints already targeted or occupied by other NPCs so they never clump!
      for (let j = 0; j < npcs.length; j++) {
        if (j === npcIdx) continue;
        const o = npcs[j];
        if (o.curWp === cIdx) score += 8.5;
        const d = Math.hypot(o.x - c.x, o.z - c.z);
        if (d < 6.0) score += (6.0 - d) * 1.8;
      }
      if (score < bestScore) {
        bestScore = score;
        bestIdx = cIdx;
      }
    }
    return bestIdx;
  }

  function updateNPCs(dt) {
    for (let i = 0; i < npcs.length; i++) {
      const n = npcs[i];
      let moving = false;

      if (n.bubbleTimer > 0) n.bubbleTimer = Math.max(0, n.bubbleTimer - dt);
      if (n.hitStun > 0) {
        n.hitStun = Math.max(0, n.hitStun - dt);
        const [hx, hz] = worldData.resolveMove(n.x + n.kbx * dt, n.z + n.kbz * dt, 0.88);
        n.x = hx; n.z = hz;
        n.y = worldData.getGroundY(hx, hz);
        const drag = Math.max(0, 1 - dt * 3.6);
        n.kbx *= drag; n.kbz *= drag;
        if (Math.hypot(n.kbx, n.kbz) > 4.2) {
          for (let j = 0; j < npcs.length; j++) {
            if (j === i) continue;
            const o = npcs[j];
            if (o.hitStun > 0.2) continue;
            if (Math.hypot(o.x - n.x, o.z - n.z) < 1.85) {
              hitNpc(o, 0.78, n, true);
              n.kbx *= 0.55; n.kbz *= 0.55;
              break;
            }
          }
        }
        n.airV -= 24 * dt;
        n.air = Math.max(0, n.air + n.airV * dt);
        if (n.air === 0 && n.airV < 0) n.airV = 0;
        n.spinA += n.spin * dt;
        n.spin *= Math.max(0, 1 - dt * 1.8);
        n.ball.setExpr(Math.floor(time * 7) % 2 === 0 ? 'Shocked' : 'Sad');
        n.ball.root.position.set(n.x, n.y + n.air, n.z);
        n.ball.root.rotation.y = n.yaw + n.spinA;
        n.ball.pivot.rotation.set(Math.sin(time * 26) * 0.28 * Math.min(1, n.hitStun), 0, Math.cos(time * 22) * 0.22 * Math.min(1, n.hitStun));
        n.ball.pivot.position.y = 0;
        if (n.hitStun === 0) {
          n.ball.pivot.rotation.set(0, 0, 0);
          n.air = 0; n.airV = 0;
          n.wait = 0.5;
          n.stuckTime = 0;
          let bestIdx = n.curWp, bestD = Infinity;
          for (let k = 0; k < wps.length; k++) {
            const d = Math.hypot(wps[k].x - n.x, wps[k].z - n.z);
            if (d < bestD) { bestD = d; bestIdx = k; }
          }
          n.curWp = bestIdx; n.prevWp = -1;
        }
        continue;
      }

      if (n.talkFreeze > 0) {
        n.talkFreeze = Math.max(0, n.talkFreeze - dt);
        const faceAng = Math.atan2(player.x - n.x, player.z - n.z);
        n.yaw += shortestAngleDiff(n.yaw, faceAng) * Math.min(1, dt * 8);
        n.ball.setExpr('Joy');
        n.ball.root.position.set(n.x, n.y, n.z);
        n.ball.root.rotation.y = n.yaw;
        n.ball.pivot.position.y = Math.abs(Math.sin(time * 5.0)) * 0.09;
        continue;
      }

      const tgtNode = wps[n.curWp];
      const tx = tgtNode.x;
      const tz = tgtNode.z;
      const distT = Math.hypot(tx - n.x, tz - n.z);
      if (distT < 1.15) {
        n.stuckTime = 0;
        // If another NPC gets too close while waiting, move on immediately!
        let crowded = false;
        for (let j = 0; j < npcs.length; j++) {
          if (i !== j && Math.hypot(n.x - npcs[j].x, n.z - npcs[j].z) < 3.4) {
            crowded = true;
            break;
          }
        }
        n.wait -= crowded ? dt * 6.0 : dt;
        if (n.wait <= 0) {
          const nextIdx = pickBestNeighbor(i, n.curWp, n.prevWp);
          n.prevWp = n.curWp;
          n.curWp = nextIdx;
          n.wait = 0.8 + Math.random() * 2.0;
        }
      } else {
        moving = true;
        const oldX = n.x;
        const oldZ = n.z;
        let dirX = (tx - n.x) / distT;
        let dirZ = (tz - n.z) / distT;
        // Smooth personal-space avoidance & lateral sidestepping so NPCs pass cleanly without clumping
        let steerX = 0, steerZ = 0;
        for (let j = 0; j < npcs.length; j++) {
          if (i === j) continue;
          const sx = n.x - npcs[j].x;
          const sz = n.z - npcs[j].z;
          const sd = Math.hypot(sx, sz);
          if (sd > 0.01 && sd < 3.6) {
            const w = (3.6 - sd) / 3.6;
            const nxS = sx / sd;
            const nzS = sz / sd;
            // Repel away + gentle right-hand passing sidestep
            steerX += nxS * w * 1.45 - nzS * w * 0.45;
            steerZ += nzS * w * 1.45 + nxS * w * 0.45;
          }
        }
        const combX = dirX + steerX;
        const combZ = dirZ + steerZ;
        const combL = Math.hypot(combX, combZ) || 1;
        const nx = n.x + (combX / combL) * n.speed * dt;
        const nz = n.z + (combZ / combL) * n.speed * dt;
        const [rx, rz] = worldData.resolveMove(nx, nz, 0.88);
        const moved = Math.hypot(rx - oldX, rz - oldZ);
        if (moved < n.speed * dt * 0.28) {
          n.stuckTime += dt;
          if (n.stuckTime > 0.48) {
            const nextIdx = pickBestNeighbor(i, n.curWp, n.prevWp);
            n.prevWp = n.curWp;
            n.curWp = nextIdx;
            n.stuckTime = 0;
          }
        } else {
          n.stuckTime = 0;
        }
        n.x = rx; n.z = rz;
        n.y = worldData.getGroundY(rx, rz);
        n.yaw += shortestAngleDiff(n.yaw, Math.atan2(combX, combZ)) * Math.min(1, dt * 6.5);
        n.hopPhase += dt * 7.5;
      }
      n.nextBlink -= dt;
      if (n.nextBlink <= 0) { n.blinkT = 0.12; n.nextBlink = 2.8 + Math.random() * 4.5; }
      if (n.blinkT > 0) { n.blinkT -= dt; n.ball.setExpr('Blink'); }
      else n.ball.setExpr(n.expr);
      n.ball.root.position.set(n.x, n.y, n.z);
      n.ball.root.rotation.y = n.yaw;
      n.ball.pivot.position.y = moving ? Math.abs(Math.sin(n.hopPhase)) * 0.16 : 0;
    }

    // Strong personal-space separation so NPCs NEVER stick together or clip
    for (let i = 0; i < npcs.length; i++) {
      const a = npcs[i];
      if (!player.riding && !player.balloonRide) {
        const dx = a.x - player.x, dz = a.z - player.z;
        const d = Math.hypot(dx, dz);
        const minD = 2.15;
        if (d < minD && d > 1e-3) {
          const push = (minD - d) * 0.50;
          const [rx, rz] = worldData.resolveMove(a.x + (dx / d) * push, a.z + (dz / d) * push, 0.82);
          a.x = rx; a.z = rz;
          a.y = worldData.getGroundY(rx, rz);
          a.ball.root.position.set(a.x, a.y, a.z);
        }
      }
      for (let j = i + 1; j < npcs.length; j++) {
        const b = npcs[j];
        const dx = a.x - b.x, dz = a.z - b.z;
        const d = Math.hypot(dx, dz);
        const minD = 2.55;
        if (d < minD && d > 1e-3) {
          const push = (minD - d) * 0.52;
          const nx = dx / d, nz = dz / d;
          const [ax, az] = worldData.resolveMove(a.x + nx * push, a.z + nz * push, 0.82);
          const [bx, bz] = worldData.resolveMove(b.x - nx * push, b.z - nz * push, 0.82);
          a.x = ax; a.z = az; a.y = worldData.getGroundY(ax, az); a.ball.root.position.set(a.x, a.y, a.z);
          b.x = bx; b.z = bz; b.y = worldData.getGroundY(bx, bz); b.ball.root.position.set(b.x, b.y, b.z);
        }
      }
    }
  }

  function animate(nowMs) {
    requestAnimationFrame(animate);
    if (document.hidden) {
      prevMs = nowMs;
      return;
    }
    const modalOpen = ui.isModalOpen();
    if (modalOpen && (nowMs - lastModalRenderMs < 85)) {
      return;
    }
    if (modalOpen) lastModalRenderMs = nowMs;
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - prevMs) * 0.001));
    prevMs = nowMs;
    time += dt;

    let inX = joyX, inZ = joyY;
    if (!ui.isTyping() && !ui.isModalOpen() && !ui.isDialogueOpen()) {
      if (keys.has('KeyA') || keys.has('ArrowLeft')) inX -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) inX += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) inZ -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) inZ += 1;
    }
    const inLen = Math.hypot(inX, inZ);
    if (inLen > 1) { inX /= inLen; inZ /= inLen; }
    const sprinting = keys.has('ShiftLeft') || keys.has('ShiftRight');

    if (player.geyserCd > 0) player.geyserCd = Math.max(0, player.geyserCd - dt);
    if (player.trampCd > 0) player.trampCd = Math.max(0, player.trampCd - dt);
    if (player.splashCd > 0) player.splashCd = Math.max(0, player.splashCd - dt);
    if (player.danceTimer > 0) {
      player.danceTimer = Math.max(0, player.danceTimer - dt);
      if (player.danceTimer === 0 && player.activity === 'dance') player.activity = '';
    }

    // Live Hot-Air Balloon physics, flight steering & burner flame
    if (worldData.balloonGrp) {
      const bg = worldData.balloonGrp;
      const ascending = player.balloonRide && (keys.has('Space') || bg.position.y < player.balloonAlt - 0.6);
      const descending = player.balloonRide && sprinting;
      if (player.balloonRide) {
        if (keys.has('Space')) player.balloonAlt = Math.min(32.0, player.balloonAlt + 9.5 * dt);
        if (descending) player.balloonAlt = Math.max(worldData.BALLOON_POS.baseY, player.balloonAlt - 9.5 * dt);
        const fX = -Math.sin(camYaw), fZ = -Math.cos(camYaw);
        const rX = Math.cos(camYaw), rZ = -Math.sin(camYaw);
        const bMoveX = fX * (-inZ) + rX * inX;
        const bMoveZ = fZ * (-inZ) + rZ * inX;
        if (Math.hypot(bMoveX, bMoveZ) > 0.08) {
          const blen = Math.hypot(bMoveX, bMoveZ);
          bg.position.x = Math.max(-72, Math.min(72, bg.position.x + (bMoveX / blen) * 11.5 * dt));
          bg.position.z = Math.max(-72, Math.min(72, bg.position.z + (bMoveZ / blen) * 11.5 * dt));
          player.yaw += shortestAngleDiff(player.yaw, Math.atan2(bMoveX, bMoveZ)) * Math.min(1, dt * 6);
        }
        const targetY = player.balloonAlt + Math.sin(time * 1.1) * 0.45;
        bg.position.y += (targetY - bg.position.y) * Math.min(1, dt * 2.4);
      } else {
        // Gently return unoccupied balloon to mooring dock
        bg.position.x += (worldData.BALLOON_POS.x - bg.position.x) * Math.min(1, dt * 0.85);
        bg.position.z += (worldData.BALLOON_POS.z - bg.position.z) * Math.min(1, dt * 0.85);
        const dockY = worldData.BALLOON_POS.baseY + Math.sin(time * 1.4) * 0.14;
        bg.position.y += (dockY - bg.position.y) * Math.min(1, dt * 1.6);
      }
      if (worldData.balloonFlame) {
        worldData.balloonFlame.visible = player.balloonRide;
        if (player.balloonRide) {
          const flare = ascending ? 1.35 + Math.sin(time * 28) * 0.25 : 0.72 + Math.sin(time * 18) * 0.14;
          worldData.balloonFlame.scale.set(flare * 0.85, flare, flare * 0.85);
        }
      }
      if (worldData.balloonLight) {
        worldData.balloonLight.intensity = player.balloonRide ? (ascending ? 3.2 : 1.4) : 0;
      }
    }

    if (player.telescopeView && inLen > 0.25) {
      player.telescopeView = false;
      player.activity = '';
    }

    if (player.balloonRide && worldData.balloonGrp) {
      player.x = worldData.balloonGrp.position.x;
      player.z = worldData.balloonGrp.position.z;
      player.y = worldData.balloonGrp.position.y + 0.75;
      player.vx = 0; player.vy = 0; player.vz = 0;
      player.grounded = false;
      player.inWater = false;
      player.hopPhase = 0;
      player.lean = 0;
    } else if (player.telescopeView) {
      player.vx = 0; player.vz = 0;
      player.hopPhase = 0; player.lean = 0;
    } else if (player.riding) {
      const v = player.riding;
      const throttle = -inZ, steer = -inX, boost = sprinting ? 1.45 : 1.0;
      if (Math.abs(throttle) > 0.08) v.speed += throttle * 22 * boost * dt;
      else v.speed *= Math.max(0, 1 - dt * 3.0);
      v.speed = Math.max(-8, Math.min(v.maxSpeed * boost, v.speed));
      if (Math.abs(v.speed) > 0.35) v.yaw += steer * 2.4 * dt * (v.speed >= 0 ? 1 : -1);
      const nx = v.x + Math.sin(v.yaw) * v.speed * dt;
      const nz = v.z + Math.cos(v.yaw) * v.speed * dt;
      const [rx, rz] = worldData.resolveMove(nx, nz, v.colR);
      if (Math.hypot(rx - nx, rz - nz) > 0.04) v.speed *= 0.25;
      v.x = rx; v.z = rz; v.y = worldData.getGroundY(rx, rz);
      const bf = worldData.getGroundY(rx + Math.sin(v.yaw) * 1.1, rz + Math.cos(v.yaw) * 1.1);
      const bb = worldData.getGroundY(rx - Math.sin(v.yaw) * 1.1, rz - Math.cos(v.yaw) * 1.1);
      v.pitch = -Math.atan2(bf - bb, 2.2);
      if ((v.hopY || 0) > 0 || (v.hopVy || 0) > 0) {
        v.hopVy = (v.hopVy || 0) - 20 * dt;
        v.hopY = (v.hopY || 0) + v.hopVy * dt;
        if (v.hopY <= 0) { v.hopY = 0; v.hopVy = 0; }
      }
      vehicles.syncRidingMesh(v);
      if (v.hopY) v.mesh.position.y += v.hopY;
      if (sprinting && Math.abs(v.speed) > 9.5 && Math.random() < 0.35) {
        activities.spawnParticle(v.x - Math.sin(v.yaw) * 1.6, v.y + 0.35, v.z - Math.cos(v.yaw) * 1.6, 'dust', 1, 0.85);
      }
      player.x = v.x + Math.sin(v.yaw) * v.seatZ;
      player.z = v.z + Math.cos(v.yaw) * v.seatZ;
      player.y = v.y + v.seatY + (v.hopY || 0);
      player.yaw = v.yaw;
      player.inWater = false;
      player.hopPhase = 0; player.lean = 0;
    } else if (activities.getState().sittingSpot) {
      if (inLen > 0.25) {
        activities.standUp();
        activities.setPianoOpen(false);
        player.activity = '';
      } else {
        player.hopPhase = 0;
        player.lean *= 0.85;
      }
    } else {
      const fX = -Math.sin(camYaw), fZ = -Math.cos(camYaw);
      const rX = Math.cos(camYaw), rZ = -Math.sin(camYaw);
      const moveX = fX * (-inZ) + rX * inX;
      const moveZ = fZ * (-inZ) + rZ * inX;
      const swimSurface = player.inWater && player.y <= 0.45;
      const speed = swimSurface ? (sprinting ? 8.8 : 6.2) : (sprinting ? 12.2 : 8.2);
      if (Math.hypot(moveX, moveZ) > 0.08) {
        const len = Math.hypot(moveX, moveZ);
        const dx = moveX / len, dz = moveZ / len;
        player.vx = dx * speed; player.vz = dz * speed;
        player.yaw += shortestAngleDiff(player.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 12);
        player.hopPhase += dt * (sprinting ? 16 : 11.5);
        player.lean += (0.14 - player.lean) * Math.min(1, dt * 8);
      } else {
        player.vx *= Math.max(0, 1 - dt * 14);
        player.vz *= Math.max(0, 1 - dt * 14);
        player.hopPhase = 0;
        player.lean *= Math.max(0, 1 - dt * 10);
      }
      const [rx, rz] = worldData.resolveMove(player.x + player.vx * dt, player.z + player.vz * dt, 0.85, true);
      player.x = rx; player.z = rz;
      player.inWater = worldData.isInWater(player.x, player.z);
      const groundY = worldData.getGroundY(player.x, player.z);

      // Alpine Trampoline Park Sky Bounce!
      const trampDist = Math.hypot(player.x - worldData.TRAMPOLINE_POS.x, player.z - worldData.TRAMPOLINE_POS.z);
      if (trampDist < worldData.TRAMPOLINE_POS.r && player.y < 2.2 && player.trampCd <= 0) {
        player.vy = 21.5;
        player.grounded = false;
        player.jumpsLeft = 1;
        player.trampCd = 0.75;
        player.squash = -0.32;
        activities.spawnParticle(worldData.TRAMPOLINE_POS.x, 1.0, worldData.TRAMPOLINE_POS.z, 'sparkle', 10, 2.0);
        activities.playTone(330, 0.14, 'triangle', 0.10);
        setTimeout(() => activities.playTone(660, 0.20, 'triangle', 0.10), 60);
      }

      // Jet d'Eau Water Geyser Sky Launch!
      const geyserDist = Math.hypot(player.x - worldData.JET_EAU_POS.x, player.z - worldData.JET_EAU_POS.z);
      if (geyserDist < 3.4 && player.y < 3.5 && player.geyserCd <= 0) {
        player.vy = 19.5;
        player.grounded = false;
        player.jumpsLeft = 1;
        player.geyserCd = 1.6;
        player.squash = -0.28;
        activities.spawnParticle(worldData.JET_EAU_POS.x, 1.2, worldData.JET_EAU_POS.z, 'sparkle', 14, 2.2);
        activities.playTone(523.25, 0.16, 'sine', 0.09);
        setTimeout(() => activities.playTone(659.25, 0.16, 'sine', 0.09), 70);
        setTimeout(() => activities.playTone(783.99, 0.22, 'sine', 0.09), 140);
      }

      player.vy -= 22 * dt;
      player.y += player.vy * dt;

      const waterSurface = 0.06 + Math.sin(time * 3.8) * 0.06;
      if (player.inWater && player.y <= 0.28 && player.vy <= 0.8) {
        player.y = waterSurface;
        player.vy = 0;
        player.grounded = false;
        player.jumpsLeft = 2;
        if (player.activity !== 'dance') player.activity = 'swim';
        if (Math.hypot(player.vx, player.vz) > 1.2 && player.splashCd <= 0) {
          player.splashCd = 0.22;
          activities.spawnParticle(player.x, 0.22, player.z, 'sparkle', 2, 0.8);
        }
      } else {
        if (player.activity === 'swim' && !player.inWater) player.activity = '';
        if (player.y <= groundY) {
          if (!player.grounded && player.vy < -3.5) {
            player.squash = 0.22;
            activities.spawnParticle(player.x, groundY + 0.15, player.z, 'dust', 2, 0.7);
          }
          player.y = groundY; player.vy = 0; player.grounded = true; player.jumpsLeft = 2;
        } else {
          player.grounded = false;
        }
      }
    }

    if (player.punchT > 0) player.punchT = Math.max(0, player.punchT - dt);
    player.squash *= Math.max(0, 1 - dt * 10);
    player.nextBlink -= dt;
    if (player.nextBlink <= 0) { player.blinkT = 0.13; player.nextBlink = 2.8 + Math.random() * 3.4; }
    if (player.blinkT > 0) { player.blinkT -= dt; playerBall.setExpr('Blink'); }
    else playerBall.setExpr(player.punchT > 0 ? 'Angry' : player.expr);

    const dancing = player.danceTimer > 0 && !player.riding;
    const hopOffset = dancing
      ? Math.abs(Math.sin(time * 9.5)) * 0.42
      : (player.grounded && !player.riding && player.hopPhase > 0 ? Math.abs(Math.sin(player.hopPhase)) * 0.24 : 0);
    const sqY = 1 - player.squash + (hopOffset > 0.12 ? 0.07 : 0);
    const sqXZ = 1 / Math.sqrt(Math.max(0.65, sqY));
    playerBall.root.position.set(player.x, player.y, player.z);
    playerBall.root.rotation.y = dancing ? player.yaw + time * 7.5 : player.yaw;
    playerBall.pivot.position.y = hopOffset;
    playerBall.pivot.rotation.x = player.lean + (player.punchT > 0 ? Math.sin((player.punchT / 0.32) * Math.PI) * 0.42 : 0);
    playerBall.pivot.scale.set(sqXZ, sqY, sqXZ);
    playerBall.shadowDisc.visible = !player.riding && !player.inWater;

    if (player.bubbleTimer > 0) player.bubbleTimer = Math.max(0, player.bubbleTimer - dt);

    // 16 International Geneva delegates navigating the wall-free doorway & stone promenade graph
    updateNPCs(dt);

    // Remote real players
    for (const [id, r] of network.remotePlayers.entries()) {
      const b = remoteBalls.get(id);
      if (!b) continue;
      const dx = r.tx - r.x, dz = r.tz - r.z;
      const moving = Math.hypot(dx, dz) > 0.06;
      r.x += dx * Math.min(1, dt * 8);
      r.y += (r.ty - r.y) * Math.min(1, dt * 8);
      r.z += dz * Math.min(1, dt * 8);
      r.yaw += shortestAngleDiff(r.yaw, r.tyaw) * Math.min(1, dt * 9);
      b.setCountry(r.country);
      b.setExpr(r.expr);
      b.setProp(r.prop || '');
      b.root.position.set(r.x, r.y, r.z);
      const rDancing = r.activity === 'dance';
      b.root.rotation.y = rDancing ? r.yaw + time * 7.5 : r.yaw;
      r.hopPhase = moving ? r.hopPhase + dt * 10 : 0;
      b.pivot.position.y = rDancing
        ? Math.abs(Math.sin(time * 9.5)) * 0.42
        : (moving ? Math.abs(Math.sin(r.hopPhase)) * 0.2 : 0);
      if (r.bubbleTimer > 0) r.bubbleTimer = Math.max(0, r.bubbleTimer - dt);
    }

    // Walk/roll paint or water-wash trail on the central plaza when tool is active
    if (plazaPaintState.tool !== 'none' && !player.riding && player.grounded && worldData.isOnPlaza(player.x, player.z)) {
      if (lastTrailX === null) {
        lastTrailX = player.x;
        lastTrailZ = player.z;
      } else if (Math.hypot(player.x - lastTrailX, player.z - lastTrailZ) >= 0.42) {
        applyLocalPlazaStroke(
          plazaPaintState.tool,
          lastTrailX, lastTrailZ, player.x, player.z,
          plazaPaintState.color, plazaPaintState.size
        );
        lastTrailX = player.x;
        lastTrailZ = player.z;
      }
    } else {
      lastTrailX = null;
      lastTrailZ = null;
    }

    if (nowMs - lastNetMs >= 85) {
      lastNetMs = nowMs;
      if (player.riding) {
        const v = player.riding;
        network.emitWorldOp({
          type: 'vehicle', vid: v.id,
          x: Number(v.x.toFixed(2)), y: Number(v.y.toFixed(2)), z: Number(v.z.toFixed(2)),
          yaw: Number(v.yaw.toFixed(2)), speed: Number(v.speed.toFixed(2)), driverId: profile.id
        });
      }
      network.sync({
        x: player.x, y: player.y, z: player.z, yaw: player.yaw,
        expr: player.expr, prop: player.prop, activity: player.activity,
        ridingId: player.riding ? player.riding.id : ''
      }, nowMs);
    }

    vehicles.update(dt, player.riding, player);
    activities.update(dt, player);
    const actState = activities.getState();
    const raceState = activities.getRaceState();
    ui.updateRaceHud(raceState);

    // Smooth camera with unobstructed indoor fade zoom + solid wall guard
    const insideShop = worldData.isInsideShop(player.x, player.z);
    const effDist = overviewMode
      ? targetCamDist
      : insideShop
        ? Math.min(targetCamDist, 6.2)
        : player.riding
          ? Math.max(targetCamDist, 12.2)
          : targetCamDist;
    camDist += (effDist - camDist) * Math.min(1, dt * 6);
    const lookY = player.y + (insideShop ? 1.55 : player.riding ? 1.65 : 2.0);
    _camTargetDest.set(player.x, lookY, player.z);
    camTarget.lerp(_camTargetDest, Math.min(1, dt * 9));
    const maxP = insideShop ? Math.max(camPitch, 0.34) : camPitch;
    const sinYaw = Math.sin(camYaw), cosYaw = Math.cos(camYaw);
    const cosP = Math.cos(maxP), sinP = Math.sin(maxP);
    _camDesired.set(
      camTarget.x + sinYaw * cosP * camDist,
      Math.max(worldData.getGroundY(camTarget.x + sinYaw * camDist, camTarget.z + cosYaw * camDist) + 1.2, camTarget.y + sinP * camDist),
      camTarget.z + cosYaw * cosP * camDist
    );
    if (player.telescopeView && worldData.TELESCOPE_POS) {
      const tp = worldData.TELESCOPE_POS;
      _teleEye.set(tp.x, 2.35, tp.z - 0.8);
      _teleLook.set(Math.sin(time * 0.14) * 18, 9.5, -88);
      camPos.lerp(_teleEye, Math.min(1, dt * 6));
      camTarget.lerp(_teleLook, Math.min(1, dt * 6));
      camera.position.copy(camPos);
      camera.lookAt(camTarget);
    } else {
      const safePos = (overviewMode || player.balloonRide) ? _camDesired : worldData.clampCameraPos(camTarget, _camDesired);
      camPos.lerp(safePos, Math.min(1, dt * 10));
      camera.position.copy(camPos);
      camera.lookAt(camTarget);
    }

    worldData.update(dt, player, time, actState.jukeboxPlaying);
    ui.updateAction(findNearbyAction());

    renderer.render(scene, camera);

    // Real-player-only borderless overhead nicknames & chat bubbles
    overlayPlayers.length = 0;
    overlayPlayers.push({
      id: player.id, nick: profile.nick, country: profile.country, prop: player.prop,
      isSelf: true, scale: player.scale, worldPos: playerBall.root.position,
      bubbleText: player.bubbleText, bubbleTimer: player.bubbleTimer
    });
    for (const [id, r] of network.remotePlayers.entries()) {
      const b = remoteBalls.get(id);
      if (!b) continue;
      overlayPlayers.push({
        id, nick: r.nick, country: r.country, prop: r.prop || '',
        isSelf: false, scale: 0.94, worldPos: b.root.position,
        bubbleText: r.bubbleText, bubbleTimer: r.bubbleTimer
      });
    }
    for (let ni = 0; ni < npcs.length; ni++) {
      const n = npcs[ni];
      if (n.bubbleTimer <= 0) continue;
      overlayPlayers.push({
        id: `npc_${ni}`, nick: n.name, country: n.country, prop: '',
        isSelf: false, scale: 0.9, worldPos: n.ball.root.position,
        bubbleText: n.bubbleText, bubbleTimer: n.bubbleTimer
      });
    }
    ui.updateOverlays(overlayPlayers, camera, window.innerWidth, window.innerHeight);

    if (!modalOpen && (nowMs - lastMinimapMs >= 50)) {
      lastMinimapMs = nowMs;
      minimap.draw({
        player, camYaw, npcs, remotePlayers: network.remotePlayers,
        vehicles: vehicles.list, time, dt, raceTarget: raceState.target
      });
    }
  }

  requestAnimationFrame(animate);
}

try {
  boot().catch((err) => showWebGLFail(err?.message || String(err)));
} catch (err) {
  showWebGLFail(err?.message || String(err));
}
