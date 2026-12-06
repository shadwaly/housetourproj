
import * as THREE from 'three';

export function setupLighting(scene) {
  // Natural daylight
  const hemi = new THREE.HemisphereLight(0xfff1d6, 0xd9c7a8, 0.6);
  scene.add(hemi);

  // Sunlight and shadows
  const dirLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
  dirLight.position.set(10, 20, 12);
  dirLight.castShadow = true;

  dirLight.shadow.mapSize.set(2048, 2048);

  Object.assign(dirLight.shadow.camera, {
    left: -14,
    right: 14,
    top: 14,
    bottom: -14,
    near: 1,
    far: 60
  });

  dirLight.shadow.bias = -0.0005;
  dirLight.shadow.normalBias = 0.02;

  scene.add(dirLight);

  // Existing warm hallway light (not controlled by day/night)
  const warm = new THREE.PointLight(0xffd9a0, 40, 20, 2);
  warm.position.set(0, 2.6, 0);
  scene.add(warm);

  return { hemi, dirLight, warm };
}
