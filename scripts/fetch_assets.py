#!/usr/bin/env python3
"""Download, recolor, embed textures, and optimize CC0 1.0 GLB 3D models for polandball-metaverse."""
import io
import json
import struct
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path("/home/antigravity/polandball-metaverse")
OUT_DIR = ROOT / "public" / "models"
CACHE_DIR = ROOT / ".asset_cache"
OLD_CACHE = Path("/home/antigravity/polandball_world/assets")
OUT_DIR.mkdir(parents=True, exist_ok=True)
CACHE_DIR.mkdir(parents=True, exist_ok=True)

KENNEY_CAR_BASE = "https://raw.githubusercontent.com/CagriCatik/RaceTrack/main/assets/kenney_car-kit/Models/GLB%20format"
KENNEY_HF_BASE = "https://raw.githubusercontent.com/Hype-yolo/claude-motion-skill/main/skills/claude-motion/assets"
MINT_BASE = "https://mint.gg/free-3d-models/download"

# sRGB -> Linear helper for glTF 2.0 baseColorFactor
def srgb_to_linear(rgb):
    out = []
    for c in rgb:
        c = max(0.0, min(1.0, c))
        out.append(round(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4, 5))
    return out + [1.0]

KENNEY_MAT_SRGB = {
    "leafsGreen":   [0.22, 0.50, 0.19],
    "leafsDark":    [0.13, 0.36, 0.19],
    "woodBark":     [0.42, 0.27, 0.16],
    "woodBarkDark": [0.32, 0.20, 0.12],
    "grass":        [0.22, 0.54, 0.21],
    "colorRed":     [0.90, 0.20, 0.30],
    "wood":         [0.55, 0.34, 0.18],
    "leafsFall":    [0.72, 0.38, 0.16],
    "carpet":       [0.72, 0.20, 0.24],
    "metalMedium":  [0.32, 0.36, 0.40],
}

# (out_name, url, old_cache_name, car_paint_rgb)
CARS = [
    ("car-hatchback.glb",    f"{KENNEY_CAR_BASE}/hatchback-sports.glb", "hatchback-sports.glb", (214, 30, 50)),
    ("car-sedan-sports.glb", f"{KENNEY_CAR_BASE}/sedan-sports.glb",     "sedan-sports.glb",     (42, 122, 224)),
    ("car-taxi.glb",         f"{KENNEY_CAR_BASE}/taxi.glb",             "taxi.glb",             (248, 198, 36)),
    ("car-sedan.glb",        f"{KENNEY_CAR_BASE}/sedan.glb",            "sedan.glb",            (68, 134, 196)),
    ("car-suv.glb",          f"{KENNEY_CAR_BASE}/suv-luxury.glb",       "suv-luxury.glb",       (58, 78, 108)),
    ("car-kart.glb",         f"{KENNEY_CAR_BASE}/kart-oobi.glb",        None,                   (220, 32, 48)),
]

# (out_name, url, old_cache_name)
KENNEY_PROPS = [
    ("coffee-machine.glb", f"{KENNEY_HF_BASE}/models/kenney-kitchen-coffee-machine/model.glb", "kenney-coffee.glb"),
    ("sofa.glb",           f"{KENNEY_HF_BASE}/models/kenney-lounge-sofa/model.glb",            "kenney-sofa.glb"),
    ("lamp-floor.glb",     f"{KENNEY_HF_BASE}/models/kenney-lamp-round-floor/model.glb",       "kenney-lamp.glb"),
    ("tree-pine.glb",      f"{KENNEY_HF_BASE}/models/kenney-tree-pine-tall-a-detailed/model.glb", "kenney-pine.glb"),
    ("table-round.glb",    f"{KENNEY_HF_BASE}/scenes/reading-room/assets/tableRound.glb",      None),
    ("chair-cushion.glb",  f"{KENNEY_HF_BASE}/scenes/reading-room/assets/chairCushion.glb",    None),
    ("bench-cushion.glb",  f"{KENNEY_HF_BASE}/scenes/reading-room/assets/benchCushion.glb",    None),
    ("bookcase.glb",       f"{KENNEY_HF_BASE}/scenes/reading-room/assets/bookcaseClosedWide.glb", None),
    ("potted-plant.glb",   f"{KENNEY_HF_BASE}/scenes/reading-room/assets/pottedPlant.glb",     None),
    ("lamp-table.glb",     f"{KENNEY_HF_BASE}/scenes/reading-room/assets/lampRoundTable.glb",  None),
    ("rug.glb",            f"{KENNEY_HF_BASE}/scenes/reading-room/assets/rugRectangle.glb",    None),
    ("shiba.glb",          f"{KENNEY_HF_BASE}/models/quaternius-shiba/model.glb",              None),
]

# (out_name, slug, old_cache_name)
MINT_MODELS = [
    ("tram-modern.glb", "blue-modern-tram",       None),
    ("bus-city.glb",    "cartoon-city-bus",       "cartoon-city-bus.glb"),
    ("fountain.glb",    "stone-garden-fountain",  None),
    ("tree-oak.glb",    "stylized-oak-tree",      None),
    ("bench.glb",       "wooden-park-bench",      None),
    ("lamp.glb",        "double-arm-street-lamp", None),
    ("flower-pot.glb",  "terracotta-flower-pot",  None),
    ("soccer-ball.glb", "low-poly-soccer-ball",   None),
    ("arcade.glb",      "retro-arcade-cabinet",   None),
    ("piano.glb",       "grand-piano",            None),
    ("jukebox.glb",     "retro-jukebox",          None),
    ("donut.glb",       "pink-glazed-donut",      None),
    ("croissant.glb",   "butter-croissant",       None),
]


def download(url: str, dest: Path, old_name: str | None = None) -> Path:
    if dest.exists() and dest.stat().st_size > 1000:
        return dest
    if old_name and (OLD_CACHE / old_name).exists() and (OLD_CACHE / old_name).stat().st_size > 1000:
        dest.write_bytes((OLD_CACHE / old_name).read_bytes())
        return dest
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    data = urllib.request.urlopen(req, timeout=45).read()
    dest.write_bytes(data)
    return dest


def parse_glb(raw: bytes):
    magic, ver, length = struct.unpack("<4sII", raw[:12])
    assert magic == b"glTF" and ver == 2, f"Unsupported GLB header: {magic} v{ver}"
    pos = 12
    j, bin_data = None, b""
    while pos < len(raw):
        clen, ctype = struct.unpack("<II", raw[pos:pos + 8])
        chunk = raw[pos + 8:pos + 8 + clen]
        if ctype == 0x4E4F534A:
            j = json.loads(chunk.decode("utf-8"))
        elif ctype == 0x004E4942:
            bin_data = chunk
        pos += 8 + clen
    return j, bin_data


def write_glb(j: dict, bin_data: bytes, out_path: Path):
    jb = json.dumps(j, separators=(",", ":")).encode("utf-8")
    jpad = (4 - (len(jb) % 4)) % 4
    jb += b" " * jpad
    bpad = (4 - (len(bin_data) % 4)) % 4
    bin_data = bin_data + (b"\x00" * bpad)
    if "buffers" in j and j["buffers"]:
        j["buffers"][0]["byteLength"] = len(bin_data)
        jb = json.dumps(j, separators=(",", ":")).encode("utf-8")
        jpad = (4 - (len(jb) % 4)) % 4
        jb += b" " * jpad
    total = 12 + 8 + len(jb) + 8 + len(bin_data)
    header = struct.pack("<4sII", b"glTF", 2, total)
    out = header + struct.pack("<II", len(jb), 0x4E4F534A) + jb + struct.pack("<II", len(bin_data), 0x004E4942) + bin_data
    out_path.write_bytes(out)


def tint_colormap(cm_img: Image.Image, target_rgb) -> bytes:
    """Tint saturated paint swatches in Kenney Car Kit colormap.png while preserving tires/glass/lights."""
    arr = np.asarray(cm_img.convert("RGBA"), dtype=np.float32)
    rgb = arr[:, :, :3] / 255.0
    mx = rgb.max(axis=2)
    mn = rgb.min(axis=2)
    sat = mx - mn
    lum = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]

    # Identify painted body swatches (saturated, non-tiny-dark, non-pure-yellow headlights/brake red)
    is_red_light = (rgb[:, :, 0] > 0.85) & (rgb[:, :, 1] < 0.25) & (rgb[:, :, 2] < 0.25)
    is_ylw_light = (rgb[:, :, 0] > 0.90) & (rgb[:, :, 1] > 0.72) & (rgb[:, :, 2] < 0.30)
    mask = (sat > 0.20) & (lum > 0.14) & (~is_red_light) & (~is_ylw_light)
    if mask.any():
        med = float(np.median(lum[mask]))
        tgt = np.array(target_rgb, dtype=np.float32) / 255.0
        shade = np.clip(0.88 + (lum[mask] - med) * 0.55, 0.66, 1.18)[:, None]
        rgb[mask] = np.clip(tgt[None, :] * shade, 0.0, 1.0)
    arr[:, :, :3] = np.clip(rgb * 255.0, 0, 255)
    buf = io.BytesIO()
    Image.fromarray(arr.astype(np.uint8), mode="RGBA").save(buf, format="PNG", optimize=True)
    return buf.getvalue()


def embed_car_colormap(raw: bytes, png_bytes: bytes, out_path: Path):
    j, bin_data = parse_glb(raw)
    bpad = (4 - (len(bin_data) % 4)) % 4
    bin_data = bin_data + (b"\x00" * bpad)
    img_offset = len(bin_data)
    bin_data = bin_data + png_bytes

    bvs = j.setdefault("bufferViews", [])
    bv_idx = len(bvs)
    bvs.append({
        "buffer": 0,
        "byteOffset": img_offset,
        "byteLength": len(png_bytes),
    })

    imgs = j.setdefault("images", [])
    if imgs:
        imgs[0].pop("uri", None)
        imgs[0]["bufferView"] = bv_idx
        imgs[0]["mimeType"] = "image/png"
    else:
        imgs.append({"bufferView": bv_idx, "mimeType": "image/png"})
    # Ensure texture points at image 0
    for tex in j.get("textures", []):
        if "source" not in tex:
            tex["source"] = 0

    j["buffers"][0]["byteLength"] = len(bin_data)
    write_glb(j, bin_data, out_path)


def remap_kenney_and_optimize(raw: bytes, out_path: Path, max_dim: int = 512, jpg_q: int = 76):
    j, bin_data = parse_glb(raw)
    # 1. Remap pastel Kenney material names -> rich natural linear RGB
    for m in j.get("materials", []):
        name = m.get("name") or ""
        pbr = m.get("pbrMetallicRoughness", {})
        if "baseColorTexture" not in pbr and name in KENNEY_MAT_SRGB:
            pbr["baseColorFactor"] = srgb_to_linear(KENNEY_MAT_SRGB[name])
            m["pbrMetallicRoughness"] = pbr

    # 2. Rebuild BIN chunk resizing any embedded images > max_dim
    imgs = j.get("images", [])
    bvs = j.get("bufferViews", [])
    img_bv_map = {}
    for im in imgs:
        if "bufferView" in im:
            img_bv_map[im["bufferView"]] = im

    if not img_bv_map:
        write_glb(j, bin_data, out_path)
        return

    new_chunks = []
    cur_off = 0
    for idx, bv in enumerate(bvs):
        old_off = bv.get("byteOffset", 0)
        old_len = bv["byteLength"]
        data = bin_data[old_off:old_off + old_len]

        if idx in img_bv_map:
            im = img_bv_map[idx]
            try:
                pil = Image.open(io.BytesIO(data))
                has_alpha = pil.mode in ("RGBA", "LA") or ("transparency" in pil.info)
                w, h = pil.size
                if max(w, h) > max_dim:
                    scale = max_dim / max(w, h)
                    pil = pil.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.Resampling.LANCZOS)
                buf = io.BytesIO()
                if has_alpha:
                    pil.convert("RGBA").save(buf, format="PNG", optimize=True)
                    im["mimeType"] = "image/png"
                else:
                    pil.convert("RGB").save(buf, format="JPEG", quality=jpg_q, optimize=True)
                    im["mimeType"] = "image/jpeg"
                data = buf.getvalue()
            except Exception as exc:
                print(f"    [warn] image opt skipped on {out_path.name} bv{idx}: {exc}")

        pad = (4 - (cur_off % 4)) % 4
        if pad:
            new_chunks.append(b"\x00" * pad)
            cur_off += pad
        bv["byteOffset"] = cur_off
        bv["byteLength"] = len(data)
        new_chunks.append(data)
        cur_off += len(data)

    new_bin = b"".join(new_chunks)
    j["buffers"][0]["byteLength"] = len(new_bin)
    write_glb(j, new_bin, out_path)


def main():
    cm_path = download(f"{KENNEY_CAR_BASE}/Textures/colormap.png", CACHE_DIR / "colormap.png", "colormap.png")
    colormap = Image.open(cm_path).convert("RGBA")
    print(f"Loaded colormap.png: {colormap.size}")

    # 1. Kenney Car Kit (self-contained tinted colormap embedded!)
    for out_name, url, old_name, paint_rgb in CARS:
        src = download(url, CACHE_DIR / out_name, old_name)
        tinted_png = tint_colormap(colormap, paint_rgb)
        embed_car_colormap(src.read_bytes(), tinted_png, OUT_DIR / out_name)
        sz = (OUT_DIR / out_name).stat().st_size / 1024
        print(f"  [car]    {out_name:24s} -> {sz:6.1f} KB")

    # 2. Kenney Furniture / Nature / Reading Room / Quaternius Shiba
    for out_name, url, old_name in KENNEY_PROPS:
        src = download(url, CACHE_DIR / out_name, old_name)
        remap_kenney_and_optimize(src.read_bytes(), OUT_DIR / out_name, max_dim=512, jpg_q=78)
        sz = (OUT_DIR / out_name).stat().st_size / 1024
        print(f"  [kenney] {out_name:24s} -> {sz:6.1f} KB")

    # 3. Mint.gg CC0 Hero Props (optimize textures to <=512px)
    for out_name, slug, old_name in MINT_MODELS:
        url = f"{MINT_BASE}/{slug}.glb?ref=github-free-3d-models"
        src = download(url, CACHE_DIR / out_name, old_name)
        remap_kenney_and_optimize(src.read_bytes(), OUT_DIR / out_name, max_dim=512, jpg_q=74)
        # If still > 1.15 MB (e.g., dense fountain), retry textures at 256px
        if (OUT_DIR / out_name).stat().st_size > 1150 * 1024:
            remap_kenney_and_optimize(src.read_bytes(), OUT_DIR / out_name, max_dim=256, jpg_q=68)
        sz = (OUT_DIR / out_name).stat().st_size / 1024
        print(f"  [mint]   {out_name:24s} -> {sz:6.1f} KB")

    files = sorted(OUT_DIR.glob("*.glb"))
    total_mb = sum(f.stat().st_size for f in files) / (1024 * 1024)
    biggest = max(files, key=lambda f: f.stat().st_size)
    print(f"\nDone! {len(files)} GLBs in {OUT_DIR}, total={total_mb:.2f} MB, largest={biggest.name} ({biggest.stat().st_size/1024:.1f} KB)")


if __name__ == "__main__":
    main()
