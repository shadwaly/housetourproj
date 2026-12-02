// js/interaction.js
// ONE shared raycaster for the whole project.
// Teammates only have to call makeInteractive(object, { label, onClick }).
import * as THREE from 'three';

// Marks an object (Mesh or Group) as clickable and gives it its handlers.
// Materials are cloned so that changing the colour of ONE object does not
// change every object that shared the same material.
export function makeInteractive(object, handlers = {}) {
  object.userData.interactive = true;
  Object.assign(object.userData, handlers); // label, onClick, onHover, onHoverEnd
  object.traverse((child) => {
    if (child.isMesh) child.material = child.material.clone();
  });
  return object;
}

export function createInteraction({ camera, domElement, scene, root }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();   // mouse position in normalised device coords (-1..1)
  const tooltip = document.getElementById('tooltip');

  let targets = [];     // all interactive objects found inside `root`
  let hovered = null;   // object currently under the mouse
  let helper = null;    // gold outline box shown around the hovered object
  let downX = 0, downY = 0;

  // Collect every object marked interactive (call again if objects are added later)
  function refresh() {
    targets = [];
    root.traverse((o) => { if (o.userData.interactive) targets.push(o); });
  }
  refresh();

  // Cast a ray from the camera through the mouse; return the interactive object hit
  function pick(event) {
    const r = domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((event.clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const hits = raycaster.intersectObjects(targets, true); // true = also test children
    for (const hit of hits) {
      let o = hit.object;
      while (o && !o.userData.interactive) o = o.parent;     // climb to the marked object
      if (o) return o;
    }
    return null;
  }

  function setHover(obj, event) {
    if (obj !== hovered) {
      if (hovered) {
        hovered.userData.onHoverEnd?.(hovered);
        scene.remove(helper);
        helper.geometry.dispose();
        helper.material.dispose();
        helper = null;
      }
      hovered = obj;
      if (hovered) {
        helper = new THREE.BoxHelper(hovered, COLORS_GOLD);
        scene.add(helper);
        hovered.userData.onHover?.(hovered);
      }
      domElement.style.cursor = hovered ? 'pointer' : '';
    }
    // Tooltip follows the mouse
    if (tooltip) {
      if (hovered && hovered.userData.label) {
        tooltip.textContent = hovered.userData.label;
        tooltip.style.left = `${event.clientX + 14}px`;
        tooltip.style.top = `${event.clientY + 14}px`;
        tooltip.style.opacity = '1';
      } else {
        tooltip.style.opacity = '0';
      }
    }
  }
  const COLORS_GOLD = 0xc9a24b;

  // Hover: ignore while a mouse button is held (the user is orbiting the camera)
  domElement.addEventListener('pointermove', (e) => {
    if (e.buttons !== 0) return;
    setHover(pick(e), e);
  });

  // Click: only if the mouse barely moved between press and release,
  // otherwise it was a drag with OrbitControls and must NOT trigger anything.
  domElement.addEventListener('pointerdown', (e) => { downX = e.clientX; downY = e.clientY; });
  domElement.addEventListener('pointerup', (e) => {
    if (e.button !== 0) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
    const obj = pick(e);
    if (obj) obj.userData.onClick?.(obj);
  });

  return {
    refresh,
    // Call every frame: keeps the outline glued to animated objects
    update() { helper?.update(); },
  };
}