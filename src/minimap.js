import { FLAG_DOT } from './polandball.js';

const MM_X0 = -76, MM_X1 = 76, MM_Z0 = -64, MM_Z1 = 108;
const MM_W = MM_X1 - MM_X0;
const MM_H = MM_Z1 - MM_Z0;

export function createMinimap({ canvas, compassEl, worldData, onWarp }) {
  const ctx = canvas.getContext('2d');
  let zoomed = true;
  let ripple = null;

  function getTransform(player) {
    const W = canvas.width;
    const H = canvas.height;
    if (!zoomed) {
      const s = Math.min(W / MM_W, H / MM_H);
      return { cx: (MM_X0 + MM_X1) * 0.5, cz: (MM_Z0 + MM_Z1) * 0.5, scale: s };
    }
    const base = Math.min(W / MM_W, H / MM_H);
    const scale = base * 1.55;
    const hw = (W * 0.5) / scale;
    const hh = (H * 0.5) / scale;
    return {
      cx: Math.max(MM_X0 + hw, Math.min(MM_X1 - hw, player.x)),
      cz: Math.max(MM_Z0 + hh, Math.min(MM_Z1 - hh, player.z)),
      scale
    };
  }

  let latestPlayer = { x: 0, z: 22 };
  canvas.addEventListener('click', (e) => {
    e.stopPropagation();
    const r = canvas.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * canvas.width;
    const my = ((e.clientY - r.top) / r.height) * canvas.height;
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

  function draw({ player, camYaw, npcs, remotePlayers, vehicles, tram, time, dt }) {
    latestPlayer = player;
    if (ripple) {
      ripple.t += dt;
      if (ripple.t > 0.85) ripple = null;
    }
    const W = canvas.width;
    const H = canvas.height;
    const tr = getTransform(player);
    const tx = (wx) => W * 0.5 + (wx - tr.cx) * tr.scale;
    const ty = (wz) => H * 0.5 + (wz - tr.cz) * tr.scale;
    const rect = (x0, z0, x1, z1, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(tx(x0), ty(z0), (x1 - x0) * tr.scale, (z1 - z0) * tr.scale);
    };

    compassEl.style.transform = `translateX(-50%) rotate(0deg)`;
    ctx.clearRect(0, 0, W, H);

    // Warm paved urban ground backdrop (NO bare green void!)
    ctx.fillStyle = '#c8beac';
    ctx.fillRect(0, 0, W, H);

    // Intentional manicured park lawns
    for (const lw of worldData.PARK_LAWNS) rect(lw.x0, lw.z0, lw.x1, lw.z1, '#6ba64e');

    // Plazas & paths
    for (const pl of worldData.CITY_PLAZAS) rect(pl.x0, pl.z0, pl.x1, pl.z1, '#d8ceb9');
    for (const p of worldData.CITY_PATHS) rect(p.x0, p.z0, p.x1, p.z1, '#e1d5bc');

    // Vistula River (NO boats, NO piers)
    rect(MM_X0 - 40, worldData.RIVER_Z0 - 1.5, MM_X1 + 40, worldData.RIVER_Z1 + 1.5, '#b2a896');
    rect(MM_X0 - 40, worldData.RIVER_Z0 + 0.5, MM_X1 + 40, worldData.RIVER_Z1 - 0.5, '#3b7ea3');
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.36)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      const sx = MM_X0 + ((i * 29 + time * 4.5) % (MM_W + 24)) - 12;
      const sz = worldData.RIVER_Z0 + 7 + (i % 3) * 10;
      ctx.beginPath();
      ctx.moveTo(tx(sx), ty(sz));
      ctx.lineTo(tx(sx + 12), ty(sz));
      ctx.stroke();
    }

    // Full interconnected roads + lane dashes
    for (const rd of worldData.CITY_ROADS) {
      const hw = (rd.dir === 'EW' ? rd.len : rd.wid) * 0.5;
      const hh = (rd.dir === 'EW' ? rd.wid : rd.len) * 0.5;
      rect(rd.cx - hw, rd.cz - hh, rd.cx + hw, rd.cz + hh, '#3f4654');
    }
    ctx.save();
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.55)';
    ctx.lineWidth = Math.max(1.1, 0.32 * tr.scale);
    ctx.setLineDash([4.2 * (tr.scale / 2.2), 4.2 * (tr.scale / 2.2)]);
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

    // Bridges
    rect(-30.4, 44, -21.6, 88, '#454c5a');
    rect(13.6, 44, 22.4, 88, '#454c5a');
    rect(19.2, 44, 20.0, 88, '#cbd5e1');

    // All stylized city buildings (PKiN, towers, Kamienice, Royal Castle)
    for (const b of worldData.MAP_BUILDINGS) {
      rect(b.x0 + 0.9, b.z0 + 0.9, b.x1 + 0.9, b.z1 + 0.9, 'rgba(15,23,42,0.18)');
      rect(b.x0, b.z0, b.x1, b.z1, b.col);
    }

    // 3 Open-plan walk-in venues + gold door marker
    for (const sh of worldData.SHOPS) {
      rect(sh.x0, sh.z0, sh.x1, sh.z1, sh.mapColor);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(tx(sh.x0), ty(sh.z0), (sh.x1 - sh.x0) * tr.scale, (sh.z1 - sh.z0) * tr.scale);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(tx(sh.door[0]), ty(sh.door[1]), 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fountain
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(tx(0), ty(12), Math.max(4.5, 3.0 * tr.scale), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Trees
    ctx.fillStyle = '#4c8c3a';
    for (const t of worldData.TREE_COORDS) {
      ctx.beginPath();
      ctx.arc(tx(t.x), ty(t.z), Math.max(2.3, 1.45 * tr.scale), 0, Math.PI * 2);
      ctx.fill();
    }

    // Tram & Vehicles
    rect(18.6, tram.z - 4.2, 20.6, tram.z + 4.2, '#f5b81d');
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
      ctx.beginPath(); ctx.arc(nx, ny, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c1;
      ctx.beginPath(); ctx.arc(nx, ny, 3.4, Math.PI, Math.PI * 2); ctx.fill();
    }

    // Remote real players (gold ring)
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
      ctx.arc(tx(ripple.wx), ty(ripple.wz), 8 + p * 28, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Local player FOV cone & chevron
    const px = tx(player.x), py = ty(player.z);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(Math.atan2(-Math.sin(camYaw), Math.cos(camYaw)));
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 50);
    grad.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
    grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 50, -Math.PI * 0.5 - 0.5, -Math.PI * 0.5 + 0.5);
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
  }

  return { draw, toggleZoom };
}
