import * as THREE from 'three';
import { buildSoccerBall } from './models.js';
import { PLAZA_Y } from './world.js';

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
    ctx.fillStyle = '#fef9c3';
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
  } else {
    const g = ctx.createRadialGradient(32, 32, 3, 32, 32, 28);
    g.addColorStop(0, 'rgba(255,250,240,0.85)');
    g.addColorStop(1, 'rgba(255,250,240,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createActivities(scene, worldData) {
  const texDust = makeParticleTex('dust');
  const texNote = makeParticleTex('note');
  const texSparkle = makeParticleTex('sparkle');
  const particles = [];

  let audioCtx = null;
  let jukeboxTimer = null;
  let jukeboxStep = 0;
  let jukeboxPlaying = false;
  let pcActive = false;
  let pianoOpen = false;
  let sittingSpot = null;
  let galleryMood = 0;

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

  function spawnParticle(x, y, z, kind = 'dust', count = 1, vyBase = 1.1) {
    const map = kind === 'note' ? texNote : (kind === 'sparkle' ? texSparkle : texDust);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({ map, transparent: true, opacity: 0.9, depthWrite: false });
      const sp = new THREE.Sprite(mat);
      const a = Math.random() * Math.PI * 2;
      sp.position.set(x + Math.cos(a) * 0.25, y, z + Math.sin(a) * 0.25);
      const s = kind === 'note' ? 0.65 : (kind === 'sparkle' ? 0.46 : 0.40);
      sp.scale.set(s, s, 1);
      scene.add(sp);
      particles.push({
        sp,
        vx: Math.cos(a) * (kind === 'note' ? 0.42 : 0.90),
        vy: vyBase + Math.random() * 0.65,
        vz: Math.sin(a) * (kind === 'note' ? 0.42 : 0.90),
        life: kind === 'note' ? 1.25 : 0.72,
        maxLife: kind === 'note' ? 1.25 : 0.72,
        grav: kind === 'dust' ? 1.1 : 0.08
      });
    }
  }

  // --- Plaza Mini Soccer Turf + 2 Goals + Stylized Soccer Ball ---
  const goalZ = 17.5;
  const turf = new THREE.Mesh(
    new THREE.PlaneGeometry(10.0, 6.2),
    new THREE.MeshStandardMaterial({ color: 0x5d9d4a, roughness: 0.92 })
  );
  turf.rotation.x = -Math.PI * 0.5;
  turf.position.set(-10.5, PLAZA_Y + 0.015, goalZ);
  turf.receiveShadow = true;
  scene.add(turf);

  const lineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.85 });
  const midLine = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 5.8), lineMat);
  midLine.rotation.x = -Math.PI * 0.5;
  midLine.position.set(-10.5, PLAZA_Y + 0.022, goalZ);
  scene.add(midLine);

  const goalMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.35 });
  const netMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.5, wireframe: true });
  for (const gx of [-14.8, -6.2]) {
    const gGrp = new THREE.Group();
    const s = gx < -10 ? -1 : 1;
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.9, 8), goalMat);
    p1.position.set(0, 0.95, -1.6);
    const p2 = p1.clone();
    p2.position.set(0, 0.95, 1.6);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.28, 8), goalMat);
    bar.rotation.x = Math.PI * 0.5;
    bar.position.set(0, 1.9, 0);
    const net = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.9, 3.2), netMat);
    net.position.set(s * 0.48, 0.95, 0);
    gGrp.add(p1, p2, bar, net);
    gGrp.position.set(gx, PLAZA_Y, goalZ);
    scene.add(gGrp);
  }

  const ballMesh = buildSoccerBall(0.44);
  const soccer = { x: -10.5, y: PLAZA_Y + 0.44, z: goalZ, vx: 0, vy: 0, vz: 0, r: 0.44, mesh: ballMesh };
  ballMesh.position.set(soccer.x, soccer.y, soccer.z);
  scene.add(ballMesh);

  function toggleJukebox(player) {
    jukeboxPlaying = !jukeboxPlaying;
    if (jukeboxPlaying) {
      ensureAudio();
      const melody = [261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 440.00, 349.23];
      jukeboxTimer = setInterval(() => {
        playTone(melody[jukeboxStep % melody.length], 0.34, 'sine', 0.085);
        if (jukeboxStep % 2 === 0) playTone(melody[jukeboxStep % melody.length] * 0.5, 0.25, 'triangle', 0.055);
        jukeboxStep++;
        spawnParticle(-30.6, PLAZA_Y + 2.2, -8.8, 'note', 1, 1.35);
      }, 360);
      spawnParticle(player.x, player.y + 1.8, player.z, 'note', 2, 1.4);
    } else if (jukeboxTimer) {
      clearInterval(jukeboxTimer);
      jukeboxTimer = null;
    }
    return jukeboxPlaying;
  }

  function playPianoNote(idx, player) {
    const note = PIANO_NOTES[idx];
    if (!note) return;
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
    spawnParticle(28.3, PLAZA_Y + 2.0, -7.2, 'dust', 5, 1.0);
    spawnParticle(player.x, player.y + 1.6, player.z, 'sparkle', 5, 1.4);
  }

  function togglePCDesk(spot, player) {
    if (sittingSpot === spot) {
      sittingSpot = null;
      pcActive = false;
      return false;
    }
    sittingSpot = spot;
    pcActive = true;
    player.x = spot.x;
    player.z = spot.z;
    player.y = spot.seatY;
    player.yaw = spot.yaw;
    player.squash = 0.18;
    playTone(440, 0.08, 'square', 0.05);
    spawnParticle(player.x, player.y + 1.4, player.z, 'sparkle', 4, 1.2);
    return true;
  }

  function ringGalleryChime() {
    galleryMood = (galleryMood + 1) % 3;
    worldData.setGalleryMood(galleryMood);
    playTone(659.25, 0.45, 'sine', 0.09);
    playTone(987.77, 0.58, 'sine', 0.07);
    spawnParticle(45.6, PLAZA_Y + 1.75, 14.0, 'sparkle', 9, 1.8);
  }

  function tossFountainSparkle() {
    playTone(880, 0.3, 'sine', 0.08);
    playTone(1174.66, 0.38, 'sine', 0.06);
    spawnParticle(0, PLAZA_Y + 2.1, 12, 'sparkle', 9, 2.2);
  }

  function sitAt(spot, player) {
    if (sittingSpot) {
      sittingSpot = null;
      pcActive = false;
      return false;
    }
    sittingSpot = spot;
    pcActive = false;
    player.x = spot.x;
    player.z = spot.z;
    player.y = spot.seatY;
    player.yaw = spot.yaw ?? player.yaw;
    player.squash = 0.18;
    return true;
  }

  function standUp() {
    sittingSpot = null;
    pcActive = false;
  }

  function update(dt, player, time) {
    if (Math.random() < dt * 2.4) {
      spawnParticle(0, PLAZA_Y + 2.6, 12, 'sparkle', 1, 1.3);
    }

    // Soccer ball kick & bounce physics
    const dx = soccer.x - player.x;
    const dz = soccer.z - player.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 1.28 && dist > 0.01 && Math.abs(player.y - (soccer.y - soccer.r)) < 1.6) {
      const nx = dx / dist;
      const nz = dz / dist;
      soccer.vx = nx * 9.5;
      soccer.vz = nz * 9.5;
      soccer.vy = 2.6;
      playTone(150, 0.12, 'triangle', 0.09);
      spawnParticle(soccer.x, soccer.y, soccer.z, 'dust', 2, 0.9);
    }

    soccer.x += soccer.vx * dt;
    soccer.z += soccer.vz * dt;
    soccer.vy -= 14 * dt;
    soccer.y += soccer.vy * dt;
    const floor = worldData.getGroundY(soccer.x, soccer.z) + soccer.r;
    if (soccer.y <= floor) {
      soccer.y = floor;
      if (soccer.vy < -1.2) soccer.vy = -soccer.vy * 0.48;
      else soccer.vy = 0;
    }
    const drag = Math.max(0, 1 - dt * 1.4);
    soccer.vx *= drag;
    soccer.vz *= drag;
    if (soccer.x < -14.8 || soccer.x > -6.2) {
      soccer.x = Math.max(-14.8, Math.min(-6.2, soccer.x));
      if (Math.abs(soccer.z - goalZ) < 1.55) {
        spawnParticle(soccer.x, soccer.y + 1.0, soccer.z, 'sparkle', 7, 2.0);
        playTone(659.25, 0.25, 'triangle', 0.09);
        soccer.x = -10.5; soccer.z = goalZ; soccer.vx = 0; soccer.vz = 0;
      } else {
        soccer.vx *= -0.75;
      }
    }
    if (soccer.z < 14.2 || soccer.z > 20.6) {
      soccer.z = Math.max(14.2, Math.min(20.6, soccer.z));
      soccer.vz *= -0.75;
    }
    ballMesh.position.set(soccer.x, soccer.y, soccer.z);
    ballMesh.rotation.z -= soccer.vx * dt * 1.8;
    ballMesh.rotation.x += soccer.vz * dt * 1.8;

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

    if (jukeboxPlaying && Math.hypot(player.x + 31, player.z + 4) < 8) {
      player.squash = Math.abs(Math.sin(time * 7.2)) * 0.14;
    }
  }

  return {
    PIANO_NOTES,
    playPianoNote,
    setPianoOpen,
    toggleJukebox,
    orderCafeTreat,
    togglePCDesk,
    ringGalleryChime,
    tossFountainSparkle,
    sitAt,
    standUp,
    spawnParticle,
    update,
    getState: () => ({ jukeboxPlaying, pcActive, pianoOpen, sittingSpot })
  };
}
