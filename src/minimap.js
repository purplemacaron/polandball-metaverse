import { FLAG_DOT } from './polandball.js';

const MM_X0 = -74, MM_X1 = 74, MM_Z0 = -56, MM_Z1 = 104;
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

  function triggerRipple(wx, wz) {
    ripple = { wx, wz, t: 0 };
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

    // Park grass backdrop
    ctx.fillStyle = '#5c7e4e';
    ctx.fillRect(0, 0, W, H);

    // Plazas & paths
    for (const pl of worldData.CITY_PLAZAS) rect(pl.x0, pl.z0, pl.x1, pl.z1, '#d3c8b2');
    for (const p of worldData.CITY_PATHS) rect(p.x0, p.z0, p.x1, p.z1, '#ddd0ad');

    // Vistula River (NO boats, NO marina piers!)
    rect(MM_X0 - 40, worldData.RIVER_Z0 - 1.5, MM_X1 + 40, worldData.RIVER_Z1 + 1.5, '#aba291');
    rect(MM_X0 - 40, worldData.RIVER_Z0 + 0.5, MM_X1 + 40, worldData.RIVER_Z1 - 0.5, '#3b7999');
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      const sx = MM_X0 + ((i * 29 + time * 4.5) % (MM_W + 24)) - 12;
      const sz = worldData.RIVER_Z0 + 7 + (i % 3) * 10;
      ctx.beginPath();
      ctx.moveTo(tx(sx), ty(sz));
      ctx.lineTo(tx(sx + 12), ty(sz));
      ctx.stroke();
    }

    // Roads + center dashes
    for (const rd of worldData.CITY_ROADS) {
      const hw = (rd.dir === 'EW' ? rd.len : rd.wid) * 0.5;
      const hh = (rd.dir === 'EW' ? rd.wid : rd.len) * 0.5;
      rect(rd.cx - hw - 0.45, rd.cz - hh - 0.45, rd.cx + hw + 0.45, rd.cz + hh + 0.45, '#9d9589');
    }
    for (const rd of worldData.CITY_ROADS) {
      const hw = (rd.dir === 'EW' ? rd.len : rd.wid) * 0.5;
      const hh = (rd.dir === 'EW' ? rd.wid : rd.len) * 0.5;
      rect(rd.cx - hw, rd.cz - hh, rd.cx + hw, rd.cz + hh, '#343a44');
    }
    ctx.save();
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.55)';
    ctx.lineWidth = Math.max(1.2, 0.35 * tr.scale);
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

    // Intersections & crosswalk bars
    for (const [ix, iz, sx, sz, , arms] of worldData.INTERSECTIONS) {
      rect(ix - sx * 0.5, iz - sz * 0.5, ix + sx * 0.5, iz + sz * 0.5, '#343a44');
      ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
      for (let k = -2; k <= 2; k++) {
        const o = k * 1.3;
        if (Math.abs(o) < sx * 0.38) {
          if (arms.includes('N')) rect(ix + o - 0.3, iz - sz * 0.5 - 1.8, ix + o + 0.3, iz - sz * 0.5 - 0.3, '#f1f5f9');
          if (arms.includes('S')) rect(ix + o - 0.3, iz + sz * 0.5 + 0.3, ix + o + 0.3, iz + sz * 0.5 + 1.8, '#f1f5f9');
        }
        if (Math.abs(o) < sz * 0.38) {
          if (arms.includes('W')) rect(ix - sx * 0.5 - 1.8, iz + o - 0.3, ix - sx * 0.5 - 0.3, iz + o + 0.3, '#f1f5f9');
          if (arms.includes('E')) rect(ix + sx * 0.5 + 0.3, iz + o - 0.3, ix + sx * 0.5 + 1.8, iz + o + 0.3, '#f1f5f9');
        }
      }
    }

    // Bridges
    rect(-30.4, 44, -21.6, 88, '#343a44');
    rect(-30.4, 44, -29.6, 88, '#e2e8f0');
    rect(-22.4, 44, -21.6, 88, '#e2e8f0');
    rect(13.6, 44, 22.4, 88, '#343a44');
    rect(13.6, 44, 14.4, 88, '#94a3b8');
    rect(21.6, 44, 22.4, 88, '#94a3b8');
    rect(19.2, 44, 20.0, 88, '#cbd5e1');

    // Buildings & Landmarks
    const bldg = (x0, z0, x1, z1, col) => {
      rect(x0 + 1.0, z0 + 1.0, x1 + 1.0, z1 + 1.0, 'rgba(15,23,42,0.25)');
      rect(x0, z0, x1, z1, col);
    };
    bldg(-16, -45, 16, -23, '#e2c896');
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(tx(0), ty(-34), 4.0, 0, Math.PI * 2);
    ctx.fill();
    bldg(-54, -46, -42, -35, '#294f7c');
    bldg(38, -26, 56, -12, '#c86c5a');

    // 3 Open-Plan Enterable Shops (crisp colored interiors + gold open-door gap!)
    for (const sh of worldData.SHOPS) {
      rect(sh.x0, sh.z0, sh.x1, sh.z1, sh.mapColor);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.0;
      ctx.strokeRect(tx(sh.x0), ty(sh.z0), (sh.x1 - sh.x0) * tr.scale, (sh.z1 - sh.z0) * tr.scale);
      // Door marker
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(tx(sh.door[0]), ty(sh.door[1]), 4.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Central plaza fountain
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(tx(0), ty(12), Math.max(4.5, 2.7 * tr.scale), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Trees
    ctx.fillStyle = '#38632d';
    for (const t of worldData.TREE_COORDS) {
      ctx.beginPath();
      ctx.arc(tx(t.x), ty(t.z), Math.max(2.4, 1.5 * tr.scale), 0, Math.PI * 2);
      ctx.fill();
    }

    // Tram & Vehicles
    rect(18.6, tram.z - 4.0, 20.6, tram.z + 4.0, '#ef4444');
    rect(18.9, tram.z - 2.8, 20.3, tram.z + 2.8, '#facc15');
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

    // 12 Silent European NPC dots (smaller, calm)
    for (const n of npcs) {
      const nx = tx(n.x), ny = ty(n.z);
      const [c1, c2] = FLAG_DOT[n.country] || ['#dd0c39', '#fff'];
      ctx.fillStyle = 'rgba(15,23,42,0.5)';
      ctx.beginPath();
      ctx.arc(nx, ny, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(nx, ny, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(nx, ny, 3.6, Math.PI, Math.PI * 2);
      ctx.fillStyle = c1;
      ctx.fill();
    }

    // Remote real players (bright gold ring!)
    for (const r of remotePlayers.values()) {
      const rx = tx(r.x), ry = ty(r.z);
      const [c1, c2] = FLAG_DOT[r.country] || ['#dd0c39', '#fff'];
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(rx, ry, 7.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(rx, ry, 5.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(rx, ry, 5.4, Math.PI, Math.PI * 2);
      ctx.fillStyle = c1;
      ctx.fill();
    }

    // Click-to-warp ripple
    if (ripple) {
      const p = ripple.t / 0.85;
      ctx.strokeStyle = `rgba(250, 204, 21, ${(1 - p).toFixed(2)})`;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.arc(tx(ripple.wx), ty(ripple.wz), 8 + p * 30, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Local Player FOV cone & chevron
    const px = tx(player.x), py = ty(player.z);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(Math.atan2(-Math.sin(camYaw), Math.cos(camYaw)));
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 52);
    grad.addColorStop(0, 'rgba(253, 224, 71, 0.44)');
    grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 52, -Math.PI * 0.5 - 0.5, -Math.PI * 0.5 + 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(Math.atan2(Math.sin(player.yaw), -Math.cos(player.yaw)));
    ctx.fillStyle = '#e1123f';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(8.5, 9);
    ctx.lineTo(0, 4);
    ctx.lineTo(-8.5, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  return { draw, toggleZoom, triggerRipple };
}
