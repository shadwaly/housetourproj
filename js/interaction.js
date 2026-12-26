
import * as THREE from 'three';

export function makeInteractive(object, handlers = {}) {
  object.userData.interactive = true;
  Object.assign(object.userData, handlers);

  object.traverse((child) => {
    if (child.isMesh) {
      if (Array.isArray(child.material)) {
        child.material = child.material.map((m) => m.clone());
      } else {
        child.material = child.material.clone();
      }
    }
  });

  return object;
}

export function createInteraction({
  camera,
  domElement,
  scene,
  root,
  controls
}) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const tooltip = document.getElementById('tooltip');

  const COLORS_GOLD = 0xc9a24b;

  // Player interaction settings
  const MAX_INTERACTION_DISTANCE = 2.5;
  const MAX_FACING_ANGLE = 65;
  const PLAYER_EYE_HEIGHT = 1.0;

  let targets = [];
  let collisionMeshes = [];

  let hovered = null;
  let helper = null;

  let downX = 0;
  let downY = 0;

  let previousPlayerMode = false;

  const playerOrigin = new THREE.Vector3();
  const playerForward = new THREE.Vector3();
  const targetPoint = new THREE.Vector3();
  const closestPoint = new THREE.Vector3();
  const directionToTarget = new THREE.Vector3();
  const targetBox = new THREE.Box3();

  function refresh() {
    targets = [];
    collisionMeshes = [];

    root.updateMatrixWorld(true);

    root.traverse((object) => {
      if (object.userData.interactive) {
        targets.push(object);
      }

      if (object.isMesh) {
        collisionMeshes.push(object);
      }
    });
  }

  refresh();

  function findInteractiveObject(hits) {
    for (const hit of hits) {
      let object = hit.object;

      while (object && !object.userData.interactive) {
        object = object.parent;
      }

      if (object) return object;
    }

    return null;
  }

  // Original mouse selection for dollhouse mode.
  function pickWithMouse(event) {
    const rect = domElement.getBoundingClientRect();

    pointer.x =
      ((event.clientX - rect.left) / rect.width) * 2 - 1;

    pointer.y =
      -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    raycaster.far = Infinity;

    const hits = raycaster.intersectObjects(targets, true);

    return findInteractiveObject(hits);
  }

  // Check whether walls or other objects block the path.
  function isBlocked(distance) {
    if (distance <= 0.1) return false;

    raycaster.set(
      playerOrigin,
      directionToTarget
    );

    raycaster.near = 0.05;
    raycaster.far = Math.max(0.05, distance - 0.12);

    const hits = raycaster.intersectObjects(
      collisionMeshes,
      false
    );

    return hits.length > 0;
  }

  // Find the closest object the character can actually reach.
  function pickNearPlayer() {
    const playerPosition = controls?.playerPosition;
    const facing = controls?.playerForward;

    if (!playerPosition || !facing) return null;

    playerOrigin.copy(playerPosition);
    playerOrigin.y += PLAYER_EYE_HEIGHT;

    playerForward.copy(facing);
    playerForward.y = 0;

    if (playerForward.lengthSq() < 0.0001) {
      return null;
    }

    playerForward.normalize();

    root.updateMatrixWorld(true);

    let bestObject = null;
    let bestDistance = Infinity;

    const minimumFacingDot = Math.cos(
      THREE.MathUtils.degToRad(MAX_FACING_ANGLE)
    );

    for (const object of targets) {
      object.updateWorldMatrix(true, true);

      targetBox.setFromObject(object);

      if (targetBox.isEmpty()) continue;

      // Find the nearest point on the object's bounding box.
      targetBox.clampPoint(playerOrigin, closestPoint);

      directionToTarget.subVectors(
        closestPoint,
        playerOrigin
      );

      const distance = directionToTarget.length();

      if (distance < 0.1) continue;
      if (distance > MAX_INTERACTION_DISTANCE) continue;

      directionToTarget.normalize();

      // Character must face the object.
      const facingDot = playerForward.dot(
        directionToTarget
      );

      if (facingDot < minimumFacingDot) continue;

      // Reject objects hidden behind walls or obstacles.
      if (isBlocked(distance)) continue;

      if (distance < bestDistance) {
        bestDistance = distance;
        bestObject = object;
      }
    }

    return bestObject;
  }

  function clearHelper() {
    if (!helper) return;

    scene.remove(helper);
    helper.geometry.dispose();
    helper.material.dispose();

    helper = null;
  }

  function setHover(object, playerMode = false, event = null) {
    if (object !== hovered) {
      if (hovered) {
        hovered.userData.onHoverEnd?.(hovered);
        clearHelper();
      }

      hovered = object;

      if (hovered) {
        helper = new THREE.BoxHelper(
          hovered,
          COLORS_GOLD
        );

        scene.add(helper);

        hovered.userData.onHover?.(hovered);
      }

      domElement.style.cursor =
        playerMode
          ? hovered ? 'pointer' : 'default'
          : hovered ? 'pointer' : '';
    }

    if (!tooltip) return;

    if (hovered && hovered.userData.label) {
      tooltip.textContent = playerMode
        ? `Press E or click: ${hovered.userData.label}`
        : hovered.userData.label;

      if (playerMode) {
        tooltip.style.position = 'fixed';
        tooltip.style.left = '50%';
        tooltip.style.top = 'auto';
        tooltip.style.bottom = '90px';
        tooltip.style.transform = 'translateX(-50%)';
        tooltip.style.zIndex = '10000';
        tooltip.style.padding = '12px 20px';
        tooltip.style.background = 'rgba(0, 0, 0, 0.85)';
        tooltip.style.color = '#ffffff';
        tooltip.style.fontSize = '17px';
        tooltip.style.fontWeight = '600';
        tooltip.style.borderRadius = '8px';
        tooltip.style.border = '1px solid #c9a24b';
        tooltip.style.pointerEvents = 'none';
        tooltip.style.textAlign = 'center';
        tooltip.style.whiteSpace = 'nowrap';
      } else if (event) {
        tooltip.style.left = `${event.clientX + 14}px`;
        tooltip.style.top = `${event.clientY + 14}px`;
        tooltip.style.bottom = 'auto';
        tooltip.style.transform = '';
      }

      tooltip.style.opacity = '1';
      tooltip.style.display = 'block';
    } else {
      tooltip.style.opacity = '0';
    }
  }

  // Activate exactly the object currently highlighted.
  function interactWithHovered() {
    if (!hovered) return;

    hovered.userData.onClick?.(hovered);
  }

  // Dollhouse hover.
  domElement.addEventListener('pointermove', (event) => {
    if (controls?.isFirstPerson) return;
    if (event.buttons !== 0) return;

    setHover(pickWithMouse(event), false, event);
  });

  // Remember mouse position before clicking.
  domElement.addEventListener('pointerdown', (event) => {
    downX = event.clientX;
    downY = event.clientY;
  });

  // Click interaction.
  domElement.addEventListener('pointerup', (event) => {
    if (event.button !== 0) return;

    const playerMode = controls?.isFirstPerson;

    if (!playerMode) {
      if (
        Math.hypot(
          event.clientX - downX,
          event.clientY - downY
        ) > 6
      ) {
        return;
      }

      const object = pickWithMouse(event);

      if (object) {
        object.userData.onClick?.(object);
      }

      return;
    }

    if (window.__tvCameraBusy || window.__tvGameActive) {
      return;
    }

    // Use the same target shown by the prompt.
    interactWithHovered();
  });

  // Press E to interact in player mode.
  window.addEventListener('keydown', (event) => {
    if (event.code !== 'KeyE' || event.repeat) return;
    if (!controls?.isFirstPerson) return;

    if (window.__tvCameraBusy || window.__tvGameActive) {
      return;
    }

    const tag = event.target?.tagName?.toLowerCase();

    if (
      tag === 'input' ||
      tag === 'textarea' ||
      event.target?.isContentEditable
    ) {
      return;
    }

    event.preventDefault();

    // Uses the exact same selected object as the prompt.
    interactWithHovered();
  });

  return {
    refresh,

    update() {
      const playerMode = controls?.isFirstPerson ?? false;

      if (playerMode !== previousPlayerMode) {
        previousPlayerMode = playerMode;

        if (!playerMode) {
          setHover(null);
        }
      }

      if (playerMode) {
        setHover(pickNearPlayer(), true);
      }

      helper?.update();
    }
  };
}
