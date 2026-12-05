// js/controls.js
// Manages both OrbitControls (dollhouse view) and PointerLockControls (First-Person walk mode).
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';

export function createControls(camera, domElement) {
  // 1. Dollhouse OrbitControls
  const orbit = new OrbitControls(camera, domElement);
  orbit.enableDamping = true;
  orbit.dampingFactor = 0.06;
  orbit.minDistance = 6;
  orbit.maxDistance = 45;
  orbit.maxPolarAngle = Math.PI / 2.05;
  orbit.target.set(0, 0, 0);

  // 2. First-Person PointerLockControls
  const fp = new PointerLockControls(camera, domElement);
  const move = { forward: false, backward: false, left: false, right: false };
  const velocity = new THREE.Vector3();
  const direction = new THREE.Vector3();
  let isFirstPerson = false;

  // Save dollhouse camera state to restore on ESC
  const savedCamPos = new THREE.Vector3(0, 26, 16);
  const savedTarget = new THREE.Vector3(0, 0, 0);

  const fpBtn = document.getElementById('fp-btn');
  const hint = document.getElementById('controls-hint');
  const crosshair = document.getElementById('crosshair');

  fpBtn?.addEventListener('click', () => {
    savedCamPos.copy(camera.position);
    savedTarget.copy(orbit.target);
    fp.lock();
  });

  fp.addEventListener('lock', () => {
    isFirstPerson = true;
    orbit.enabled = false;
    camera.position.set(0, 1.65, 4.5); // Start inside the main hallway facing north
    camera.rotation.set(0, 0, 0);
    if (fpBtn) fpBtn.style.display = 'none';
    if (crosshair) crosshair.style.display = 'block';
    if (hint) hint.textContent = 'WASD / Arrows to walk · Mouse to look · Click objects · ESC to exit';
  });

  fp.addEventListener('unlock', () => {
    isFirstPerson = false;
    orbit.enabled = true;
    camera.position.copy(savedCamPos);
    orbit.target.copy(savedTarget);
    move.forward = move.backward = move.left = move.right = false;
    if (fpBtn) fpBtn.style.display = 'inline-block';
    if (crosshair) crosshair.style.display = 'none';
    if (hint) hint.textContent = 'Drag to rotate · Right-click to pan · Scroll to zoom';
  });

  const onKey = (e, down) => {
    switch (e.code) {
      case 'KeyW': case 'ArrowUp':    move.forward = down; break;
      case 'KeyS': case 'ArrowDown':  move.backward = down; break;
      case 'KeyA': case 'ArrowLeft':  move.left = down; break;
      case 'KeyD': case 'ArrowRight': move.right = down; break;
    }
  };
  window.addEventListener('keydown', (e) => onKey(e, true));
  window.addEventListener('keyup', (e) => onKey(e, false));

  // Unified update called every frame in main.js
  function update(delta = 0.016) {
    if (!isFirstPerson) {
      orbit.update();
      return;
    }

    const speed = 18.0;
    velocity.x -= velocity.x * 10.0 * delta;
    velocity.z -= velocity.z * 10.0 * delta;

    direction.z = Number(move.forward) - Number(move.backward);
    direction.x = Number(move.right) - Number(move.left);
    direction.normalize();

    if (move.forward || move.backward) velocity.z -= direction.z * speed * delta;
    if (move.left || move.right)       velocity.x -= direction.x * speed * delta;

    fp.moveRight(-velocity.x * delta);
    fp.moveForward(-velocity.z * delta);

    // Keep eye height fixed and clamp inside exterior house bounds (16 x 12 m)
    camera.position.y = 1.65;
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -7.6, 7.6);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -5.6, 5.6);
  }

  return { update, get isFirstPerson() { return isFirstPerson; } };
}