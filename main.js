
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createControls } from './js/controls.js';
import { setupLighting } from './js/lighting.js';
import { createHouse } from './js/house.js';
import { createInteraction } from './js/interaction.js';
import { ROOMS } from './js/layout.js';

// ---- Scene ----
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe9dfcb);

// ---- Camera ----
const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

camera.position.set(0, 26, 16);

// ---- Renderer ----
const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.toneMapping = THREE.ACESFilmicToneMapping;

document.body.appendChild(renderer.domElement);

// ---- Environment ----
const pmrem = new THREE.PMREMGenerator(renderer);

scene.environment = pmrem.fromScene(
  new RoomEnvironment(),
  0.04
).texture;

scene.environmentIntensity = 0.5;

// ---- Controls ----

const controls = createControls(camera, renderer.domElement);

window.__tvCameraRig = { camera, controls }; //KTRO

const lighting = setupLighting(scene);

// ==================================================
// MORNING / NIGHT MODE
// ==================================================

let isNight = false;

const dayBackground = new THREE.Color(0xe9dfcb);
const nightBackground = new THREE.Color(0x101a35);

const dayEnvironment = 0.5;
const nightEnvironment = 0.12;

const dayHemisphere = 0.6;
const nightHemisphere = 0.12;

const daySun = 2.2;
const nightSun = 0;

const modeButton = document.createElement('button');

modeButton.textContent = '🌙 Night Mode';

Object.assign(modeButton.style, {
  position: 'fixed',
  top: '20px',
  right: '20px',
  zIndex: '1000',
  padding: '12px 20px',
  border: 'none',
  borderRadius: '10px',
  background: '#252c45',
  color: 'white',
  fontSize: '15px',
  fontWeight: 'bold',
  cursor: 'pointer',
  boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
});

document.body.appendChild(modeButton);

modeButton.addEventListener('click', () => {
  isNight = !isNight;

  if (isNight) {
    // Night sky
    scene.background.copy(nightBackground);

    // Reduce natural lighting
    lighting.hemi.intensity = nightHemisphere;
    lighting.dirLight.intensity = nightSun;

    // Darken environment reflections
    scene.environmentIntensity = nightEnvironment;

    modeButton.textContent = '☀️ Morning Mode';
  } else {
    // Morning sky
    scene.background.copy(dayBackground);

    // Restore natural lighting
    lighting.hemi.intensity = dayHemisphere;
    lighting.dirLight.intensity = daySun;

    // Restore environment brightness
    scene.environmentIntensity = dayEnvironment;

    modeButton.textContent = '🌙 Night Mode';
  }
});


// ---- House ----
const house = createHouse();
scene.add(house);

// Enable first-person collision with walls and doors.
controls.setCollisionRoot(house.userData.collisionRoot);

// ---- Interactions ----
const interaction = createInteraction({
  camera,
  domElement: renderer.domElement,
  scene,
  root: house,
  controls
});

// ==================================================
// SMOOTH ROOM NAVIGATION
// ==================================================

let cameraTransition = null;

const ROOM_KEYS = {
  '1': 'hallway',
  '2': 'living',
  '3': 'kitchen',
  '4': 'bedroom',
  '5': 'bathroom'
};

const focusDistance = 18;
const focusHeight = 1.1;
const transitionDuration = 0.9;

function focusRoom(roomId) {
  if (
    controls.isFirstPerson ||
    window.__tvCameraBusy ||
    window.__tvGameActive
  ) return;
   const room = ROOMS.find((r) => r.id === roomId);

  if (!room) {
    console.warn(`Room not found: ${roomId}`);
    return;
  }

  // Current camera direction relative to its target.
  const direction = new THREE.Vector3()
    .subVectors(camera.position, controls.target)
    .normalize();

  // New viewing target: center of selected room.
  const newTarget = new THREE.Vector3(
    room.center.x,
    focusHeight,
    room.center.z
  );

  // New camera position, keeping the current viewing angle.
  const newCameraPosition = newTarget.clone().add(
    direction.multiplyScalar(focusDistance)
  );

  // Save starting and ending positions.
  cameraTransition = {
    startCamera: camera.position.clone(),
    startTarget: controls.target.clone(),
    endCamera: newCameraPosition,
    endTarget: newTarget,
    startTime: clock.getElapsedTime()
  };

  // Prevent mouse movement from interrupting the transition.
  controls.enabled = false;
}

// Number keys select rooms.
window.addEventListener('keydown', (event) => {
  if (event.repeat) return;

  // Don't intercept keys while typing.
  const tag = event.target?.tagName?.toLowerCase();

  if (
    tag === 'input' ||
    tag === 'textarea' ||
    event.target?.isContentEditable
  ) {
    return;
  }

  const roomId = ROOM_KEYS[event.key];

  if (roomId) {
    focusRoom(roomId);
  }
});

// ==================================================
// RESIZE
// ==================================================

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});

// ==================================================
// RENDER LOOP
// ==================================================

const clock = new THREE.Clock();


function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.1);
  const elapsed = clock.getElapsedTime();

  // Smooth camera transition.
  if (cameraTransition) {
    const progress = Math.min(
      (elapsed - cameraTransition.startTime) /
      transitionDuration,
      1
    );

    // Smooth ease-in/ease-out.
    const smoothProgress =
      progress * progress * (3 - 2 * progress);

    camera.position.lerpVectors(
      cameraTransition.startCamera,
      cameraTransition.endCamera,
      smoothProgress
    );

    controls.target.lerpVectors(
      cameraTransition.startTarget,
      cameraTransition.endTarget,
      smoothProgress
    );

    if (progress >= 1) {
      cameraTransition = null;
      controls.enabled = true;
    }
  }

  // Update Orbit or First-Person controls.
  controls.update(delta);

  // Update house and room animations.
  house.userData.update?.(elapsed);

  // Update clickable object hover effects.
  interaction.update();

  renderer.render(scene, camera);
}

animate();
