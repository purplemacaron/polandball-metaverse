import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/**
 * Calibrated orientation & scale defaults for all 9 Genspark Tripo H3.1 GLB assets.
 * After visual contact-sheet inspection, rotY / tilt / yOffset values can be tuned here
 * without regenerating any assets.
 */
export const TRIPO_CALIBRATION = {
  fountain:      { url: '/models/fountain.glb',      rotY: 0,               targetHeight: 4.5,  yOffset: -0.02 },
  car_hatchback: { url: '/models/car_hatchback.glb', rotY: -Math.PI * 0.5,  targetLength: 3.75, yOffset: -0.02 },
  car_sports:    { url: '/models/car_sports.glb',    rotY: -Math.PI * 0.5,  targetLength: 4.15, yOffset: -0.02 },
  car_kart:      { url: '/models/car_kart.glb',      rotY: -Math.PI * 0.5,  targetLength: 2.55, yOffset: -0.02 },
  bus_city:      { url: '/models/bus_city.glb',      rotY: -Math.PI * 0.5,  targetLength: 7.4,  yOffset: -0.02 },
  tree_oak:      { url: '/models/tree_oak.glb',      rotY: 0,               targetHeight: 6.4,  yOffset: -0.08 },
  tree_pine:     { url: '/models/tree_pine.glb',     rotY: 0,               targetHeight: 7.8,  yOffset: -0.10 },
  grand_piano:   { url: '/models/grand_piano.glb',   rotY: -Math.PI * 0.5,  targetLength: 2.95, yOffset: 0.0 },
  jukebox:       { url: '/models/jukebox.glb',       rotY: -Math.PI * 0.5,  targetHeight: 2.35, yOffset: 0.0 }
};

const rawCache = new Map();
const loader = new GLTFLoader();
let preloadPromise = null;

function polishMaterial(mat, tintHex = null, tintStrength = 0.0) {
  if (!mat) return mat;
  const cloned = mat.clone();
  if (cloned.map) {
    cloned.map.colorSpace = THREE.SRGBColorSpace;
    cloned.map.anisotropy = 4;
  }
  if ('roughness' in cloned) {
    // Eliminate overly glossy plastic Tripo sheen so assets harmonize with stylized town PBR textures
    cloned.roughness = Math.max(0.36, Math.min(0.88, cloned.roughness ?? 0.65));
  }
  if ('metalness' in cloned) {
    cloned.metalness = cloned.metalness > 0.72 ? 0.58 : Math.min(0.35, cloned.metalness ?? 0.05);
  }
  if ('envMapIntensity' in cloned) {
    cloned.envMapIntensity = 0.68;
  }
  if (tintHex != null && tintStrength > 0 && cloned.color) {
    const target = new THREE.Color(tintHex);
    cloned.color.lerp(target, tintStrength);
  }
  // Never leave accidental vertex translucency/alpha gaps on solid Tripo objects
  if (cloned.alphaTest === 0 && cloned.opacity >= 0.96) {
    cloned.transparent = false;
    cloned.depthWrite = true;
  }
  cloned.needsUpdate = true;
  return cloned;
}

/**
 * Preload all 9 Tripo GLBs in parallel. Missing or failed GLBs degrade gracefully
 * so callers can seamlessly fall back to src/models.js procedural meshes.
 */
export function preloadTripoAssets() {
  if (preloadPromise) return preloadPromise;
  const entries = Object.entries(TRIPO_CALIBRATION);
  preloadPromise = Promise.all(
    entries.map(
      ([name, cfg]) =>
        new Promise((resolve) => {
          loader.load(
            cfg.url,
            (gltf) => {
              rawCache.set(name, gltf.scene);
              resolve({ name, ok: true });
            },
            undefined,
            () => {
              resolve({ name, ok: false });
            }
          );
        })
    )
  ).then((results) => {
    const loaded = results.filter((r) => r.ok).map((r) => r.name);
    return loaded;
  });
  return preloadPromise;
}

export function hasTripoAsset(name) {
  return rawCache.has(name);
}

/**
 * Allow runtime calibration overrides (used by the contact-sheet inspector & tests).
 */
export function setTripoCalibration(name, patch) {
  if (!TRIPO_CALIBRATION[name]) return;
  Object.assign(TRIPO_CALIBRATION[name], patch);
}

/**
 * Clone a cached Tripo GLB, apply calibrated rotation, center X/Z, ground min.y = 0,
 * uniformly scale to targetHeight or targetLength, and polish PBR materials.
 */
export function cloneTripoAsset(name, opts = {}) {
  const src = rawCache.get(name);
  if (!src) return null;
  const cfg = { ...TRIPO_CALIBRATION[name], ...opts };

  const wrapper = new THREE.Group();
  wrapper.name = `tripo_${name}`;

  const inner = src.clone(true);
  inner.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = opts.castShadow ?? true;
    obj.receiveShadow = opts.receiveShadow ?? true;
    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map((m) => polishMaterial(m, opts.tintHex, opts.tintStrength));
    } else if (obj.material) {
      obj.material = polishMaterial(obj.material, opts.tintHex, opts.tintStrength);
    }
  });

  if (cfg.rotY) inner.rotation.y = cfg.rotY;
  inner.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(inner);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  let scale = 1;
  if (cfg.targetHeight && size.y > 1e-4) {
    scale = cfg.targetHeight / size.y;
  } else if (cfg.targetLength && Math.max(size.x, size.z) > 1e-4) {
    // Use Z extent after rotY calibration when substantial, otherwise max horizontal
    const refLen = size.z >= size.x * 0.65 ? size.z : Math.max(size.x, size.z);
    scale = cfg.targetLength / refLen;
  } else if (cfg.scale) {
    scale = cfg.scale;
  }
  if (opts.scaleMul) scale *= opts.scaleMul;

  inner.scale.setScalar(scale);
  inner.position.set(
    -center.x * scale,
    -box.min.y * scale + (cfg.yOffset || 0),
    -center.z * scale
  );

  // Subtle metallic/emissive glow hook for Jukebox neon if requested
  if (opts.emissiveBoost && opts.emissiveColor != null) {
    inner.traverse((obj) => {
      if (obj.isMesh && obj.material && 'emissive' in obj.material) {
        obj.material.emissive = new THREE.Color(opts.emissiveColor);
        obj.material.emissiveIntensity = opts.emissiveBoost;
      }
    });
  }

  wrapper.add(inner);
  return wrapper;
}
