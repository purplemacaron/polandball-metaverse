import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

export const MODEL_NAMES = [
  'car-hatchback',
  'car-sedan-sports',
  'car-taxi',
  'car-sedan',
  'car-suv',
  'car-kart',
  'tram-modern',
  'bus-city',
  'fountain',
  'tree-oak',
  'tree-pine',
  'bench',
  'lamp',
  'flower-pot',
  'soccer-ball',
  'coffee-machine',
  'sofa',
  'lamp-floor',
  'table-round',
  'chair-cushion',
  'bench-cushion',
  'bookcase',
  'potted-plant',
  'lamp-table',
  'rug',
  'shiba',
  'arcade',
  'piano',
  'jukebox',
  'donut',
  'croissant'
];

const cache = new Map();
const loader = new GLTFLoader();

export async function preloadAllModels() {
  await Promise.allSettled(
    MODEL_NAMES.map(
      (name) =>
        new Promise((resolve) => {
          loader.load(
            `/models/${name}.glb`,
            (gltf) => {
              cache.set(name, gltf.scene);
              resolve(true);
            },
            undefined,
            (err) => {
              console.warn(`[assets] skipped ${name}.glb:`, err?.message || err);
              resolve(false);
            }
          );
        })
    )
  );
  return cache;
}

export function hasModel(name) {
  return cache.has(name);
}

/**
 * Instantiate a normalized CC0 GLB model centered on X/Z, grounded at min.y = 0,
 * optionally aligned along +Z before scaling, then rotated by rotY.
 */
export function instantiateModel(
  name,
  {
    targetHeight = null,
    targetLength = null,
    targetWidth = null,
    alignZ = false,
    rotY = 0,
    castShadow = true,
    receiveShadow = true,
    clearcoat = false,
    envMapIntensity = 0.72,
    emissiveHex = null,
    emissiveIntensity = 0,
    fallbackColor = 0xd94848,
    fallbackSize = [1.2, 1.2, 1.2]
  } = {}
) {
  const src = cache.get(name);
  const root = new THREE.Group();
  root.name = `model_${name}`;

  if (!src) {
    const [fx, fy, fz] = fallbackSize;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(fx, fy, fz),
      new THREE.MeshStandardMaterial({ color: fallbackColor, roughness: 0.65 })
    );
    mesh.position.y = fy * 0.5;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    root.add(mesh);
    return root;
  }

  let hasSkinned = false;
  src.traverse((c) => { if (c.isSkinnedMesh) hasSkinned = true; });
  const clone = hasSkinned ? cloneSkinned(src) : src.clone(true);

  if (name === 'car-kart') {
    const toRemove = [];
    clone.traverse((child) => {
      if (child.name && child.name.toLowerCase() === 'character') toRemove.push(child);
    });
    for (const node of toRemove) node.parent?.remove(node);
  }

  clone.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = castShadow;
    child.receiveShadow = receiveShadow;
    if (child.isSkinnedMesh) child.frustumCulled = false;
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      const next = mats.map((orig) => {
        if (!orig) return orig;
        if (clearcoat && orig.isMeshStandardMaterial) {
          const pm = new THREE.MeshPhysicalMaterial({
            name: orig.name,
            color: orig.color?.clone(),
            map: orig.map || null,
            roughness: Math.min(orig.roughness ?? 0.35, 0.38),
            metalness: Math.max(orig.metalness ?? 0.08, 0.14),
            clearcoat: 0.72,
            clearcoatRoughness: 0.18,
            envMapIntensity: envMapIntensity * 1.1
          });
          if (orig.map) pm.map.colorSpace = THREE.SRGBColorSpace;
          return pm;
        }
        const m = orig.clone();
        if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
        if ('envMapIntensity' in m) m.envMapIntensity = envMapIntensity;
        if (emissiveHex !== null && m.emissive) {
          m.emissive.setHex(emissiveHex);
          m.emissiveIntensity = emissiveIntensity;
        }
        return m;
      });
      child.material = Array.isArray(child.material) ? next : next[0];
    }
  });

  // Compute unrotated bounding box
  clone.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  // Move mesh center to (0, minY=0, 0) inside alignPivot (handles alignZ ONLY before scaling!)
  const alignPivot = new THREE.Group();
  clone.position.set(-center.x, -box.min.y, -center.z);
  alignPivot.add(clone);
  if (alignZ && size.x > size.z * 1.05) {
    alignPivot.rotation.y = Math.PI * 0.5;
  }

  const scalePivot = new THREE.Group();
  scalePivot.add(alignPivot);
  scalePivot.updateMatrixWorld(true);
  const alignedBox = new THREE.Box3().setFromObject(scalePivot);
  const aSize = new THREE.Vector3();
  alignedBox.getSize(aSize);

  let s = 1;
  if (targetLength !== null && aSize.z > 1e-4) s = targetLength / aSize.z;
  else if (targetHeight !== null && aSize.y > 1e-4) s = targetHeight / aSize.y;
  else if (targetWidth !== null && aSize.x > 1e-4) s = targetWidth / aSize.x;

  scalePivot.scale.setScalar(s);
  // Apply caller's rotY AFTER scaling so targetWidth always measures the model's real width!
  scalePivot.rotation.y = rotY;
  root.add(scalePivot);
  root.userData.bounds = new THREE.Vector3(aSize.x * s, aSize.y * s, aSize.z * s);
  return root;
}
