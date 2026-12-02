// main.js
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createControls } from './js/controls.js';
import { setupLighting } from './js/lighting.js';
import { createHouse } from './js/house.js';
import { createInteraction } from './js/interaction.js';

// ---- Scene ----
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe9dfcb);

// ---- Camera (dollhouse view) ----
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 26, 16);

// ---- Renderer ----
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);

// Environment map so the gold reflects something
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;

// ---- Controls, lights, house ----
const controls = createControls(camera, renderer.domElement);
setupLighting(scene);

const house = createHouse();
scene.add(house);

// ---- Raycasting interaction (hover outline, tooltip, click handlers) ----
const interaction = createInteraction({ camera, domElement: renderer.domElement, scene, root: house });

// ---- Resize ----
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---- Render loop ----
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.1);
  controls.update(delta);                            // updates Orbit or First-Person walk
  house.userData.update?.(clock.getElapsedTime());   // room animations (rotating sculpture...)
  interaction.update();                              // keeps hover outline on moving objects
  renderer.render(scene, camera);
}
animate();