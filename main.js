
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createPlayerCharacter } from './js/playerCharacter.js';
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

// ---- Player Character ----

const playerCharacter = createPlayerCharacter();

scene.add(playerCharacter.group);
playerCharacter.group.visible = false;

// ---- Controls ----

const controls = createControls(
  camera,
  renderer.domElement,
  playerCharacter
);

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
controls.setCollisionRoot(house);

// ---- Interactions ----
const interaction = createInteraction({
  camera,
  domElement: renderer.domElement,
  scene,
  root: house,
  controls
});

// ==================================================
// COFFEE COUNTER
// ==================================================

const coffeeCounter = document.getElementById('coffee-counter');
const coffeeCountElement = document.getElementById('coffee-count');

let coffeesDrunk = 0;

// ==================================================
// FIRST-PERSON DRINKING ANIMATION
// ==================================================

let activeCoffeeDrink = null;

const drinkDuration = 1.8;

const originalCameraQuaternion = new THREE.Quaternion();
const cameraTargetPosition = new THREE.Vector3();
const cameraTargetQuaternion = new THREE.Quaternion();
const cameraWorldPosition = new THREE.Vector3();
const cameraWorldQuaternion = new THREE.Quaternion();

window.addEventListener('coffee:drink', (event) => {
  const { cup, onComplete, onCancel } = event.detail;

  // Drinking is available only in first-person mode.
  if (!controls.isFirstPerson) {
    onCancel?.();
    return;
  }

  // Prevent starting another drinking animation.
  if (activeCoffeeDrink) {
    onCancel?.();
    return;
  }

  coffeeCounter.style.display = 'flex';

  const parent = cup.parent;

  if (!parent) {
    onCancel?.();
    return;
  }

  // Save the original cup position and rotation.
  const startPosition = cup.position.clone();
  const startQuaternion = cup.quaternion.clone();

  // Get the camera's world position and rotation.
  camera.updateMatrixWorld(true);
  parent.updateMatrixWorld(true);

  camera.getWorldPosition(cameraWorldPosition);
  camera.getWorldQuaternion(cameraWorldQuaternion);

  // Position the cup in front of the visitor's face.
  // Camera-local coordinates: slightly right, slightly down, in front.
  cameraTargetPosition.set(0.20, -0.20, -0.48);
  cameraTargetPosition.applyMatrix4(camera.matrixWorld);

  // Convert target world position into the cup parent's local coordinates.
  parent.worldToLocal(cameraTargetPosition);

  // Match the cup's rotation to the camera's orientation.
  const parentWorldQuaternion = new THREE.Quaternion();
  parent.getWorldQuaternion(parentWorldQuaternion);

  cameraTargetQuaternion
    .copy(parentWorldQuaternion)
    .invert()
    .multiply(cameraWorldQuaternion);

  activeCoffeeDrink = {
    cup,
    parent,
    startPosition,
    startQuaternion,
    targetPosition: cameraTargetPosition.clone(),
    targetQuaternion: cameraTargetQuaternion.clone(),
    startTime: clock.getElapsedTime(),
    onComplete
  };
});

// ==================================================
// UPDATE DRINKING ANIMATION
// ==================================================

function updateCoffeeDrink(elapsed) {
  if (!activeCoffeeDrink) return;

  const drink = activeCoffeeDrink;

  const progress = Math.min(
    (elapsed - drink.startTime) / drinkDuration,
    1
  );

  // Smooth ease-in/ease-out.
  const smoothProgress =
    progress * progress * (3 - 2 * progress);

  // Move the cup towards the visitor's face.
  drink.cup.position.lerpVectors(
    drink.startPosition,
    drink.targetPosition,
    smoothProgress
  );

  // Rotate the cup slightly as if the visitor tilts it.
  const tiltedQuaternion = drink.targetQuaternion.clone();

  const tilt = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(1, 0, 0),
    -0.22
  );

  tiltedQuaternion.multiply(tilt);

  drink.cup.quaternion.slerpQuaternions(
    drink.startQuaternion,
    tiltedQuaternion,
    smoothProgress
  );

  // Finish drinking.
  if (progress >= 1) {
    drink.cup.position.copy(drink.startPosition);
    drink.cup.quaternion.copy(drink.startQuaternion);

    activeCoffeeDrink = null;

    coffeesDrunk++;

    coffeeCountElement.textContent = coffeesDrunk;

    drink.onComplete?.();
  }
}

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

  const direction = new THREE.Vector3()
    .subVectors(camera.position, controls.target)
    .normalize();

  const newTarget = new THREE.Vector3(
    room.center.x,
    focusHeight,
    room.center.z
  );

  const newCameraPosition = newTarget.clone().add(
    direction.multiplyScalar(focusDistance)
  );

  cameraTransition = {
    startCamera: camera.position.clone(),
    startTarget: controls.target.clone(),
    endCamera: newCameraPosition,
    endTarget: newTarget,
    startTime: clock.getElapsedTime()
  };

  controls.enabled = false;
}

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;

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

  // Update controls.
  controls.update(delta);

  // Update room animations.
  house.userData.update?.(elapsed);

  // Update the cup drinking animation.
  updateCoffeeDrink(elapsed);

  // Update hover effects.
  interaction.update();

  renderer.render(scene, camera);
}

animate();
