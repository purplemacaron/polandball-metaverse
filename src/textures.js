import * as THREE from 'three';
import { EXTRA_COUNTRIES, drawExtraFlag } from './worldFlags.js';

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

// =========================================================================
// SHARED OFFICIAL VECTOR FLAG PAINTERS (used by BOTH waving flags & 3D spheres!)
// =========================================================================

// Official Republic of Korea Flag Act (대한민국 국기법) exact Taegeukgi painter:
// - Taegeuk tilted at exact diagonal angle atan2(2, 3) = 33.69° (red upper-left swirl, blue lower-right)
// - 4 Trigrams (건☰ top-left, 곤☷ bottom-right, 감☵ top-right, 리☲ bottom-left) perpendicular to diagonals!
export function drawTaegeukgi(ctx, cx, cy, R) {
  const diagAng = Math.atan2(2, 3); // 0.5880 rad (33.69°)
  const barPerp = Math.atan2(3, 2); // 0.9828 rad (56.31°)

  // 1) Centered Tilted Taegeuk (exact double-semicircle S-curve)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(diagAng);
  ctx.fillStyle = '#cd2e3a';
  ctx.beginPath();
  ctx.arc(0, 0, R, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0047a0';
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#cd2e3a';
  ctx.beginPath();
  ctx.arc(-R * 0.5, 0, R * 0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0047a0';
  ctx.beginPath();
  ctx.arc(R * 0.5, 0, R * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2) Exact 4 Trigrams (건·곤·감·리) at official proportions
  const barLen = R * 1.00;
  const barThick = R / 6;
  const barStep = R / 4; // barThick (R/6) + gap (R/12)
  const splitGap = R / 12;
  const innerDist = R * 1.50; // center of flag to inner edge of trigram
  const midDist = innerDist + barStep + barThick * 0.5;
  const cosD = Math.cos(diagAng);
  const sinD = Math.sin(diagAng);

  // brokenMask ordered from INNER bar (closest to Taegeuk) -> MIDDLE -> OUTER bar!
  const drawTrigram = (sx, sy, rot, brokenMask) => {
    ctx.save();
    ctx.translate(cx + sx * cosD * midDist, cy + sy * sinD * midDist);
    ctx.rotate(rot);
    ctx.fillStyle = '#111318';
    for (let i = 0; i < 3; i++) {
      // offset along radial direction from inner (-1) to outer (+1)
      const radDir = (sx * sy > 0) ? (sy > 0 ? 1 : -1) : (sy > 0 ? 1 : -1);
      const yOff = (i - 1) * barStep * radDir;
      if (brokenMask[i]) {
        const half = (barLen - splitGap) * 0.5;
        ctx.fillRect(-barLen * 0.5, yOff - barThick * 0.5, half, barThick);
        ctx.fillRect(splitGap * 0.5, yOff - barThick * 0.5, half, barThick);
      } else {
        ctx.fillRect(-barLen * 0.5, yOff - barThick * 0.5, barLen, barThick);
      }
    }
    ctx.restore();
  };

  // Top-Left: 건 (Geon ☰ — 3 solid bars)
  drawTrigram(-1, -1, -barPerp, [0, 0, 0]);
  // Bottom-Right: 곤 (Gon ☷ — 3 broken bars)
  drawTrigram( 1,  1, -barPerp, [1, 1, 1]);
  // Top-Right: 감 (Gam ☵ — broken, solid, broken)
  drawTrigram( 1, -1,  barPerp, [1, 0, 1]);
  // Bottom-Left: 리 (Ri ☲ — solid, broken, solid)
  drawTrigram(-1,  1,  barPerp, [0, 1, 0]);
}

// Official United Nations Emblem: 5-Ring North-Pole Azimuthal Equidistant World Map (Prime Meridian Down) + Twin Olive Branches
export function drawUNEmblem(ctx, cx, cy, R) {
  ctx.save();
  ctx.translate(cx, cy);
  const globeR = R * 0.64;
  const gY = -R * 0.08;

  // 1) Official Grid: 5 concentric latitude circles (60N, 30N, 0, 30S, 60S) + 8 radial meridians (every 45 deg, 0 deg pointing DOWN)
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.3, R * 0.020);
  for (const frac of [0.20, 0.40, 0.60, 0.80, 1.0]) {
    ctx.beginPath();
    ctx.arc(0, gY, globeR * frac, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, gY);
    ctx.lineTo(Math.cos(a) * globeR, gY + Math.sin(a) * globeR);
    ctx.stroke();
  }

  // 2) Accurate North-Pole Azimuthal Equidistant Continents (lat in deg, lon in deg; 0E = down (+Y), 90E = right (+X), 180 = up (-Y), 90W = left (-X))
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, gY, globeR * 0.99, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#ffffff';

  const drawGeoPoly = (latLonPts) => {
    ctx.beginPath();
    latLonPts.forEach(([lat, lon], idx) => {
      // Azimuthal equidistant from North Pole (90N) out to 60S (150 deg span)
      const r = ((90 - lat) / 150) * globeR;
      const rad = (lon * Math.PI) / 180;
      const px = Math.sin(rad) * r;
      const py = gY + Math.cos(rad) * r;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
  };

  // North America (Alaska, Canada, USA, Mexico, Central America)
  drawGeoPoly([
    [70, -162], [71, -135], [68, -110], [63, -92], [58, -78], [52, -56],
    [45, -64], [40, -74], [30, -81], [25, -80], [29, -89], [26, -97],
    [19, -96], [21, -87], [14, -84], [8, -78], [9, -84], [16, -95],
    [22, -106], [32, -117], [48, -124], [58, -137], [60, -150], [62, -165]
  ]);
  // Greenland
  drawGeoPoly([[82, -35], [76, -18], [68, -26], [60, -44], [68, -54], [78, -68]]);
  // Baffin / Arctic Canadian islands
  drawGeoPoly([[73, -84], [69, -68], [63, -66], [66, -78]]);
  // South America
  drawGeoPoly([
    [10, -75], [11, -62], [4, -51], [-5, -35], [-15, -39], [-24, -46],
    [-35, -54], [-46, -66], [-54, -69], [-50, -75], [-36, -73], [-18, -71],
    [-5, -81], [4, -77]
  ]);
  // Europe (Iberia, France, Italy, Balkans, Scandinavia, Russia) + Eurasia
  drawGeoPoly([
    [36, -9], [43, -9], [48, -4], [51, 2], [54, 9], [58, 6], [64, 10],
    [70, 20], [70, 32], [68, 42], [72, 68], [75, 104], [71, 140], [66, 172],
    [60, 164], [53, 141], [43, 132], [38, 127], [34, 126], [40, 121],
    [31, 122], [22, 114], [20, 106], [11, 109], [8, 100], [16, 97],
    [22, 90], [16, 81], [8, 77], [22, 69], [25, 62], [26, 56], [22, 59],
    [13, 44], [20, 40], [29, 34], [32, 35], [37, 35], [40, 26], [37, 23],
    [42, 18], [45, 13], [40, 18], [38, 15], [44, 8], [40, 0], [36, -5]
  ]);
  // British Isles
  drawGeoPoly([[58, -5], [57, -2], [51, 1], [50, -5], [55, -6]]);
  // Africa
  drawGeoPoly([
    [36, -6], [37, 10], [32, 15], [31, 32], [22, 37], [12, 44], [11, 51],
    [2, 45], [-10, 40], [-25, 33], [-34, 24], [-34, 18], [-18, 12],
    [-6, 12], [4, 9], [5, -4], [11, -16], [21, -17], [30, -10]
  ]);
  // Madagascar
  drawGeoPoly([[-13, 49], [-25, 47], [-25, 44], [-15, 46]]);
  // Japan
  drawGeoPoly([[44, 144], [38, 141], [32, 131], [35, 135], [41, 140]]);
  // Indonesia / Sumatra / Java / Borneo / Philippines
  drawGeoPoly([[5, 96], [-6, 106], [-8, 115], [-6, 110], [2, 100]]);
  drawGeoPoly([[6, 117], [-3, 116], [-3, 110], [2, 110]]);
  drawGeoPoly([[18, 121], [10, 125], [8, 122], [15, 120]]);
  // New Guinea
  drawGeoPoly([[-1, 132], [-9, 148], [-10, 144], [-4, 134]]);
  // Australia
  drawGeoPoly([
    [-12, 131], [-12, 136], [-11, 142], [-20, 149], [-28, 153], [-37, 150],
    [-38, 141], [-32, 132], [-34, 115], [-22, 114], [-15, 124]
  ]);
  // New Zealand
  drawGeoPoly([[-36, 174], [-41, 176], [-46, 168], [-42, 171]]);
  ctx.restore();

  // 3) Twin Symmetrical Olive Branches (curved stems crossing at bottom + 13 paired pointed leaves)
  const wreathR = R * 0.88;
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2.0, R * 0.042);

  for (const side of [-1, 1]) {
    ctx.beginPath();
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = Math.PI * 0.5 + side * (-0.18 + t * 2.50);
      const rad = wreathR * (0.94 + Math.sin(t * Math.PI) * 0.08);
      const sx = Math.cos(ang) * rad;
      const sy = gY * 0.35 + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    const leafPairs = 13;
    for (let k = 1; k <= leafPairs; k++) {
      const t = k / (leafPairs + 0.5);
      const ang = Math.PI * 0.5 + side * (-0.04 + t * 2.38);
      const rad = wreathR * (0.94 + Math.sin(t * Math.PI) * 0.08);
      const bx = Math.cos(ang) * rad;
      const by = gY * 0.35 + Math.sin(ang) * rad;
      const tangent = ang + side * Math.PI * 0.5;
      const lScale = (0.72 + Math.sin(t * Math.PI) * 0.42) * R;
      const lLen = lScale * 0.145;
      const lWid = lScale * 0.050;

      for (const dir of [-1, 1]) {
        const leafAng = tangent + dir * 0.52;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(leafAng);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(lLen * 0.5, -lWid, lLen, 0);
        ctx.quadraticCurveTo(lLen * 0.5,  lWid, 0, 0);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  ctx.restore();
}

// Accurate 11-pointed Canadian Maple Leaf
export function drawMapleLeaf(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#d80621';
  ctx.beginPath();
  const pts = [
    [0, -1.00], [0.16, -0.62], [0.34, -0.68], [0.27, -0.26],
    [0.54, -0.46], [0.58, -0.28], [0.84, -0.32], [0.72, -0.06],
    [0.86, 0.06], [0.46, 0.34], [0.52, 0.48], [0.06, 0.40],
    [0.06, 0.92], [-0.06, 0.92], [-0.06, 0.40], [-0.52, 0.48],
    [-0.46, 0.34], [-0.86, 0.06], [-0.72, -0.06], [-0.84, -0.32],
    [-0.58, -0.28], [-0.54, -0.46], [-0.27, -0.26], [-0.34, -0.68],
    [-0.16, -0.62]
  ];
  pts.forEach(([x, y], i) => {
    if (i === 0) ctx.moveTo(x * s, y * s);
    else ctx.lineTo(x * s, y * s);
  });
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFiveStar(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI * 0.5;
    const rad = i % 2 === 0 ? r : r * 0.40;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

// Accurate Brazilian Diamond + Blue Celestial Globe + Curved Band + Southern Cross Stars
export function drawBrazilEmblem(ctx, cx, cy, w, h) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#ffdf00';
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.42);
  ctx.lineTo(w * 0.42, 0);
  ctx.lineTo(0, h * 0.42);
  ctx.lineTo(-w * 0.42, 0);
  ctx.closePath();
  ctx.fill();

  const gr = h * 0.255;
  ctx.fillStyle = '#002776';
  ctx.beginPath();
  ctx.arc(0, 0, gr, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, gr, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = gr * 0.145;
  ctx.beginPath();
  ctx.arc(-gr * 0.18, gr * 1.15, gr * 1.38, Math.PI * 1.28, Math.PI * 1.82);
  ctx.stroke();

  // Crisp stars (Spica above band + Southern Cross & constellation below)
  ctx.fillStyle = '#ffffff';
  const stars = [
    [0.24, -0.34, 0.065],
    [-0.46, 0.14, 0.055], [-0.30, 0.36, 0.05], [-0.14, 0.20, 0.06],
    [0.02, 0.10, 0.065], [0.02, 0.42, 0.07], [-0.12, 0.26, 0.055], [0.16, 0.26, 0.055],
    [0.34, 0.32, 0.06], [0.46, 0.44, 0.05], [0.22, 0.56, 0.055], [-0.02, 0.68, 0.05]
  ];
  for (const [sx, sy, sr] of stars) drawFiveStar(ctx, sx * gr, sy * gr, sr * gr);
  ctx.restore();
  ctx.restore();
}

// Recognizable Spanish Royal Coat of Arms (Crown + Pillars of Hercules + Quartered Shield)
export function drawSpainCrest(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  // Two silver Pillars of Hercules with red banners
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(-s * 0.62, -s * 0.44, s * 0.16, s * 0.96);
  ctx.fillRect( s * 0.46, -s * 0.44, s * 0.16, s * 0.96);
  ctx.fillStyle = '#d49a1a';
  ctx.fillRect(-s * 0.66, -s * 0.52, s * 0.24, s * 0.10);
  ctx.fillRect( s * 0.42, -s * 0.52, s * 0.24, s * 0.10);
  ctx.fillStyle = '#aa151b';
  ctx.fillRect(-s * 0.68, -s * 0.14, s * 0.28, s * 0.12);
  ctx.fillRect( s * 0.40,  s * 0.08, s * 0.28, s * 0.12);

  // Quartered Shield
  ctx.beginPath();
  ctx.moveTo(-s * 0.36, -s * 0.38);
  ctx.lineTo( s * 0.36, -s * 0.38);
  ctx.lineTo( s * 0.36,  s * 0.18);
  ctx.quadraticCurveTo(s * 0.36, s * 0.56, 0, s * 0.60);
  ctx.quadraticCurveTo(-s * 0.36, s * 0.56, -s * 0.36, s * 0.18);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#aa151b'; ctx.fillRect(-s * 0.4, -s * 0.4, s * 0.4, s * 0.52);
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, -s * 0.4, s * 0.4, s * 0.52);
  ctx.fillStyle = '#f1bf00'; ctx.fillRect(-s * 0.4, s * 0.12, s * 0.4, s * 0.52);
  ctx.fillStyle = '#aa151b'; ctx.fillRect(0, s * 0.12, s * 0.4, s * 0.52);
  // Bourbon center oval
  ctx.fillStyle = '#0047a0';
  ctx.beginPath(); ctx.ellipse(0, s * 0.08, s * 0.11, s * 0.15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Royal Crown on top
  ctx.fillStyle = '#d49a1a';
  ctx.beginPath();
  ctx.arc(0, -s * 0.54, s * 0.30, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#aa151b';
  ctx.beginPath();
  ctx.arc(0, -s * 0.56, s * 0.21, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d49a1a';
  ctx.fillRect(-s * 0.32, -s * 0.56, s * 0.64, s * 0.13);
  ctx.restore();
}

// Crisp authentic 3:2 Ceremonial Flags for ALL 16 Geneva Nations (Switzerland & UN Hero Flags + World Avenue!)
export function getNationalFlagTex(code = 'CH') {
  return makeTex(`nat_flag_v7_${code}`, 512, (ctx, W, H) => {
    if (EXTRA_COUNTRIES[code]) {
      drawExtraFlag(ctx, W, H, code);
    } else if (code === 'CH') {
      ctx.fillStyle = '#da291c';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffffff';
      const arm = H * (20 / 32);
      const thick = H * (6 / 32);
      ctx.fillRect((W - thick) * 0.5, (H - arm) * 0.5, thick, arm);
      ctx.fillRect((W - arm) * 0.5, (H - thick) * 0.5, arm, thick);
    } else if (code === 'UN') {
      ctx.fillStyle = '#4b92db';
      ctx.fillRect(0, 0, W, H);
      drawUNEmblem(ctx, W * 0.5, H * 0.5, H * 0.40);
    } else if (code === 'PL') {
      // Official Republic of Poland flag (white top, crimson bottom)
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H * 0.5);
      ctx.fillStyle = '#dc143c'; ctx.fillRect(0, H * 0.5, W, H * 0.5);
    } else if (code === 'KR') {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
      drawTaegeukgi(ctx, W * 0.5, H * 0.5, H * 0.25);
    } else if (code === 'US') {
      const sh = H / 13;
      for (let i = 0; i < 13; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#b22234' : '#ffffff';
        ctx.fillRect(0, i * sh, W, sh + 1);
      }
      const cw = W * 0.40, ch = sh * 7;
      ctx.fillStyle = '#3c3b6e';
      ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#ffffff';
      for (let row = 0; row < 9; row++) {
        const cols = row % 2 === 0 ? 6 : 5;
        const y = ((row + 1) / 10) * ch;
        for (let col = 0; col < cols; col++) {
          const x = ((col * 2 + (row % 2 === 0 ? 1 : 2)) / 12) * cw;
          drawFiveStar(ctx, x, y, 6.0);
        }
      }
    } else if (code === 'DE') {
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H / 3);
      ctx.fillStyle = '#dd0000'; ctx.fillRect(0, H / 3, W, H / 3);
      ctx.fillStyle = '#ffce00'; ctx.fillRect(0, (2 * H) / 3, W, H / 3);
    } else if (code === 'FR') {
      ctx.fillStyle = '#002395'; ctx.fillRect(0, 0, W / 3, H);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(W / 3, 0, W / 3, H);
      ctx.fillStyle = '#ed2939'; ctx.fillRect((2 * W) / 3, 0, W / 3, H);
    } else if (code === 'IT') {
      ctx.fillStyle = '#009246'; ctx.fillRect(0, 0, W / 3, H);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(W / 3, 0, W / 3, H);
      ctx.fillStyle = '#ce2b37'; ctx.fillRect((2 * W) / 3, 0, W / 3, H);
    } else if (code === 'JP') {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#bc002d';
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, H * 0.30, 0, Math.PI * 2); ctx.fill();
    } else if (code === 'CZ') {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H * 0.5);
      ctx.fillStyle = '#d7141a'; ctx.fillRect(0, H * 0.5, W, H * 0.5);
      ctx.fillStyle = '#11457e';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.5, H * 0.5); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    } else if (code === 'UA') {
      ctx.fillStyle = '#005bbb'; ctx.fillRect(0, 0, W, H * 0.5);
      ctx.fillStyle = '#ffd500'; ctx.fillRect(0, H * 0.5, W, H * 0.5);
    } else if (code === 'SE') {
      // Official 5:2:9 horizontal & 4:2:4 vertical Nordic cross
      ctx.fillStyle = '#006aa7'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fecc02';
      ctx.fillRect(W * (5 / 16), 0, W * (2 / 16), H);
      ctx.fillRect(0, H * (4 / 10), W, H * (2 / 10));
    } else if (code === 'CA') {
      ctx.fillStyle = '#d80621';
      ctx.fillRect(0, 0, W * 0.25, H);
      ctx.fillRect(W * 0.75, 0, W * 0.25, H);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(W * 0.25, 0, W * 0.50, H);
      drawMapleLeaf(ctx, W * 0.5, H * 0.5, H * 0.33);
    } else if (code === 'BR') {
      ctx.fillStyle = '#009c3b'; ctx.fillRect(0, 0, W, H);
      drawBrazilEmblem(ctx, W * 0.5, H * 0.5, W, H);
    } else if (code === 'ES') {
      ctx.fillStyle = '#aa151b'; ctx.fillRect(0, 0, W, H * 0.25); ctx.fillRect(0, H * 0.75, W, H * 0.25);
      ctx.fillStyle = '#f1bf00'; ctx.fillRect(0, H * 0.25, W, H * 0.50);
      drawSpainCrest(ctx, W * 0.33, H * 0.5, H * 0.24);
    } else if (code === 'GB') {
      // Official Union Jack with exact clockwise counterchanged St. Patrick's saltire
      ctx.fillStyle = '#012169'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = H * 0.20;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, H); ctx.moveTo(W, 0); ctx.lineTo(0, H); ctx.stroke();

      const drawSaltireQuad = (clipX, clipY, x0, y0, x1, y1, dy) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(clipX, clipY, W * 0.5, H * 0.5);
        ctx.clip();
        ctx.strokeStyle = '#c8102e';
        ctx.lineWidth = H * 0.068;
        ctx.beginPath();
        ctx.moveTo(x0, y0 + dy);
        ctx.lineTo(x1, y1 + dy);
        ctx.stroke();
        ctx.restore();
      };
      const off = H * 0.036;
      drawSaltireQuad(0,       0,       0, 0, W * 0.5, H * 0.5,  off); // Top-Left: below diagonal
      drawSaltireQuad(W * 0.5, 0,       W, 0, W * 0.5, H * 0.5, -off); // Top-Right: above diagonal
      drawSaltireQuad(W * 0.5, H * 0.5, W, H, W * 0.5, H * 0.5, -off); // Bottom-Right: above diagonal
      drawSaltireQuad(0,       H * 0.5, 0, H, W * 0.5, H * 0.5,  off); // Bottom-Left: below diagonal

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
          '1. 폴란드는 우주에 갈 수 없음 · 역국기 필수',
          '2. 모양 툴·국기 복붙 금지 (손그림 원칙)',
          '3. 입·팔·다리·눈썹·홍채·컨트리휴먼 금지',
          '4. 색 구분선 제거 · 안티에일리어싱 OFF · PNG',
          '5. 비원형·장신구·당구공(1·6·7·8)·자캐볼 금지',
          '[E] 키를 눌러 전체 창작·일반 규정 보기'
        ]
      : [
          '• 2019.10.23 채널 개설 (제1공화정 · SGSG)',
          '• 2021–2022 3.29 선거 · 11.11 광고 · 3.23 사태',
          '• 2022–2023 제4공화정 · 팍스 컨트리볼 · 2000명',
          '• 2023–2025 쇼미더볼 · 2022~2025 세계지도 합작',
          '• 2026 사도세자 체제 · 공식 SNS · 2400명 돌파',
          '[E] 키를 눌러 컨트리볼 채널 실록 전체 보기'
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
