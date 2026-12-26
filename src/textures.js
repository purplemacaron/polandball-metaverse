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

// Smooth, painterly sunlit stylized meadow (ZERO blocky Minecraft squares!)
export function getGrassTex(rx = 22, ry = 22) {
  return makeTex('stylized_grass_v4', 512, (ctx, W, H) => {
    const rng = seededRng(331);
    ctx.fillStyle = '#6eab4e';
    ctx.fillRect(0, 0, W, H);

    // Soft seamless watercolor-style organic tonal patches (tiled cleanly across edges)
    const patches = [
      { col: 'rgba(134, 194, 92, 0.24)', count: 28, rMin: 36, rMax: 92 },
      { col: 'rgba(84, 146, 60, 0.22)',  count: 24, rMin: 34, rMax: 84 },
      { col: 'rgba(156, 208, 108, 0.16)', count: 18, rMin: 26, rMax: 66 }
    ];
    for (const p of patches) {
      for (let i = 0; i < p.count; i++) {
        const cx = rng() * W;
        const cy = rng() * H;
        const r = p.rMin + rng() * (p.rMax - p.rMin);
        for (const ox of [-W, 0, W]) {
          for (const oy of [-H, 0, H]) {
            const g = ctx.createRadialGradient(cx + ox, cy + oy, 2, cx + ox, cy + oy, r);
            g.addColorStop(0, p.col);
            g.addColorStop(1, 'rgba(110, 171, 78, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    // Subtle curved stylized grass blades (clean hand-painted game look)
    ctx.lineCap = 'round';
    for (let i = 0; i < 340; i++) {
      const bx = rng() * W;
      const by = rng() * H;
      const len = 5 + rng() * 7;
      const lean = (rng() - 0.5) * 6;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(164, 214, 118, 0.42)' : 'rgba(72, 128, 52, 0.34)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + lean * 0.5, by - len * 0.55, bx + lean, by - len);
      ctx.stroke();
    }
  }, { repeatX: rx, repeatY: ry });
}

export function getWoodTex(variant = 'oak', rx = 1, ry = 1) {
  const pal = {
    oak:   ['#b27d4a', '#966537', '#c48f5a'],
    dark:  ['#61432c', '#4b3320', '#735137'],
    plank: ['#bc8c5b', '#9e7144', '#cca070']
  }[variant] || ['#b27d4a', '#966537', '#c48f5a'];
  return makeTex(`wood_v4_${variant}`, 256, (ctx, W, H) => {
    const rng = seededRng(variant.length * 97);
    ctx.fillStyle = pal[0];
    ctx.fillRect(0, 0, W, H);
    const rows = variant === 'plank' ? 8 : 6;
    const rh = H / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = r % 2 === 0 ? pal[0] : pal[2];
      ctx.globalAlpha = 0.28 + rng() * 0.18;
      ctx.fillRect(0, r * rh, W, rh - 2);
      ctx.globalAlpha = 0.48;
      ctx.fillStyle = pal[1];
      ctx.fillRect(0, (r + 1) * rh - 2, W, 2);
      for (let g = 0; g < 10; g++) {
        const y = r * rh + 3 + rng() * (rh - 6);
        ctx.fillStyle = g % 2 === 0 ? pal[1] : pal[2];
        ctx.globalAlpha = 0.12;
        ctx.fillRect(0, y, W, 1.5);
      }
      if (variant === 'plank') {
        const sx = ((r * 89) % W);
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = pal[1];
        ctx.fillRect(sx, r * rh, 2, rh);
      }
    }
    ctx.globalAlpha = 1;
  }, { repeatX: rx, repeatY: ry });
}

export function getStoneTex(variant = 'cobble', rx = 1, ry = 1) {
  return makeTex(`stone_v4_${variant}`, 512, (ctx, W, H) => {
    const rng = seededRng(variant.charCodeAt(0) * 131 + variant.length * 19);
    if (variant === 'cobble') {
      // Warm sunlit European plaza stone pavers (clean stylized rounded stones)
      ctx.fillStyle = '#c5bca9';
      ctx.fillRect(0, 0, W, H);
      const bh = 32, bw = 48;
      for (let r = 0; r < H / bh; r++) {
        const off = (r % 2) * (bw * 0.5);
        for (let c = -1; c < W / bw + 1; c++) {
          const v = Math.floor(216 + rng() * 20);
          ctx.fillStyle = `rgb(${v},${v - 7},${v - 18})`;
          const x = c * bw + off + 2.5;
          const y = r * bh + 2.5;
          ctx.beginPath();
          ctx.roundRect(x, y, bw - 5, bh - 5, 5);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,252,244,0.28)';
          ctx.fillRect(x + 3, y + 2, bw - 11, 3);
        }
      }
    } else if (variant === 'sidewalk') {
      ctx.fillStyle = '#cec5b5';
      ctx.fillRect(0, 0, W, H);
      const sz = 64;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const d = Math.floor(-6 + rng() * 12);
          ctx.fillStyle = `rgb(${228 + d},${221 + d},${209 + d})`;
          ctx.beginPath();
          ctx.roundRect(c * sz + 2.5, r * sz + 2.5, sz - 5, sz - 5, 4);
          ctx.fill();
        }
      }
    } else if (variant === 'marble') {
      ctx.fillStyle = '#eae4d8';
      ctx.fillRect(0, 0, W, H);
      const sz = 128;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#faf8f4' : '#f0ebe1';
          ctx.fillRect(c * sz + 1.5, r * sz + 1.5, sz - 3, sz - 3);
          ctx.strokeStyle = 'rgba(170,160,144,0.16)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(c * sz + rng() * sz, r * sz + rng() * sz);
          ctx.quadraticCurveTo(c * sz + sz * 0.5, r * sz + sz * 0.5, c * sz + rng() * sz, r * sz + rng() * sz);
          ctx.stroke();
        }
      }
    } else if (variant === 'terrazzo') {
      ctx.fillStyle = '#f5ede0';
      ctx.fillRect(0, 0, W, H);
      const sz = 128;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#eedcc6' : '#f8f2e8';
          ctx.fillRect(c * sz, r * sz, sz, sz);
        }
      }
      for (let i = 0; i < 180; i++) {
        ctx.fillStyle = ['rgba(202,162,120,0.45)', 'rgba(255,252,245,0.65)', 'rgba(180,140,104,0.35)'][i % 3];
        ctx.beginPath();
        ctx.arc(rng() * W, rng() * H, 2 + rng() * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (variant === 'checker') {
      const sz = 64;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#f4f2ec' : '#3a414d';
          ctx.fillRect(c * sz, r * sz, sz, sz);
        }
      }
    } else if (variant === 'brick') {
      ctx.fillStyle = '#ddd4c6';
      ctx.fillRect(0, 0, W, H);
      const bh = 32, bw = 64;
      for (let r = 0; r < H / bh + 1; r++) {
        const off = (r % 2) * (bw * 0.5);
        for (let c = -1; c < W / bw + 1; c++) {
          const d = Math.floor(-10 + rng() * 20);
          ctx.fillStyle = `rgb(${194 + d},${112 + Math.floor(d * 0.6)},${92 + Math.floor(d * 0.5)})`;
          ctx.beginPath();
          ctx.roundRect(c * bw + off + 2.5, r * bh + 2.5, bw - 5, bh - 5, 3);
          ctx.fill();
        }
      }
    } else {
      // Warm ashlar masonry stone
      ctx.fillStyle = '#c8bfb0';
      ctx.fillRect(0, 0, W, H);
      const bh = 64, bw = 128;
      for (let r = 0; r < H / bh; r++) {
        const off = (r % 2) * 64;
        for (let c = -1; c < W / bw + 1; c++) {
          const d = Math.floor(-6 + rng() * 12);
          ctx.fillStyle = `rgb(${232 + d},${224 + d},${210 + d})`;
          ctx.beginPath();
          ctx.roundRect(c * bw + off + 3, r * bh + 3, bw - 6, bh - 6, 4);
          ctx.fill();
        }
      }
    }
  }, { repeatX: rx, repeatY: ry });
}

export function getRoofTileTex(baseHex = '#b64c38', rx = 4, ry = 4) {
  return makeTex(`roof_v4_${baseHex}`, 256, (ctx, W, H) => {
    const rng = seededRng(baseHex.charCodeAt(1) * 73 + baseHex.charCodeAt(3) * 19);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, W, H);
    const rows = 8, cols = 8;
    const rh = H / rows, cw = W / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.08)';
        ctx.beginPath();
        ctx.arc(c * cw + off + cw * 0.5, r * rh + rh * 0.5, cw * 0.48, 0, Math.PI, false);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.18)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(c * cw + off + cw * 0.5, r * rh + rh * 0.5, cw * 0.48, 0, Math.PI, false);
        ctx.stroke();
      }
    }
  }, { repeatX: rx, repeatY: ry });
}

export function getPlasterTex(hex = '#f6efe2', rx = 2, ry = 2) {
  return makeTex(`plaster_v4_${hex}`, 256, (ctx, W, H) => {
    const rng = seededRng(hex.charCodeAt(2) * 31 + hex.charCodeAt(4) * 19);
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, W, H);
    // Clean subtle painted stucco warmth (NO noisy blotches)
    for (let i = 0; i < 64; i++) {
      const x = rng() * W, y = rng() * H, r = 18 + rng() * 34;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(120,100,78,0.05)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { repeatX: rx, repeatY: ry });
}

export function getRoadTex(rx = 1, ry = 8) {
  return makeTex('road_v4', 512, (ctx, W, H) => {
    const rng = seededRng(11);
    ctx.fillStyle = '#3b4351';
    ctx.fillRect(0, 0, W, H);
    // Subtle clean asphalt sheen
    for (let i = 0; i < 650; i++) {
      const g = Math.floor(62 + rng() * 14);
      ctx.fillStyle = `rgba(${g},${g + 6},${g + 14},0.22)`;
      ctx.fillRect(rng() * W, rng() * H, 3, 6);
    }
    // Crisp white edge lines
    ctx.fillStyle = '#edf1f7';
    ctx.fillRect(14, 0, 10, H);
    ctx.fillRect(W - 24, 0, 10, H);
    // Crisp dashed center divider
    ctx.fillStyle = '#f8fafc';
    for (let y = 0; y < H; y += 64) {
      ctx.beginPath();
      ctx.roundRect(W * 0.5 - 5, y + 10, 10, 34, 3);
      ctx.fill();
    }
  }, { repeatX: rx, repeatY: ry });
}

// Crisp authentic 3:2 Ceremonial Flags (ZERO broken ㄱ. text or distorted shapes!)
export function getNationalFlagTex(code = 'PL') {
  return makeTex(`nat_flag_v4_${code}`, 512, (ctx, W, H) => {
    if (code === 'PL') {
      // Classic Countryball Polandball ceremonial flag (Crimson top, Snow-white bottom)
      ctx.fillStyle = '#d92038';
      ctx.fillRect(0, 0, W, H * 0.5);
      ctx.fillStyle = '#f8f9fb';
      ctx.fillRect(0, H * 0.5, W, H * 0.5);
    } else if (code === 'EU') {
      // Crisp European Union flag with 12 five-pointed gold stars in exact ring
      ctx.fillStyle = '#003399';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffcc00';
      const cx = W * 0.5, cy = H * 0.5, ringR = H * 0.33, starR = H * 0.056;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
        const sx = cx + Math.cos(a) * ringR;
        const sy = cy + Math.sin(a) * ringR;
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const r = k % 2 === 0 ? starR : starR * 0.40;
          const ang = -Math.PI * 0.5 + (k * Math.PI) / 5;
          const px = sx + Math.cos(ang) * r;
          const py = sy + Math.sin(ang) * r;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      }
    } else if (code === 'DE') {
      ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, W, H / 3);
      ctx.fillStyle = '#d61e2a'; ctx.fillRect(0, H / 3, W, H / 3);
      ctx.fillStyle = '#f8c81c'; ctx.fillRect(0, (2 * H) / 3, W, H / 3);
    } else if (code === 'FR') {
      ctx.fillStyle = '#0055a4'; ctx.fillRect(0, 0, W / 3, H);
      ctx.fillStyle = '#f8f9fb'; ctx.fillRect(W / 3, 0, W / 3, H);
      ctx.fillStyle = '#ef4135'; ctx.fillRect((2 * W) / 3, 0, W / 3, H);
    } else if (code === 'CZ') {
      ctx.fillStyle = '#f8f9fb'; ctx.fillRect(0, 0, W, H * 0.5);
      ctx.fillStyle = '#d7141a'; ctx.fillRect(0, H * 0.5, W, H * 0.5);
      ctx.fillStyle = '#11457e';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(W * 0.5, H * 0.5); ctx.lineTo(0, H);
      ctx.closePath(); ctx.fill();
    } else if (code === 'GB') {
      ctx.fillStyle = '#012169';
      ctx.fillRect(0, 0, W, H);
      // St. Andrew's white saltire
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = H * 0.20;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(W, H);
      ctx.moveTo(W, 0); ctx.lineTo(0, H);
      ctx.stroke();
      // Counterchanged St. Patrick's red saltire
      ctx.strokeStyle = '#c8102e';
      ctx.lineWidth = H * 0.068;
      const off = H * 0.036;
      ctx.beginPath();
      ctx.moveTo(0, off); ctx.lineTo(W * 0.5, H * 0.5 + off);
      ctx.moveTo(W, -off); ctx.lineTo(W * 0.5, H * 0.5 - off);
      ctx.moveTo(W, H - off); ctx.lineTo(W * 0.5, H * 0.5 - off);
      ctx.moveTo(0, H + off); ctx.lineTo(W * 0.5, H * 0.5 + off);
      ctx.stroke();
      // St. George's cross white fimbriation + red cross
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(W * 0.5 - H * 0.165, 0, H * 0.33, H);
      ctx.fillRect(0, H * 0.5 - H * 0.165, W, H * 0.33);
      ctx.fillStyle = '#c8102e';
      ctx.fillRect(W * 0.5 - H * 0.10, 0, H * 0.20, H);
      ctx.fillRect(0, H * 0.5 - H * 0.10, W, H * 0.20);
    }
    // Subtle woven fabric border sheen
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, W - 6, H - 6);
  }, { w: 512, h: 340, clamp: true });
}

// Unified Architectural Signboard (1024x256 Retina crisp Korean typography, warm ivory + slate + single crimson accent!)
export function getSignTexture(title, subtitle = '') {
  return makeTex(`sign_v4_${title}_${subtitle}`, 1024, (ctx, W, H) => {
    // Warm architectural ivory background
    ctx.fillStyle = '#faf7f0';
    ctx.fillRect(0, 0, W, H);

    // Outer charcoal architectural frame
    ctx.strokeStyle = '#242934';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, W - 18, H - 18);

    // Subtle inner rule
    ctx.strokeStyle = 'rgba(36, 41, 52, 0.16)';
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    // Single crimson accent bar on left & right inner edge
    ctx.fillStyle = '#d92d3a';
    ctx.fillRect(38, 42, 16, H - 84);
    ctx.fillRect(W - 54, 42, 16, H - 84);

    const maxW = W - 148;
    const titleSize = title.length > 12 ? 78 : title.length > 8 ? 92 : 108;
    ctx.fillStyle = '#151922';
    ctx.font = `800 ${titleSize}px ${KO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, W * 0.5, subtitle ? H * 0.41 : H * 0.52, maxW);

    if (subtitle) {
      ctx.fillStyle = '#4b5563';
      ctx.font = `700 40px ${KO_FONT}`;
      ctx.fillText(subtitle, W * 0.5, H * 0.76, maxW);
    }
  }, { w: 1024, h: 256, clamp: true });
}

// High-Resolution Museum Rules & Chronicles Standing Board (1024x720)
export function getBoardTexture(kind = 'rules') {
  return makeTex(`board_v4_${kind}`, 1024, (ctx, W, H) => {
    ctx.fillStyle = '#faf8f3';
    ctx.fillRect(0, 0, W, H);

    // Sleek dark slate header + crimson accent underline
    ctx.fillStyle = '#1d222c';
    ctx.fillRect(0, 0, W, 128);
    ctx.fillStyle = '#d92d3a';
    ctx.fillRect(0, 128, W, 8);

    ctx.fillStyle = '#ffffff';
    ctx.font = `800 52px ${KO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(kind === 'rules' ? '컨트리볼 채널 규정' : '컨트리볼 채널 실록', W * 0.5, 66);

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
          '• 지자체볼 합작 및 채널 위키 편찬',
          '[E] 키를 눌러 전체 연표 보기'
        ];

    ctx.textAlign = 'left';
    lines.forEach((ln, i) => {
      const isLast = i === lines.length - 1;
      ctx.fillStyle = isLast ? '#d92d3a' : '#232834';
      ctx.font = `${isLast ? '700' : '600'} ${isLast ? 34 : 36}px ${KO_FONT}`;
      ctx.fillText(ln, 64, 212 + i * 78, W - 128);
    });
  }, { w: 1024, h: 720, clamp: true });
}

// Stylized European multi-pane sunlit window texture for building facades
export function getWindowTex(warm = true) {
  return makeTex(`win_v4_${warm ? 'w' : 'c'}`, 256, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    if (warm) {
      g.addColorStop(0, '#a8d5f2');
      g.addColorStop(0.55, '#d6ecf8');
      g.addColorStop(1, '#f8e6c2');
    } else {
      g.addColorStop(0, '#7eb4db');
      g.addColorStop(1, '#c6e2f5');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Crisp diagonal glass highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.beginPath();
    ctx.moveTo(24, 0); ctx.lineTo(86, 0); ctx.lineTo(0, 140); ctx.lineTo(0, 72);
    ctx.closePath(); ctx.fill();

    // Crisp wooden mullions
    ctx.strokeStyle = '#3a342e';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, W - 14, H - 14);
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 0); ctx.lineTo(W * 0.5, H);
    ctx.moveTo(0, H * 0.5); ctx.lineTo(W, H * 0.5);
    ctx.stroke();
  }, { clamp: true });
}

// Clear cached canvas textures if fonts finished loading late
export function clearSignCache() {
  for (const [k, tex] of texCache.entries()) {
    if (k.startsWith('sign_v4_') || k.startsWith('board_v4_')) {
      tex.dispose();
      texCache.delete(k);
    }
  }
}
