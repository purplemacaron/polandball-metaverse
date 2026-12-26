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

    // Harmonious muted cartographic terrain (NO garish rainbow colors!)
    ctx.fillStyle = '#38463e';
    ctx.fillRect(0, 0, W, H);

    // Valley meadow inside alpine mountain ring
    ctx.fillStyle = '#5c7e58';
    ctx.beginPath();
    ctx.arc(tx(0), ty(4), worldData.WORLD_BOUND_R * tr.scale, 0, Math.PI * 2);
    ctx.fill();

    // Central cobblestone plaza & stone walkways
    for (const pl of worldData.CITY_PLAZAS) rect(pl.x0, pl.z0, pl.x1, pl.z1, '#d9d2c4');
    for (const p of worldData.CITY_PATHS) rect(p.x0, p.z0, p.x1, p.z1, '#ded8cb');

    // SW Mini Soccer pitch
    rect(-23.0, 36.5, -9.0, 45.5, '#4b7847');
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(tx(-23.0), ty(36.5), 14.0 * tr.scale, 9.0 * tr.scale);

    // Scenic Alpine Stream + Twin Arch Bridges
    rect(MM_X0 - 20, worldData.STREAM_Z0, MM_X1 + 20, worldData.STREAM_Z1, '#4c8fb0');
    rect(-4.6, worldData.STREAM_Z0 - 2.2, 4.6, worldData.STREAM_Z1 + 2.2, '#d5d0c6');
    rect(27.8, worldData.STREAM_Z0 - 2.2, 36.2, worldData.STREAM_Z1 + 2.2, '#343a46');

    // Wide Paved Boulevards
    for (const rd of worldData.CITY_ROADS) {
      const hw = (rd.dir === 'EW' ? rd.len : rd.wid) * 0.5;
      const hh = (rd.dir === 'EW' ? rd.wid : rd.len) * 0.5;
      rect(rd.cx - hw, rd.cz - hh, rd.cx + hw, rd.cz + hh, '#303642');
    }
    for (const [ix, iz, sx, sz] of worldData.INTERSECTIONS) {
      rect(ix - sx * 0.5, iz - sz * 0.5, ix + sx * 0.5, iz + sz * 0.5, '#303642');
    }

    // All 7 functional buildings in UNIFIED architectural warm-ivory + charcoal outline (ZERO rainbow boxes!)
    const shortLabels = {
      museum: '미술관',
      chronicles: '실록',
      atelier: '소품',
      studio: '작업실',
      stage: '무대',
      cafe: '카페',
      garage: '차고'
    };
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const sh of worldData.SHOPS) {
      const bx = tx(sh.x0), by = ty(sh.z0);
      const bw = (sh.x1 - sh.x0) * tr.scale;
      const bh = (sh.z1 - sh.z0) * tr.scale;
      ctx.fillStyle = 'rgba(15, 18, 24, 0.28)';
      ctx.fillRect(bx + 2, by + 2, bw, bh);
      ctx.fillStyle = '#f2ede4';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = '#242934';
      ctx.lineWidth = 2.0;
      ctx.strokeRect(bx, by, bw, bh);

      // Subtle single-accent doorway marker
      ctx.fillStyle = '#d92d3a';
      ctx.beginPath();
      ctx.arc(tx(sh.door[0]), ty(sh.door[1]), 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1b1f29';
      ctx.font = `700 ${Math.max(12, Math.round(4.4 * tr.scale))}px ${KO_FONT}`;
      ctx.fillText(shortLabels[sh.id] || '', tx(sh.cx), ty(sh.cz));
    }

    // Central Fountain & South Overlook Gazebo markers
    ctx.fillStyle = '#62b2d8';
    ctx.beginPath();
    ctx.arc(tx(0), ty(-1.0), Math.max(4.5, 3.2 * tr.scale), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f2ede4';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#f2ede4';
    ctx.beginPath();
    ctx.arc(tx(0), ty(74.0), Math.max(4.0, 3.6 * tr.scale), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#242934';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Trees (subtle dark-sage dots)
    ctx.fillStyle = 'rgba(40, 74, 42, 0.72)';
    for (const t of worldData.TREE_COORDS) {
      ctx.beginPath();
      ctx.arc(tx(t.x), ty(t.z), Math.max(2.6, 1.8 * tr.scale), 0, Math.PI * 2);
      ctx.fill();
    }

    // Vehicles (subtle neutral icons)
    for (const v of vehicles) {
      ctx.save();
      ctx.translate(tx(v.x), ty(v.z));
      ctx.rotate(-v.yaw + Math.PI);
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#1b1f29';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-v.r * 0.48 * tr.scale, -v.r * 0.9 * tr.scale, v.r * 0.96 * tr.scale, v.r * 1.8 * tr.scale);
      ctx.strokeRect(-v.r * 0.48 * tr.scale, -v.r * 0.9 * tr.scale, v.r * 0.96 * tr.scale, v.r * 1.8 * tr.scale);
      ctx.restore();
    }

    // 12 Silent European NPC dots
    for (const n of npcs) {
      const nx = tx(n.x), ny = ty(n.z);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath(); ctx.arc(nx, ny, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1b1f29';
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }

    // Remote real players
    for (const r of remotePlayers.values()) {
      const rx = tx(r.x), ry = ty(r.z);
      const [c1, c2] = FLAG_DOT[r.country] || ['#d92d3a', '#fff'];
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(rx, ry, 7.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.arc(rx, ry, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c1;
      ctx.beginPath(); ctx.arc(rx, ry, 5.2, Math.PI, Math.PI * 2); ctx.fill();
    }

    if (ripple) {
      const p = ripple.t / 0.85;
      ctx.strokeStyle = `rgba(217, 45, 58, ${(1 - p).toFixed(2)})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(tx(ripple.wx), ty(ripple.wz), 8 + p * 28, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Local player FOV cone & single-accent Crimson chevron
    const px = tx(player.x), py = ty(player.z);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(Math.atan2(-Math.sin(camYaw), Math.cos(camYaw)));
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 52);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.36)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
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
    ctx.fillStyle = '#d92d3a';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(8.5, 9.0);
    ctx.lineTo(0, 4.0);
    ctx.lineTo(-8.5, 9.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Subtle crisp circular inner rim
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.5, R - 2.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  return { draw, toggleZoom };
}
