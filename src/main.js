import './style.css';
import * as THREE from 'three';
import { buildWorld, PLAZA_Y } from './world.js';
import { createCountryball, EXPR_LIST, COUNTRY_LIST, COUNTRY_NAMES } from './polandball.js';
import { createVehicles } from './vehicles.js';
import { createActivities } from './activities.js';
import { loadLocalProfile, saveLocalProfile, loadSavedPlayerPos, savePlayerPos, createNetwork } from './network.js';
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

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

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
  const shadowRes = isMobile ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowRes, shadowRes);
  sun.shadow.camera.near = 15;
  sun.shadow.camera.far = 320;
  sun.shadow.camera.left = -102;
  sun.shadow.camera.right = 102;
  sun.shadow.camera.top = 102;
  sun.shadow.camera.bottom = -102;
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
    onBallSync: (ball) => network?.sendWorldPatch({ ball }),
    onJukeboxSync: (playing) => network?.sendWorldPatch({ jukebox: { playing } })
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
    splashCd: 0,
    hopPhase: 0,
    squash: 0,
    lean: 0,
    blinkT: 0,
    nextBlink: 2.8,
    bubbleText: '',
    bubbleTimer: 0
  };
  // Restore last saved position (world persistence across reloads)
  const savedPos = loadSavedPlayerPos();
  if (savedPos) {
    const [sx, sz] = worldData.resolveMove(savedPos.x, savedPos.z, 0.9, false);
    if (!worldData.isInWater(sx, sz)) {
      player.x = sx; player.z = sz;
      player.y = worldData.getGroundY(sx, sz);
      player.yaw = savedPos.yaw;
    }
    if (EXPR_LIST.includes(savedPos.expr)) player.expr = savedPos.expr;
  }
  playerBall.setExpr(player.expr);
  playerBall.root.position.set(player.x, player.y, player.z);
  playerBall.root.rotation.y = player.yaw;

  // 16 International Geneva Delegates — Pure country names, interactive E-key dialogue, authentic props!
  const npcDefaultProps = {
    GB: 'tophat_monocle',
    US: 'sunglasses',
    FR: 'beret'
  };
  const npcExprs = ['Happy', 'Joy', 'Neutral', 'Wink'];
  const wps = worldData.CITY_WAYPOINTS;
  const wpIndices = shuffleArray(wps.map((_, idx) => idx));

  const npcs = COUNTRY_LIST.map((country, i) => {
    const startIdx = wpIndices[i % wpIndices.length];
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
      ball
    };
  });

  // Remote real players (Trystero WebRTC P2P + BroadcastChannel + Vercel /api/presence)
  const remoteBalls = new Map();
  let ui = null;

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
    onStroke: (st) => {
      if (st.target === 'plaza') {
        worldData.applyPlazaStroke(st);
        if (st.op === 'erase' && Math.random() < 0.35) {
          const wx = (st.x1 ?? st.x0) / worldData.plazaPaintCanvas.width * 41.2 - 20.6;
          const wz = (st.y1 ?? st.y0) / worldData.plazaPaintCanvas.height * 35.2 - 18.6;
          activities.spawnParticle(wx, PLAZA_Y + 0.2, wz, 'water', 2, 0.9);
        }
      } else {
        worldData.applyGalleryStroke(st);
        ui?.refreshDoodlePad?.();
      }
    },
    onWorldPatch: (p) => {
      if (p.vehicles) vehicles.applyRemoteVehicles(p.vehicles, player.riding, false);
      if (p.ball) activities.applyBallState(p.ball);
      if (p.jukebox) {
        activities.setJukeboxState(Boolean(p.jukebox.playing), true);
        ui?.setJukeboxUI?.(Boolean(p.jukebox.playing));
      }
    },
    onWorldEvent: (ev) => activities.playRemoteEvent(ev)
  });

  function sendVehiclePatch(v, driverId = '') {
    network.sendWorldPatch({ vehicles: { [v.id]: vehicles.serializeVehicle(v, driverId) } });
  }

  function releaseRidingVehicle(v) {
    if (!v) return;
    v.speed = 0;
    v.hopY = 0; v.hopVy = 0;
    if (v.auto) vehicles.snapBusToRing(v);
    v.driverId = '';
    sendVehiclePatch(v, '');
  }

  // Camera state
  let camYaw = 0.08;
  let camPitch = 0.22;
  let camDist = 11.6;
  let targetCamDist = 11.6;
  let overviewMode = false;
  const camTarget = new THREE.Vector3(player.x, player.y + 2.0, player.z);
  const camPos = new THREE.Vector3(1.2, 5.2, 20.2);

  function findNearbyAction() {
    if (player.riding) return { kind: 'exitVehicle', icon: 'exit', label: '내리기 (E)' };
    if (activities.getState().sittingSpot) return { kind: 'standUp', icon: 'exit', label: '일어나기 (E)' };
    if (activities.getState().pianoOpen) return { kind: 'closePiano', icon: 'exit', label: '피아노 닫기 (E)' };

    let bestInt = null;
    let bestIntD = Infinity;
    for (const it of worldData.interactions) {
      const d = Math.hypot(player.x - it.x, player.z - it.z);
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
      releaseRidingVehicle(v);
      const sideX = Math.cos(v.yaw) * (v.colR + 1.45);
      const sideZ = -Math.sin(v.yaw) * (v.colR + 1.45);
      const [rx, rz] = worldData.resolveMove(v.x + sideX, v.z + sideZ, 0.88);
      player.x = rx; player.z = rz;
      player.y = worldData.getGroundY(rx, rz);
      player.vy = 0;
      player.activity = '';
      activities.spawnParticle(player.x, player.y + 0.5, player.z, 'dust', 3, 1.0);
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
    } else if (act.kind === 'flagQuiz') {
      ui.openQuizModal();
    } else if (act.kind === 'memoryGame') {
      ui.openMemoryModal();
    } else if (act.kind === 'raceStart') {
      activities.startRace(player);
    } else if (act.kind === 'flowerClock') {
      activities.chimeFlowerClock(player);
      network.sendWorldEvent('clock', player.x, player.y, player.z);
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
      network.sendWorldEvent('trophy', player.x, player.y, player.z);
    } else if (act.kind === 'stage') {
      activities.celebrateStage(player);
      network.sendWorldEvent('stage', player.x, player.y, player.z);
    } else if (act.kind === 'garage') {
      activities.tuneGarage(player, () => {
        const patch = vehicles.resetParkedVehicles(player.riding);
        if (Object.keys(patch).length) network.sendWorldPatch({ vehicles: patch });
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
    } else if (act.kind === 'fountain') {
      activities.tossFountainSparkle();
      network.sendWorldEvent('fountain', 0, PLAZA_Y, -1.0);
    } else if (act.kind === 'board') {
      const bv = act.vehicle;
      const taken = Array.from(network.remotePlayers.values()).some((r) => r.ridingId === bv.id);
      if (taken) {
        activities.spawnParticle(bv.x, bv.y + 1.6, bv.z, 'note', 2, 1.0);
        activities.playTone(220, 0.14, 'sawtooth', 0.05);
        return;
      }
      activities.standUp();
      activities.setPianoOpen(false);
      player.riding = bv;
      player.activity = bv.type;
      bv.speed = 0;
      bv.driverId = player.id;
      if (bv.auto) bv.customParked = true;
      sendVehiclePatch(bv, player.id);
      activities.spawnParticle(bv.x, bv.y + 1.2, bv.z, 'dust', 3, 1.0);
    }
  }

  function warpTo(wx, wz) {
    const [rx, rz] = worldData.resolveMove(wx, wz, 0.9, true);
    activities.standUp();
    activities.setPianoOpen(false);
    ui.closeNpcDialogue();
    ui.closeModals();
    if (player.riding) { const pv = player.riding; player.riding = null; releaseRidingVehicle(pv); }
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

  function handleSandbox(kind) {
    if (kind === 'fireworks') {
      activities.launchFireworks(player);
      network.sendWorldEvent('fireworks', player.x, player.y, player.z);
      player.activity = 'party';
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
        sendVehiclePatch(v, '');
        activities.spawnParticle(v.x, v.y + 1.2, v.z, 'sparkle', 8, 1.5);
        activities.playTone(440, 0.16, 'triangle', 0.09);
      }
    }
  }

  let paintPointerId = null;
  let lastPaintPt = null;

  const minimap = createMinimap({
    canvas: document.getElementById('minimap'),
    compassEl: document.getElementById('compass-needle'),
    worldData,
    onWarp: warpTo
  });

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
    onGalleryStroke: (st) => network.sendStroke({ ...st, target: 'gallery' }),
    onPlazaToolChange: () => { paintPointerId = null; lastPaintPt = null; },
    onPlazaClear: () => {
      const st = { target: 'plaza', op: 'clear' };
      worldData.applyPlazaStroke(st);
      network.sendStroke(st);
      activities.spawnParticle(0, PLAZA_Y + 0.4, -1.0, 'water', 14, 1.4);
      activities.playTone(330, 0.3, 'sine', 0.06);
    },
    onSound: (freq, dur) => activities.playTone(freq, dur, 'triangle', 0.09)
  });

  // Hydrate persisted lobby world (strokes, vehicles, ball, jukebox) for reloads / late joiners
  {
    const saved = network.getSavedWorld();
    for (const st of saved.galleryStrokes) worldData.applyGalleryStroke(st);
    for (const st of saved.plazaStrokes) worldData.applyPlazaStroke(st);
    ui.refreshDoodlePad?.();
    if (saved.world?.vehicles) vehicles.applyRemoteVehicles(saved.world.vehicles, null, true);
    if (saved.world?.ball) activities.applyBallState(saved.world.ball);
    if (saved.world?.jukebox?.playing) activities.setJukeboxState(true, true);
  }
  ui.setExprUI(player.expr);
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
      ui.setPlazaMode('off');
      activities.setPianoOpen(false);
      return;
    }
    if (e.code === 'KeyP' && !ui.isModalOpen()) {
      ui.setPlazaMode(ui.getPlazaTool().mode === 'off' ? 'paint' : 'off');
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

  // Unified Pointer Events Orbit (1-finger / left-or-right-button drag ANYWHERE including right half + 2-finger pinch zoom!)
  const camPointers = new Map();
  let lastPinchDist = 0;

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let lastWaterFx = 0;

  function paintAtPointer(e, first) {
    const tool = ui.getPlazaTool();
    if (tool.mode === 'off') return;
    const rect = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObject(worldData.plazaPaintMesh, false)[0];
    if (!hit) { lastPaintPt = null; return; }
    const { x: wx, z: wz } = hit.point;
    if (!worldData.isOnPlaza(wx, wz)) { lastPaintPt = null; return; }
    const [cx, cy] = worldData.worldToPlazaCanvas(wx, wz);
    const prev = first ? null : lastPaintPt;
    if (prev && Math.hypot(cx - prev[0], cy - prev[1]) < 5) return;
    const water = tool.mode === 'water';
    const st = {
      target: 'plaza',
      op: water ? 'erase' : 'draw',
      x0: +(prev ? prev[0] : cx).toFixed(1),
      y0: +(prev ? prev[1] : cy).toFixed(1),
      x1: +cx.toFixed(1),
      y1: +cy.toFixed(1),
      color: tool.color,
      size: water ? Math.round(tool.size * 1.7) : tool.size
    };
    worldData.applyPlazaStroke(st);
    network.sendStroke(st);
    lastPaintPt = [cx, cy];
    if (water && time - lastWaterFx > 0.07) {
      lastWaterFx = time;
      activities.spawnParticle(wx, PLAZA_Y + 0.25, wz, 'water', 3, 1.0);
      if (Math.random() < 0.12) activities.playTone(520 + Math.random() * 260, 0.07, 'sine', 0.035);
    } else if (!water && Math.random() < 0.06) {
      activities.playTone(300 + Math.random() * 120, 0.05, 'triangle', 0.025);
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (ui.getPlazaTool().mode !== 'off' && e.button === 0 && paintPointerId === null) {
      paintPointerId = e.pointerId;
      lastPaintPt = null;
      try { canvas.setPointerCapture(e.pointerId); } catch {}
      paintAtPointer(e, true);
      return;
    }
    // Allow left, middle, right mouse buttons AND touch/pen anywhere on canvas
    camPointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    if (camPointers.size === 2) {
      const [a, b] = Array.from(camPointers.values());
      lastPinchDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId === paintPointerId) { paintAtPointer(e, false); return; }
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
    if (e.pointerId === paintPointerId) { paintPointerId = null; lastPaintPt = null; return; }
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
  let lastVehMs = 0;
  let lastPosSaveMs = 0;
  window.addEventListener('pagehide', () => {
    if (!player.riding) savePlayerPos(player.x, player.z, player.yaw, player.expr);
  });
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
      vehicles: vehicles.list.map((v) => ({ id: v.id, x: +v.x.toFixed(2), z: +v.z.toFixed(2), driverId: v.driverId })),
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
      v.speed = 0; v.driverId = player.id;
      if (v.auto) v.customParked = true;
      player.x = v.x; player.y = v.y + v.seatY; player.z = v.z; player.yaw = v.yaw;
      sendVehiclePatch(v, player.id);
      return true;
    },
    openHub: (tab) => ui.openHub(tab),
    closeHub: () => ui.closeHub(),
    openArt: (id) => ui.openArtViewer(id),
    openLore: (tab) => ui.openLoreModal(tab),
    openDoodle: () => ui.openDoodleModal(),
    openAtelier: () => ui.openAtelierModal(),
    openQuiz: () => ui.openQuizModal(),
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
    paintPlaza: (wx, wz, color = '#d52b1e', size = 30, water = false) => {
      const [cx, cy] = worldData.worldToPlazaCanvas(wx, wz);
      const st = { target: 'plaza', op: water ? 'erase' : 'draw', x0: cx, y0: cy, x1: cx + 40, y1: cy, color, size };
      worldData.applyPlazaStroke(st);
      network.sendStroke(st);
      return [cx, cy];
    },
    plazaPixelAlpha: (wx, wz) => {
      const [cx, cy] = worldData.worldToPlazaCanvas(wx, wz);
      return worldData.plazaPaintCanvas.getContext('2d').getImageData(Math.round(cx), Math.round(cy), 1, 1).data[3];
    },
    galleryPixel: (x, y) => Array.from(worldData.doodleCanvas.getContext('2d').getImageData(x, y, 1, 1).data),
    sendGalleryStroke: (x0, y0, x1, y1, color = '#d52b1e', size = 12) => {
      const st = { target: 'gallery', op: 'draw', x0, y0, x1, y1, color, size };
      worldData.applyGalleryStroke(st);
      network.sendStroke(st);
    },
    getSavedWorld: () => network.getSavedWorld(),
    setPlazaMode: (m) => ui.setPlazaMode(m),
    closeModals: () => { ui.closeNpcDialogue(); ui.closeModals(); },
    getNPCs: () => npcs.map((n) => ({ country: n.country, name: n.name, x: n.x, z: n.z, wp: wps[n.curWp]?.id, stuckTime: n.stuckTime })),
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

  function updateNPCs(dt) {
    for (let i = 0; i < npcs.length; i++) {
      const n = npcs[i];
      let moving = false;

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
      if (distT < 0.85) {
        n.stuckTime = 0;
        n.wait -= dt;
        if (n.wait <= 0) {
          const choices = tgtNode.neighbors.filter((idx) => idx !== n.prevWp);
          const pool = choices.length ? choices : tgtNode.neighbors;
          n.prevWp = n.curWp;
          n.curWp = pool[Math.floor(Math.random() * pool.length)];
          n.wait = 0.9 + Math.random() * 2.2;
        }
      } else {
        moving = true;
        const oldX = n.x;
        const oldZ = n.z;
        const dx = (tx - n.x) / distT;
        const dz = (tz - n.z) / distT;
        let nx = n.x + dx * n.speed * dt;
        let nz = n.z + dz * n.speed * dt;
        for (let j = 0; j < npcs.length; j++) {
          if (i === j) continue;
          const sx = nx - npcs[j].x, sz = nz - npcs[j].z, sd = Math.hypot(sx, sz);
          if (sd > 0.01 && sd < 1.9) {
            const push = (1.9 - sd) * 0.25;
            nx += (sx / sd) * push;
            nz += (sz / sd) * push;
          }
        }
        const [rx, rz] = worldData.resolveMove(nx, nz, 0.88);
        const moved = Math.hypot(rx - oldX, rz - oldZ);
        if (moved < n.speed * dt * 0.25) {
          n.stuckTime += dt;
          if (n.stuckTime > 0.65) {
            let bestIdx = n.curWp;
            let bestD = Infinity;
            const candidates = tgtNode.neighbors.length ? tgtNode.neighbors : wps.map((_, idx) => idx);
            for (const cIdx of candidates) {
              if (cIdx === n.curWp) continue;
              const cd = Math.hypot(wps[cIdx].x - rx, wps[cIdx].z - rz);
              if (cd < bestD) { bestD = cd; bestIdx = cIdx; }
            }
            n.prevWp = n.curWp;
            n.curWp = bestIdx;
            n.stuckTime = 0;
          }
        } else {
          n.stuckTime = 0;
        }
        n.x = rx; n.z = rz;
        n.y = worldData.getGroundY(rx, rz);
        n.yaw += shortestAngleDiff(n.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 6);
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

    // Gentle ball-to-ball separation so avatars never clip into each other
    for (let i = 0; i < npcs.length; i++) {
      const a = npcs[i];
      if (!player.riding) {
        const dx = a.x - player.x, dz = a.z - player.z;
        const d = Math.hypot(dx, dz);
        const minD = 1.95;
        if (d < minD && d > 1e-3) {
          const push = (minD - d) * 0.45;
          const [rx, rz] = worldData.resolveMove(a.x + (dx / d) * push, a.z + (dz / d) * push, 0.78);
          a.x = rx; a.z = rz;
          a.y = worldData.getGroundY(rx, rz);
          a.ball.root.position.set(a.x, a.y, a.z);
        }
      }
      for (let j = i + 1; j < npcs.length; j++) {
        const b = npcs[j];
        const dx = a.x - b.x, dz = a.z - b.z;
        const d = Math.hypot(dx, dz);
        const minD = 1.80;
        if (d < minD && d > 1e-3) {
          const push = (minD - d) * 0.35;
          const nx = dx / d, nz = dz / d;
          const [ax, az] = worldData.resolveMove(a.x + nx * push, a.z + nz * push, 0.78);
          const [bx, bz] = worldData.resolveMove(b.x - nx * push, b.z - nz * push, 0.78);
          a.x = ax; a.z = az; a.y = worldData.getGroundY(ax, az); a.ball.root.position.set(a.x, a.y, a.z);
          b.x = bx; b.z = bz; b.y = worldData.getGroundY(bx, bz); b.ball.root.position.set(b.x, b.y, b.z);
        }
      }
    }
  }

  function animate(nowMs) {
    requestAnimationFrame(animate);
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
    if (player.splashCd > 0) player.splashCd = Math.max(0, player.splashCd - dt);
    if (player.danceTimer > 0) {
      player.danceTimer = Math.max(0, player.danceTimer - dt);
      if (player.danceTimer === 0 && player.activity === 'dance') player.activity = '';
    }

    if (player.riding) {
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

    player.squash *= Math.max(0, 1 - dt * 10);
    player.nextBlink -= dt;
    if (player.nextBlink <= 0) { player.blinkT = 0.13; player.nextBlink = 2.8 + Math.random() * 3.4; }
    if (player.blinkT > 0) { player.blinkT -= dt; playerBall.setExpr('Blink'); }
    else playerBall.setExpr(player.expr);

    const dancing = player.danceTimer > 0 && !player.riding;
    const hopOffset = dancing
      ? Math.abs(Math.sin(time * 9.5)) * 0.42
      : (player.grounded && !player.riding && player.hopPhase > 0 ? Math.abs(Math.sin(player.hopPhase)) * 0.24 : 0);
    const sqY = 1 - player.squash + (hopOffset > 0.12 ? 0.07 : 0);
    const sqXZ = 1 / Math.sqrt(Math.max(0.65, sqY));
    playerBall.root.position.set(player.x, player.y, player.z);
    playerBall.root.rotation.y = dancing ? player.yaw + time * 7.5 : player.yaw;
    playerBall.pivot.position.y = hopOffset;
    playerBall.pivot.rotation.x = player.lean;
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

    if (player.riding && nowMs - lastVehMs >= 130) {
      lastVehMs = nowMs;
      sendVehiclePatch(player.riding, player.id);
    }
    if (nowMs - lastPosSaveMs >= 2000) {
      lastPosSaveMs = nowMs;
      if (!player.riding) savePlayerPos(player.x, player.z, player.yaw, player.expr);
    }
    if (nowMs - lastNetMs >= 85) {
      lastNetMs = nowMs;
      network.sync({
        x: player.x, y: player.y, z: player.z, yaw: player.yaw,
        expr: player.expr, prop: player.prop, activity: player.activity,
        ridingId: player.riding ? player.riding.id : ''
      }, nowMs);
    }

    vehicles.update(dt, player.riding, network.remotePlayers, worldData);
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
    camTarget.lerp(new THREE.Vector3(player.x, lookY, player.z), Math.min(1, dt * 9));
    const maxP = insideShop ? Math.max(camPitch, 0.34) : camPitch;
    const desired = new THREE.Vector3(
      camTarget.x + Math.sin(camYaw) * Math.cos(maxP) * camDist,
      Math.max(worldData.getGroundY(camTarget.x + Math.sin(camYaw) * camDist, camTarget.z + Math.cos(camYaw) * camDist) + 1.2, camTarget.y + Math.sin(maxP) * camDist),
      camTarget.z + Math.cos(camYaw) * Math.cos(maxP) * camDist
    );
    const safePos = overviewMode ? desired : worldData.clampCameraPos(camTarget, desired);
    camPos.lerp(safePos, Math.min(1, dt * 10));
    camera.position.copy(camPos);
    camera.lookAt(camTarget);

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
    ui.updateOverlays(overlayPlayers, camera, window.innerWidth, window.innerHeight);

    minimap.draw({
      player, camYaw, npcs, remotePlayers: network.remotePlayers,
      vehicles: vehicles.list, time, dt, raceTarget: raceState.target
    });
  }

  requestAnimationFrame(animate);
}

try {
  boot().catch((err) => showWebGLFail(err?.message || String(err)));
} catch (err) {
  showWebGLFail(err?.message || String(err));
}
