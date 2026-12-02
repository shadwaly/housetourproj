// js/materials.js
// Central material factory. Material TYPES used in the project:
//   MeshStandardMaterial, MeshPhysicalMaterial, MeshPhongMaterial.
import * as THREE from 'three';

// Cohesive luxury palette (hexadecimal codes, as the guidelines require)
export const COLORS = {
  cream: 0xf3ead8,
  beige: 0xd9c7a8,
  marble: 0xf6f2ea,
  walnut: 0x3b2314,      // floors
  walnutLight: 0x6b4428, // furniture
  gold: 0xc9a24b,
  dark: 0x2b2622,
};

// Vite-friendly texture URLs (files live in /assets/textures/)
const MARBLE_URL = new URL('../assets/textures/marble.jpg', import.meta.url).href;
const WALNUT_URL = new URL('../assets/textures/walnut.jpg', import.meta.url).href; // optional

const loader = new THREE.TextureLoader();

// Loads an image and attaches it ONLY if it loads, so a missing file
// never turns the floor black; it just keeps its plain colour.
function applyTexture(material, url, tileSize, w, d) {
  loader.load(
    url,
    (tex) => {
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(w / tileSize, d / tileSize); // same tile scale in every room
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      material.map = tex;
      material.color.set(0xffffff);
      material.needsUpdate = true;
    },
    undefined,
    () => console.warn(`[materials] texture not found: ${url} (using plain colour)`)
  );
}

function createMaterials() {
  return {
    wall: new THREE.MeshStandardMaterial({ color: COLORS.cream, roughness: 0.9 }),
    gold: new THREE.MeshStandardMaterial({ color: COLORS.gold, metalness: 1.0, roughness: 0.3 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xcfe8ff, transparent: true, opacity: 0.22,
      roughness: 0.05, metalness: 0, clearcoat: 1.0,
    }),
    plinth: new THREE.MeshStandardMaterial({ color: COLORS.dark, roughness: 0.7 }),
    ground: new THREE.MeshPhongMaterial({ color: 0xcdbfa6, shininess: 8 }),

    // ---- furniture materials shared by all rooms ----
    ceramic: new THREE.MeshPhysicalMaterial({
      color: 0xfaf7f0, roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.05,
    }),
    wood: new THREE.MeshStandardMaterial({ color: COLORS.walnutLight, roughness: 0.5 }),
    mirror: new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1.0, roughness: 0.03 }),
    water: new THREE.MeshPhysicalMaterial({
      color: 0x9fd6e6, transparent: true, opacity: 0.75, roughness: 0.05,
    }),
    rug: new THREE.MeshStandardMaterial({ color: COLORS.beige, roughness: 1.0 }),
  };
}

// Singleton: every room calls getMaterials() and receives the SAME set
let cache = null;
export function getMaterials() {
  if (!cache) cache = createMaterials();
  return cache;
}

// One floor material per room (so the texture repeat matches the room size)
export function createFloorMaterial(kind, width, depth) {
  if (kind === 'marble') {
    const m = new THREE.MeshPhysicalMaterial({
      color: COLORS.marble, roughness: 0.18, metalness: 0,
      clearcoat: 0.8, clearcoatRoughness: 0.1,
    });
    applyTexture(m, MARBLE_URL, 3, width, depth);
    return m;
  }
  const m = new THREE.MeshStandardMaterial({ color: COLORS.walnut, roughness: 0.45 });
  applyTexture(m, WALNUT_URL, 2.5, width, depth);
  return m;
}