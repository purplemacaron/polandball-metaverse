import './style.css';
import * as THREE from 'three';
import { buildWorld, PLAZA_Y } from './world.js';
import { createCountryball, EXPR_LIST } from './polandball.js';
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
          vec3 ground = vec3(0.42, 0.48, 0.36);
          vec3 horizon = vec3(1.0, 0.90, 0.78);
          vec3 zenith = vec3(0.28, 0.58, 0.90);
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
  renderer.toneMappingExposure = 1.03;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8ec5ef);
  scene.fog = new THREE.Fog(0xd8eaf8, 108, 255);

  const envTex = buildSkyEnvironment(renderer);
  if (envTex) {
    scene.environment = envTex;
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.50;
  }

  const camera = new THREE.PerspectiveCamera(54, window.innerWidth / Math.max(1, window.innerHeight), 0.25, 520);

  // Cohesive crisp sunlit stylized game lighting
  const hemi = new THREE.HemisphereLight(0xf6fbff, 0x678a52, 0.88);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff4dd, 1.62);
  sun.position.set(78, 96, 72);
  sun.castShadow = true;
  const shadowRes = isMobile ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowRes, shadowRes);
  sun.shadow.camera.near = 15;
  sun.shadow.camera.far = 310;
  sun.shadow.camera.left = -98;
  sun.shadow.camera.right = 98;
  sun.shadow.camera.top = 98;
  sun.shadow.camera.bottom = -98;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xbde0fc, 0.34);
  fill.position.set(-70, 44, -64);
  scene.add(fill);

  // Wait briefly for crisp Korean webfont before painting 3D architectural signs (1.2s offline guard)
  if (document.fonts && document.fonts.ready) {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]);
  }

  const worldData = buildWorld(scene);
  const vehicles = createVehicles(scene);
  const activities = createActivities(scene, worldData);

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
    hopPhase: 0,
    squash: 0,
    lean: 0,
    blinkT: 0,
    nextBlink: 2.8,
    bubbleText: '',
    bubbleTimer: 0
  };
  playerBall.root.position.set(player.x, player.y, player.z);
  playerBall.root.rotation.y = player.yaw;

  // EXACTLY 12 silent free-roaming European-only NPCs (7 PL, 2 DE, 1 CZ, 1 FR, 1 GB with top hat + monocle)
  // Randomly spawned across ALL waypoints including inside all 7 functional buildings — ZERO speech/nicknames!
  const npcCountries = ['PL', 'PL', 'PL', 'PL', 'PL', 'PL', 'PL', 'DE', 'DE', 'CZ', 'FR', 'GB'];
  const npcExprs = ['Happy', 'Joy', 'Neutral', 'Wink'];
  const wps = worldData.CITY_WAYPOINTS;
  const wpIndices = shuffleArray(wps.map((_, idx) => idx));

  const npcs = npcCountries.map((country, i) => {
    const startIdx = wpIndices[i % wpIndices.length];
    const startNode = wps[startIdx];
    const sx = startNode.x;
    const sz = startNode.z;
    const expr = npcExprs[i % npcExprs.length];
    // GB automatically wears authentic top hat + monocle!
    const ball = createCountryball(country, expr, country === 'GB' ? 'tophat_monocle' : '');
    const sc = 0.84 + (i % 3) * 0.04;
    ball.root.scale.setScalar(sc);
    const gy = worldData.getGroundY(sx, sz);
    ball.root.position.set(sx, gy, sz);
    scene.add(ball.root);
    return {
      country,
      expr,
      x: sx,
      y: gy,
      z: sz,
      yaw: Math.random() * Math.PI * 2,
      curWp: startIdx,
      prevWp: -1,
      stuckTime: 0,
      wait: 0.4 + Math.random() * 2.0,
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

  const network = createNetwork({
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
    }
  });

  // Camera state
  let camYaw = 0.08;
  let camPitch = 0.22;
  let camDist = 11.4;
  let targetCamDist = 11.4;
  let overviewMode = false;
  const camTarget = new THREE.Vector3(player.x, player.y + 2.0, player.z);
  const camPos = new THREE.Vector3(1.2, 5.2, 19.8);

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

    let bestCar = null;
    let bestCarD = Infinity;
    for (const v of vehicles.list) {
      const range = v.type === 'bus' ? 5.2 : 4.1;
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
    if (ui.isModalOpen()) {
      ui.closeModals();
      return;
    }
    const act = findNearbyAction();
    if (!act) return;
    if (act.kind === 'exitVehicle') {
      const v = player.riding;
      player.riding = null;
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
    } else if (act.kind === 'stage') {
      activities.celebrateStage(player);
    } else if (act.kind === 'garage') {
      activities.tuneGarage(player, () => vehicles.resetParkedVehicles(player.riding));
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
    } else if (act.kind === 'board') {
      activities.standUp();
      activities.setPianoOpen(false);
      player.riding = act.vehicle;
      player.activity = act.vehicle.type;
      activities.spawnParticle(act.vehicle.x, act.vehicle.y + 1.2, act.vehicle.z, 'dust', 3, 1.0);
    }
  }

  function warpTo(wx, wz) {
    const [rx, rz] = worldData.resolveMove(wx, wz, 0.9);
    activities.standUp();
    activities.setPianoOpen(false);
    ui.closeModals();
    player.riding = null;
    player.x = rx; player.z = rz;
    player.y = worldData.getGroundY(rx, rz);
    player.vx = 0; player.vy = 0; player.vz = 0;
    player.activity = '';
    worldData.snapRoofs(player);
    activities.spawnParticle(rx, player.y + 1.0, rz, 'sparkle', 5, 1.3);
    return [rx, rz];
  }

  const minimap = createMinimap({
    canvas: document.getElementById('minimap'),
    compassEl: document.getElementById('compass-needle'),
    worldData,
    onWarp: warpTo
  });

  ui = createUI({
    profile,
    roomId: network.roomId,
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
    },
    onPropChange: (nextProp) => applyProp(nextProp),
    onToggleOverview: () => {
      overviewMode = !overviewMode;
      targetCamDist = overviewMode ? 56 : 12.2;
      camPitch = overviewMode ? 0.68 : 0.22;
    },
    onToggleMapZoom: () => minimap.toggleZoom(),
    onToggleBgm: () => activities.toggleBgm(),
    onPianoNote: (idx) => activities.playPianoNote(idx, player)
  });

  ui.setBgmMutedUI(activities.isBgmMuted());
  ui.initPianoBar(activities.PIANO_NOTES);
  ui.btnAction.addEventListener('click', (e) => {
    e.stopPropagation();
    triggerAction();
  });

  // Unlock BGM cleanly on first user interaction
  const unlockOnce = () => activities.unlockBgm();
  window.addEventListener('pointerdown', unlockOnce, { once: true, passive: true });
  window.addEventListener('keydown', unlockOnce, { once: true });
  window.addEventListener('touchstart', unlockOnce, { once: true, passive: true });

  // Keyboard controls (ALL interactions unified on E key, M toggles BGM!)
  const keys = new Set();
  window.addEventListener('keydown', (e) => {
    if (ui.isTyping()) return;
    if (e.code === 'Escape') {
      ui.closeHub();
      ui.closeModals();
      activities.setPianoOpen(false);
      return;
    }
    if (e.code === 'KeyM') {
      const muted = activities.toggleBgm();
      ui.setBgmMutedUI(muted);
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
      targetCamDist = overviewMode ? 56 : 12.2;
      camPitch = overviewMode ? 0.68 : 0.22;
    } else if (e.code === 'KeyR') {
      overviewMode = false;
      camYaw = 0.08; camPitch = 0.22; targetCamDist = 12.2;
    } else if (e.code === 'Space') {
      if (player.riding) {
        activities.triggerHorn(player);
      } else if (activities.getState().sittingSpot) {
        activities.standUp();
        player.y = worldData.getGroundY(player.x, player.z);
      } else if (player.grounded) {
        player.vy = 8.4; player.grounded = false; player.squash = -0.18;
      }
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

  // Mouse orbit + wheel zoom
  let dragging = false, lastMX = 0, lastMY = 0;
  canvas.addEventListener('mousedown', (e) => { dragging = true; lastMX = e.clientX; lastMY = e.clientY; });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    camYaw -= (e.clientX - lastMX) * 0.0056;
    camPitch = Math.max(0.08, Math.min(1.18, camPitch + (e.clientY - lastMY) * 0.0048));
    lastMX = e.clientX; lastMY = e.clientY;
  });
  window.addEventListener('mouseup', () => { dragging = false; });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    overviewMode = false;
    targetCamDist = Math.max(5.5, Math.min(64, targetCamDist + e.deltaY * 0.016));
  }, { passive: false });

  // Multi-touch 1-finger orbit + 2-finger pinch-to-zoom
  const activeTouches = new Map();
  let lastPinchDist = 0;
  canvas.addEventListener('touchstart', (e) => {
    for (const t of e.changedTouches) activeTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
    if (activeTouches.size === 2) {
      const [a, b] = Array.from(activeTouches.values());
      lastPinchDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
  }, { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    if (activeTouches.size === 1) {
      const t = e.changedTouches[0];
      const prev = activeTouches.get(t.identifier);
      if (prev) {
        camYaw -= (t.clientX - prev.x) * 0.0068;
        camPitch = Math.max(0.08, Math.min(1.18, camPitch + (t.clientY - prev.y) * 0.0054));
        prev.x = t.clientX; prev.y = t.clientY;
      }
    } else if (activeTouches.size >= 2) {
      for (const t of e.changedTouches) {
        const prev = activeTouches.get(t.identifier);
        if (prev) { prev.x = t.clientX; prev.y = t.clientY; }
      }
      const [a, b] = Array.from(activeTouches.values());
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastPinchDist > 8) {
        overviewMode = false;
        targetCamDist = Math.max(5.5, Math.min(64, targetCamDist - (d - lastPinchDist) * 0.055));
      }
      lastPinchDist = d;
    }
  }, { passive: true });
  const endTouch = (e) => {
    for (const t of e.changedTouches) activeTouches.delete(t.identifier);
    if (activeTouches.size < 2) lastPinchDist = 0;
  };
  canvas.addEventListener('touchend', endTouch, { passive: true });
  canvas.addEventListener('touchcancel', endTouch, { passive: true });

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
    if (!player.riding && player.grounded) {
      activities.standUp();
      player.vy = 8.4; player.grounded = false; player.squash = -0.18;
    }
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

  // Lightweight safe test hook for automated visual verification
  window.__PB_DEBUG__ = {
    warpTo,
    setCam: (yaw, pitch, dist) => {
      overviewMode = false;
      camYaw = yaw; camPitch = pitch; targetCamDist = dist; camDist = dist;
    },
    triggerAction,
    getPlayer: () => ({ x: player.x, y: player.y, z: player.z, prop: player.prop, riding: player.riding?.id || null }),
    getState: () => ({
      bgmMuted: activities.isBgmMuted(),
      npcCount: npcs.length,
      shopCount: worldData.SHOPS.length,
      inside: worldData.isInsideShop(player.x, player.z)?.id || null
    }),
    boardVehicle: (id) => {
      const v = vehicles.list.find((c) => c.id === id);
      if (!v) return false;
      player.riding = v;
      player.x = v.x; player.y = v.y + v.seatY; player.z = v.z; player.yaw = v.yaw;
      return true;
    },
    openArt: (id) => ui.openArtViewer(id),
    openLore: (tab) => ui.openLoreModal(tab),
    openDoodle: () => ui.openDoodleModal(),
    closeModals: () => ui.closeModals(),
    getNPCs: () => npcs.map((n) => ({ country: n.country, x: n.x, z: n.z, wp: wps[n.curWp]?.id, stuckTime: n.stuckTime })),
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
      const tgtNode = wps[n.curWp];
      const tx = tgtNode.x;
      const tz = tgtNode.z;
      const distT = Math.hypot(tx - n.x, tz - n.z);
      let moving = false;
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
        // Gentle lateral separation so NPCs don't stack on top of each other without pushing into walls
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
            // Find nearest unobstructed neighbor (or closest waypoint overall) to unstick immediately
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

    // Gentle ball-to-ball separation so no two countryballs ever clip/merge into each other
    for (let i = 0; i < npcs.length; i++) {
      const a = npcs[i];
      // Separate from player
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
      // Separate from other NPCs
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
    if (!ui.isTyping() && !ui.isModalOpen()) {
      if (keys.has('KeyA') || keys.has('ArrowLeft')) inX -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) inX += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) inZ -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) inZ += 1;
    }
    const inLen = Math.hypot(inX, inZ);
    if (inLen > 1) { inX /= inLen; inZ /= inLen; }
    const sprinting = keys.has('ShiftLeft') || keys.has('ShiftRight');

    if (player.riding) {
      const v = player.riding;
      const throttle = -inZ, steer = -inX, boost = sprinting ? 1.25 : 1.0;
      if (Math.abs(throttle) > 0.08) v.speed += throttle * 20 * boost * dt;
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
      vehicles.syncRidingMesh(v);
      player.x = v.x + Math.sin(v.yaw) * v.seatZ;
      player.z = v.z + Math.cos(v.yaw) * v.seatZ;
      player.y = v.y + v.seatY;
      player.yaw = v.yaw;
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
      const speed = sprinting ? 12.2 : 8.2;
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
      const [rx, rz] = worldData.resolveMove(player.x + player.vx * dt, player.z + player.vz * dt, 0.85);
      player.x = rx; player.z = rz;
      const groundY = worldData.getGroundY(player.x, player.z);
      player.vy -= 22 * dt;
      player.y += player.vy * dt;
      if (player.y <= groundY) {
        if (!player.grounded && player.vy < -3.5) {
          player.squash = 0.22;
          activities.spawnParticle(player.x, groundY + 0.15, player.z, 'dust', 2, 0.7);
        }
        player.y = groundY; player.vy = 0; player.grounded = true;
      } else {
        player.grounded = false;
      }
    }

    player.squash *= Math.max(0, 1 - dt * 10);
    player.nextBlink -= dt;
    if (player.nextBlink <= 0) { player.blinkT = 0.13; player.nextBlink = 2.8 + Math.random() * 3.4; }
    if (player.blinkT > 0) { player.blinkT -= dt; playerBall.setExpr('Blink'); }
    else playerBall.setExpr(player.expr);

    const hopOffset = player.grounded && !player.riding && player.hopPhase > 0 ? Math.abs(Math.sin(player.hopPhase)) * 0.24 : 0;
    const sqY = 1 - player.squash + (hopOffset > 0.12 ? 0.07 : 0);
    const sqXZ = 1 / Math.sqrt(Math.max(0.65, sqY));
    playerBall.root.position.set(player.x, player.y, player.z);
    playerBall.root.rotation.y = player.yaw;
    playerBall.pivot.position.y = hopOffset;
    playerBall.pivot.rotation.x = player.lean;
    playerBall.pivot.scale.set(sqXZ, sqY, sqXZ);
    playerBall.shadowDisc.visible = !player.riding;

    if (player.bubbleTimer > 0) player.bubbleTimer = Math.max(0, player.bubbleTimer - dt);

    // 12 Free-roaming silent European NPCs navigating the wall-free doorway graph!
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
      b.root.rotation.y = r.yaw;
      r.hopPhase = moving ? r.hopPhase + dt * 10 : 0;
      b.pivot.position.y = moving ? Math.abs(Math.sin(r.hopPhase)) * 0.2 : 0;
      if (r.bubbleTimer > 0) r.bubbleTimer = Math.max(0, r.bubbleTimer - dt);
    }

    if (nowMs - lastNetMs >= 85) {
      lastNetMs = nowMs;
      network.sync({
        x: player.x, y: player.y, z: player.z, yaw: player.yaw,
        expr: player.expr, prop: player.prop, activity: player.activity,
        ridingId: player.riding ? player.riding.id : ''
      }, nowMs);
    }

    vehicles.update(dt, player.riding, player);
    activities.update(dt, player);
    const actState = activities.getState();

    // Smooth camera with unobstructed indoor fade zoom + solid wall guard!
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

    // Real-player-only borderless overhead nicknames & chat bubbles (height adapts to tall hats!)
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
      vehicles: vehicles.list, time, dt
    });
  }

  requestAnimationFrame(animate);
}

try {
  boot().catch((err) => showWebGLFail(err?.message || String(err)));
} catch (err) {
  showWebGLFail(err?.message || String(err));
}
