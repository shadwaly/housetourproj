
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';

export function createControls(camera, domElement) {
  // Dollhouse OrbitControls
  const orbit = new OrbitControls(camera, domElement);
  orbit.enableDamping = true;
  orbit.dampingFactor = 0.06;
  orbit.minDistance = 6;
  orbit.maxDistance = 45;
  orbit.maxPolarAngle = Math.PI / 2.05;
  orbit.target.set(0, 0, 0);

  // First-person PointerLockControls
  const fp = new PointerLockControls(camera, domElement);

  const move = {
    forward: false,
    backward: false,
    left: false,
    right: false
  };

  const velocity = new THREE.Vector3();
  const direction = new THREE.Vector3();

  let isFirstPerson = false;
  let externalCameraControl = false;
  let wasFirstPersonBeforeExternal = false;
  let resumeFirstPersonPending = false;

  const savedFpQuaternion = new THREE.Quaternion();

  // Collision detection
  let collisionRoot = null;
  let collisionMeshes = [];

  const collisionRaycaster = new THREE.Raycaster();
  const PLAYER_RADIUS = 0.28;

  const up = new THREE.Vector3(0, 1, 0);
  const forwardVector = new THREE.Vector3();
  const rightVector = new THREE.Vector3();

  function clearMovement() {
    move.forward = false;
    move.backward = false;
    move.left = false;
    move.right = false;

    velocity.set(0, 0, 0);
  }

  function setCollisionRoot(root) {
    collisionRoot = root;
    collisionMeshes = [];

    if (!collisionRoot) return;

    collisionRoot.traverse((object) => {
      if (object.isMesh) {
        collisionMeshes.push(object);
      }
    });
  }

  // Check whether the player can move in a given direction.
  function canMove(dx, dz) {
    if (!collisionRoot || collisionMeshes.length === 0) {
      return true;
    }

    const distance = Math.sqrt(dx * dx + dz * dz);

    if (distance < 0.0001) return true;

    collisionRoot.updateMatrixWorld(true);

    const movementDirection = new THREE.Vector3(
      dx / distance,
      0,
      dz / distance
    );

    const side = new THREE.Vector3(
      -movementDirection.z,
      0,
      movementDirection.x
    );

    const baseOrigin = camera.position.clone();
    baseOrigin.y = 0.9;

    const offsets = [
      0,
      PLAYER_RADIUS,
      -PLAYER_RADIUS
    ];

    const heights = [0, 0.6];

    for (const height of heights) {
      for (const offset of offsets) {
        const origin = baseOrigin.clone();
        origin.y += height;
        origin.addScaledVector(side, offset);

        collisionRaycaster.set(origin, movementDirection);
        collisionRaycaster.near = 0;
        collisionRaycaster.far =
          distance + (offset === 0 ? PLAYER_RADIUS : 0.03);

        const hits = collisionRaycaster.intersectObjects(
          collisionMeshes,
          false
        );

        if (hits.length > 0) {
          return false;
        }
      }
    }

    return true;
  }

  // Apply movement while allowing the player to slide along walls.
  function moveWithCollision(rightAmount, forwardAmount) {
    camera.getWorldDirection(forwardVector);
    forwardVector.y = 0;
    forwardVector.normalize();

    rightVector.crossVectors(forwardVector, up).normalize();

    const movement = new THREE.Vector3();

    movement.addScaledVector(rightVector, rightAmount);
    movement.addScaledVector(forwardVector, forwardAmount);

    if (canMove(movement.x, 0)) {
      camera.position.x += movement.x;
    }

    if (canMove(0, movement.z)) {
      camera.position.z += movement.z;
    }
  }

  // Save dollhouse camera state.
  const savedCamPos = new THREE.Vector3(0, 26, 16);
  const savedTarget = new THREE.Vector3(0, 0, 0);

  const fpBtn = document.getElementById('fp-btn');
  const hint = document.getElementById('controls-hint');
  const crosshair = document.getElementById('crosshair');

  // First-person button.
  fpBtn?.addEventListener('click', () => {
    savedCamPos.copy(camera.position);
    savedTarget.copy(orbit.target);

    if (resumeFirstPersonPending) {
      fp.lock();
      return;
    }

    fp.lock();
  });

  fp.addEventListener('lock', () => {
    const resuming = resumeFirstPersonPending;

    resumeFirstPersonPending = false;
    isFirstPerson = true;
    orbit.enabled = false;

    // Only use the starting position for a fresh first-person session.
    if (!resuming) {
      camera.position.set(0, 1.65, 4.5);
      camera.rotation.set(0, 0, 0);
    }

    if (fpBtn) fpBtn.style.display = 'none';
    if (crosshair) crosshair.style.display = 'block';

    if (hint) {
      hint.textContent =
        'WASD / Arrows to walk · Mouse to look · Click objects · ESC to exit';
    }
  });

  fp.addEventListener('unlock', () => {
    clearMovement();

    // The TV owns the camera during its animation.
    // Do not restore the dollhouse camera here.
    if (externalCameraControl) {
      isFirstPerson = false;
      orbit.enabled = false;

      if (fpBtn) fpBtn.style.display = 'none';
      if (crosshair) crosshair.style.display = 'none';

      return;
    }

    isFirstPerson = false;
    orbit.enabled = true;

    camera.position.copy(savedCamPos);
    orbit.target.copy(savedTarget);

    if (fpBtn) fpBtn.style.display = 'inline-block';
    if (crosshair) crosshair.style.display = 'none';

    if (hint) {
      hint.textContent =
        'Drag to rotate · Right-click to pan · Scroll to zoom';
    }
  });

  // Temporarily transfer camera ownership to the TV.
  function beginExternalCameraControl() {
    if (externalCameraControl) return;

    externalCameraControl = true;
    wasFirstPersonBeforeExternal = isFirstPerson;

    if (wasFirstPersonBeforeExternal) {
      savedFpQuaternion.copy(camera.quaternion);
    }

    clearMovement();

    if (fp.isLocked) {
      fp.unlock();
    }

    isFirstPerson = false;
    orbit.enabled = false;
  }

  // Return camera ownership after the TV animation finishes.
  function endExternalCameraControl() {
    externalCameraControl = false;

    if (wasFirstPersonBeforeExternal) {
      // Restore the original first-person viewing direction.
      camera.quaternion.copy(savedFpQuaternion);

      // Pointer lock requires a new user gesture.
      resumeFirstPersonPending = true;
      isFirstPerson = false;
      orbit.enabled = false;

      if (fpBtn) fpBtn.style.display = 'inline-block';
      if (crosshair) crosshair.style.display = 'none';

      if (hint) {
        hint.textContent =
          'Click First Person to resume walking';
      }
    } else {
      orbit.enabled = true;

      if (fpBtn) fpBtn.style.display = 'inline-block';
      if (crosshair) crosshair.style.display = 'none';
    }

    wasFirstPersonBeforeExternal = false;
    clearMovement();
  }

  // First-person keyboard movement.
  const onKey = (e, down) => {
    // Do not allow movement while the TV or Pac-Man owns the camera.
    if (
      externalCameraControl ||
      window.__tvGameActive
    ) {
      clearMovement();
      return;
    }

    if (!isFirstPerson) return;

    switch (e.code) {
      case 'KeyW':
      case 'ArrowUp':
        move.forward = down;
        break;

      case 'KeyS':
      case 'ArrowDown':
        move.backward = down;
        break;

      case 'KeyA':
      case 'ArrowLeft':
        move.left = down;
        break;

      case 'KeyD':
      case 'ArrowRight':
        move.right = down;
        break;
    }
  };

  window.addEventListener('keydown', (e) => onKey(e, true));
  window.addEventListener('keyup', (e) => onKey(e, false));

  // Update controls every frame.
  function update(delta = 0.016) {
    if (!isFirstPerson) {
      if (orbit.enabled && !externalCameraControl) {
        orbit.update();
      }

      return;
    }

    const speed = 18.0;

    velocity.x -= velocity.x * 10.0 * delta;
    velocity.z -= velocity.z * 10.0 * delta;

    direction.z =
      Number(move.forward) - Number(move.backward);

    direction.x =
      Number(move.right) - Number(move.left);

    direction.normalize();

    if (move.forward || move.backward) {
      velocity.z -= direction.z * speed * delta;
    }

    if (move.left || move.right) {
      velocity.x -= direction.x * speed * delta;
    }

    const rightAmount = -velocity.x * delta;
    const forwardAmount = -velocity.z * delta;

    moveWithCollision(rightAmount, forwardAmount);

    camera.position.y = 1.65;

    // Keep the existing house boundaries.
    camera.position.x = THREE.MathUtils.clamp(
      camera.position.x, -7.6, 7.6
    );

    camera.position.z = THREE.MathUtils.clamp(
      camera.position.z, -5.6, 5.6
    );
  }

  return {
    update,
    setCollisionRoot,
    beginExternalCameraControl,
    endExternalCameraControl,

    get target() {
      return orbit.target;
    },

    get enabled() {
      return orbit.enabled;
    },

    set enabled(value) {
      orbit.enabled = value;
    },

    get isFirstPerson() {
      return isFirstPerson;
    }
  };
}
