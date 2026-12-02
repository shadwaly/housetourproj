// js/controls.js
// Creates OrbitControls (rotate, pan, zoom) with limits suited to a dollhouse view.
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export function createControls(camera, domElement) {
  const controls = new OrbitControls(camera, domElement);

  controls.enableDamping = true;            // smooth motion (needs controls.update() every frame)
  controls.dampingFactor = 0.06;
  controls.minDistance = 6;                 // closest zoom
  controls.maxDistance = 45;                // farthest zoom
  controls.maxPolarAngle = Math.PI / 2.05;  // never go under the ground
  controls.target.set(0, 0, 0);             // look at the house centre

  return controls;
}