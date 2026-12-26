import './style.css';
import * as THREE from 'three';
import { preloadAllModels } from './assets.js';
import { buildWorld, PLAZA_Y, bridgeHeight } from './world.js';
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
  const opts = {
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false
  };
  try {
    return new THREE.WebGLRenderer(opts);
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
          vec3 ground = vec3(0.28, 0.25, 0.22);
          vec3 horizon = vec3(1.0, 0.74, 0.46);
          vec3 zenith = vec3(0.22, 0.42, 0.76);
          vec3 col = mix(ground, horizon, smoothstep(0.32, 0.52, h));
          col = mix(col, zenith, smoothstep(0.52, 0.95, h));
          float sun = max(dot(normalize(vD), normalize(vec3(0.68, 0.38, 0.62))), 0.0);
          col += vec3(1.2, 0.85, 0.5) * pow(sun, 12.0) * 0.65;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    envScene.add(new THREE.Mesh(envGeo, envMat));
    const rt = pmrem.fromScene(envScene, 0.04);
    envGeo.dispose();
    envMat.dispose();
    pmrem.dispose();
    return rt.texture;
  } catch {
    return null;
  }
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
  renderer.toneMappingExposure = 0.88;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd99f72);
  scene.fog = new THREE.FogExp2(0xe2ad7f, 0.0038);

  const envTex = buildSkyEnvironment(renderer);
  if (envTex) {
    scene.environment = envTex;
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.55;
  }

  const camera = new THREE.PerspectiveCamera(54, window.innerWidth / Math.max(1, window.innerHeight), 0.25, 520);

  // Golden-hour Warsaw lighting (balanced contrast, zero white wash-out)
  const hemi = new THREE.HemisphereLight(0xffe6c4, 0x3b4439, 0.48);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffe4b5, 1.52);
  sun.position.set(62, 50, 54);
  sun.castShadow = true;
  const shadowRes = isMobile ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowRes, shadowRes);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 220;
  sun.shadow.camera.left = -78;
  sun.shadow.camera.right = 78;
  sun.shadow.camera.top = 78;
  sun.shadow.camera.bottom = -78;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  // Soft cool sky bounce fill from north-west so shaded faces read clearly
  const fill = new THREE.DirectionalLight(0x9fc2ea, 0.24);
  fill.position.set(-48, 28, -42);
  scene.add(fill);

  // Preload all 31 CC0 1.0 GLB assets before constructing world & vehicles
  await preloadAllModels();

  const worldData = buildWorld(scene);
  const vehicles = createVehicles(scene);
  const activities = createActivities(scene, worldData);

  // Local player profile & avatar
  const profile = loadLocalProfile();
  const playerBall = createCountryball(profile.country, 'Happy', '');
  const playerScale = 0.94;
  playerBall.root.scale.setScalar(playerScale);
  scene.add(playerBall.root);

  const player = {
    id: profile.id,
    x: 0,
    y: PLAZA_Y,
    z: 21.8,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw: 0.25, // Slight 3/4 welcome angle on spawn; turns smoothly along travel vector when moving
    scale: playerScale,
    expr: 'Happy',
    acc: '',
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

  // EXACTLY 12 silent European-only NPCs (7 PL, 2 DE, 1 CZ, 1 FR, 1 GB).
  // NPCs NEVER speak, NEVER show nicknames, and NEVER show speech bubbles!
  const npcSpecs = [
    { country: 'PL', acc: 'hussar',  x: -5.2,  z: 14.5, expr: 'Happy' },
    { country: 'PL', acc: 'rogat',   x: 6.4,   z: 13.8, expr: 'Neutral' },
    { country: 'PL', acc: 'plunger', x: 2.8,   z: 5.5,  expr: 'Joy' },
    { country: 'PL', acc: '',        x: -11.2, z: 6.8,  expr: 'Happy' },
    { country: 'PL', acc: '',        x: 31.2,  z: 7.4,  expr: 'Wink' },
    { country: 'PL', acc: '',        x: -30.5, z: 8.6,  expr: 'Happy' },
    { country: 'PL', acc: '',        x: 15.5,  z: 42.6, expr: 'Neutral' },
    { country: 'DE', acc: 'pickel',  x: -2.4,  z: 2.6,  expr: 'Neutral' },
    { country: 'DE', acc: '',        x: 29.8,  z: -0.6, expr: 'Happy' },
    { country: 'CZ', acc: '',        x: -5.2,  z: 20.6, expr: 'Joy' },
    { country: 'FR', acc: 'beret',   x: 34.0,  z: 0.4,  expr: 'Wink' },
    { country: 'GB', acc: 'tophat',  x: 42.4,  z: 14.0, expr: 'Neutral' }
  ];

  const npcBounds = [
    { x0: -14, x1: 20, z0: -8, z1: 30 },
    { x0: -14, x1: 20, z0: -8, z1: 30 },
    { x0: -14, x1: 20, z0: -8, z1: 30 },
    { x0: -14, x1: 20, z0: -8, z1: 30 },
    { x0: 25,  x1: 37, z0: 3,  z1: 22 },
    { x0: -38, x1: -24, z0: 3, z1: 22 },
    { x0: -12, x1: 32, z0: 41.2, z1: 45.2 },
    { x0: -14, x1: 20, z0: -8, z1: 30 },
    { x0: 25.5, x1: 36.5, z0: -4.2, z1: 0.8 },
    { x0: -14, x1: 12, z0: 14, z1: 26 },
    { x0: 25.5, x1: 36.5, z0: -4.2, z1: 0.8 },
    { x0: 40.5, x1: 49.0, z0: 10.5, z1: 17.5 }
  ];

  const npcs = npcSpecs.map((sp, i) => {
    const ball = createCountryball(sp.country, sp.expr, sp.acc);
    const sc = 0.84 + (i % 3) * 0.04;
    ball.root.scale.setScalar(sc);
    const gy = worldData.getGroundY(sp.x, sp.z);
    ball.root.position.set(sp.x, gy, sp.z);
    scene.add(ball.root);
    return {
      country: sp.country,
      expr: sp.expr,
      acc: sp.acc,
      x: sp.x,
      y: gy,
      z: sp.z,
      yaw: Math.random() * Math.PI * 2,
      tx: sp.x,
      tz: sp.z,
      wait: 0.8 + Math.random() * 2.5,
      hopPhase: Math.random() * Math.PI * 2,
      blinkT: 0,
      nextBlink: 2 + Math.random() * 4,
      bounds: npcBounds[i],
      scale: sc,
      ball
    };
  });

  // Remote real players (multiplayer via BroadcastChannel + Vercel /api/presence)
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
          const b = createCountryball(r.country, r.expr, r.acc);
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

  // Camera state (hero low-angle framing reveals sky, PKiN, shops, fountain & cars!)
  let camYaw = 0.14;
  let camPitch = 0.14;
  let camDist = 11.8;
  let targetCamDist = 11.8;
  let overviewMode = false;
  const camTarget = new THREE.Vector3(player.x, player.y + 2.35, player.z);
  const camPos = new THREE.Vector3(1.8, 4.1, 33.4);

  // Café chair seat spots derived from world.js table coordinates
  const cafeChairSpots = [];
  for (const [tx, tz] of [[27.4, -2.5], [34.6, -2.5]]) {
    cafeChairSpots.push({ x: tx - 1.32, z: tz, yaw: Math.PI * 0.5, seatY: PLAZA_Y + 0.52 });
    cafeChairSpots.push({ x: tx + 1.32, z: tz, yaw: -Math.PI * 0.5, seatY: PLAZA_Y + 0.52 });
  }

  function findNearbyAction() {
    if (player.riding) return { kind: 'exitVehicle', icon: 'exit' };
    if (activities.getState().sittingSpot) return { kind: 'standUp', icon: 'exit' };
    if (activities.getState().pianoOpen) return { kind: 'closePiano', icon: 'exit' };

    for (const ped of worldData.hatPedestals) {
      if (Math.hypot(player.x - ped.x, player.z - ped.z) < 2.5) {
        return { kind: 'hat', icon: 'hat', ped };
      }
    }
    if (Math.hypot(player.x - 31, player.z + 5.8) < 3.8) {
      return { kind: 'coffee', icon: 'coffee' };
    }
    for (const ch of cafeChairSpots) {
      if (Math.hypot(player.x - ch.x, player.z - ch.z) < 1.95) {
        return { kind: 'sit', icon: 'sit', spot: ch };
      }
    }
    if (Math.hypot(player.x + 34.2, player.z + 5.8) < 3.6) {
      return { kind: 'piano', icon: 'music' };
    }
    if (Math.hypot(player.x + 28.4, player.z + 8.4) < 3.2) {
      return { kind: 'jukebox', icon: 'music' };
    }
    if (Math.hypot(player.x + 26.2, player.z + 4.5) < 2.8 || Math.hypot(player.x + 26.2, player.z + 2.2) < 2.8) {
      return { kind: 'arcade', icon: 'arcade' };
    }
    if (Math.hypot(player.x, player.z - 12) < 4.3) {
      return { kind: 'fountain', icon: 'sparkle' };
    }
    for (const b of worldData.benches) {
      if (Math.hypot(player.x - b.x, player.z - b.z) < 2.6) {
        return { kind: 'sit', icon: 'sit', spot: b };
      }
    }
    if (Math.hypot(player.x - vehicles.tram.x, player.z - vehicles.tram.z) < 6.4) {
      return { kind: 'board', icon: 'car', vehicle: vehicles.tram };
    }
    let best = null;
    let bestD = Infinity;
    for (const v of vehicles.list) {
      const range = v.type === 'bus' ? 5.5 : 4.2;
      const d = Math.hypot(player.x - v.x, player.z - v.z);
      if (d < range && d < bestD) {
        best = v;
        bestD = d;
      }
    }
    if (best) return { kind: 'board', icon: 'car', vehicle: best };
    return null;
  }

  function triggerAction() {
    const act = findNearbyAction();
    if (!act) return;
    if (act.kind === 'exitVehicle') {
      const v = player.riding;
      player.riding = null;
      if (v.type === 'tram') {
        player.x = 16.2;
        player.z = Math.max(46, Math.min(86, v.z));
      } else {
        const sideX = Math.cos(v.yaw) * (v.colR + 1.4);
        const sideZ = -Math.sin(v.yaw) * (v.colR + 1.4);
        const [rx, rz] = worldData.resolveMove(v.x + sideX, v.z + sideZ, 0.88);
        player.x = rx;
        player.z = rz;
      }
      player.y = worldData.getGroundY(player.x, player.z);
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
    } else if (act.kind === 'hat') {
      player.acc = player.acc === act.ped.acc ? '' : act.ped.acc;
      playerBall.setAcc(player.acc);
      activities.spawnParticle(player.x, player.y + 1.7, player.z, 'sparkle', 8, 1.8);
    } else if (act.kind === 'coffee') {
      const on = activities.toggleCoffee(player, (show) => playerBall.setCoffee(show));
      player.activity = on ? 'coffee' : '';
    } else if (act.kind === 'sit') {
      const seated = activities.sitAt(act.spot, player);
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
    } else if (act.kind === 'arcade') {
      const playing = activities.toggleArcade();
      player.activity = playing ? 'arcade' : '';
      activities.spawnParticle(player.x, player.y + 1.6, player.z, 'sparkle', 5, 1.5);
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
    player.riding = null;
    player.x = rx;
    player.z = rz;
    player.y = worldData.getGroundY(rx, rz);
    player.vx = 0;
    player.vy = 0;
    player.vz = 0;
    player.activity = '';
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
      saveLocalProfile(profile.nick, profile.country);
      playerBall.setCountry(profile.country);
    },
    onToggleOverview: () => {
      overviewMode = !overviewMode;
      targetCamDist = overviewMode ? 36 : 11.8;
      if (overviewMode) camPitch = Math.max(camPitch, 0.62);
      else camPitch = 0.14;
    },
    onToggleMapZoom: () => minimap.toggleZoom(),
    onPianoNote: (idx) => activities.playPianoNote(idx, player)
  });

  ui.initPianoBar(activities.PIANO_NOTES);
  ui.btnAction.addEventListener('click', (e) => {
    e.stopPropagation();
    triggerAction();
  });

  // Keyboard controls
  const keys = new Set();
  window.addEventListener('keydown', (e) => {
    if (ui.isTyping()) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);

    if (e.code === 'KeyF') {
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
      targetCamDist = overviewMode ? 36 : 11.8;
      camPitch = overviewMode ? 0.62 : 0.14;
    } else if (e.code === 'KeyR') {
      overviewMode = false;
      camYaw = 0.14;
      camPitch = 0.14;
      targetCamDist = 11.8;
    } else if (e.code === 'Escape') {
      ui.closeHub();
      activities.setPianoOpen(false);
    } else if (e.code === 'Space' && !player.riding) {
      if (activities.getState().sittingSpot) {
        activities.standUp();
        player.y = worldData.getGroundY(player.x, player.z);
      } else if (player.grounded) {
        player.vy = 8.4;
        player.grounded = false;
        player.squash = -0.18;
      }
    } else if (e.code.startsWith('Digit')) {
      const idx = Number(e.code.slice(5)) - 1;
      if (idx >= 0 && idx < 8) {
        if (activities.getState().pianoOpen) {
          activities.playPianoNote(idx, player);
        } else if (EXPR_LIST[idx]) {
          player.expr = EXPR_LIST[idx];
          playerBall.setExpr(player.expr);
          ui.setExprUI(player.expr);
        }
      }
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  // Mouse orbit + wheel zoom
  let dragging = false;
  let lastMX = 0, lastMY = 0;
  canvas.addEventListener('mousedown', (e) => {
    dragging = true;
    lastMX = e.clientX;
    lastMY = e.clientY;
  });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastMX;
    const dy = e.clientY - lastMY;
    lastMX = e.clientX;
    lastMY = e.clientY;
    camYaw -= dx * 0.0056;
    camPitch = Math.max(0.08, Math.min(1.18, camPitch + dy * 0.0048));
  });
  window.addEventListener('mouseup', () => { dragging = false; });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    overviewMode = false;
    targetCamDist = Math.max(5.5, Math.min(44, targetCamDist + e.deltaY * 0.014));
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
        prev.x = t.clientX;
        prev.y = t.clientY;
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
        targetCamDist = Math.max(5.5, Math.min(44, targetCamDist - (d - lastPinchDist) * 0.045));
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
    joyX = kx / maxJoyR;
    joyY = ky / maxJoyR;
  };
  joyPad.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    joyId = e.pointerId;
    joyPad.setPointerCapture(e.pointerId);
    updateJoy(e.clientX, e.clientY);
  });
  joyPad.addEventListener('pointermove', (e) => {
    if (e.pointerId === joyId) updateJoy(e.clientX, e.clientY);
  });
  const resetJoy = (e) => {
    if (e.pointerId !== joyId) return;
    joyId = null;
    joyX = 0;
    joyY = 0;
    joyKnob.style.transform = 'translate(0px, 0px)';
  };
  joyPad.addEventListener('pointerup', resetJoy);
  joyPad.addEventListener('pointercancel', resetJoy);

  document.getElementById('btn-touch-jump').addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (!player.riding && player.grounded) {
      activities.standUp();
      player.vy = 8.4;
      player.grounded = false;
      player.squash = -0.18;
    }
  });

  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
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

  function animate(nowMs) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - prevMs) * 0.001));
    prevMs = nowMs;
    time += dt;

    // Input axes
    let inX = joyX;
    let inZ = joyY;
    if (!ui.isTyping()) {
      if (keys.has('KeyA') || keys.has('ArrowLeft')) inX -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) inX += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) inZ -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) inZ += 1;
    }
    const inLen = Math.hypot(inX, inZ);
    if (inLen > 1) { inX /= inLen; inZ /= inLen; }
    const sprinting = keys.has('ShiftLeft') || keys.has('ShiftRight');

    // Local Player Movement / Driving
    if (player.riding) {
      const v = player.riding;
      if (v.type === 'tram') {
        const throttle = -inZ;
        if (Math.abs(throttle) > 0.1) {
          v.speed += throttle * 14 * dt;
        } else {
          v.speed *= Math.max(0, 1 - dt * 2.8);
        }
        if (keys.has('Space')) v.speed *= Math.max(0, 1 - dt * 6);
        v.speed = Math.max(-10, Math.min(14, v.speed));
        v.z = Math.max(46, Math.min(86, v.z - v.speed * dt));
        v.y = bridgeHeight(18, v.z);
        player.x = v.x;
        player.y = v.y + v.seatY;
        player.z = v.z + v.seatZ;
        player.yaw = v.speed >= 0 ? Math.PI : 0;
      } else {
        const throttle = -inZ;
        const steer = -inX;
        const boost = sprinting ? 1.25 : 1.0;
        if (Math.abs(throttle) > 0.08) {
          v.speed += throttle * 20 * boost * dt;
        } else {
          v.speed *= Math.max(0, 1 - dt * 3.0);
        }
        if (keys.has('Space')) v.speed *= Math.max(0, 1 - dt * 6.5);
        v.speed = Math.max(-8, Math.min(v.maxSpeed * boost, v.speed));
        if (Math.abs(v.speed) > 0.35) {
          v.yaw += steer * 2.4 * dt * (v.speed >= 0 ? 1 : -1);
        }
        const nx = v.x + Math.sin(v.yaw) * v.speed * dt;
        const nz = v.z + Math.cos(v.yaw) * v.speed * dt;
        const [rx, rz] = worldData.resolveMove(nx, nz, v.colR);
        if (Math.hypot(rx - nx, rz - nz) > 0.04) v.speed *= 0.25;
        v.x = rx;
        v.z = rz;
        v.y = worldData.getGroundY(rx, rz);
        const bf = worldData.getGroundY(rx + Math.sin(v.yaw) * 1.1, rz + Math.cos(v.yaw) * 1.1);
        const bb = worldData.getGroundY(rx - Math.sin(v.yaw) * 1.1, rz - Math.cos(v.yaw) * 1.1);
        v.pitch = -Math.atan2(bf - bb, 2.2);
        vehicles.syncRidingMesh(v);
        player.x = v.x + Math.sin(v.yaw) * v.seatZ;
        player.z = v.z + Math.cos(v.yaw) * v.seatZ;
        player.y = v.y + v.seatY;
        player.yaw = v.yaw;
      }
      player.hopPhase = 0;
      player.lean = 0;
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
      const fX = -Math.sin(camYaw);
      const fZ = -Math.cos(camYaw);
      const rX = Math.cos(camYaw);
      const rZ = -Math.sin(camYaw);
      const moveX = fX * (-inZ) + rX * inX;
      const moveZ = fZ * (-inZ) + rZ * inX;
      const speed = (sprinting ? 12.2 : 8.2);
      if (Math.hypot(moveX, moveZ) > 0.08) {
        const len = Math.hypot(moveX, moveZ);
        const dx = moveX / len;
        const dz = moveZ / len;
        player.vx = dx * speed;
        player.vz = dz * speed;
        const targetYaw = Math.atan2(dx, dz);
        player.yaw += shortestAngleDiff(player.yaw, targetYaw) * Math.min(1, dt * 12);
        player.hopPhase += dt * (sprinting ? 16 : 11.5);
        player.lean += (0.14 - player.lean) * Math.min(1, dt * 8);
      } else {
        player.vx *= Math.max(0, 1 - dt * 14);
        player.vz *= Math.max(0, 1 - dt * 14);
        player.hopPhase = 0;
        player.lean *= Math.max(0, 1 - dt * 10);
      }
      const [rx, rz] = worldData.resolveMove(player.x + player.vx * dt, player.z + player.vz * dt, 0.85);
      player.x = rx;
      player.z = rz;

      const groundY = worldData.getGroundY(player.x, player.z);
      player.vy -= 22 * dt;
      player.y += player.vy * dt;
      if (player.y <= groundY) {
        if (!player.grounded && player.vy < -3.5) {
          player.squash = 0.22;
          activities.spawnParticle(player.x, groundY + 0.15, player.z, 'dust', 2, 0.7);
        }
        player.y = groundY;
        player.vy = 0;
        player.grounded = true;
      } else {
        player.grounded = false;
      }
    }

    // Player blink + squash recovery
    player.squash *= Math.max(0, 1 - dt * 10);
    player.nextBlink -= dt;
    if (player.nextBlink <= 0) {
      player.blinkT = 0.13;
      player.nextBlink = 2.8 + Math.random() * 3.4;
    }
    if (player.blinkT > 0) {
      player.blinkT -= dt;
      playerBall.setExpr('Blink');
    } else {
      playerBall.setExpr(player.expr);
    }
    const hopOffset = player.grounded && !player.riding && player.hopPhase > 0 ? Math.abs(Math.sin(player.hopPhase)) * 0.26 : 0;
    const sqY = 1 - player.squash + (hopOffset > 0.12 ? 0.08 : 0);
    const sqXZ = 1 / Math.sqrt(Math.max(0.65, sqY));
    playerBall.root.position.set(player.x, player.y, player.z);
    playerBall.root.rotation.y = player.yaw;
    playerBall.pivot.position.y = hopOffset;
    playerBall.pivot.rotation.x = player.lean;
    playerBall.pivot.scale.set(sqXZ, sqY, sqXZ);
    playerBall.shadowDisc.visible = !player.riding;

    if (player.bubbleTimer > 0) {
      player.bubbleTimer = Math.max(0, player.bubbleTimer - dt);
    }

    // Update 12 Silent European-only NPCs (zero speech, zero bubbles, zero nicknames!)
    for (let i = 0; i < npcs.length; i++) {
      const n = npcs[i];
      n.wait -= dt;
      const distT = Math.hypot(n.tx - n.x, n.tz - n.z);
      let moving = false;
      if (n.wait <= 0 && distT < 0.7) {
        const b = n.bounds;
        n.tx = b.x0 + Math.random() * (b.x1 - b.x0);
        n.tz = b.z0 + Math.random() * (b.z1 - b.z0);
        n.wait = 1.6 + Math.random() * 3.2;
      } else if (distT >= 0.7) {
        moving = true;
        const dx = (n.tx - n.x) / distT;
        const dz = (n.tz - n.z) / distT;
        const spd = 2.0;
        let nx = n.x + dx * spd * dt;
        let nz = n.z + dz * spd * dt;
        // Soft separation from other NPCs and local player
        for (let j = 0; j < npcs.length; j++) {
          if (i === j) continue;
          const sx = nx - npcs[j].x;
          const sz = nz - npcs[j].z;
          const sd = Math.hypot(sx, sz);
          if (sd > 0.01 && sd < 2.2) {
            nx += (sx / sd) * (2.2 - sd) * 0.45;
            nz += (sz / sd) * (2.2 - sd) * 0.45;
          }
        }
        const px = nx - player.x;
        const pz = nz - player.z;
        const pd = Math.hypot(px, pz);
        if (pd > 0.01 && pd < 2.2) {
          nx += (px / pd) * (2.2 - pd) * 0.35;
          nz += (pz / pd) * (2.2 - pd) * 0.35;
        }
        const [rx, rz] = worldData.resolveMove(nx, nz, 0.85);
        n.x = Math.max(n.bounds.x0, Math.min(n.bounds.x1, rx));
        n.z = Math.max(n.bounds.z0, Math.min(n.bounds.z1, rz));
        n.y = worldData.getGroundY(n.x, n.z);
        n.yaw += shortestAngleDiff(n.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 6);
        n.hopPhase += dt * 7.5;
      }
      n.nextBlink -= dt;
      if (n.nextBlink <= 0) {
        n.blinkT = 0.12;
        n.nextBlink = 2.8 + Math.random() * 4.5;
      }
      if (n.blinkT > 0) {
        n.blinkT -= dt;
        n.ball.setExpr('Blink');
      } else {
        n.ball.setExpr(n.expr);
      }
      n.ball.root.position.set(n.x, n.y, n.z);
      n.ball.root.rotation.y = n.yaw;
      n.ball.pivot.position.y = moving ? Math.abs(Math.sin(n.hopPhase)) * 0.18 : 0;
    }

    // Update remote real players smoothly
    for (const [id, r] of network.remotePlayers.entries()) {
      const b = remoteBalls.get(id);
      if (!b) continue;
      const dx = r.tx - r.x;
      const dz = r.tz - r.z;
      const moving = Math.hypot(dx, dz) > 0.06;
      r.x += dx * Math.min(1, dt * 8);
      r.y += (r.ty - r.y) * Math.min(1, dt * 8);
      r.z += dz * Math.min(1, dt * 8);
      r.yaw += shortestAngleDiff(r.yaw, r.tyaw) * Math.min(1, dt * 9);
      b.setCountry(r.country);
      b.setExpr(r.expr);
      b.setAcc(r.acc);
      b.setCoffee(r.activity === 'coffee');
      b.root.position.set(r.x, r.y, r.z);
      b.root.rotation.y = r.yaw;
      if (moving) r.hopPhase += dt * 10;
      else r.hopPhase = 0;
      b.pivot.position.y = moving ? Math.abs(Math.sin(r.hopPhase)) * 0.22 : 0;
      if (r.bubbleTimer > 0) r.bubbleTimer = Math.max(0, r.bubbleTimer - dt);
    }

    // Sync local player presence (BroadcastChannel throttled ~85ms, /api/presence ~480ms)
    if (nowMs - lastNetMs >= 85) {
      lastNetMs = nowMs;
      network.sync(
        {
          x: player.x,
          y: player.y,
          z: player.z,
          yaw: player.yaw,
          expr: player.expr,
          acc: player.acc,
          activity: player.activity,
          ridingId: player.riding ? player.riding.id : ''
        },
        nowMs
      );
    }

    // Vehicles, activities & dynamic world updates
    vehicles.update(dt, player.riding, worldData);
    activities.update(dt, player, time);
    const actState = activities.getState();

    // Smooth camera follow (pulls closer cleanly inside open-plan shops!)
    const activeShop = worldData.getActiveShop(player.x, player.z);
    const effDist = overviewMode
      ? targetCamDist
      : activeShop
        ? Math.min(targetCamDist, 8.2)
        : player.riding
          ? Math.max(targetCamDist, 12.2)
          : targetCamDist;
    camDist += (effDist - camDist) * Math.min(1, dt * 6);
    const lookY = player.y + (player.riding ? 1.4 : 1.5);
    camTarget.lerp(new THREE.Vector3(player.x, lookY, player.z), Math.min(1, dt * 9));
    const maxP = activeShop ? 0.58 : camPitch;
    const tx = camTarget.x + Math.sin(camYaw) * Math.cos(maxP) * camDist;
    const ty = Math.max(worldData.getGroundY(camTarget.x + Math.sin(camYaw) * camDist, camTarget.z + Math.cos(camYaw) * camDist) + 1.1, camTarget.y + Math.sin(maxP) * camDist);
    const tz = camTarget.z + Math.cos(camYaw) * Math.cos(maxP) * camDist;
    camPos.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, dt * 10));
    camera.position.copy(camPos);
    camera.lookAt(camTarget);

    worldData.update(time, dt, player, camPos, actState.jukeboxPlaying, actState.arcadePlaying);
    ui.updateAction(findNearbyAction());

    // Render scene
    renderer.render(scene, camera);

    // Project real-player-only overhead nicknames & chat bubbles (NEVER NPCs!)
    overlayPlayers.length = 0;
    overlayPlayers.push({
      id: player.id,
      nick: profile.nick,
      country: profile.country,
      isSelf: true,
      scale: player.scale,
      acc: player.acc,
      worldPos: playerBall.root.position,
      bubbleText: player.bubbleText,
      bubbleTimer: player.bubbleTimer
    });
    for (const [id, r] of network.remotePlayers.entries()) {
      const b = remoteBalls.get(id);
      if (!b) continue;
      overlayPlayers.push({
        id,
        nick: r.nick,
        country: r.country,
        isSelf: false,
        scale: 0.94,
        acc: r.acc,
        worldPos: b.root.position,
        bubbleText: r.bubbleText,
        bubbleTimer: r.bubbleTimer
      });
    }
    ui.updateOverlays(overlayPlayers, camera, window.innerWidth, window.innerHeight);

    minimap.draw({
      player,
      camYaw,
      npcs,
      remotePlayers: network.remotePlayers,
      vehicles: vehicles.list,
      tram: vehicles.tram,
      time,
      dt
    });
  }

  requestAnimationFrame(animate);
}

boot().catch((err) => {
  console.error('[polandball-metaverse] boot error:', err);
  showWebGLFail(err?.message || 'Unexpected startup error');
});
