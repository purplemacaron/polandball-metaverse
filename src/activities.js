import * as THREE from 'three';
import { instantiateModel } from './assets.js';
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
    ctx.fillStyle = '#e0f2fe';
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

  // Web Audio Synth (lazy init on user gesture)
  let audioCtx = null;
  let jukeboxTimer = null;
  let jukeboxStep = 0;
  let jukeboxPlaying = false;
  let arcadePlaying = false;
  let pianoOpen = false;
  let coffeeActive = false;
  let sittingSpot = null;

  function ensureAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, dur = 0.45, type = 'triangle', gainAmt = 0.14) {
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
      const s = kind === 'note' ? 0.65 : (kind === 'sparkle' ? 0.45 : 0.42);
      sp.scale.set(s, s, 1);
      scene.add(sp);
      particles.push({
        sp,
        vx: Math.cos(a) * (kind === 'note' ? 0.45 : 0.95),
        vy: vyBase + Math.random() * 0.7,
        vz: Math.sin(a) * (kind === 'note' ? 0.45 : 0.95),
        life: kind === 'note' ? 1.25 : 0.7,
        maxLife: kind === 'note' ? 1.25 : 0.7,
        grav: kind === 'dust' ? 1.2 : 0.1
      });
    }
  }

  // --- Plaza 3D Physics Soccer Ball + 2 Mini Goals ---
  const goalMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.35 });
  const netMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.55, wireframe: true });
  const goalZ = 17.5;
  for (const gx of [-14.8, -6.2]) {
    const gGrp = new THREE.Group();
    const s = gx < -10 ? -1 : 1;
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 1.9, 8), goalMat);
    p1.position.set(0, 0.95, -1.6);
    const p2 = p1.clone();
    p2.position.set(0, 0.95, 1.6);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 3.28, 8), goalMat);
    bar.rotation.x = Math.PI * 0.5;
    bar.position.set(0, 1.9, 0);
    const net = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.9, 3.2), netMat);
    net.position.set(s * 0.48, 0.95, 0);
    gGrp.add(p1, p2, bar, net);
    gGrp.position.set(gx, PLAZA_Y, goalZ);
    scene.add(gGrp);
  }

  const ballMesh = instantiateModel('soccer-ball', { targetWidth: 0.88 });
  const soccer = { x: -10.5, y: PLAZA_Y, z: goalZ, vx: 0, vy: 0, vz: 0, r: 0.44, mesh: ballMesh };
  ballMesh.position.set(soccer.x, soccer.y, soccer.z);
  scene.add(ballMesh);

  function toggleJukebox(player) {
    jukeboxPlaying = !jukeboxPlaying;
    if (jukeboxPlaying) {
      ensureAudio();
      const melody = [261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 440.00, 349.23];
      jukeboxTimer = setInterval(() => {
        playTone(melody[jukeboxStep % melody.length], 0.34, 'sine', 0.09);
        if (jukeboxStep % 2 === 0) playTone(melody[jukeboxStep % melody.length] * 0.5, 0.25, 'triangle', 0.06);
        jukeboxStep++;
        spawnParticle(-28.4, PLAZA_Y + 2.2, -8.4, 'note', 1, 1.35);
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
    playTone(note.freq, 0.72, 'triangle', 0.16);
    playTone(note.freq * 2, 0.35, 'sine', 0.05);
    spawnParticle(player.x, player.y + 2.0, player.z, 'note', 1, 1.5);
  }

  function setPianoOpen(open) {
    pianoOpen = open;
    const bar = document.getElementById('piano-bar');
    if (bar) bar.classList.toggle('hidden', !open);
  }

  function toggleCoffee(player, setPlayerCoffee) {
    coffeeActive = !coffeeActive;
    setPlayerCoffee(coffeeActive);
    if (coffeeActive) {
      playTone(587.33, 0.22, 'sine', 0.08);
      spawnParticle(player.x, player.y + 1.4, player.z, 'dust', 3, 0.8);
    }
    return coffeeActive;
  }

  function toggleArcade() {
    arcadePlaying = !arcadePlaying;
    if (arcadePlaying) playTone(523.25, 0.18, 'square', 0.07);
    return arcadePlaying;
  }

  function tossFountainSparkle() {
    playTone(880, 0.3, 'sine', 0.08);
    playTone(1174.66, 0.38, 'sine', 0.06);
    spawnParticle(0, PLAZA_Y + 1.5, 12, 'sparkle', 8, 2.2);
  }

  function sitAt(spot, player) {
    if (sittingSpot) {
      sittingSpot = null;
      return false;
    }
    sittingSpot = spot;
    player.x = spot.x;
    player.z = spot.z;
    player.y = spot.seatY;
    player.yaw = spot.yaw ?? player.yaw;
    player.squash = 0.2;
    return true;
  }

  function standUp() {
    sittingSpot = null;
  }

  function update(dt, player, time) {
    // Steam puffs while holding café coffee
    if (coffeeActive && Math.random() < dt * 3.8) {
      const fx = player.x + Math.sin(player.yaw + 0.9) * 0.9;
      const fz = player.z + Math.cos(player.yaw + 0.9) * 0.9;
      spawnParticle(fx, player.y + 1.05, fz, 'dust', 1, 0.75);
    }

    // Gentle fountain water mist sparkles
    if (Math.random() < dt * 2.5) {
      spawnParticle(0, PLAZA_Y + 2.35, 12, 'sparkle', 1, 1.3);
    }

    // Soccer ball physics + kick impulse from player!
    const dx = soccer.x - player.x;
    const dz = soccer.z - player.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 1.28 && dist > 0.01 && Math.abs(player.y - soccer.y) < 1.6) {
      const nx = dx / dist;
      const nz = dz / dist;
      soccer.vx = nx * 9.5;
      soccer.vz = nz * 9.5;
      soccer.vy = 2.6;
      playTone(150, 0.12, 'triangle', 0.10);
      spawnParticle(soccer.x, soccer.y + 0.3, soccer.z, 'dust', 2, 0.9);
    }

    soccer.x += soccer.vx * dt;
    soccer.z += soccer.vz * dt;
    soccer.vy -= 14 * dt;
    soccer.y += soccer.vy * dt;
    const floor = worldData.getGroundY(soccer.x, soccer.z);
    if (soccer.y <= floor) {
      soccer.y = floor;
      if (soccer.vy < -1.2) soccer.vy = -soccer.vy * 0.48;
      else soccer.vy = 0;
    }
    const drag = Math.max(0, 1 - dt * 1.4);
    soccer.vx *= drag;
    soccer.vz *= drag;
    // Keep soccer ball inside central plaza bounds
    if (soccer.x < -14.8 || soccer.x > -6.2) {
      soccer.x = Math.max(-14.8, Math.min(-6.2, soccer.x));
      if (Math.abs(soccer.z - goalZ) < 1.55) {
        // Goal celebration sparkles!
        spawnParticle(soccer.x, soccer.y + 1.4, soccer.z, 'sparkle', 7, 2.0);
        playTone(659.25, 0.25, 'triangle', 0.10);
        soccer.x = -10.5; soccer.z = goalZ; soccer.vx = 0; soccer.vz = 0;
      } else {
        soccer.vx *= -0.75;
      }
    }
    if (soccer.z < 13.0 || soccer.z > 22.5) {
      soccer.z = Math.max(13.0, Math.min(22.5, soccer.z));
      soccer.vz *= -0.75;
    }
    ballMesh.position.set(soccer.x, soccer.y, soccer.z);
    ballMesh.rotation.z -= soccer.vx * dt * 1.8;
    ballMesh.rotation.x += soccer.vz * dt * 1.8;

    // Update particles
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

    // Subtle celebratory bounce while jukebox or arcade plays
    if ((jukeboxPlaying || arcadePlaying) && Math.hypot(player.x + 31, player.z + 4) < 8) {
      player.squash = Math.abs(Math.sin(time * 7.2)) * 0.14;
    }
  }

  return {
    PIANO_NOTES,
    playPianoNote,
    setPianoOpen,
    toggleJukebox,
    toggleCoffee,
    toggleArcade,
    tossFountainSparkle,
    sitAt,
    standUp,
    spawnParticle,
    update,
    getState: () => ({
      jukeboxPlaying,
      arcadePlaying,
      pianoOpen,
      coffeeActive,
      sittingSpot
    })
  };
}
