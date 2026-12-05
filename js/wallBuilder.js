
// js/wallBuilder.js
import * as THREE from 'three';
import { FLOOR_T, DOOR_HEIGHT } from './layout.js';
import { makeInteractive } from './interaction.js';

const TRIM = 0.06;
const TRIM_DEPTH = 0.04;

export function buildWall(def, wallHeight, mats) {
  const group = new THREE.Group();
  group.name = def.id;
  group.userData.type = 'wall';

  const animatedDoors = [];

  function addBox(a, b, y0, y1, thickness, material, castShadow = true) {
    const length = b - a;
    const height = y1 - y0;

    if (length < 1e-4 || height < 1e-4) return;

    const geo = def.axis === 'x'
      ? new THREE.BoxGeometry(length, height, thickness)
      : new THREE.BoxGeometry(thickness, height, length);

    const mesh = new THREE.Mesh(geo, material);
    const mid = (a + b) / 2;
    const y = (y0 + y1) / 2;

    if (def.axis === 'x') {
      mesh.position.set(mid, y, def.at);
    } else {
      mesh.position.set(def.at, y, mid);
    }

    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    group.add(mesh);

    return mesh;
  }

  const t = def.thickness;

  const solid = (a, b, y0, y1) =>
    addBox(a, b, y0, y1, t, mats.wall);

  const trim = (a, b, y0, y1) =>
    addBox(a, b, y0, y1, t + 2 * TRIM_DEPTH, mats.gold);

  // Create an animated hinged door
  function createDoor(o) {
    const width = o.width - 0.12;
    const height = o.top - 0.08;
    const depth = Math.max(t * 0.55, 0.06);

    // Hinge pivot
    const door = new THREE.Group();
    door.name = `Door-${def.id}`;
    door.userData.isOpen = false;
    door.userData.targetRotation = 0;

    if (def.axis === 'x') {
      door.position.set(o.a + 0.06, 0, def.at);

      // Door panel
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        mats.wood
      );

      panel.position.set(width / 2, height / 2 + 0.02, 0);
      panel.castShadow = true;
      panel.receiveShadow = true;
      door.add(panel);

      // Gold door handle
      const handle = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 16, 16),
        mats.gold
      );

      handle.position.set(width - 0.14, 0.95, depth / 2 + 0.035);
      door.add(handle);

    } else {
      door.position.set(def.at, 0, o.a + 0.06);

      // Door panel
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(depth, height, width),
        mats.wood
      );

      panel.position.set(0, height / 2 + 0.02, width / 2);
      panel.castShadow = true;
      panel.receiveShadow = true;
      door.add(panel);

      // Gold door handle
      const handle = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 16, 16),
        mats.gold
      );

      handle.position.set(depth / 2 + 0.035, 0.95, width - 0.14);
      door.add(handle);
    }

    // Click to open or close
    console.log("Door created:", door.name);
    makeInteractive(door, {
      label: 'Door - Click to open / close',

     onClick: () => {
  door.userData.isOpen = !door.userData.isOpen;

  door.userData.targetRotation =
    door.userData.isOpen ? Math.PI / 2 : 0;
}
    });

    animatedDoors.push(door);
    group.add(door);
  }

  // Sort wall openings
  const openings = (def.openings ?? [])
    .map((raw) => {
      const o = {
        type: 'door',
        bottom: 0,
        top: DOOR_HEIGHT,
        ...raw
      };

      o.a = o.center - o.width / 2;
      o.b = o.center + o.width / 2;

      return o;
    })
    .sort((a, b) => a.a - b.a);

  // Build wall sections and openings
  let cursor = def.from;

  for (const o of openings) {
    solid(cursor, o.a, -FLOOR_T, wallHeight);
    solid(o.a, o.b, o.top, wallHeight);

    if (o.type === 'window') {
      solid(o.a, o.b, -FLOOR_T, o.bottom);

      trim(o.a, o.b, o.bottom, o.bottom + TRIM);
      trim(o.a, o.a + TRIM, o.bottom + TRIM, o.top - TRIM);
      trim(o.b - TRIM, o.b, o.bottom + TRIM, o.top - TRIM);

      addBox(
        o.a + TRIM,
        o.b - TRIM,
        o.bottom + TRIM,
        o.top - TRIM,
        0.02,
        mats.glass,
        false
      );

    } else {
      // Door frame
      trim(o.a, o.b, -FLOOR_T, 0.01);
      trim(o.a, o.a + TRIM, 0.01, o.top - TRIM);
      trim(o.b - TRIM, o.b, 0.01, o.top - TRIM);

      // Actual interactive door panel
      createDoor(o);
    }

    trim(o.a, o.b, o.top - TRIM, o.top);

    cursor = o.b;
  }

  solid(cursor, def.to, -FLOOR_T, wallHeight);

  // Exterior wall cap
  if (def.cap) {
    const inset = def.axis === 'z' ? 0.02 : 0;

    addBox(
      def.from + inset,
      def.to - inset,
      wallHeight,
      wallHeight + 0.06,
      t + 0.04,
      mats.gold
    );
  }

  // Smooth door animation
  let previousTime = 0;

  group.userData.update = (time) => {
    const delta = Math.min(time - previousTime, 0.05);
    previousTime = time;

    for (const door of animatedDoors) {
      const target = door.userData.targetRotation;

      door.rotation.y = THREE.MathUtils.damp(
        door.rotation.y,
        target,
        7,
        delta
      );
    }
  };

  return group;
}
