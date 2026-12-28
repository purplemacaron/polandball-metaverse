import * as THREE from 'three';
import { buildSoccerBall } from './models.js';
import { PLAZA_Y } from './world.js';

const BGM_STORAGE_KEY = 'pb_mv_bgm_muted';
const BGM_BASE_VOL = 0.50;

const PIANO_NOTES = [
  { label: 'C', freq: 261.63, key: 'Digit1' },
  { label: 'D', freq: 293.66, key: 'Digit2' },
  { label: 'E', freq: 329.63, key: 'Digit3' },
  { label: 'F', freq: 349.23, key: 'Digit4' },
  { label: 'G', freq: 392.00, key: 'Digit5' },
  { label: 'A', freq: 440.00, key: 'Digit6' },
  { label: 'B', freq: 493.88, key: 'Digit7' },
  { label: 'C+', freq: 523.25, key: 'Digit8' }
];

function makeParticleTex(kind) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const ctx = cv.getContext('2d');
  if (kind === 'note') {
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 4;
    ctx.strokeText('♪', 32, 34);
    ctx.fillText('♪', 32, 34);
  } else if (kind === 'sparkle') {
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(32, 6);
    ctx.lineTo(39, 25);
    ctx.lineTo(58, 32);
    ctx.lineTo(39, 39);
    ctx.lineTo(32, 58);
    ctx.lineTo(25, 39);
    ctx.lineTo(6, 32);
    ctx.lineTo(25, 25);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'confetti') {
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(18, 12, 28, 40);
  } else if (kind === 'water') {
    ctx.fillStyle = '#60c5f1';
    ctx.beginPath();
    ctx.arc(32, 34, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(25, 26, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'paint') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(32, 32, 22, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255, 250, 240, 0.58)';
    ctx.beginPath();
    ctx.arc(32, 32, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createActivities(scene, worldData, { onBallSync, onScoreSync } = {}) {
  const texDust = makeParticleTex('dust');
  const texNote = makeParticleTex('note');
  const texSparkle = makeParticleTex('sparkle');
  const texConfetti = makeParticleTex('confetti');
  const texWater = makeParticleTex('water');
  const texPaint = makeParticleTex('paint');
  const particles = [];

  let audioCtx = null;
  let jukeboxTimer = null;
  let jukeboxStep = 0;
  let jukeboxPlaying = false;
  let pianoOpen = false;
  let sittingSpot = null;
  let hornIdx = 0;

  let bgmMuted = false;
  try {
    bgmMuted = localStorage.getItem(BGM_STORAGE_KEY) === '1';
  } catch {}
  let bgmUnlocked = false;
  let bgmDuckTimer = 0;
  const bgm = new Audio('/audio/bgm.mp3');
  bgm.loop = true;
  bgm.volume = BGM_BASE_VOL;
  bgm.preload = 'auto';
  bgm.playsInline = true;

  function syncBgmPlayback() {
    if (bgmMuted || jukeboxPlaying) {
      bgm.pause();
      return Promise.resolve(false);
    }
    bgm.volume = bgmDuckTimer > 0 ? 0.12 : BGM_BASE_VOL;
    if (!bgm.paused) {
      bgmUnlocked = true;
      return Promise.resolve(true);
    }
    try {
      const p = bgm.play();
      if (p && typeof p.then === 'function') {
        return p.then(() => {
          bgmUnlocked = true;
          return true;
        }).catch(() => false);
      }
      bgmUnlocked = true;
      return Promise.resolve(true);
    } catch {
      return Promise.resolve(false);
    }
  }

  function unlockBgm() {
    if (bgmMuted || jukeboxPlaying) return Promise.resolve(false);
    if (bgmUnlocked && !bgm.paused) return Promise.resolve(true);
    return syncBgmPlayback();
  }

  function toggleBgm() {
    bgmMuted = !bgmMuted;
    try { localStorage.setItem(BGM_STORAGE_KEY, bgmMuted ? '1' : '0'); } catch {}
    syncBgmPlayback();
    return bgmMuted;
  }

  function ensureAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playTone(freq, dur = 0.45, type = 'triangle', gainAmt = 0.12) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainAmt, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  function spawnParticle(x, y, z, kind = 'dust', count = 1, vyBase = 1.1, tintHex = null) {
    const map =
      kind === 'note' ? texNote :
      kind === 'sparkle' ? texSparkle :
      kind === 'confetti' ? texConfetti :
      kind === 'water' ? texWater :
      kind === 'paint' ? texPaint : texDust;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map,
        transparent: true,
        opacity: 0.92,
        depthWrite: false
      });
      if (kind === 'confetti') {
        const colors = [0xf43f5e, 0xfacc15, 0x38bdf8, 0x4ade80, 0xc084fc];
        mat.color = new THREE.Color(colors[i % colors.length]);
      } else if (kind === 'paint' && tintHex) {
        mat.color = new THREE.Color(tintHex);
      }
      const sp = new THREE.Sprite(mat);
      const a = Math.random() * Math.PI * 2;
      sp.position.set(x + Math.cos(a) * 0.25, y, z + Math.sin(a) * 0.25);
      const s =
        kind === 'note' ? 0.65 :
        kind === 'confetti' ? 0.34 :
        kind === 'sparkle' ? 0.48 :
        kind === 'water' ? 0.30 :
        kind === 'paint' ? 0.28 : 0.40;
      sp.scale.set(s, s, 1);
      scene.add(sp);
      particles.push({
        sp,
        vx: Math.cos(a) * (kind === 'note' ? 0.42 : (kind === 'confetti' ? 1.85 : (kind === 'water' || kind === 'paint' ? 1.45 : 0.92))),
        vy: vyBase + Math.random() * (kind === 'confetti' ? 2.4 : 0.7),
        vz: Math.sin(a) * (kind === 'note' ? 0.42 : (kind === 'confetti' ? 1.85 : (kind === 'water' || kind === 'paint' ? 1.45 : 0.92))),
        life: kind === 'note' ? 1.25 : (kind === 'confetti' ? 1.45 : (kind === 'water' || kind === 'paint' ? 0.48 : 0.75)),
        maxLife: kind === 'note' ? 1.25 : (kind === 'confetti' ? 1.45 : (kind === 'water' || kind === 'paint' ? 0.48 : 0.75)),
        grav: kind === 'dust' ? 1.1 : (kind === 'confetti' || kind === 'water' || kind === 'paint' ? 4.2 : 0.12)
      });
    }
  }

  let lastPaintSfx = 0;
  function emitPaintFx(x, z, color) {
    spawnParticle(x, PLAZA_Y + 0.22, z, 'paint', 3, 1.35, color);
    const now = performance.now();
    if (now - lastPaintSfx > 140) {
      lastPaintSfx = now;
      playTone(460 + Math.random() * 120, 0.06, 'sine', 0.04);
    }
  }

  function emitWaterFx(x, z) {
    spawnParticle(x, PLAZA_Y + 0.25, z, 'water', 4, 1.55);
    const now = performance.now();
    if (now - lastPaintSfx > 130) {
      lastPaintSfx = now;
      playTone(620 + Math.random() * 220, 0.09, 'sine', 0.045);
    }
  }

  // --- South-West Mini Soccer Pitch (crisp markings, penalty boxes, clean goals) ---
  const pitchX = -16.0;
  const pitchZ = 41.0;
  const pitchW = 14.0;
  const pitchH = 9.0;
  const pitchY = 0.04;
  const turf = new THREE.Mesh(
    new THREE.PlaneGeometry(pitchW + 0.8, pitchH + 0.8),
    new THREE.MeshStandardMaterial({ color: 0x4b9140, roughness: 0.88 })
  );
  turf.rotation.x = -Math.PI * 0.5;
  turf.position.set(pitchX, pitchY, pitchZ);
  turf.receiveShadow = true;
  scene.add(turf);

  const lineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.92 });
  const addLine = (w, h, lx, lz) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lineMat);
    m.rotation.x = -Math.PI * 0.5;
    m.position.set(pitchX + lx, pitchY + 0.012, pitchZ + lz);
    scene.add(m);
  };
  // Outer touchlines & goal lines
  addLine(pitchW, 0.14, 0, -pitchH * 0.5);
  addLine(pitchW, 0.14, 0,  pitchH * 0.5);
  addLine(0.14, pitchH, -pitchW * 0.5, 0);
  addLine(0.14, pitchH,  pitchW * 0.5, 0);
  // Halfway line & penalty boxes
  addLine(0.14, pitchH, 0, 0);
  for (const s of [-1, 1]) {
    addLine(2.2, 0.12, s * (pitchW * 0.5 - 1.1), -2.4);
    addLine(2.2, 0.12, s * (pitchW * 0.5 - 1.1),  2.4);
    addLine(0.12, 4.92, s * (pitchW * 0.5 - 2.2), 0);
  }
  const centerRing = new THREE.Mesh(new THREE.RingGeometry(1.38, 1.52, 32), lineMat);
  centerRing.rotation.x = -Math.PI * 0.5;
  centerRing.position.set(pitchX, pitchY + 0.014, pitchZ);
  scene.add(centerRing);
  const centerDot = new THREE.Mesh(new THREE.CircleGeometry(0.18, 16), lineMat);
  centerDot.rotation.x = -Math.PI * 0.5;
  centerDot.position.set(pitchX, pitchY + 0.015, pitchZ);
  scene.add(centerDot);

  const goalMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.30, metalness: 0.35 });
  const netMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.28, side: THREE.DoubleSide, roughness: 0.8 });
  const goalHalfW = 1.85;
  const goalH = 2.05;
  const goalDepth = 1.15;
  for (const gx of [pitchX - pitchW * 0.5, pitchX + pitchW * 0.5]) {
    const gGrp = new THREE.Group();
    const s = gx < pitchX ? -1 : 1;
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, goalH, 10), goalMat);
    p1.position.set(0, goalH * 0.5, -goalHalfW);
    const p2 = p1.clone();
    p2.position.set(0, goalH * 0.5, goalHalfW);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, goalHalfW * 2 + 0.14, 10), goalMat);
    bar.rotation.x = Math.PI * 0.5;
    bar.position.set(0, goalH, 0);
    // Clean back, top, and side net panels (open front!)
    const backNet = new THREE.Mesh(new THREE.PlaneGeometry(goalHalfW * 2, goalH), netMat);
    backNet.rotation.y = Math.PI * 0.5;
    backNet.position.set(s * goalDepth, goalH * 0.5, 0);
    const topNet = new THREE.Mesh(new THREE.PlaneGeometry(goalDepth, goalHalfW * 2), netMat);
    topNet.rotation.x = -Math.PI * 0.5;
    topNet.position.set(s * goalDepth * 0.5, goalH, 0);
    const sideNet1 = new THREE.Mesh(new THREE.PlaneGeometry(goalDepth, goalH), netMat);
    sideNet1.position.set(s * goalDepth * 0.5, goalH * 0.5, -goalHalfW);
    const sideNet2 = sideNet1.clone();
    sideNet2.position.set(s * goalDepth * 0.5, goalH * 0.5, goalHalfW);
    gGrp.add(p1, p2, bar, backNet, topNet, sideNet1, sideNet2);
    gGrp.position.set(gx, pitchY, pitchZ);
    scene.add(gGrp);
  }

  const ballMesh = buildSoccerBall(0.46);
  const soccer = { x: pitchX, y: pitchY + 0.46, z: pitchZ, vx: 0, vy: 0, vz: 0, r: 0.46, mesh: ballMesh, lastRemoteTs: 0, lastLocalKickMs: 0 };
  const _rollAxis = new THREE.Vector3();
  ballMesh.position.set(soccer.x, soccer.y, soccer.z);
  scene.add(ballMesh);

  const soccerScore = { left: 0, right: 0, lastRemoteTs: 0 };
  function applyRemoteScore(sc) {
    if (!sc) return;
    const ts = Number(sc.ts) || Date.now();
    if (ts < soccerScore.lastRemoteTs) return;
    soccerScore.lastRemoteTs = ts;
    soccerScore.left = Math.max(0, Math.floor(Number(sc.left) || 0));
    soccerScore.right = Math.max(0, Math.floor(Number(sc.right) || 0));
    worldData.updateSoccerScoreboard?.(soccerScore.left, soccerScore.right);
  }

  function resetSoccerScore() {
    soccerScore.left = 0;
    soccerScore.right = 0;
    soccerScore.lastRemoteTs = Date.now();
    worldData.updateSoccerScoreboard?.(0, 0);
    onScoreSync?.({ left: 0, right: 0 });
    soccer.x = pitchX;
    soccer.y = pitchY + soccer.r;
    soccer.z = pitchZ;
    soccer.vx = 0; soccer.vy = 0; soccer.vz = 0;
    soccer.lastLocalKickMs = Date.now();
    goalResetTimer = 0;
    ballOwnedLocally = false;
    spawnParticle(pitchX, pitchY + 1.0, pitchZ, 'sparkle', 10, 1.8);
    playTone(587.33, 0.14, 'triangle', 0.09);
    setTimeout(() => playTone(880.0, 0.16, 'triangle', 0.09), 90);
    onBallSync?.(getBallState());
  }

  const pitchMinX = pitchX - pitchW * 0.5 + soccer.r;
  const pitchMaxX = pitchX + pitchW * 0.5 - soccer.r;
  const pitchMinZ = pitchZ - pitchH * 0.5 + soccer.r;
  const pitchMaxZ = pitchZ + pitchH * 0.5 - soccer.r;

  function clampBallToPitch() {
    soccer.x = Math.max(pitchMinX, Math.min(pitchMaxX, soccer.x));
    soccer.z = Math.max(pitchMinZ, Math.min(pitchMaxZ, soccer.z));
    soccer.y = Math.max(pitchY + soccer.r, soccer.y);
  }

  function getBallState() {
    return {
      x: Number(soccer.x.toFixed(2)),
      y: Number(soccer.y.toFixed(2)),
      z: Number(soccer.z.toFixed(2)),
      vx: Number(soccer.vx.toFixed(2)),
      vy: Number(soccer.vy.toFixed(2)),
      vz: Number(soccer.vz.toFixed(2))
    };
  }

  function applyRemoteBall(bState) {
    if (!bState) return;
    if (ballOwnedLocally || (Date.now() - soccer.lastLocalKickMs < 1800)) return;
    const ts = Number(bState.ts) || Date.now();
    if (ts < soccer.lastRemoteTs) return;
    soccer.lastRemoteTs = ts;
    soccer.x = Number(bState.x) || soccer.x;
    soccer.y = Number(bState.y) || soccer.y;
    soccer.z = Number(bState.z) || soccer.z;
    soccer.vx = Number(bState.vx) || 0;
    soccer.vy = Number(bState.vy) || 0;
    soccer.vz = Number(bState.vz) || 0;
    clampBallToPitch();
  }

  // --- Interaction Handlers ---
  function setJukeboxPlaying(nextState, player = null) {
    const target = Boolean(nextState);
    if (target === jukeboxPlaying) return jukeboxPlaying;
    jukeboxPlaying = target;
    if (jukeboxPlaying) {
      ensureAudio();
      const melody = [261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 440.00, 349.23];
      jukeboxTimer = setInterval(() => {
        playTone(melody[jukeboxStep % melody.length], 0.34, 'sine', 0.085);
        if (jukeboxStep % 2 === 0) playTone(melody[jukeboxStep % melody.length] * 0.5, 0.25, 'triangle', 0.055);
        jukeboxStep++;
        spawnParticle(54.5, 2.3, 2.2, 'note', 1, 1.35);
      }, 360);
      if (player) spawnParticle(player.x, player.y + 1.8, player.z, 'note', 3, 1.4);
    } else if (jukeboxTimer) {
      clearInterval(jukeboxTimer);
      jukeboxTimer = null;
    }
    syncBgmPlayback();
    return jukeboxPlaying;
  }

  function toggleJukebox(player) {
    return setJukeboxPlaying(!jukeboxPlaying, player);
  }

  function playPianoNote(idx, player) {
    const note = PIANO_NOTES[idx];
    if (!note) return;
    bgmDuckTimer = 2.2;
    if (!bgm.paused && !bgmMuted) bgm.volume = 0.10;
    playTone(note.freq, 0.72, 'triangle', 0.15);
    playTone(note.freq * 2, 0.35, 'sine', 0.045);
    spawnParticle(player.x, player.y + 2.0, player.z, 'note', 1, 1.5);
  }

  function setPianoOpen(open) {
    pianoOpen = open;
    const bar = document.getElementById('piano-bar');
    if (bar) bar.classList.toggle('hidden', !open);
  }

  function orderCafeTreat(player) {
    playTone(587.33, 0.22, 'sine', 0.08);
    playTone(783.99, 0.28, 'sine', 0.06);
    spawnParticle(-48.5, 2.0, 44.0, 'dust', 6, 1.0);
    if (player) spawnParticle(player.x, player.y + 1.6, player.z, 'sparkle', 6, 1.4);
  }

  function celebrateStage(player) {
    playTone(523.25, 0.16, 'triangle', 0.11);
    setTimeout(() => playTone(659.25, 0.16, 'triangle', 0.11), 90);
    setTimeout(() => playTone(783.99, 0.32, 'triangle', 0.13), 180);
    spawnParticle(52.2, 2.6, -2.0, 'confetti', 18, 2.4);
    if (player) spawnParticle(player.x, player.y + 2.0, player.z, 'sparkle', 6, 1.8);
  }

  function celebrateTrophy(player) {
    playTone(659.25, 0.22, 'sine', 0.10);
    setTimeout(() => playTone(987.77, 0.36, 'sine', 0.10), 110);
    spawnParticle(-10.5, 2.8, -42.2, 'confetti', 16, 2.1);
    if (player) spawnParticle(player.x, player.y + 1.9, player.z, 'sparkle', 6, 1.6);
  }

  function triggerHorn(player) {
    const tones = [[340, 420], [290, 365], [440, 554]];
    const [f1, f2] = tones[hornIdx % tones.length];
    playTone(f1, 0.24, 'sawtooth', 0.06);
    playTone(f2, 0.24, 'sawtooth', 0.05);
    if (player) spawnParticle(player.x, player.y + 1.9, player.z, 'note', 1, 1.2);
  }

  function tuneGarage(player, resetFn) {
    hornIdx = (hornIdx + 1) % 3;
    triggerHorn(player);
    resetFn?.();
    spawnParticle(45.5, 2.0, 44.0, 'sparkle', 8, 1.5);
  }

  function tossFountainSparkle() {
    playTone(880, 0.28, 'sine', 0.08);
    playTone(1174.66, 0.36, 'sine', 0.06);
    spawnParticle(0, PLAZA_Y + 2.6, -1.0, 'sparkle', 10, 2.2);
  }

  function chimeFlowerClock(player) {
    const notes = [659.25, 587.33, 523.25, 392.0, 523.25, 659.25];
    notes.forEach((f, i) => setTimeout(() => playTone(f, 0.42, 'sine', 0.09), i * 165));
    spawnParticle(-16.0, 1.8, 67.5, 'note', 4, 1.6);
    spawnParticle(-16.0, 1.5, 67.5, 'sparkle', 10, 2.0);
    if (player) spawnParticle(player.x, player.y + 1.8, player.z, 'sparkle', 5, 1.4);
  }

  // --- MINI-GAME 3: 3D Geneva Lakeside Checkpoint Time-Attack Race ---
  const RACE_POINTS = [
    { x:  32.0, z:  -2.0 },
    { x:   0.0, z: -28.0 },
    { x: -32.0, z:  -2.0 },
    { x: -32.0, z:  59.0 },
    { x:   0.0, z:  73.0 },
    { x:  32.0, z:  59.0 },
    { x:  36.0, z:  26.0 }
  ];
  const BEST_RACE_KEY = 'pb_mv_race_best_v5';
  let bestRaceTime = 0;
  try { bestRaceTime = Number(localStorage.getItem(BEST_RACE_KEY)) || 0; } catch {}

  const raceRingGrp = new THREE.Group();
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xd52b1e, emissive: 0xd52b1e, emissiveIntensity: 0.75, roughness: 0.25 });
  const ringTorus = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.16, 12, 32), ringMat);
  ringTorus.position.y = 2.65;
  raceRingGrp.add(ringTorus);
  const beaconBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.42, 18.0, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef2f2, transparent: true, opacity: 0.32, depthWrite: false })
  );
  beaconBeam.position.y = 9.0;
  raceRingGrp.add(beaconBeam);
  raceRingGrp.visible = false;
  scene.add(raceRingGrp);

  const race = { active: false, idx: 0, elapsed: 0, lastFinish: 0, finishFlash: 0 };

  function placeRaceRing() {
    const pt = RACE_POINTS[race.idx];
    if (!pt) { raceRingGrp.visible = false; return; }
    raceRingGrp.position.set(pt.x, worldData.getGroundY(pt.x, pt.z), pt.z);
    raceRingGrp.visible = true;
  }

  function startRace(player) {
    race.active = true;
    race.idx = 0;
    race.elapsed = 0;
    race.finishFlash = 0;
    placeRaceRing();
    playTone(523.25, 0.16, 'triangle', 0.11);
    setTimeout(() => playTone(783.99, 0.28, 'triangle', 0.12), 130);
    if (player) spawnParticle(player.x, player.y + 1.8, player.z, 'sparkle', 8, 1.8);
  }

  function cancelRace() {
    race.active = false;
    raceRingGrp.visible = false;
  }

  function sitAt(spot, player) {
    if (sittingSpot === spot) {
      sittingSpot = null;
      return false;
    }
    sittingSpot = spot;
    player.x = spot.x;
    player.z = spot.z;
    player.y = spot.seatY;
    player.yaw = spot.yaw ?? player.yaw;
    player.squash = 0.18;
    return true;
  }

  function standUp() {
    sittingSpot = null;
  }

  function summonSoccerBall(player) {
    const inPitch =
      player.x >= pitchMinX && player.x <= pitchMaxX &&
      player.z >= pitchMinZ && player.z <= pitchMaxZ;
    if (inPitch) {
      const fx = Math.sin(player.yaw || 0) * 2.0;
      const fz = Math.cos(player.yaw || 0) * 2.0;
      soccer.x = Math.max(pitchMinX, Math.min(pitchMaxX, player.x + fx));
      soccer.z = Math.max(pitchMinZ, Math.min(pitchMaxZ, player.z + fz));
      soccer.vx = fx * 1.2;
      soccer.vz = fz * 1.2;
    } else {
      soccer.x = pitchX;
      soccer.z = pitchZ;
      soccer.vx = 0;
      soccer.vz = 0;
    }
    soccer.y = pitchY + soccer.r + 1.2;
    soccer.vy = 2.4;
    playTone(392.0, 0.16, 'triangle', 0.10);
    spawnParticle(soccer.x, soccer.y, soccer.z, 'sparkle', 6, 1.5);
    onBallSync?.(getBallState());
  }

  function launchFireworks(pos) {
    const chords = [523.25, 659.25, 783.99, 1046.5];
    chords.forEach((f, idx) => setTimeout(() => playTone(f, 0.28, 'triangle', 0.10), idx * 75));
    spawnParticle(pos.x, (pos.y || 0) + 2.2, pos.z, 'confetti', 22, 2.8);
    spawnParticle(pos.x, (pos.y || 0) + 2.6, pos.z, 'sparkle', 10, 2.4);
  }

  let lastBallKickSyncMs = 0;
  let lastKickSfxMs = 0;
  let ballOwnedLocally = false;
  let goalResetTimer = 0;

  function update(dt, player) {
    if (bgmDuckTimer > 0) {
      bgmDuckTimer = Math.max(0, bgmDuckTimer - dt);
      if (bgmDuckTimer === 0 && !bgmMuted && !jukeboxPlaying) {
        bgm.volume = BGM_BASE_VOL;
      }
    }

    if (Math.random() < dt * 2.2) {
      spawnParticle(0, PLAZA_Y + 2.8, -1.0, 'sparkle', 1, 1.3);
    }

    if (race.active) {
      race.elapsed += dt;
      ringTorus.rotation.y += dt * 2.2;
      const pt = RACE_POINTS[race.idx];
      if (pt && Math.hypot(player.x - pt.x, player.z - pt.z) < 4.5) {
        spawnParticle(pt.x, worldData.getGroundY(pt.x, pt.z) + 2.0, pt.z, 'sparkle', 10, 2.0);
        race.idx++;
        if (race.idx >= RACE_POINTS.length) {
          race.active = false;
          raceRingGrp.visible = false;
          race.lastFinish = race.elapsed;
          race.finishFlash = 5.0;
          if (!bestRaceTime || race.elapsed < bestRaceTime) {
            bestRaceTime = race.elapsed;
            try { localStorage.setItem(BEST_RACE_KEY, bestRaceTime.toFixed(2)); } catch {}
          }
          playTone(523.25, 0.14, 'triangle', 0.12);
          setTimeout(() => playTone(659.25, 0.14, 'triangle', 0.12), 90);
          setTimeout(() => playTone(783.99, 0.16, 'triangle', 0.12), 180);
          setTimeout(() => playTone(1046.5, 0.42, 'triangle', 0.14), 270);
          spawnParticle(player.x, player.y + 2.2, player.z, 'confetti', 24, 2.6);
        } else {
          playTone(587.33 + race.idx * 55, 0.22, 'triangle', 0.11);
          placeRaceRing();
        }
      }
    } else if (race.finishFlash > 0) {
      race.finishFlash = Math.max(0, race.finishFlash - dt);
    }

    // Realistic Pitch-Contained Soccer Physics (2x substeps, true elastic dribble/shot, open goal mouth, crossbar & post bounce, quaternion roll)
    const floor = pitchY + soccer.r;
    const goalLineLeft = pitchX - pitchW * 0.5;
    const goalLineRight = pitchX + pitchW * 0.5;
    if (goalResetTimer > 0) {
      goalResetTimer = Math.max(0, goalResetTimer - dt);
      soccer.vx *= Math.max(0, 1 - dt * 5.5);
      soccer.vz *= Math.max(0, 1 - dt * 5.5);
      soccer.vy -= 19.6 * dt;
      soccer.x = Math.max(goalLineLeft - goalDepth + soccer.r, Math.min(goalLineRight + goalDepth - soccer.r, soccer.x + soccer.vx * dt));
      soccer.z = Math.max(pitchZ - goalHalfW + soccer.r, Math.min(pitchZ + goalHalfW - soccer.r, soccer.z + soccer.vz * dt));
      soccer.y = Math.max(floor, soccer.y + soccer.vy * dt);
      if (goalResetTimer === 0) {
        soccer.x = pitchX; soccer.y = floor; soccer.z = pitchZ;
        soccer.vx = 0; soccer.vy = 0; soccer.vz = 0;
        ballOwnedLocally = false;
        onBallSync?.(getBallState());
      }
    } else {
      const subSteps = 2;
      const sdt = dt / subSteps;
      for (let step = 0; step < subSteps; step++) {
        // 1) Player-Ball contact
        const dx = soccer.x - player.x;
        const dz = soccer.z - player.z;
        const dist = Math.hypot(dx, dz);
        const minSep = 1.18;
        if (!player.riding && !player.balloonRide && dist < minSep && dist > 0.0001 && Math.abs(player.y - (soccer.y - soccer.r)) < 1.35) {
          const nx = dx / dist;
          const nz = dz / dist;
          soccer.x = player.x + nx * (minSep + 0.015);
          soccer.z = player.z + nz * (minSep + 0.015);

          const pvx = player.vx || 0;
          const pvz = player.vz || 0;
          const pSpeed = Math.hypot(pvx, pvz);
          const relVn = (pvx - soccer.vx) * nx + (pvz - soccer.vz) * nz;

          if (pSpeed < 0.45) {
            if (relVn > 0) {
              soccer.vx += nx * relVn * 1.35;
              soccer.vz += nz * relVn * 1.35;
            }
          } else {
            const isPowerShot = pSpeed > 9.4 || !player.grounded;
            const aimX0 = nx * 0.48 + (pvx / pSpeed) * 0.52;
            const aimZ0 = nz * 0.48 + (pvz / pSpeed) * 0.52;
            const al = Math.hypot(aimX0, aimZ0) || 1;
            const aimX = aimX0 / al;
            const aimZ = aimZ0 / al;
            const kickSpeed = isPowerShot
              ? Math.min(15.2, pSpeed * 1.32 + 2.6)
              : Math.min(9.5, pSpeed * 1.14 + 0.75);
            soccer.vx = aimX * kickSpeed;
            soccer.vz = aimZ * kickSpeed;
            if (isPowerShot && soccer.y <= floor + 0.16) {
              soccer.vy = Math.min(4.4, 2.4 + (pSpeed - 9.0) * 0.35);
            }
          }

          ballOwnedLocally = true;
          soccer.lastLocalKickMs = Date.now();
          const now = performance.now();
          if (now - lastKickSfxMs > 170) {
            lastKickSfxMs = now;
            const hard = Math.hypot(soccer.vx, soccer.vz) > 10.0;
            playTone(hard ? 140 : 195, 0.08, 'triangle', hard ? 0.09 : 0.05);
            spawnParticle(soccer.x, floor, soccer.z, 'dust', hard ? 3 : 1, 0.7);
          }
          if (now - lastBallKickSyncMs > 140) {
            lastBallKickSyncMs = now;
            onBallSync?.(getBallState());
          }
        }

        // 2) Integrate position
        let nextBX = soccer.x + soccer.vx * sdt;
        let nextBZ = soccer.z + soccer.vz * sdt;
        soccer.vy -= 19.6 * sdt;
        soccer.y += soccer.vy * sdt;
        if (soccer.y <= floor) {
          soccer.y = floor;
          if (soccer.vy < -1.1) soccer.vy = -soccer.vy * 0.54;
          else soccer.vy = 0;
        }

        // 3) Collide with all 4 vertical goal posts
        for (const [px, pz] of [
          [goalLineLeft, pitchZ - goalHalfW], [goalLineLeft, pitchZ + goalHalfW],
          [goalLineRight, pitchZ - goalHalfW], [goalLineRight, pitchZ + goalHalfW]
        ]) {
          const pdx = nextBX - px;
          const pdz = nextBZ - pz;
          const pd = Math.hypot(pdx, pdz);
          const pMin = soccer.r + 0.10;
          if (pd < pMin && pd > 0.0001 && soccer.y < goalH + 0.18) {
            const pnx = pdx / pd, pnz = pdz / pd;
            nextBX = px + pnx * pMin;
            nextBZ = pz + pnz * pMin;
            const dot = soccer.vx * pnx + soccer.vz * pnz;
            if (dot < 0) {
              soccer.vx -= 1.8 * dot * pnx;
              soccer.vz -= 1.8 * dot * pnz;
              playTone(540, 0.08, 'sine', 0.06);
            }
          }
        }

        // 4) Crossbar collision
        const inGoalMouthZ = Math.abs(nextBZ - pitchZ) < (goalHalfW - soccer.r * 0.35);
        if (inGoalMouthZ && Math.abs(soccer.y - goalH) < soccer.r + 0.09) {
          if (Math.abs(nextBX - goalLineLeft) < soccer.r + 0.12) {
            soccer.vx = Math.abs(soccer.vx) * 0.72 + 1.2;
            soccer.vy = (soccer.y >= goalH ? 1 : -1) * Math.max(1.8, Math.abs(soccer.vy) * 0.65);
            playTone(560, 0.08, 'sine', 0.06);
          } else if (Math.abs(nextBX - goalLineRight) < soccer.r + 0.12) {
            soccer.vx = -Math.abs(soccer.vx) * 0.72 - 1.2;
            soccer.vy = (soccer.y >= goalH ? 1 : -1) * Math.max(1.8, Math.abs(soccer.vy) * 0.65);
            playTone(560, 0.08, 'sine', 0.06);
          }
        }

        // 5) Sideline bounce
        if (nextBZ < pitchMinZ) { nextBZ = pitchMinZ; soccer.vz = Math.abs(soccer.vz) * 0.74; }
        else if (nextBZ > pitchMaxZ) { nextBZ = pitchMaxZ; soccer.vz = -Math.abs(soccer.vz) * 0.74; }

        // 6) Open Goal Mouth vs Endline Wall
        const underCrossbar = soccer.y < goalH - soccer.r * 0.2;
        if (inGoalMouthZ && underCrossbar) {
          if (nextBX < goalLineLeft - soccer.r * 0.35 || nextBX > goalLineRight + soccer.r * 0.35) {
            const scoredLeftGoal = nextBX < goalLineLeft;
            if (scoredLeftGoal) soccerScore.right++;
            else soccerScore.left++;
            worldData.updateSoccerScoreboard?.(soccerScore.left, soccerScore.right);
            onScoreSync?.({ left: soccerScore.left, right: soccerScore.right });
            spawnParticle(nextBX, soccer.y + 0.9, nextBZ, 'confetti', 20, 2.5);
            playTone(659.25, 0.20, 'triangle', 0.10);
            setTimeout(() => playTone(880.0, 0.28, 'triangle', 0.10), 110);
            soccer.x = Math.max(goalLineLeft - goalDepth + soccer.r, Math.min(goalLineRight + goalDepth - soccer.r, nextBX));
            soccer.z = nextBZ;
            soccer.vx *= 0.22;
            soccer.vz *= 0.22;
            goalResetTimer = 0.9;
            break;
          } else {
            soccer.x = nextBX;
            soccer.z = nextBZ;
          }
        } else {
          if (nextBX < pitchMinX) { nextBX = pitchMinX; soccer.vx = Math.abs(soccer.vx) * 0.74; }
          else if (nextBX > pitchMaxX) { nextBX = pitchMaxX; soccer.vx = -Math.abs(soccer.vx) * 0.74; }
          soccer.x = nextBX;
          soccer.z = nextBZ;
        }

        // 7) Grass rolling resistance vs air drag
        const onGround = soccer.y <= floor + 0.03;
        const drag = onGround ? Math.exp(-1.55 * sdt) : Math.exp(-0.25 * sdt);
        soccer.vx *= drag;
        soccer.vz *= drag;
      }

      if (ballOwnedLocally && Math.hypot(soccer.vx, soccer.vz) < 0.09 && soccer.y <= floor + 0.02) {
        soccer.vx = 0;
        soccer.vz = 0;
        ballOwnedLocally = false;
        onBallSync?.(getBallState());
      }
    }

    // Physically accurate quaternion rolling along velocity vector
    ballMesh.position.set(soccer.x, soccer.y, soccer.z);
    const rollDist = Math.hypot(soccer.vx, soccer.vz) * dt;
    if (rollDist > 0.0005) {
      _rollAxis.set(soccer.vz, 0, -soccer.vx).normalize();
      ballMesh.rotateOnWorldAxis(_rollAxis, rollDist / soccer.r);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.sp.position.x += p.vx * dt;
      p.sp.position.y += p.vy * dt;
      p.sp.position.z += p.vz * dt;
      p.vy -= p.grav * dt;
      p.life -= dt;
      p.sp.material.opacity = Math.max(0, p.life / p.maxLife);
      if (p.life <= 0) {
        scene.remove(p.sp);
        p.sp.material.dispose();
        particles.splice(i, 1);
      }
    }
  }

  return {
    PIANO_NOTES,
    playPianoNote,
    setPianoOpen,
    toggleJukebox,
    setJukeboxPlaying,
    orderCafeTreat,
    celebrateStage,
    celebrateTrophy,
    triggerHorn,
    tuneGarage,
    tossFountainSparkle,
    chimeFlowerClock,
    summonSoccerBall,
    launchFireworks,
    emitPaintFx,
    emitWaterFx,
    getBallState,
    applyRemoteBall,
    applyRemoteScore,
    resetSoccerScore,
    startRace,
    cancelRace,
    playTone,
    sitAt,
    standUp,
    spawnParticle,
    unlockBgm,
    toggleBgm,
    isBgmMuted: () => bgmMuted,
    isBgmPlaying: () => !bgm.paused,
    update,
    getRaceState: () => ({
      active: race.active,
      idx: race.idx,
      total: RACE_POINTS.length,
      elapsed: race.elapsed,
      lastFinish: race.lastFinish,
      finishFlash: race.finishFlash,
      best: bestRaceTime,
      target: race.active ? RACE_POINTS[race.idx] : null
    }),
    getState: () => ({ jukeboxPlaying, pianoOpen, sittingSpot, bgmMuted })
  };
}
