import * as THREE from 'three';

const texCache = new Map();

function seededRng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function makeTex(key, size, drawFn, { repeatX = 1, repeatY = 1, srgb = true, w = size, h = size } = {}) {
  const fullKey = `${key}_${repeatX}_${repeatY}`;
  if (texCache.has(fullKey)) return texCache.get(fullKey);
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  drawFn(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  texCache.set(fullKey, t);
  return t;
}

export function getWoodTex(variant = 'oak', rx = 1, ry = 1) {
  const pal = {
    oak:   ['#9b6b3e', '#84572f', '#b27f4e'],
    dark:  ['#5b3c25', '#4a301c', '#6e492e'],
    plank: ['#a6784c', '#8f633a', '#ba8a5c']
  }[variant] || ['#9b6b3e', '#84572f', '#b27f4e'];
  return makeTex(`wood_${variant}`, 256, (ctx, W, H) => {
    const rng = seededRng(variant.length * 91);
    ctx.fillStyle = pal[0];
    ctx.fillRect(0, 0, W, H);
    const rows = variant === 'plank' ? 8 : 6;
    const rh = H / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = r % 2 === 0 ? pal[0] : pal[2];
      ctx.globalAlpha = 0.25 + rng() * 0.25;
      ctx.fillRect(0, r * rh, W, rh - 2);
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = pal[1];
      ctx.fillRect(0, (r + 1) * rh - 2, W, 2);
      // Subtle grain streaks
      for (let g = 0; g < 18; g++) {
        const y = r * rh + rng() * (rh - 3);
        ctx.fillStyle = g % 2 === 0 ? pal[1] : pal[2];
        ctx.globalAlpha = 0.14;
        ctx.fillRect(0, y, W, 1 + rng() * 2);
      }
      if (variant === 'plank') {
        const sx = ((r * 97) % W);
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = pal[1];
        ctx.fillRect(sx, r * rh, 2, rh);
      }
    }
    ctx.globalAlpha = 1;
  }, { repeatX: rx, repeatY: ry });
}

export function getStoneTex(variant = 'cobble', rx = 1, ry = 1) {
  return makeTex(`stone_${variant}`, 512, (ctx, W, H) => {
    const rng = seededRng(variant.charCodeAt(0) * 131 + variant.length * 17);
    if (variant === 'cobble') {
      ctx.fillStyle = '#8b7e6b';
      ctx.fillRect(0, 0, W, H);
      const bh = 32, bw = 48;
      for (let r = 0; r < H / bh; r++) {
        const off = (r % 2) * (bw * 0.5);
        for (let c = -1; c < W / bw + 1; c++) {
          const v = Math.floor(172 + rng() * 34);
          ctx.fillStyle = `rgb(${v},${v - 10},${v - 24})`;
          ctx.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
          ctx.fillStyle = 'rgba(255,250,240,0.18)';
          ctx.fillRect(c * bw + off + 3, r * bh + 3, bw - 8, 4);
        }
      }
    } else if (variant === 'sidewalk') {
      ctx.fillStyle = '#afa493';
      ctx.fillRect(0, 0, W, H);
      const sz = 64;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const d = Math.floor(-10 + rng() * 20);
          ctx.fillStyle = `rgb(${208 + d},${198 + d},${182 + d})`;
          ctx.fillRect(c * sz + 2, r * sz + 2, sz - 4, sz - 4);
          ctx.fillStyle = 'rgba(255,255,255,0.14)';
          ctx.fillRect(c * sz + 3, r * sz + 3, sz - 8, 5);
        }
      }
    } else if (variant === 'marble') {
      ctx.fillStyle = '#e8e0d2';
      ctx.fillRect(0, 0, W, H);
      const sz = 64;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#faf7f1' : '#e5ddd0';
          ctx.fillRect(c * sz + 1, r * sz + 1, sz - 2, sz - 2);
          ctx.strokeStyle = 'rgba(160,148,132,0.18)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(c * sz + rng() * sz, r * sz + rng() * sz);
          ctx.lineTo(c * sz + rng() * sz, r * sz + rng() * sz);
          ctx.stroke();
        }
      }
    } else if (variant === 'terrazzo') {
      ctx.fillStyle = '#f3e7d3';
      ctx.fillRect(0, 0, W, H);
      const sz = 128;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#e6c3a4' : '#f6ecdb';
          ctx.fillRect(c * sz, r * sz, sz, sz);
        }
      }
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = ['#d4a373', '#faf7f0', '#b5835a', '#e9d8a6'][i % 4];
        ctx.fillRect(rng() * W, rng() * H, 4 + rng() * 5, 4 + rng() * 4);
      }
    } else if (variant === 'checker') {
      const sz = 64;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#eceef2' : '#404856';
          ctx.fillRect(c * sz, r * sz, sz, sz);
        }
      }
    } else if (variant === 'brick') {
      ctx.fillStyle = '#c8bfb0';
      ctx.fillRect(0, 0, W, H);
      const bh = 28, bw = 56;
      for (let r = 0; r < H / bh + 1; r++) {
        const off = (r % 2) * (bw * 0.5);
        for (let c = -1; c < W / bw + 1; c++) {
          const d = Math.floor(-18 + rng() * 34);
          ctx.fillStyle = `rgb(${182 + d},${98 + Math.floor(d * 0.7)},${78 + Math.floor(d * 0.6)})`;
          ctx.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
        }
      }
    } else {
      // ashlar sculpted stone
      ctx.fillStyle = '#b9ad99';
      ctx.fillRect(0, 0, W, H);
      const bh = 64, bw = 128;
      for (let r = 0; r < H / bh; r++) {
        const off = (r % 2) * 64;
        for (let c = -1; c < W / bw + 1; c++) {
          const d = Math.floor(-10 + rng() * 20);
          ctx.fillStyle = `rgb(${222 + d},${211 + d},${192 + d})`;
          ctx.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
        }
      }
      for (let i = 0; i < 1200; i++) {
        ctx.fillStyle = `rgba(110,100,88,${rng() * 0.08})`;
        ctx.fillRect(rng() * W, rng() * H, 4, 4);
      }
    }
  }, { repeatX: rx, repeatY: ry });
}

export function getRoofTileTex(baseHex = '#b64c38', rx = 4, ry = 4) {
  return makeTex(`roof_${baseHex}`, 256, (ctx, W, H) => {
    const rng = seededRng(baseHex.charCodeAt(1) * 73);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, W, H);
    const rows = 8, cols = 8;
    const rh = H / rows, cw = W / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const shade = rng() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
        ctx.fillStyle = shade;
        ctx.beginPath();
        ctx.arc(c * cw + off + cw * 0.5, r * rh + rh * 0.55, cw * 0.48, 0, Math.PI, false);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(c * cw + off + cw * 0.5, r * rh + rh * 0.55, cw * 0.48, 0, Math.PI, false);
        ctx.stroke();
      }
    }
  }, { repeatX: rx, repeatY: ry });
}

export function getPlasterTex(hex = '#f3e5cf', rx = 2, ry = 2) {
  return makeTex(`plaster_${hex}`, 256, (ctx, W, H) => {
    const rng = seededRng(hex.charCodeAt(2) * 31 + hex.charCodeAt(4) * 19);
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(60,48,36,0.05)';
      ctx.fillRect(rng() * W, rng() * H, 4 + rng() * 10, 4 + rng() * 8);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(0, H * 0.48, W, 6);
  }, { repeatX: rx, repeatY: ry });
}

export function getFoliageTex(baseHex = '#5ca042', hiHex = '#7fc45a') {
  return makeTex(`foliage_${baseHex}`, 256, (ctx, W, H) => {
    const rng = seededRng(baseHex.charCodeAt(2) * 55);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 3 === 0 ? hiHex : (i % 3 === 1 ? 'rgba(25,55,20,0.22)' : 'rgba(210,245,150,0.18)');
      ctx.beginPath();
      ctx.ellipse(rng() * W, rng() * H, 8 + rng() * 10, 5 + rng() * 7, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function getBarkTex() {
  return makeTex('bark', 256, (ctx, W, H) => {
    const rng = seededRng(404);
    ctx.fillStyle = '#6f4b32';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#553723' : '#855d3f';
      ctx.globalAlpha = 0.55;
      ctx.fillRect(rng() * W, 0, 5 + rng() * 8, H);
    }
    ctx.globalAlpha = 1;
  }, { repeatX: 2, repeatY: 2 });
}

export function getMountainRockTex(rx = 4, ry = 3) {
  return makeTex('mtn_rock', 512, (ctx, W, H) => {
    const rng = seededRng(777);
    ctx.fillStyle = '#7c8691';
    ctx.fillRect(0, 0, W, H);
    // Layered granite rock strata + painterly alpine moss flecks
    for (let y = 0; y < H; y += 22) {
      const shade = Math.floor(104 + rng() * 44);
      ctx.fillStyle = `rgb(${shade},${shade + 6},${shade + 14})`;
      ctx.fillRect(0, y, W, 16 + rng() * 14);
    }
    for (let i = 0; i < 380; i++) {
      ctx.fillStyle = i % 6 === 0 ? 'rgba(92,138,72,0.32)' : (i % 2 === 0 ? 'rgba(40,48,58,0.2)' : 'rgba(220,230,242,0.16)');
      ctx.beginPath();
      ctx.moveTo(rng() * W, rng() * H);
      ctx.lineTo(rng() * W, rng() * H + 18);
      ctx.lineTo(rng() * W + 24, rng() * H + 10);
      ctx.fill();
    }
  }, { repeatX: rx, repeatY: ry });
}

export function getGrassTex(rx = 8, ry = 8) {
  return makeTex('grass', 256, (ctx, W, H) => {
    const rng = seededRng(333);
    ctx.fillStyle = '#629c46';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 450; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#74b054' : (i % 3 === 1 ? '#538a3b' : '#85bf60');
      ctx.globalAlpha = 0.45;
      ctx.fillRect(rng() * W, rng() * H, 4 + rng() * 8, 2 + rng() * 4);
    }
    ctx.globalAlpha = 1;
  }, { repeatX: rx, repeatY: ry });
}

export function getTireTreadTex() {
  return makeTex('tire_tread', 128, (ctx, W, H) => {
    ctx.fillStyle = '#252932';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#171a20';
    for (let y = 0; y < H; y += 16) {
      ctx.fillRect(0, y, W, 6);
      ctx.fillRect(W * 0.3, y + 6, 8, 10);
      ctx.fillRect(W * 0.65, y + 6, 8, 10);
    }
  }, { repeatX: 1, repeatY: 3 });
}

export function getRoadTex(rx = 1, ry = 8) {
  return makeTex('road', 512, (ctx, W, H) => {
    const rng = seededRng(9);
    ctx.fillStyle = '#3f4756';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 1600; i++) {
      const g = Math.floor(54 + rng() * 22);
      ctx.fillStyle = `rgba(${g},${g + 5},${g + 12},0.35)`;
      ctx.fillRect(rng() * W, rng() * H, 4, 4);
    }
    ctx.fillStyle = '#f0f3f7';
    ctx.fillRect(10, 0, 12, H);
    ctx.fillRect(W - 22, 0, 12, H);
    ctx.fillStyle = '#f8fafc';
    for (let y = 0; y < H; y += 64) ctx.fillRect(W * 0.5 - 5, y + 10, 10, 34);
  }, { repeatX: rx, repeatY: ry });
}

export function getChannelEmblemTex() {
  return makeTex('ch_emblem', 256, (ctx, W, H) => {
    ctx.fillStyle = '#da1638';
    ctx.fillRect(0, 0, W, H * 0.5);
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, H * 0.5, W, H * 0.5);
    ctx.strokeStyle = '#16181f';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, W - 10, H - 10);
    // Stylized circular badge in center with ㄱ.
    ctx.fillStyle = '#272a33';
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.5, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#fde047';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 58px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ㄱ.', W * 0.5 + 2, H * 0.5 + 4);
  });
}

export function getSignTexture(title, subtitle = '', bgHex = '#232836', accentHex = '#fde047') {
  return makeTex(`sign_${title}_${subtitle}_${bgHex}`, 512, (ctx, W, H) => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, W - 20, H - 20);
    const maxW = W - 56;
    const titleSize = title.length > 13 ? 38 : title.length > 9 ? 44 : 52;
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${titleSize}px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, W * 0.5, subtitle ? H * 0.41 : H * 0.52, maxW);
    if (subtitle) {
      ctx.fillStyle = accentHex;
      ctx.font = '600 25px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
      ctx.fillText(subtitle, W * 0.5, H * 0.74, maxW);
    }
  }, { w: 512, h: 160 });
}

export function getBoardTexture(kind = 'rules') {
  return makeTex(`board_${kind}`, 512, (ctx, W, H) => {
    ctx.fillStyle = kind === 'rules' ? '#fef9ef' : '#f4eee0';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = kind === 'rules' ? '#b91c1c' : '#1e3a8a';
    ctx.fillRect(0, 0, W, 68);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(kind === 'rules' ? '컨트리볼 채널 통합 규정' : '컨트리볼 채널 실록', W * 0.5, 36);

    const lines = kind === 'rules'
      ? [
          '1. 원 툴·직선 툴 금지 (손그림 감성)',
          '2. 입·팔·다리·동공 묘사 금지',
          '3. 폴란드볼 역국기 (위 빨강 / 아래 흰색)',
          '4. 영국 실크헷·단안경 등 정석 소품',
          '5. 친목·분란·저격 금지 & 창작 존중',
          '  → [E] 키를 눌러 전문 열람'
        ]
      : [
          '• 채널 개설 & 초대 주딱 SGSG',
          '• 2022~2025 신년 세계지도 합작',
          '• 명예의 전당 & 1주1국 릴레이',
          '• SHOW ME THE BALL 창작 대회',
          '• 지자체 합작 & 채널 위키 프로젝트',
          '  → [E] 키를 눌러 연표 열람'
        ];
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1f2937';
    ctx.font = '600 21px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
    lines.forEach((ln, i) => {
      if (i === lines.length - 1) ctx.fillStyle = kind === 'rules' ? '#b91c1c' : '#1e3a8a';
      ctx.fillText(ln, 28, 108 + i * 38);
    });
  }, { w: 512, h: 360 });
}
