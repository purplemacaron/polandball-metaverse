import * as THREE from 'three';

const texCache = new Map();
const KO_FONT = '"Pretendard", "Noto Sans KR", "Noto Sans CJK KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

function seededRng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function makeTex(key, size, drawFn, { repeatX = 1, repeatY = 1, srgb = true, w = size, h = size, clamp = false } = {}) {
  const fullKey = `${key}_${repeatX}_${repeatY}_${w}x${h}`;
  if (texCache.has(fullKey)) return texCache.get(fullKey);
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  drawFn(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  if (clamp) {
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  } else {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
  }
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  texCache.set(fullKey, t);
  return t;
}

// Rich painterly Alpine meadow with organic clover mottling, sunlit grass tufts & tiny wildflowers
export function getGrassTex(rx = 24, ry = 24) {
  return makeTex('geneva_meadow_v6', 512, (ctx, W, H) => {
    const rng = seededRng(517);
    ctx.fillStyle = '#5e9647';
    ctx.fillRect(0, 0, W, H);

    // Organic dappled sunlit & moss meadow patches (tiled wrap-safe!)
    const patches = ['#69a450', '#538a3f', '#74af57', '#4e823b', '#7cb65d'];
    for (let i = 0; i < 160; i++) {
      const px = rng() * W, py = rng() * H;
      const rxp = 16 + rng() * 34, ryp = 12 + rng() * 26;
      const rot = rng() * Math.PI;
      ctx.fillStyle = patches[i % patches.length];
      ctx.globalAlpha = 0.42;
      for (const ox of [-W, 0, W]) {
        for (const oy of [-H, 0, H]) {
          if (px + ox < -50 || px + ox > W + 50 || py + oy < -50 || py + oy > H + 50) continue;
          ctx.beginPath();
          ctx.ellipse(px + ox, py + oy, rxp, ryp, rot, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;

    // Dense painterly grass blade tufts
    const bladeCols = ['#7dc05c', '#50823b', '#8acc66', '#467633', '#96d46d'];
    for (let i = 0; i < 950; i++) {
      const bx = rng() * W;
      const by = rng() * H;
      const len = 6 + rng() * 11;
      const lean = (rng() - 0.5) * 7;
      ctx.strokeStyle = bladeCols[i % bladeCols.length];
      ctx.lineWidth = 1.6 + rng() * 1.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + lean * 0.5, by - len * 0.55, bx + lean, by - len);
      ctx.stroke();
    }

    // Scattered tiny Alpine daisies & buttercups
    const flowerCols = ['#fffdf4', '#fff2a6', '#d8ecff', '#ffd6e0'];
    for (let i = 0; i < 42; i++) {
      const fx = rng() * W, fy = rng() * H;
      ctx.fillStyle = flowerCols[i % flowerCols.length];
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2 + rng() * 1.6, 0, Math.PI * 2);
      ctx.fill();
      if (i % 2 === 0) {
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.arc(fx, fy, 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, { repeatX: rx, repeatY: ry });
}

export function getGrassBumpTex(rx = 24, ry = 24) {
  return makeTex('geneva_meadow_bump_v6', 256, (ctx, W, H) => {
    const rng = seededRng(519);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) {
      const v = Math.floor(86 + rng() * 94);
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = 1.6;
      const x = rng() * W, y = rng() * H;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rng() - 0.5) * 4, y - 5 - rng() * 6);
      ctx.stroke();
    }
  }, { repeatX: rx, repeatY: ry, srgb: false });
}

// Rich European Sandstone & Granite Cobblestone Promenade (with natural mineral speckle & warm mortar)
export function getPromenadeTex(rx = 1, ry = 8) {
  return makeTex('geneva_promenade_v6', 512, (ctx, W, H) => {
    const rng = seededRng(88);
    // Deep recessed warm mortar crevices
    ctx.fillStyle = '#8d8375';
    ctx.fillRect(0, 0, W, H);

    // Dressed Geneva limestone curbs along both sides
    for (const cx of [0, W - 58]) {
      for (let y = 0; y < H; y += 64) {
        const d = Math.floor(-6 + rng() * 12);
        ctx.fillStyle = `rgb(${216 + d},${207 + d},${192 + d})`;
        ctx.beginPath();
        ctx.roundRect(cx + 2, y + 2, 54, 60, 4);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,252,245,0.28)';
        ctx.fillRect(cx + 4, y + 3, 50, 4);
        ctx.fillStyle = 'rgba(65,55,44,0.18)';
        ctx.fillRect(cx + 4, y + 57, 50, 4);
      }
    }

    // Center European pavé cobblestones in warm buff, ochre, dove-grey & rose sandstone
    const bh = 28, bw = 42;
    const stoneTints = [
      [204, 194, 178],
      [194, 184, 169],
      [212, 200, 180],
      [186, 179, 168],
      [202, 188, 172]
    ];
    for (let r = 0; r < H / bh + 1; r++) {
      const off = (r % 2) * (bw * 0.5);
      for (let c = 0; c < (W - 116) / bw + 2; c++) {
        const x = 60 + c * bw + off - bw * 0.5;
        if (x < 58 || x + bw > W - 58) continue;
        const y = r * bh;
        const base = stoneTints[Math.floor(rng() * stoneTints.length)];
        const d = Math.floor(-9 + rng() * 18);
        ctx.fillStyle = `rgb(${base[0] + d},${base[1] + d},${base[2] + d})`;
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, bw - 4, bh - 4, 5);
        ctx.fill();
        // Top sunlit bevel & bottom shadow bevel
        ctx.fillStyle = 'rgba(255,250,242,0.32)';
        ctx.fillRect(x + 5, y + 3, bw - 10, 3);
        ctx.fillStyle = 'rgba(62,54,44,0.24)';
        ctx.fillRect(x + 5, y + bh - 5, bw - 10, 3);
      }
    }

    // Fine granite mineral speckle across the entire stone surface
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(60,52,42,0.16)' : 'rgba(255,252,244,0.20)';
      ctx.fillRect(rng() * W, rng() * H, 2, 2);
    }

    // Center herringbone-accent runner flagstones
    for (let y = 0; y < H; y += 64) {
      const d = Math.floor(-5 + rng() * 10);
      ctx.fillStyle = `rgb(${214 + d},${206 + d},${190 + d})`;
      ctx.beginPath();
      ctx.roundRect(W * 0.5 - 16, y + 3, 32, 58, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,252,245,0.28)';
      ctx.fillRect(W * 0.5 - 13, y + 4, 26, 3);
    }
  }, { repeatX: rx, repeatY: ry });
}

export function getPromenadeBumpTex(rx = 1, ry = 8) {
  return makeTex('geneva_promenade_bump_v6', 256, (ctx, W, H) => {
    ctx.fillStyle = '#383838';
    ctx.fillRect(0, 0, W, H);
    const bh = 14, bw = 21;
    ctx.fillStyle = '#dadada';
    for (const cx of [0, W - 29]) {
      for (let y = 0; y < H; y += 32) ctx.fillRect(cx + 1, y + 1, 27, 30);
    }
    for (let r = 0; r < H / bh + 1; r++) {
      const off = (r % 2) * (bw * 0.5);
      for (let c = 0; c < (W - 58) / bw + 2; c++) {
        const x = 30 + c * bw + off - bw * 0.5;
        if (x < 29 || x + bw > W - 29) continue;
        ctx.beginPath();
        ctx.roundRect(x + 1.2, r * bh + 1.2, bw - 2.4, bh - 2.4, 2.5);
        ctx.fill();
      }
    }
  }, { repeatX: rx, repeatY: ry, srgb: false });
}

// Grand Place des Nations Travertine & Weathered European Sandstone Masonry
export function getStoneTex(variant = 'cobble', rx = 1, ry = 1) {
  return makeTex(`stone_v6_${variant}`, 512, (ctx, W, H) => {
    const rng = seededRng(variant.charCodeAt(0) * 137 + variant.length * 23);
    if (variant === 'cobble' || variant === 'plaza') {
      ctx.fillStyle = '#9a9080';
      ctx.fillRect(0, 0, W, H);
      const sz = 64;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const isBand = (r % 4 === 0 || c % 4 === 0);
          const d = Math.floor(-9 + rng() * 18);
          ctx.fillStyle = isBand
            ? `rgb(${198 + d},${188 + d},${172 + d})`
            : `rgb(${225 + d},${216 + d},${198 + d})`;
          ctx.beginPath();
          ctx.roundRect(c * sz + 2.5, r * sz + 2.5, sz - 5, sz - 5, 4);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,252,245,0.28)';
          ctx.fillRect(c * sz + 5, r * sz + 4, sz - 10, 3);
          ctx.fillStyle = 'rgba(72,62,48,0.18)';
          ctx.fillRect(c * sz + 5, (r + 1) * sz - 6, sz - 10, 3);
        }
      }
      for (let i = 0; i < 1400; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(85,74,60,0.13)' : 'rgba(255,252,244,0.18)';
        ctx.fillRect(rng() * W, rng() * H, 2 + (i % 2), 2);
      }
    } else if (variant === 'sidewalk') {
      ctx.fillStyle = '#9f9686';
      ctx.fillRect(0, 0, W, H);
      const sz = 64;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const d = Math.floor(-10 + rng() * 20);
          ctx.fillStyle = `rgb(${214 + d},${205 + d},${190 + d})`;
          ctx.beginPath();
          ctx.roundRect(c * sz + 2.5, r * sz + 2.5, sz - 5, sz - 5, 4);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,252,245,0.25)';
          ctx.fillRect(c * sz + 5, r * sz + 4, sz - 10, 3);
        }
      }
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = 'rgba(75,65,52,0.12)';
        ctx.fillRect(rng() * W, rng() * H, 2, 2);
      }
    } else if (variant === 'marble') {
      ctx.fillStyle = '#d6cfc2';
      ctx.fillRect(0, 0, W, H);
      const sz = 128;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const d = Math.floor(-4 + rng() * 8);
          ctx.fillStyle = (r + c) % 2 === 0 ? `rgb(${246 + d},${242 + d},${235 + d})` : `rgb(${233 + d},${226 + d},${214 + d})`;
          ctx.fillRect(c * sz + 2, r * sz + 2, sz - 4, sz - 4);
        }
      }
      // Subtle marble veins
      ctx.strokeStyle = 'rgba(135,126,114,0.16)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 18; i++) {
        ctx.beginPath();
        let vx = rng() * W, vy = rng() * H;
        ctx.moveTo(vx, vy);
        for (let s = 0; s < 5; s++) {
          vx += (rng() - 0.3) * 44;
          vy += (rng() - 0.5) * 32;
          ctx.lineTo(vx, vy);
        }
        ctx.stroke();
      }
    } else if (variant === 'terrazzo') {
      ctx.fillStyle = '#efe5d4';
      ctx.fillRect(0, 0, W, H);
      const sz = 128;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#e8d7be' : '#f5eee2';
          ctx.fillRect(c * sz + 1, r * sz + 1, sz - 2, sz - 2);
        }
      }
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = ['rgba(182,138,100,0.45)', 'rgba(255,252,245,0.70)', 'rgba(135,102,78,0.36)'][i % 3];
        ctx.beginPath();
        ctx.arc(rng() * W, rng() * H, 2 + rng() * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (variant === 'checker') {
      const sz = 64;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#f0ece3' : '#353c48';
          ctx.fillRect(c * sz, r * sz, sz, sz);
        }
      }
    } else {
      // Rusticated Dressed Ashlar Limestone (bridges, embankments, fountain, plinths)
      ctx.fillStyle = '#9b9180';
      ctx.fillRect(0, 0, W, H);
      const bh = 64, bw = 128;
      for (let r = 0; r < H / bh; r++) {
        const off = (r % 2) * 64;
        for (let c = -1; c < W / bw + 1; c++) {
          const d = Math.floor(-10 + rng() * 20);
          ctx.fillStyle = `rgb(${222 + d},${213 + d},${196 + d})`;
          ctx.beginPath();
          ctx.roundRect(c * bw + off + 3, r * bh + 3, bw - 6, bh - 6, 4);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,252,245,0.30)';
          ctx.fillRect(c * bw + off + 6, r * bh + 5, bw - 12, 4);
          ctx.fillStyle = 'rgba(65,55,44,0.20)';
          ctx.fillRect(c * bw + off + 6, (r + 1) * bh - 7, bw - 12, 4);
        }
      }
      for (let i = 0; i < 1000; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(72,62,48,0.13)' : 'rgba(255,252,244,0.16)';
        ctx.fillRect(rng() * W, rng() * H, 2, 2);
      }
    }
  }, { repeatX: rx, repeatY: ry });
}

export function getStoneBumpTex(variant = 'plaza', rx = 1, ry = 1) {
  return makeTex(`stone_bump_v6_${variant}`, 256, (ctx, W, H) => {
    const rng = seededRng(variant.length * 71);
    ctx.fillStyle = '#404040';
    ctx.fillRect(0, 0, W, H);
    const sz = variant === 'ashlar' ? 32 : 32;
    const bw = variant === 'ashlar' ? 64 : 32;
    for (let r = 0; r < H / sz; r++) {
      const off = variant === 'ashlar' ? (r % 2) * 32 : 0;
      for (let c = -1; c < W / bw + 1; c++) {
        const v = Math.floor(185 + rng() * 36);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.beginPath();
        ctx.roundRect(c * bw + off + 1.5, r * sz + 1.5, bw - 3, sz - 3, 2);
        ctx.fill();
      }
    }
  }, { repeatX: rx, repeatY: ry, srgb: false });
}

// Rich European Dressed Limestone & Aged Venetian Stucco Facade (clearly textured, NOT flat Roblox!)
export function getLimestoneWallTex(hex = '#f3ece0', rx = 2, ry = 2) {
  return makeTex(`euro_stone_wall_v6_${hex}`, 512, (ctx, W, H) => {
    const rng = seededRng(hex.charCodeAt(1) * 41 + hex.charCodeAt(3) * 17);
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, W, H);

    // Subtle aged stucco patina mottling
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(110, 92, 70, 0.055)' : 'rgba(255, 252, 245, 0.08)';
      ctx.beginPath();
      ctx.ellipse(rng() * W, rng() * H, 18 + rng() * 38, 12 + rng() * 24, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cut-stone ashlar courses with visible warm mortar shadow & sunlit lip
    const rows = 8;
    const rh = H / rows;
    const bw = 128;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * 64;
      for (let c = -1; c < W / bw + 1; c++) {
        const bx = c * bw + off;
        ctx.fillStyle = rng() > 0.5 ? 'rgba(255, 252, 245, 0.14)' : 'rgba(92, 76, 58, 0.09)';
        ctx.fillRect(bx + 3, r * rh + 4, bw - 6, rh - 7);
        // Top highlight bevel
        ctx.fillStyle = 'rgba(255, 253, 248, 0.24)';
        ctx.fillRect(bx + 3, r * rh + 3, bw - 6, 3);
        // Bottom recessed mortar line
        ctx.fillStyle = 'rgba(68, 56, 42, 0.19)';
        ctx.fillRect(bx, (r + 1) * rh - 3, bw, 3);
        // Vertical mortar joint
        ctx.fillStyle = 'rgba(68, 56, 42, 0.15)';
        ctx.fillRect(bx, r * rh, 3, rh);
      }
    }

    // Fine limestone mineral grain
    for (let i = 0; i < 1100; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(72, 60, 46, 0.10)' : 'rgba(255, 252, 246, 0.13)';
      ctx.fillRect(rng() * W, rng() * H, 2, 2);
    }
  }, { repeatX: rx, repeatY: ry });
}

export function getWallBumpTex(rx = 2, ry = 2) {
  return makeTex('euro_wall_bump_v6', 256, (ctx, W, H) => {
    const rng = seededRng(211);
    ctx.fillStyle = '#505050';
    ctx.fillRect(0, 0, W, H);
    const rows = 8, rh = H / rows, bw = 64;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * 32;
      for (let c = -1; c < W / bw + 1; c++) {
        const v = Math.floor(175 + rng() * 36);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(c * bw + off + 2, r * rh + 2, bw - 4, rh - 4);
      }
    }
  }, { repeatX: rx, repeatY: ry, srgb: false });
}

export function getWoodTex(variant = 'oak', rx = 1, ry = 1) {
  const pal = {
    oak:   ['#b07944', '#85552b', '#c69058'],
    dark:  ['#5c3e26', '#402a18', '#734f32'],
    plank: ['#b98752', '#8e6237', '#cda06c']
  }[variant] || ['#b07944', '#85552b', '#c69058'];
  return makeTex(`wood_v6_${variant}`, 256, (ctx, W, H) => {
    const rng = seededRng(variant.length * 97);
    ctx.fillStyle = pal[0];
    ctx.fillRect(0, 0, W, H);
    const rows = variant === 'plank' ? 8 : 6;
    const rh = H / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = r % 2 === 0 ? pal[0] : pal[2];
      ctx.globalAlpha = 0.42 + rng() * 0.22;
      ctx.fillRect(0, r * rh, W, rh - 2);
      // Wood grain lines
      ctx.strokeStyle = pal[1];
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1.2;
      for (let g = 0; g < 4; g++) {
        const gy = r * rh + 4 + g * (rh / 4.5);
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.quadraticCurveTo(W * 0.5, gy + (rng() - 0.5) * 6, W, gy);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = pal[1];
      ctx.fillRect(0, (r + 1) * rh - 2, W, 2.5);
    }
    ctx.globalAlpha = 1;
  }, { repeatX: rx, repeatY: ry });
}

// Deep Sculpted European Mansard Slate & Terracotta Roof Shingles
export function getRoofTileTex(baseHex = '#48596e', rx = 4, ry = 4) {
  return makeTex(`roof_v6_${baseHex}`, 512, (ctx, W, H) => {
    const rng = seededRng(baseHex.charCodeAt(1) * 73 + baseHex.charCodeAt(3) * 19);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, W, H);
    const rows = 10, cols = 10;
    const rh = H / rows, cw = W / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const tx = c * cw + off;
        const ty = r * rh;
        ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.13)' : 'rgba(0,0,0,0.12)';
        ctx.beginPath();
        ctx.roundRect(tx + 2, ty + 2, cw - 4, rh - 4, [2, 2, 10, 10]);
        ctx.fill();
        // Sunlit top edge & deep overlapping bottom shadow lip
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(tx + 5, ty + 3, cw - 10, 3);
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.fillRect(tx, ty + rh - 4, cw, 4);
      }
    }
    // Subtle weathering speckle
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.09)';
      ctx.fillRect(rng() * W, rng() * H, 2, 2);
    }
  }, { repeatX: rx, repeatY: ry });
}

export function getRoofBumpTex(rx = 4, ry = 4) {
  return makeTex('roof_bump_v6', 256, (ctx, W, H) => {
    ctx.fillStyle = '#383838';
    ctx.fillRect(0, 0, W, H);
    const rows = 10, cols = 10;
    const rh = H / rows, cw = W / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = '#d8d8d8';
        ctx.beginPath();
        ctx.roundRect(c * cw + off + 1.5, r * rh + 1.5, cw - 3, rh - 3.5, [1, 1, 5, 5]);
        ctx.fill();
      }
    }
  }, { repeatX: rx, repeatY: ry, srgb: false });
}

// Painterly Tree Bark Texture (replaces untextured plastic brown cylinders!)
export function getBarkTex(rx = 2, ry = 3) {
  return makeTex('bark_v6', 256, (ctx, W, H) => {
    const rng = seededRng(331);
    ctx.fillStyle = '#6f4c32';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 72; i++) {
      const x = rng() * W;
      const w = 3 + rng() * 8;
      ctx.fillStyle = i % 3 === 0 ? '#523622' : (i % 3 === 1 ? '#845d3f' : '#5e402a');
      ctx.fillRect(x, 0, w, H);
    }
    ctx.strokeStyle = 'rgba(38,24,14,0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 90; i++) {
      const x = rng() * W, y = rng() * H;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rng() - 0.5) * 6, y + 18 + rng() * 32);
      ctx.stroke();
    }
  }, { repeatX: rx, repeatY: ry });
}

// Painterly Layered Leaf Canopy Texture (replaces untextured Roblox green blobs & cones!)
export function getFoliageTex(variant = 'oak') {
  return makeTex(`foliage_v6_${variant}`, 256, (ctx, W, H) => {
    const rng = seededRng(variant === 'pine' ? 912 : variant === 'hedge' ? 604 : 418);
    const pal = variant === 'pine'
      ? ['#24563a', '#2e6a48', '#397f56', '#4a9566', '#1e4630']
      : variant === 'hedge'
        ? ['#3a7335', '#498941', '#5a9e4d', '#6cb35a', '#2f612b']
        : ['#3f7c37', '#519442', '#64ad4d', '#7cc45b', '#93d66a', '#356b2e'];
    ctx.fillStyle = pal[0];
    ctx.fillRect(0, 0, W, H);

    const count = variant === 'pine' ? 420 : 340;
    for (let i = 0; i < count; i++) {
      const lx = rng() * W, ly = rng() * H;
      const ang = rng() * Math.PI * 2;
      const rxp = variant === 'pine' ? (4 + rng() * 7) : (7 + rng() * 11);
      const ryp = variant === 'pine' ? (10 + rng() * 12) : (5 + rng() * 8);
      ctx.fillStyle = pal[Math.floor(rng() * pal.length)];
      for (const ox of [-W, 0, W]) {
        for (const oy of [-H, 0, H]) {
          if (lx + ox < -20 || lx + ox > W + 20 || ly + oy < -20 || ly + oy > H + 20) continue;
          ctx.beginPath();
          ctx.ellipse(lx + ox, ly + oy, rxp, ryp, ang, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    if (variant === 'hedge') {
      // Tiny blossoms on ornamental European boxwood hedges
      const fl = ['#fff7e6', '#ffd1dc', '#fde047'];
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = fl[i % fl.length];
        ctx.beginPath();
        ctx.arc(rng() * W, rng() * H, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, { repeatX: 2, repeatY: 2 });
}

// Slatted European Louvered Wooden Shutters Texture
export function getShutterTex(hex = '#2f5d47') {
  return makeTex(`shutter_v6_${hex}`, 128, (ctx, W, H) => {
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, W, H);
    // Outer frame rails
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(0, 0, W, 10);
    ctx.fillRect(0, 0, 12, H);
    ctx.fillStyle = 'rgba(0,0,0,0.20)';
    ctx.fillRect(W - 12, 0, 12, H);
    ctx.fillRect(0, H - 10, W, 10);
    // Horizontal louvered slats
    for (let y = 16; y < H - 14; y += 11) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(14, y, W - 28, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.fillRect(14, y + 4, W - 28, 3);
    }
  }, { clamp: true });
}

// Sunlit Lake Geneva Shimmering Water Ripple Texture
export function getWaterTex(rx = 16, ry = 5) {
  return makeTex('lake_geneva_water_v6', 512, (ctx, W, H) => {
    const rng = seededRng(771);
    ctx.fillStyle = '#3395c4';
    ctx.fillRect(0, 0, W, H);
    // Deep cerulean & sunlit turquoise wave ribbons
    const cols = ['#2b85b5', '#42a7d4', '#57b9e3', '#287ba8'];
    for (let i = 0; i < 160; i++) {
      const wx = rng() * W, wy = rng() * H;
      const wl = 28 + rng() * 58;
      ctx.fillStyle = cols[i % cols.length];
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.ellipse(wx, wy, wl, 4 + rng() * 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Bright sunlit foam glints
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#d9f2ff';
    for (let i = 0; i < 75; i++) {
      ctx.beginPath();
      ctx.ellipse(rng() * W, rng() * H, 10 + rng() * 20, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, { repeatX: rx, repeatY: ry });
}

// Painterly Alpine Granite & Snow Ridge Texture (for continuous sculpted Alps panorama)
export function getMountainRockTex(rx = 18, ry = 3) {
  return makeTex('alpine_rock_v6', 512, (ctx, W, H) => {
    const rng = seededRng(613);
    ctx.fillStyle = '#c4cdd6';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) {
      const x = rng() * W, y = rng() * H;
      const w = 14 + rng() * 44, h = 8 + rng() * 26;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(65,78,94,0.22)' : (i % 3 === 1 ? 'rgba(255,255,255,0.24)' : 'rgba(92,108,124,0.16)');
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w * 0.5, y - h);
      ctx.lineTo(x + w, y + h * 0.2);
      ctx.closePath();
      ctx.fill();
    }
  }, { repeatX: rx, repeatY: ry });
}

// Clean SOLID (ZERO gradient!) European tall French multi-pane window
export function getWindowTex() {
  return makeTex('euro_win_v6', 256, (ctx, W, H) => {
    // Rich sunlit sky-reflection glass pane (solid translucent highlight, ZERO gradient)
    ctx.fillStyle = '#6da4cc';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#89bce0';
    ctx.fillRect(14, 14, W - 28, H * 0.45);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.beginPath();
    ctx.moveTo(28, 0); ctx.lineTo(94, 0); ctx.lineTo(0, 142); ctx.lineTo(0, 74);
    ctx.closePath();
    ctx.fill();
    // Crisp French muntin bars (warm ivory woodwork + subtle inner shadow)
    ctx.fillStyle = '#f5efe3';
    ctx.fillRect(0, 0, W, 16);
    ctx.fillRect(0, H - 16, W, 16);
    ctx.fillRect(0, 0, 16, H);
    ctx.fillRect(W - 16, 0, 16, H);
    ctx.fillRect(W * 0.5 - 5, 0, 10, H);
    ctx.fillRect(0, H * 0.35 - 4, W, 8);
    ctx.fillRect(0, H * 0.68 - 4, W, 8);
  }, { clamp: true });
}

// Geneva's iconic lakeside Horloge Fleurie (Flower Clock) dial texture
export function getFlowerClockTex() {
  return makeTex('geneva_flower_clock_v5', 512, (ctx, W, H) => {
    const cx = W * 0.5, cy = H * 0.5, R = W * 0.48;
    ctx.fillStyle = '#4e8a42';
    ctx.fillRect(0, 0, W, H);
    // Outer red & white floral petals ring
    ctx.fillStyle = '#d52b1e';
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f7f5ef';
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.84, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#62a44c';
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.66, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5d24c';
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.24, 0, Math.PI * 2); ctx.fill();
    // 12 floral hour markers
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
      ctx.fillStyle = i % 3 === 0 ? '#d52b1e' : '#334155';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * R * 0.74, cy + Math.sin(a) * R * 0.74, i % 3 === 0 ? 15 : 10, 0, Math.PI * 2);
      ctx.fill();
    }
    // Crisp white Swiss cross motif in the center flower bed
    ctx.fillStyle = '#d52b1e';
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 12, cy - 34, 24, 68);
    ctx.fillRect(cx - 34, cy - 12, 68, 24);
  }, { clamp: true });
}

// Crisp authentic 3:2 Ceremonial Flags for ALL 16 Geneva Nations (Switzerland & UN Hero Flags + World Avenue!)
export function getNationalFlagTex(code = 'CH') {
  return makeTex(`nat_flag_v5_${code}`, 512, (ctx, W, H) => {
    if (code === 'CH') {
      // Switzerland: crisp Swiss crimson + bold centered white cross
      ctx.fillStyle = '#d52b1e';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffffff';
      const arm = H * 0.62;
      const thick = H * 0.20;
      ctx.fillRect((W - thick) * 0.5, (H - arm) * 0.5, thick, arm);
      ctx.fillRect((W - arm) * 0.5, (H - thick) * 0.5, arm, thick);
    } else if (code === 'UN') {
      // United Nations: UN blue + clean azimuthal world projection & olive wreath
      ctx.fillStyle = '#4b92db';
      ctx.fillRect(0, 0, W, H);
      const cx = W * 0.5, cy = H * 0.5;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      // Concentric latitudes
      for (const r of [34, 62, 88]) {
        ctx.beginPath(); ctx.arc(cx, cy - 8, r, 0, Math.PI * 2); ctx.stroke();
      }
      // Radial meridians
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 8);
        ctx.lineTo(cx + Math.cos(a) * 88, cy - 8 + Math.sin(a) * 88);
        ctx.stroke();
      }
      // Stylized olive wreath arc beneath & around globe
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy - 4, 114, Math.PI * 0.14, Math.PI * 0.86);
      ctx.stroke();
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy - 4, 114, -Math.PI * 0.12, Math.PI * 0.16);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 4, 114, Math.PI * 0.84, Math.PI * 1.12);
      ctx.stroke();
    } else if (code === 'PL') {
      ctx.fillStyle = '#d92038'; ctx.fillRect(0, 0, W, H * 0.5);
      ctx.fillStyle = '#f8f9fb'; ctx.fillRect(0, H * 0.5, W, H * 0.5);
    } else if (code === 'KR') {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
      const cx = W * 0.5, cy = H * 0.5, r = H * 0.25;
      ctx.fillStyle = '#cd2e3a';
      ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#0047a0';
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#cd2e3a';
      ctx.beginPath(); ctx.arc(cx - r * 0.5, cy, r * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0047a0';
      ctx.beginPath(); ctx.arc(cx + r * 0.5, cy, r * 0.5, 0, Math.PI * 2); ctx.fill();
      // 4 crisp corner trigrams
      ctx.fillStyle = '#14161c';
      const drawTri = (tx, ty, ang, brokenMask) => {
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(ang);
        for (let b = 0; b < 3; b++) {
          const y = (b - 1) * 14;
          if (brokenMask[b]) {
            ctx.fillRect(-34, y - 4, 30, 8);
            ctx.fillRect(4, y - 4, 30, 8);
          } else {
            ctx.fillRect(-34, y - 4, 68, 8);
          }
        }
        ctx.restore();
      };
      drawTri(cx - 122, cy - 82, -0.58, [0, 0, 0]);
      drawTri(cx + 122, cy - 82,  0.58, [1, 0, 1]);
      drawTri(cx - 122, cy + 82,  0.58, [0, 1, 0]);
      drawTri(cx + 122, cy + 82, -0.58, [1, 1, 1]);
    } else if (code === 'US') {
      const sh = H / 13;
      for (let i = 0; i < 13; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#b22234' : '#ffffff';
        ctx.fillRect(0, i * sh, W, sh + 1);
      }
      ctx.fillStyle = '#3c3b6e';
      ctx.fillRect(0, 0, W * 0.42, sh * 7);
      ctx.fillStyle = '#ffffff';
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 6; c++) {
          ctx.beginPath();
          ctx.arc(20 + c * 34, 18 + r * 35, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (code === 'DE') {
      ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, W, H / 3);
      ctx.fillStyle = '#d61e2a'; ctx.fillRect(0, H / 3, W, H / 3);
      ctx.fillStyle = '#f8c81c'; ctx.fillRect(0, (2 * H) / 3, W, H / 3);
    } else if (code === 'FR') {
      ctx.fillStyle = '#0055a4'; ctx.fillRect(0, 0, W / 3, H);
      ctx.fillStyle = '#f8f9fb'; ctx.fillRect(W / 3, 0, W / 3, H);
      ctx.fillStyle = '#ef4135'; ctx.fillRect((2 * W) / 3, 0, W / 3, H);
    } else if (code === 'IT') {
      ctx.fillStyle = '#009246'; ctx.fillRect(0, 0, W / 3, H);
      ctx.fillStyle = '#f8f9fb'; ctx.fillRect(W / 3, 0, W / 3, H);
      ctx.fillStyle = '#ce2b37'; ctx.fillRect((2 * W) / 3, 0, W / 3, H);
    } else if (code === 'JP') {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#bc002d';
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, H * 0.30, 0, Math.PI * 2); ctx.fill();
    } else if (code === 'CZ') {
      ctx.fillStyle = '#f8f9fb'; ctx.fillRect(0, 0, W, H * 0.5);
      ctx.fillStyle = '#d7141a'; ctx.fillRect(0, H * 0.5, W, H * 0.5);
      ctx.fillStyle = '#11457e';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.5, H * 0.5); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    } else if (code === 'UA') {
      ctx.fillStyle = '#005bbb'; ctx.fillRect(0, 0, W, H * 0.5);
      ctx.fillStyle = '#ffd500'; ctx.fillRect(0, H * 0.5, W, H * 0.5);
    } else if (code === 'SE') {
      ctx.fillStyle = '#006aa7'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fecc02';
      ctx.fillRect(W * 0.30, 0, H * 0.18, H);
      ctx.fillRect(0, H * 0.41, W, H * 0.18);
    } else if (code === 'CA') {
      ctx.fillStyle = '#d80621';
      ctx.fillRect(0, 0, W * 0.25, H);
      ctx.fillRect(W * 0.75, 0, W * 0.25, H);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(W * 0.25, 0, W * 0.50, H);
      ctx.fillStyle = '#d80621';
      const cx = W * 0.5, cy = H * 0.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 88); ctx.lineTo(cx + 22, cy - 30); ctx.lineTo(cx + 76, cy - 36);
      ctx.lineTo(cx + 46, cy + 16); ctx.lineTo(cx + 62, cy + 44); ctx.lineTo(cx + 8, cy + 36);
      ctx.lineTo(cx + 8, cy + 86); ctx.lineTo(cx - 8, cy + 86); ctx.lineTo(cx - 8, cy + 36);
      ctx.lineTo(cx - 62, cy + 44); ctx.lineTo(cx - 46, cy + 16); ctx.lineTo(cx - 76, cy - 36);
      ctx.lineTo(cx - 22, cy - 30);
      ctx.closePath(); ctx.fill();
    } else if (code === 'BR') {
      ctx.fillStyle = '#009c3b'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffdf00';
      ctx.beginPath();
      ctx.moveTo(W * 0.5, 28); ctx.lineTo(W - 44, H * 0.5); ctx.lineTo(W * 0.5, H - 28); ctx.lineTo(44, H * 0.5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#002776';
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, H * 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.72, H * 0.34, Math.PI * 1.24, Math.PI * 1.76); ctx.stroke();
    } else if (code === 'ES') {
      ctx.fillStyle = '#aa151b'; ctx.fillRect(0, 0, W, H * 0.25); ctx.fillRect(0, H * 0.75, W, H * 0.25);
      ctx.fillStyle = '#f1bf00'; ctx.fillRect(0, H * 0.25, W, H * 0.50);
      ctx.fillStyle = '#aa151b'; ctx.fillRect(W * 0.24, H * 0.36, 48, 84);
      ctx.fillStyle = '#d49a1a'; ctx.fillRect(W * 0.24, H * 0.31, 48, 16);
    } else if (code === 'GB') {
      ctx.fillStyle = '#012169'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = H * 0.20;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, H); ctx.moveTo(W, 0); ctx.lineTo(0, H); ctx.stroke();
      ctx.strokeStyle = '#c8102e'; ctx.lineWidth = H * 0.068;
      const off = H * 0.036;
      ctx.beginPath();
      ctx.moveTo(0, off); ctx.lineTo(W * 0.5, H * 0.5 + off);
      ctx.moveTo(W, -off); ctx.lineTo(W * 0.5, H * 0.5 - off);
      ctx.moveTo(W, H - off); ctx.lineTo(W * 0.5, H * 0.5 - off);
      ctx.moveTo(0, H + off); ctx.lineTo(W * 0.5, H * 0.5 + off);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(W * 0.5 - H * 0.165, 0, H * 0.33, H);
      ctx.fillRect(0, H * 0.5 - H * 0.165, W, H * 0.33);
      ctx.fillStyle = '#c8102e';
      ctx.fillRect(W * 0.5 - H * 0.10, 0, H * 0.20, H);
      ctx.fillRect(0, H * 0.5 - H * 0.10, W, H * 0.20);
    }
  }, { w: 512, h: 340, clamp: true });
}

// Clean European Carved Stone Plaque Signboard (NO black outline box, NO harsh vertical lines, NO gradient!)
export function getSignTexture(title, subtitle = '') {
  return makeTex(`sign_v5_${title}_${subtitle}`, 1024, (ctx, W, H) => {
    ctx.fillStyle = '#f7f3eb';
    ctx.fillRect(0, 0, W, H);

    const maxW = W - 110;
    const titleSize = title.length > 13 ? 74 : title.length > 9 ? 88 : 104;
    ctx.fillStyle = '#1b1f29';
    ctx.font = `800 ${titleSize}px ${KO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, W * 0.5, subtitle ? H * 0.40 : H * 0.52, maxW);

    if (subtitle) {
      ctx.fillStyle = '#5a6374';
      ctx.font = `700 38px ${KO_FONT}`;
      ctx.fillText(subtitle, W * 0.5, H * 0.76, maxW);
    }
  }, { w: 1024, h: 256, clamp: true });
}

// High-Resolution Museum Rules & Chronicles Standing Board (1024x720, clean flat museum typography)
export function getBoardTexture(kind = 'rules') {
  return makeTex(`board_v5_${kind}`, 1024, (ctx, W, H) => {
    ctx.fillStyle = '#faf8f3';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1e232e';
    ctx.fillRect(0, 0, W, 126);

    ctx.fillStyle = '#ffffff';
    ctx.font = `800 50px ${KO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(kind === 'rules' ? '컨트리볼 채널 규정' : '컨트리볼 채널 실록', W * 0.5, 65);

    const lines = kind === 'rules'
      ? [
          '1. 원 툴·직선 툴 금지 (손그림 원칙)',
          '2. 입·팔·다리·동공 묘사 금지',
          '3. 폴란드 역국기 (빨강 위 / 흰색 아래)',
          '4. 영국 실크헷·단안경 등 정석 소품',
          '5. 친목·분란·저격 금지 및 창작 존중',
          '[E] 키를 눌러 전체 규정 보기'
        ]
      : [
          '• 채널 개설 및 초대 주딱 SGSG',
          '• 2022–2025 신년 세계지도 합작',
          '• 명예의 전당 · 1주1국 창작 릴레이',
          '• SHOW ME THE BALL 토너먼트',
          '• 지자체 합작 및 채널 위키 편찬',
          '[E] 키를 눌러 전체 연표 보기'
        ];

    ctx.textAlign = 'left';
    lines.forEach((ln, i) => {
      const isLast = i === lines.length - 1;
      ctx.fillStyle = isLast ? '#d52b1e' : '#222733';
      ctx.font = `${isLast ? '700' : '600'} ${isLast ? 34 : 36}px ${KO_FONT}`;
      ctx.fillText(ln, 64, 212 + i * 78, W - 128);
    });
  }, { w: 1024, h: 720, clamp: true });
}
