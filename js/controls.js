
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export function createControls(camera, domElement, playerCharacter = null) {
  // Dollhouse controls
  const orbit = new OrbitControls(camera, domElement);
  orbit.enableDamping = true;
  orbit.dampingFactor = 0.06;
  orbit.minDistance = 6;
  orbit.maxDistance = 45;
  orbit.maxPolarAngle = Math.PI / 2.05;
  orbit.target.set(0, 0, 0);

  const player = playerCharacter?.group || null;
  const updatePlayerAnimation =
    playerCharacter?.updateAnimation || (() => {});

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
  let resumePending = false;

  let yaw = 0;
  let pitch = -0.12;

  const savedCamPos = new THREE.Vector3(0, 26, 16);
  const savedTarget = new THREE.Vector3(0, 0, 0);

  const cameraTarget = new THREE.Vector3();
  const desiredCameraPosition = new THREE.Vector3();
  const desiredCameraTarget = new THREE.Vector3();

  const forwardVector = new THREE.Vector3();
  const rightVector = new THREE.Vector3();
  const movement = new THREE.Vector3();

  // Reusable world-space values for interactions.
  const playerWorldPosition = new THREE.Vector3();
  const playerWorldQuaternion = new THREE.Quaternion();
  const playerWorldForward = new THREE.Vector3();

  // Player collision dimensions.
  const PLAYER_RADIUS = 0.35;
  const PLAYER_HEIGHT = 1.65;

  // Collision objects.
  let collisionRoot = null;
  let collisionMeshes = [];

  const objectBox = new THREE.Box3();
  const closestPoint = new THREE.Vector3();

  // Camera collision detection.
  const cameraCollisionRaycaster = new THREE.Raycaster();

  const cameraHeadPosition = new THREE.Vector3();
  const cameraDirection = new THREE.Vector3();
  const cameraSafePosition = new THREE.Vector3();
  const actualCameraDirection = new THREE.Vector3();

  const CAMERA_WALL_OFFSET = 0.45;
  const CAMERA_HIDE_PLAYER_DISTANCE = 0.95;

  function clearMovement() {
    move.forward = false;
    move.backward = false;
    move.left = false;
    move.right = false;

    velocity.set(0, 0, 0);
  }

  // Set the complete house as the collision root.
  // This includes furniture and walls.
  function setCollisionRoot(root) {
    collisionRoot = root;
    collisionMeshes = [];

    if (!collisionRoot) return;

    collisionRoot.updateMatrixWorld(true);

    collisionRoot.traverse((object) => {
      if (object.isMesh) {
        collisionMeshes.push(object);
      }
    });
  }

  // Check collision with walls and furniture using bounding boxes.
  function canMove(dx, dz) {
    if (!collisionRoot || collisionMeshes.length === 0 || !player) {
      return true;
    }

    collisionRoot.updateMatrixWorld(true);

    const currentX = player.position.x;
    const currentZ = player.position.z;

    const nextX = currentX + dx;
    const nextZ = currentZ + dz;
    const playerY = player.position.y;

    for (const mesh of collisionMeshes) {
      if (!mesh.visible) continue;

      objectBox.setFromObject(mesh);

      // Ignore floors and objects above the player.
      if (
        objectBox.max.y <= playerY + 0.15 ||
        objectBox.min.y >= playerY + PLAYER_HEIGHT
      ) {
        continue;
      }

      // Find the closest point on the object's bounding box.
      closestPoint.set(
        THREE.MathUtils.clamp(
          nextX,
          objectBox.min.x,
          objectBox.max.x
        ),
        0,
        THREE.MathUtils.clamp(
          nextZ,
          objectBox.min.z,
          objectBox.max.z
        )
      );

      const nextDistance = Math.hypot(
        nextX - closestPoint.x,
        nextZ - closestPoint.z
      );

      // No collision with this object.
      if (nextDistance >= PLAYER_RADIUS) {
        continue;
      }

      // Check the player's current distance from the object.
      closestPoint.set(
        THREE.MathUtils.clamp(
          currentX,
          objectBox.min.x,
          objectBox.max.x
        ),
        0,
        THREE.MathUtils.clamp(
          currentZ,
          objectBox.min.z,
          objectBox.max.z
        )
      );

      const currentDistance = Math.hypot(
        currentX - closestPoint.x,
        currentZ - closestPoint.z
      );

      // Block movement toward an object, but allow movement away.
      if (nextDistance < currentDistance - 0.001) {
        return false;
      }
    }

    return true;
  }

  // Move character with collision detection.
  function moveWithCollision(dx, dz) {
    if (!player) return;

    // Check X and Z separately to allow sliding along objects.
    if (canMove(dx, 0)) {
      player.position.x += dx;
    }

    if (canMove(0, dz)) {
      player.position.z += dz;
    }
  }

  // Third-person camera with wall collision.
  function updateCamera(delta = 0.016) {
    if (!player) return;

    const distance = 5.5;
    const height = 2.7;

    // Original camera position and framing.
    desiredCameraPosition.set(
      player.position.x +
        Math.sin(yaw) * distance * Math.cos(pitch),

      player.position.y +
        height -
        Math.sin(pitch) * 3,

      player.position.z +
        Math.cos(yaw) * distance * Math.cos(pitch)
    );

    desiredCameraTarget.set(
      player.position.x,
      player.position.y + 1.2 + Math.sin(pitch) * 2,
      player.position.z
    );

    // Start collision ray from the character's head.
    player.getWorldPosition(cameraHeadPosition);
    cameraHeadPosition.y += 1.4;

    cameraSafePosition.copy(desiredCameraPosition);

    if (collisionRoot && collisionMeshes.length > 0) {
      collisionRoot.updateMatrixWorld(true);

      cameraDirection.subVectors(
        desiredCameraPosition,
        cameraHeadPosition
      );

      const desiredDistance = cameraDirection.length();

      if (desiredDistance > 0.001) {
        cameraDirection.normalize();

        cameraCollisionRaycaster.set(
          cameraHeadPosition,
          cameraDirection
        );

        cameraCollisionRaycaster.near = 0.05;
        cameraCollisionRaycaster.far = desiredDistance;

        const hits =
          cameraCollisionRaycaster.intersectObjects(
            collisionMeshes,
            false
          );

        if (hits.length > 0) {
          cameraSafePosition.copy(hits[0].point);

          cameraSafePosition.addScaledVector(
            cameraDirection,
            -CAMERA_WALL_OFFSET
          );
        }
      }
    }

    // Smooth camera movement.
    const smoothness = 5;
    const followSpeed = 1 - Math.exp(-smoothness * delta);

    camera.position.lerp(
      cameraSafePosition,
      followSpeed
    );

    // Check the actual smoothed camera position too.
    if (collisionRoot && collisionMeshes.length > 0) {
      actualCameraDirection.subVectors(
        camera.position,
        cameraHeadPosition
      );

      const actualDistance = actualCameraDirection.length();

      if (actualDistance > 0.001) {
        actualCameraDirection.normalize();

        cameraCollisionRaycaster.set(
          cameraHeadPosition,
          actualCameraDirection
        );

        cameraCollisionRaycaster.near = 0.05;
        cameraCollisionRaycaster.far = actualDistance;

        const actualHits =
          cameraCollisionRaycaster.intersectObjects(
            collisionMeshes,
            false
          );

        if (actualHits.length > 0) {
          camera.position.copy(actualHits[0].point);

          camera.position.addScaledVector(
            actualCameraDirection,
            -CAMERA_WALL_OFFSET
          );
        }
      }
    }

    // Hide character if camera gets too close.
    const cameraDistanceFromHead =
      camera.position.distanceTo(cameraHeadPosition);

    player.visible =
      cameraDistanceFromHead >= CAMERA_HIDE_PLAYER_DISTANCE;

    cameraTarget.lerp(
      desiredCameraTarget,
      followSpeed
    );

    camera.lookAt(cameraTarget);
    orbit.target.copy(cameraTarget);
  }

  const fpBtn = document.getElementById('fp-btn');
  const hint = document.getElementById('controls-hint');
  const crosshair = document.getElementById('crosshair');

  // Enter player mode.
  function enterPlayerMode() {
    savedCamPos.copy(camera.position);
    savedTarget.copy(orbit.target);

    if (player && !resumePending) {
      player.position.set(0, 0, 4.5);
      player.rotation.y = 0;

      yaw = 0;
      pitch = -0.12;
    }

    clearMovement();

    if (domElement.requestPointerLock) {
      domElement.requestPointerLock();
    }
  }

  fpBtn?.addEventListener('click', enterPlayerMode);

  // Mouse camera rotation.
  document.addEventListener('mousemove', (event) => {
    if (
      document.pointerLockElement !== domElement ||
      !isFirstPerson ||
      externalCameraControl
    ) {
      return;
    }

    const sensitivity = 0.002;

    yaw -= event.movementX * sensitivity;
    pitch -= event.movementY * sensitivity;

    pitch = THREE.MathUtils.clamp(
      pitch,
      -0.45,
      0.45
    );
  });

  // Pointer lock changes.
  document.addEventListener('pointerlockchange', () => {
    const locked =
      document.pointerLockElement === domElement;

    if (locked) {
      if (externalCameraControl) return;

      if (player) player.visible = true;

      isFirstPerson = true;
      resumePending = false;
      orbit.enabled = false;

      if (fpBtn) fpBtn.style.display = 'none';
      if (crosshair) crosshair.style.display = 'none';

      if (hint) {
        hint.textContent =
          'WASD / Arrows to move · Mouse to look · Click objects · ESC to exit';
      }

      updateCamera(1);

      return;
    }

    clearMovement();

    // TV currently owns the camera.
    if (externalCameraControl) {
      isFirstPerson = false;
      orbit.enabled = false;
      return;
    }

    // Player exited using ESC.
    if (isFirstPerson) {
      isFirstPerson = false;

      if (player) player.visible = false;

      resumePending = false;
      orbit.enabled = true;

      camera.position.copy(savedCamPos);
      orbit.target.copy(savedTarget);

      if (fpBtn) fpBtn.style.display = 'inline-block';
      if (crosshair) crosshair.style.display = 'none';

      if (hint) {
        hint.textContent =
          'Drag to rotate · Right-click to pan · Scroll to zoom';
      }
    }
  });

  // Give TV temporary camera control.
  function beginExternalCameraControl() {
    if (externalCameraControl) return;

    externalCameraControl = true;
    wasFirstPersonBeforeExternal = isFirstPerson;

    clearMovement();

    if (document.pointerLockElement === domElement) {
      document.exitPointerLock();
    }

    isFirstPerson = false;
    orbit.enabled = false;

    if (player) player.visible = false;
  }

  // Return control after TV animation.
  function endExternalCameraControl() {
    externalCameraControl = false;

    if (wasFirstPersonBeforeExternal) {
      resumePending = true;
      isFirstPerson = false;
      orbit.enabled = false;

      if (fpBtn) fpBtn.style.display = 'inline-block';
      if (crosshair) crosshair.style.display = 'none';

      if (hint) {
        hint.textContent =
          'Click to resume third-person walking';
      }
    } else {
      orbit.enabled = true;

      if (fpBtn) fpBtn.style.display = 'inline-block';
      if (crosshair) crosshair.style.display = 'none';
    }

    wasFirstPersonBeforeExternal = false;
    clearMovement();
  }

  // Keyboard movement.
  const onKey = (event, down) => {
    if (externalCameraControl || window.__tvGameActive) {
      clearMovement();
      return;
    }

    if (!isFirstPerson) return;

    switch (event.code) {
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

  window.addEventListener('keydown', (event) => onKey(event, true));
  window.addEventListener('keyup', (event) => onKey(event, false));

  // Main update.
  function update(delta = 0.016) {
    if (!isFirstPerson) {
      if (orbit.enabled && !externalCameraControl) {
        orbit.update();
      }

      return;
    }

    if (!player) return;

    const speed = 5.0;

    direction.z =
      Number(move.forward) - Number(move.backward);

    direction.x =
      Number(move.right) - Number(move.left);

    direction.normalize();

    // Movement relative to camera direction.
    forwardVector.set(
      -Math.sin(yaw),
      0,
      -Math.cos(yaw)
    );

    rightVector.set(
      Math.cos(yaw),
      0,
      -Math.sin(yaw)
    );

    movement.set(0, 0, 0);

    movement.addScaledVector(
      forwardVector,
      direction.z
    );

    movement.addScaledVector(
      rightVector,
      direction.x
    );

    if (movement.lengthSq() > 0) {
      movement.normalize();

      const dx = movement.x * speed * delta;
      const dz = movement.z * speed * delta;

      moveWithCollision(dx, dz);

      // Turn character toward movement direction.
      player.rotation.y = Math.atan2(
        -movement.x,
        -movement.z
      );
    }

    // Keep character inside house boundaries.
    player.position.x = THREE.MathUtils.clamp(
      player.position.x,
      -7.6,
      7.6
    );

    player.position.z = THREE.MathUtils.clamp(
      player.position.z,
      -5.6,
      5.6
    );

    updatePlayerAnimation(
      delta,
      movement.lengthSq() > 0
    );

    // Smooth camera follow with wall collision.
    updateCamera(delta);
  }

  return {
    update,
    setCollisionRoot,
    beginExternalCameraControl,
    endExternalCameraControl,

    // Player world position for interaction detection.
    get playerPosition() {
      if (!player) return null;

      player.updateWorldMatrix(true, false);

      return player.getWorldPosition(playerWorldPosition);
    },

    // Player's forward direction in world space.
    get playerForward() {
      if (!player) return null;

      player.updateWorldMatrix(true, false);
      player.getWorldQuaternion(playerWorldQuaternion);

      return playerWorldForward
        .set(0, 0, -1)
        .applyQuaternion(playerWorldQuaternion)
        .setY(0)
        .normalize();
    },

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
