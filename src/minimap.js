import { FLAG_DOT } from './polandball.js';

const MM_X0 = -96, MM_X1 = 96, MM_Z0 = -86, MM_Z1 = 100;
const MM_W = MM_X1 - MM_X0;
const MM_H = MM_Z1 - MM_Z0;
const KO_FONT = '"Noto Sans KR", "Noto Sans CJK KR", "Apple SD Gothic Neo", sans-serif';

export function createMinimap({ canvas, compassEl, worldData, onWarp }) {
  const ctx = canvas.getContext('2d');
  let zoomed = false;
  let ripple = null;

  function getTransform(player) {
    const W = canvas.width;
    const H = canvas.height;
    if (!zoomed) {
      const s = Math.min(W / MM_W, H / MM_H);
      return { cx: (MM_X0 + MM_X1) * 0.5, cz: (MM_Z0 + MM_Z1) * 0.5, scale: s };
    }
    const base = Math.min(W / MM_W, H / MM_H);
    const scale = base * 1.75;
    const hw = (W * 0.5) / scale;
    const hh = (H * 0.5) / scale;
    return {
      cx: Math.max(MM_X0 + hw, Math.min(MM_X1 - hw, player.x)),
      cz: Math.max(MM_Z0 + hh, Math.min(MM_Z1 - hh, player.z)),
      scale
    };
  }

  let latestPlayer = { x: 0, z: 11.5 };
  canvas.addEventListener('click', (e) => {
    e.stopPropagation();
    const r = canvas.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * canvas.width;
    const my = ((e.clientY - r.top) / r.height) * canvas.height;
    if (Math.hypot(mx - canvas.width * 0.5, my - canvas.height * 0.5) > canvas.width * 0.5) return;
    const tr = getTransform(latestPlayer);
    const wx = tr.cx + (mx - canvas.width * 0.5) / tr.scale;
    const wz = tr.cz + (my - canvas.height * 0.5) / tr.scale;
    const pos = onWarp(wx, wz);
    if (pos) ripple = { wx: pos[0], wz: pos[1], t: 0 };
  });

  function toggleZoom() {
    zoomed = !zoomed;
    return zoomed;
  }

  function draw({ player, camYaw, npcs, remotePlayers, vehicles, raceTarget, dt }) {
    latestPlayer = player;
    if (ripple) {
      ripple.t += dt;
      if (ripple.t > 0.85) ripple = null;
    }
    const W = canvas.width;
    const H = canvas.height;
    const R = Math.min(W, H) * 0.5;
    const tr = getTransform(player);
    const tx = (wx) => W * 0.5 + (wx - tr.cx) * tr.scale;
    const ty = (wz) => H * 0.5 + (wz - tr.cz) * tr.scale;
    const rect = (x0, z0, x1, z1, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(tx(x0), ty(z0), (x1 - x0) * tr.scale, (z1 - z0) * tr.scale);
    };

    compassEl.style.transform = `translateX(-50%) rotate(0deg)`;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.5, R - 2, 0, Math.PI * 2);
    ctx.clip();

    // Clean flat alpine cartography (ZERO gradients, ZERO rainbow soup!)
    ctx.fillStyle = '#3b4a42';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#5e825a';
    ctx.beginPath();
    ctx.arc(tx(0), ty(4), worldData.WORLD_BOUND_R * tr.scale, 0, Math.PI * 2);
    ctx.fill();

    // Stone Plazas, Walkways & Continuous European Cobblestone Promenades (NO black asphalt!)
    for (const rd of worldData.CITY_ROADS) {
      const hw = (rd.dir === 'EW' ? rd.len : rd.wid) * 0.5;
      const hh = (rd.dir === 'EW' ? rd.wid : rd.len) * 0.5;
      rect(rd.cx - hw, rd.cz - hh, rd.cx + hw, rd.cz + hh, '#cfc6b6');
    }
    for (const [ix, iz, sx, sz] of worldData.INTERSECTIONS) {
      rect(ix - sx * 0.5, iz - sz * 0.5, ix + sx * 0.5, iz + sz * 0.5, '#d5cdc0');
    }
    for (const pl of worldData.CITY_PLAZAS) rect(pl.x0, pl.z0, pl.x1, pl.z1, '#ded7c9');
    for (const p of worldData.CITY_PATHS) rect(p.x0, p.z0, p.x1, p.z1, '#ded7c9');

    // SW Mini Soccer pitch
    rect(-23.0, 36.5, -9.0, 45.5, '#4b7847');

    // Lake Geneva + Triple Stone Arch Bridges + Jet d'Eau splash
    rect(MM_X0 - 20, worldData.STREAM_Z0, MM_X1 + 20, worldData.STREAM_Z1, '#4c94b8');
    rect(-36.0, worldData.STREAM_Z0 - 2.2, -28.0, worldData.STREAM_Z1 + 2.2, '#ded7c9');
    rect(-4.6,  worldData.STREAM_Z0 - 2.2,   4.6, worldData.STREAM_Z1 + 2.2, '#ded7c9');
    rect( 28.0, worldData.STREAM_Z0 - 2.2,  36.0, worldData.STREAM_Z1 + 2.2, '#ded7c9');

    // Jet d'Eau & Flower Clock markers
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(tx(16.0), ty(59.0), 4.0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d52b1e';
    ctx.beginPath(); ctx.arc(tx(-16.0), ty(67.5), Math.max(4.0, 3.4 * tr.scale), 0, Math.PI * 2); ctx.fill();

    // All 7 Geneva buildings in unified warm ivory (NO harsh outlines, NO rainbow colors!)
    const shortLabels = {
      museum: '미술관',
      chronicles: '기록관',
      atelier: '아틀리에',
      studio: '작업실',
      stage: '홀',
      cafe: '카페',
      garage: '차고'
    };
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const sh of worldData.SHOPS) {
      const bx = tx(sh.x0), by = ty(sh.z0);
      const bw = (sh.x1 - sh.x0) * tr.scale;
      const bh = (sh.z1 - sh.z0) * tr.scale;
      ctx.fillStyle = 'rgba(15, 18, 24, 0.22)';
      ctx.fillRect(bx + 2, by + 2, bw, bh);
      ctx.fillStyle = '#f4efe6';
      ctx.fillRect(bx, by, bw, bh);

      ctx.fillStyle = '#d52b1e';
      ctx.beginPath();
      ctx.arc(tx(sh.door[0]), ty(sh.door[1]), 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1b1f29';
      ctx.font = `700 ${Math.max(11, Math.round(4.1 * tr.scale))}px ${KO_FONT}`;
      ctx.fillText(shortLabels[sh.id] || '', tx(sh.cx), ty(sh.cz));
    }

    // Central Fountain & Overlook Gazebo
    ctx.fillStyle = '#62b2d8';
    ctx.beginPath(); ctx.arc(tx(0), ty(-1.0), Math.max(4.2, 3.2 * tr.scale), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4efe6';
    ctx.beginPath(); ctx.arc(tx(0), ty(74.0), Math.max(3.8, 3.4 * tr.scale), 0, Math.PI * 2); ctx.fill();

    // Trees
    ctx.fillStyle = 'rgba(40, 76, 44, 0.72)';
    for (const t of worldData.TREE_COORDS) {
      ctx.beginPath();
      ctx.arc(tx(t.x), ty(t.z), Math.max(2.5, 1.8 * tr.scale), 0, Math.PI * 2);
      ctx.fill();
    }

    // Active Race Checkpoint beacon on minimap
    if (raceTarget) {
      ctx.fillStyle = '#d52b1e';
      ctx.beginPath();
      ctx.arc(tx(raceTarget.x), ty(raceTarget.z), 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(tx(raceTarget.x), ty(raceTarget.z), 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vehicles
    for (const v of vehicles) {
      ctx.save();
      ctx.translate(tx(v.x), ty(v.z));
      ctx.rotate(-v.yaw + Math.PI);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-v.r * 0.48 * tr.scale, -v.r * 0.9 * tr.scale, v.r * 0.96 * tr.scale, v.r * 1.8 * tr.scale);
      ctx.restore();
    }

    // International NPC dots
    for (const n of npcs) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(tx(n.x), ty(n.z), 3.0, 0, Math.PI * 2); ctx.fill();
    }

    // Remote real players
    for (const r of remotePlayers.values()) {
      const rx = tx(r.x), ry = ty(r.z);
      const [c1, c2] = FLAG_DOT[r.country] || ['#d52b1e', '#fff'];
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(rx, ry, 7.0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.arc(rx, ry, 5.0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c1;
      ctx.beginPath(); ctx.arc(rx, ry, 5.0, Math.PI, Math.PI * 2); ctx.fill();
    }

    if (ripple) {
      const p = ripple.t / 0.85;
      ctx.strokeStyle = `rgba(213, 43, 30, ${(1 - p).toFixed(2)})`;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.arc(tx(ripple.wx), ty(ripple.wz), 8 + p * 28, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Solid translucent FOV sector (ZERO radial gradient!) + Crimson player chevron
    const px = tx(player.x), py = ty(player.z);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(Math.atan2(-Math.sin(camYaw), Math.cos(camYaw)));
    ctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 44, -Math.PI * 0.5 - 0.48, -Math.PI * 0.5 + 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(Math.atan2(Math.sin(player.yaw), -Math.cos(player.yaw)));
    ctx.fillStyle = '#d52b1e';
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(8.5, 9.0);
    ctx.lineTo(0, 4.0);
    ctx.lineTo(-8.5, 9.0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  return { draw, toggleZoom };
}
