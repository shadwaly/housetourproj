
import * as THREE from 'three';
import { createRoomGroup, addMesh } from './roomBase.js';
import { getMaterials, createFloorMaterial } from '../js/materials.js';
import { makeInteractive } from '../js/interaction.js';

// Porch columns with glowing lamps.
function buildEntrance(group, m) {
  for (const sx of [-1, 1]) {
    const x = sx * 1.35;

    addMesh(
      group,
      new THREE.CylinderGeometry(0.2, 0.22, 0.1, 24),
      m.gold,
      [x, 0.05, 7.6]
    );

    addMesh(
      group,
      new THREE.CylinderGeometry(0.12, 0.14, 2.7, 24),
      m.wall,
      [x, 1.45, 7.6]
    );

    addMesh(
      group,
      new THREE.CylinderGeometry(0.2, 0.17, 0.1, 24),
      m.gold,
      [x, 2.85, 7.6]
    );

    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xfff1d6,
      emissive: 0xffd9a0,
      emissiveIntensity: 1.3,
    });

    addMesh(
      group,
      new THREE.SphereGeometry(0.15, 24, 16),
      lampMat,
      [x, 3.05, 7.6],
      { cast: false }
    );
  }
}

// Long beige runner rug.
function buildRug(group, m) {
  const rug = addMesh(
    group,
    new THREE.PlaneGeometry(1.3, 9.6),
    m.rug,
    [0, 0.006, 0],
    { cast: false }
  );

  rug.rotation.x = -Math.PI / 2;
}

// Console table with a vase.
function buildConsole(group, m) {
  const table = new THREE.Group();
  table.name = 'ConsoleTable';
  table.position.set(-1.05, 0, -0.5);

  addMesh(
    table,
    new THREE.BoxGeometry(0.35, 0.05, 1.4),
    m.wood,
    [0, 0.8, 0]
  );

  for (const dx of [-0.13, 0.13]) {
    for (const dz of [-0.6, 0.6]) {
      addMesh(
        table,
        new THREE.CylinderGeometry(0.02, 0.02, 0.78, 12),
        m.gold,
        [dx, 0.39, dz]
      );
    }
  }

  // Vase.
  const body = addMesh(
    table,
    new THREE.SphereGeometry(0.11, 24, 16),
    m.ceramic,
    [0, 0.96, 0]
  );

  body.scale.y = 1.3;

  addMesh(
    table,
    new THREE.CylinderGeometry(0.04, 0.05, 0.14, 16),
    m.ceramic,
    [0, 1.15, 0]
  );

  // Mark wooden meshes BEFORE makeInteractive clones their materials.
  table.traverse((child) => {
    if (child.isMesh && child.material === m.wood) {
      child.userData.isWood = true;
    }
  });

  // Click console table to change its wooden top color.
  makeInteractive(table, {
    label: 'Console table - Click to change color',

    onClick: () => {
      const colors = [
        0x6b4428,
        0xf3ead8,
        0x3b2314,
        0x808080
      ];

      table.userData.colorIndex =
        ((table.userData.colorIndex ?? -1) + 1) % colors.length;

      table.traverse((child) => {
        if (child.isMesh && child.userData.isWood) {
          child.material.color.setHex(colors[table.userData.colorIndex]);
        }
      });
    },
  });

  group.add(table);
}

// Marble pedestal with two spinning gold rings.
function buildSculpture(group, m) {
  const pedestal = new THREE.Group();
  pedestal.position.set(0, 0, -1.0);

  addMesh(
    pedestal,
    new THREE.CylinderGeometry(0.25, 0.3, 1.0, 32),
    createFloorMaterial('marble', 0.8, 0.8),
    [0, 0.5, 0]
  );

  addMesh(
    pedestal,
    new THREE.CylinderGeometry(0.32, 0.32, 0.05, 32),
    m.gold,
    [0, 1.025, 0]
  );

  const sculpture = new THREE.Group();
  sculpture.name = 'OrbitSculpture';
  sculpture.position.set(0, 1.65, 0);

  const ring1 = addMesh(
    sculpture,
    new THREE.TorusGeometry(0.4, 0.035, 16, 64),
    m.gold
  );

  const ring2 = addMesh(
    sculpture,
    new THREE.TorusGeometry(0.3, 0.03, 16, 64),
    m.gold
  );

  ring2.rotation.x = Math.PI / 3;

  const core = addMesh(
    sculpture,
    new THREE.SphereGeometry(0.1, 24, 16),
    new THREE.MeshStandardMaterial({
      color: 0xfff1d6,
      emissive: 0xffd9a0,
      emissiveIntensity: 1.2,
    }),
    [0, 0, 0],
    { cast: false }
  );

  pedestal.add(sculpture);

  // Click sculpture to pause / resume rotation.
  let paused = false;

  makeInteractive(sculpture, {
    label: 'Orbit sculpture (click to pause / resume)',

    onClick: () => {
      paused = !paused;
    },
  });

  // Animation.
  let last = 0;

  group.userData.update = (time) => {
    const dt = time - last;
    last = time;

    if (!paused) {
      ring1.rotation.y += dt * 1.2;
      ring2.rotation.y -= dt * 0.8;
    }

    core.material.emissiveIntensity =
      1.2 + 0.4 * Math.sin(time * 2);
  };

  group.add(pedestal);
}

// Create hallway.
export function createHallway(room) {
  const group = createRoomGroup(room, 'Hallway');
  const m = getMaterials();

  buildRug(group, m);
  buildConsole(group, m);
  buildSculpture(group, m);
  buildEntrance(group, m);

  return group;
}
