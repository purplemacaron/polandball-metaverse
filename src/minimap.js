import { FLAG_DOT } from './polandball.js';

const MM_X0 = -52, MM_X1 = 52, MM_Z0 = -44, MM_Z1 = 54;
const MM_W = MM_X1 - MM_X0;
const MM_H = MM_Z1 - MM_Z0;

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
    const scale = base * 1.48;
    const hw = (W * 0.5) / scale;
    const hh = (H * 0.5) / scale;
    return {
      cx: Math.max(MM_X0 + hw, Math.min(MM_X1 - hw, player.x)),
      cz: Math.max(MM_Z0 + hh, Math.min(MM_Z1 - hh, player.z)),
      scale
    };
  }

  let latestPlayer = { x: 0, z: 8 };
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

  function draw({ player, camYaw, npcs, remotePlayers, vehicles, time, dt }) {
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

    // Alpine mountain ring rim background
    ctx.fillStyle = '#5e7366';
    ctx.fillRect(0, 0, W, H);

    // Lush valley meadow inside mountain ring
    ctx.fillStyle = '#6da653';
    ctx.beginPath();
    ctx.arc(tx(0), ty(2), 51 * tr.scale, 0, Math.PI * 2);
    ctx.fill();

    // Central cobblestone plaza & paths
    for (const pl of worldData.CITY_PLAZAS) rect(pl.x0, pl.z0, pl.x1, pl.z1, '#e0d6c2');
    for (const p of worldData.CITY_PATHS) rect(p.x0, p.z0, p.x1, p.z1, '#e6ddcb');

    // SW Mini Soccer pitch
    rect(-14.8, 21.3, -4.2, 27.7, '#4f9340');
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(tx(-14.8), ty(21.3), 10.6 * tr.scale, 6.4 * tr.scale);

    // Scenic Alpine Stream + Stone Arch Bridge
    rect(MM_X0 - 20, worldData.STREAM_Z0, MM_X1 + 20, worldData.STREAM_Z1, '#38bdf8');
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) {
      const sx = MM_X0 + ((i * 22 + time * 4) % (MM_W + 16)) - 8;
      const sz = worldData.STREAM_Z0 + 1.8 + (i % 2) * 2.2;
      ctx.beginPath();
      ctx.moveTo(tx(sx), ty(sz));
      ctx.lineTo(tx(sx + 8), ty(sz));
      ctx.stroke();
    }
    rect(-4.1, worldData.STREAM_Z0 - 1.5, 4.1, worldData.STREAM_Z1 + 1.5, '#cbd5e1');

    // Paved Ring Road + lane dashes
    for (const rd of worldData.CITY_ROADS) {
      const hw = (rd.dir === 'EW' ? rd.len : rd.wid) * 0.5;
      const hh = (rd.dir === 'EW' ? rd.wid : rd.len) * 0.5;
      rect(rd.cx - hw, rd.cz - hh, rd.cx + hw, rd.cz + hh, '#3f4654');
    }
    ctx.save();
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.55)';
    ctx.lineWidth = Math.max(1.1, 0.32 * tr.scale);
    ctx.setLineDash([4.2, 4.2]);
    for (const rd of worldData.CITY_ROADS) {
      ctx.beginPath();
      if (rd.dir === 'EW') {
        ctx.moveTo(tx(rd.cx - rd.len * 0.5), ty(rd.cz));
        ctx.lineTo(tx(rd.cx + rd.len * 0.5), ty(rd.cz));
      } else {
        ctx.moveTo(tx(rd.cx), ty(rd.cz - rd.len * 0.5));
        ctx.lineTo(tx(rd.cx), ty(rd.cz + rd.len * 0.5));
      }
      ctx.stroke();
    }
    ctx.restore();

    for (const [ix, iz, sx, sz] of worldData.INTERSECTIONS) {
      rect(ix - sx * 0.5, iz - sz * 0.5, ix + sx * 0.5, iz + sz * 0.5, '#3f4654');
    }

    // All 7 100%-enterable functional buildings + gold doorway marker
    const shortLabels = {
      museum: '미술관',
      chronicles: '실록',
      atelier: '소품',
      studio: 'PC실',
      stage: '무대',
      cafe: '카페',
      garage: '차고'
    };
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const sh of worldData.SHOPS) {
      rect(sh.x0 + 0.7, sh.z0 + 0.7, sh.x1 + 0.7, sh.z1 + 0.7, 'rgba(15,23,42,0.22)');
      rect(sh.x0, sh.z0, sh.x1, sh.z1, sh.mapColor);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(tx(sh.x0), ty(sh.z0), (sh.x1 - sh.x0) * tr.scale, (sh.z1 - sh.z0) * tr.scale);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(tx(sh.door[0]), ty(sh.door[1]), 4.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.max(10, Math.round(3.1 * tr.scale))}px sans-serif`;
      ctx.fillText(shortLabels[sh.id] || '', tx(sh.cx), ty(sh.cz));
    }

    // Central Fountain
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(tx(0), ty(-1.0), Math.max(4.5, 2.3 * tr.scale), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Trees
    ctx.fillStyle = '#3d7c30';
    for (const t of worldData.TREE_COORDS) {
      ctx.beginPath();
      ctx.arc(tx(t.x), ty(t.z), Math.max(2.3, 1.35 * tr.scale), 0, Math.PI * 2);
      ctx.fill();
    }

    // Vehicles
    for (const v of vehicles) {
      ctx.save();
      ctx.translate(tx(v.x), ty(v.z));
      ctx.rotate(-v.yaw + Math.PI);
      ctx.fillStyle = v.mapCol;
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.0;
      ctx.fillRect(-v.r * 0.44 * tr.scale, -v.r * 0.85 * tr.scale, v.r * 0.88 * tr.scale, v.r * 1.7 * tr.scale);
      ctx.strokeRect(-v.r * 0.44 * tr.scale, -v.r * 0.85 * tr.scale, v.r * 0.88 * tr.scale, v.r * 1.7 * tr.scale);
      ctx.restore();
    }

    // 12 Silent European NPC dots
    for (const n of npcs) {
      const nx = tx(n.x), ny = ty(n.z);
      const [c1, c2] = FLAG_DOT[n.country] || ['#d91438', '#fff'];
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.arc(nx, ny, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c1;
      ctx.beginPath(); ctx.arc(nx, ny, 3.6, Math.PI, Math.PI * 2); ctx.fill();
    }

    // Remote real players
    for (const r of remotePlayers.values()) {
      const rx = tx(r.x), ry = ty(r.z);
      const [c1, c2] = FLAG_DOT[r.country] || ['#d91438', '#fff'];
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(rx, ry, 7.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.arc(rx, ry, 5.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c1;
      ctx.beginPath(); ctx.arc(rx, ry, 5.1, Math.PI, Math.PI * 2); ctx.fill();
    }

    if (ripple) {
      const p = ripple.t / 0.85;
      ctx.strokeStyle = `rgba(250, 204, 21, ${(1 - p).toFixed(2)})`;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.arc(tx(ripple.wx), ty(ripple.wz), 8 + p * 26, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Local player FOV cone & chevron
    const px = tx(player.x), py = ty(player.z);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(Math.atan2(-Math.sin(camYaw), Math.cos(camYaw)));
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 48);
    grad.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
    grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 48, -Math.PI * 0.5 - 0.5, -Math.PI * 0.5 + 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(Math.atan2(Math.sin(player.yaw), -Math.cos(player.yaw)));
    ctx.fillStyle = '#d92038';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(8, 8.5);
    ctx.lineTo(0, 3.8);
    ctx.lineTo(-8, 8.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Subtle crisp circular inner bezel ring
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.5, R - 2.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  return { draw, toggleZoom };
}
