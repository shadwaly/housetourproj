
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
  const MAX_INTERACTION_DISTANCE = 3.5;

  let targets = [];
  let hovered = null;
  let helper = null;

  let downX = 0;
  let downY = 0;

  let previousFirstPerson = false;

  function refresh() {
    targets = [];

    root.traverse((object) => {
      if (object.userData.interactive) {
        targets.push(object);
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

  // Normal mouse-based selection for dollhouse mode.
  function pickWithMouse(event) {
    const rect = domElement.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    raycaster.far = Infinity;

    const hits = raycaster.intersectObjects(targets, true);

    return findInteractiveObject(hits);
  }

  // Center-screen selection for first-person mode.
  function pickWithCrosshair() {
    pointer.set(0, 0);

    raycaster.setFromCamera(pointer, camera);
    raycaster.far = MAX_INTERACTION_DISTANCE;

    const hits = raycaster.intersectObjects(targets, true);

    return findInteractiveObject(hits);
  }

  function clearHelper() {
    if (!helper) return;

    scene.remove(helper);
    helper.geometry.dispose();
    helper.material.dispose();

    helper = null;
  }

  function setHover(object, firstPerson = false, event = null) {
    if (object !== hovered) {
      if (hovered) {
        hovered.userData.onHoverEnd?.(hovered);
        clearHelper();
      }

      hovered = object;

      if (hovered) {
        helper = new THREE.BoxHelper(hovered, COLORS_GOLD);
        scene.add(helper);

        hovered.userData.onHover?.(hovered);
      }

      domElement.style.cursor =
        firstPerson ? 'crosshair' : hovered ? 'pointer' : '';
    }

    if (!tooltip) return;

    if (hovered && hovered.userData.label) {
      tooltip.textContent = firstPerson
        ? `Click to interact: ${hovered.userData.label}`
        : hovered.userData.label;

      if (firstPerson) {
        tooltip.style.position = 'fixed';
        tooltip.style.left = '50%';
        tooltip.style.top = 'calc(50% + 35px)';
        tooltip.style.transform = 'translateX(-50%)';
      } else if (event) {
        tooltip.style.left = `${event.clientX + 14}px`;
        tooltip.style.top = `${event.clientY + 14}px`;
        tooltip.style.transform = '';
      }

      tooltip.style.opacity = '1';
    } else {
      tooltip.style.opacity = '0';
    }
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

  // Click interaction in both modes.
  domElement.addEventListener('pointerup', (event) => {
    if (event.button !== 0) return;

    const firstPerson = controls?.isFirstPerson;

    // In dollhouse mode, ignore camera dragging.
    if (!firstPerson) {
      if (Math.hypot(
        event.clientX - downX,
        event.clientY - downY
      ) > 6) {
        return;
      }
    }

    const object = firstPerson
      ? pickWithCrosshair()
      : pickWithMouse(event);

    if (object) {
      object.userData.onClick?.(object);
    }
  });

  return {
    refresh,

    update() {
      const firstPerson = controls?.isFirstPerson ?? false;

      // Detect switching between the two camera modes.
      if (firstPerson !== previousFirstPerson) {
        previousFirstPerson = firstPerson;

        if (!firstPerson) {
          setHover(null);
        }
      }

      // In first-person mode, constantly check the crosshair.
      if (firstPerson) {
        setHover(pickWithCrosshair(), true);
      }

      helper?.update();
    }
  };
}
