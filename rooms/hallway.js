import * as THREE from 'three';

import {
  createRoomGroup,
  addMesh
} from './roomBase.js';

import { getMaterials } from '../js/materials.js';

import { makeInteractive } from '../js/interaction.js';

// =====================================
// ENTRANCE COLUMNS AND LIGHTS
// =====================================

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
      emissiveIntensity: 1.3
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

// =====================================
// HALLWAY RUNNER RUG
// =====================================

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

// =====================================
// LUXURY CONSOLE TABLE
// =====================================

function buildConsole(group, m) {

  const table = new THREE.Group();

  table.name = 'ConsoleTable';

  table.position.set(-1.05, 0, -0.5);

  // Wooden tabletop
  addMesh(
    table,
    new THREE.BoxGeometry(0.35, 0.05, 1.4),
    m.wood,
    [0, 0.8, 0]
  );

  // Golden legs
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

  // =====================================
  // DECORATIVE VASE
  // =====================================

  const body = addMesh(
    table,
    new THREE.SphereGeometry(0.11, 24, 16),
    m.ceramic,
    [0, 0.96, -0.43]
  );

  body.scale.y = 1.3;

  addMesh(
    table,
    new THREE.CylinderGeometry(0.04, 0.05, 0.14, 16),
    m.ceramic,
    [0, 1.15, -0.43]
  );

  // =====================================
  // DECORATIVE CANDLE
  // =====================================

  const candleMaterial = new THREE.MeshStandardMaterial({
    color: 0xf3ead8,
    roughness: 0.85
  });

  addMesh(
    table,
    new THREE.CylinderGeometry(0.06, 0.06, 0.12, 24),
    candleMaterial,
    [0, 0.885, 0]
  );

  addMesh(
    table,
    new THREE.CylinderGeometry(0.07, 0.07, 0.025, 24),
    m.gold,
    [0, 0.8375, 0]
  );

  // Candle wick
  addMesh(
    table,
    new THREE.CylinderGeometry(0.008, 0.008, 0.025, 8),
    new THREE.MeshStandardMaterial({
      color: 0x30251d
    }),
    [0, 0.955, 0]
  );

  // Mark wooden meshes
  table.traverse((child) => {

    if (child.isMesh && child.material === m.wood) {
      child.userData.isWood = true;
    }
  });

  // Interactive tabletop color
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
        ((table.userData.colorIndex ?? -1) + 1)
        % colors.length;

      table.traverse((child) => {

        if (child.isMesh && child.userData.isWood) {

          child.material.color.setHex(
            colors[table.userData.colorIndex]
          );
        }
      });
    }
  });

  group.add(table);
}

// =====================================
// ROUND GOLDEN CONSOLE MIRROR
// =====================================

function buildConsoleMirror(group, m) {

  const mirror = new THREE.Group();

  mirror.name = 'Console Mirror';

  mirror.position.set(-1.21, 1.7, -0.5);

  mirror.rotation.y = Math.PI / 2;

  // Golden backing
  addMesh(
    mirror,
    new THREE.CircleGeometry(0.49, 64),
    m.gold,
    [0, 0, 0]
  );

  // Mirror surface
  addMesh(
    mirror,
    new THREE.CircleGeometry(0.455, 64),
    m.mirror,
    [0, 0, 0.012],
    { cast: false }
  );

  // Rounded decorative frame
  addMesh(
    mirror,
    new THREE.TorusGeometry(0.475, 0.018, 16, 64),
    m.gold,
    [0, 0, 0.025]
  );

  group.add(mirror);
}

// =====================================
// MINI ANIMATED CONSOLE SCULPTURE
// =====================================

function buildSculpture(group, m) {

  // Small decorative base on console
  const pedestal = new THREE.Group();

  pedestal.name = 'Mini Sculpture Base';

  pedestal.position.set(-1.05, 0.825, 0.02);

  addMesh(
    pedestal,
    new THREE.CylinderGeometry(0.13, 0.13, 0.045, 32),
    m.gold,
    [0, 0.0225, 0]
  );

  const sculpture = new THREE.Group();

  sculpture.name = 'OrbitSculpture';

  sculpture.position.set(0, 0.205, 0);

  // First golden ring
  const ring1 = addMesh(
    sculpture,
    new THREE.TorusGeometry(0.13, 0.012, 16, 64),
    m.gold
  );

  // Second golden ring
  const ring2 = addMesh(
    sculpture,
    new THREE.TorusGeometry(0.095, 0.01, 16, 64),
    m.gold
  );

  ring2.rotation.x = Math.PI / 3;

  // Glowing center
  const core = addMesh(
    sculpture,
    new THREE.SphereGeometry(0.035, 24, 16),
    new THREE.MeshStandardMaterial({
      color: 0xfff1d6,
      emissive: 0xffd9a0,
      emissiveIntensity: 1.2
    }),
    [0, 0, 0],
    { cast: false }
  );

  pedestal.add(sculpture);

  // Pause or resume animation
  let paused = false;

  makeInteractive(sculpture, {

    label: 'Orbit sculpture - Click to pause / resume',

    onClick: () => {
      paused = !paused;
    }

  });

  // Continuous animation
  let last = null;

  group.userData.update = (time) => {

    const dt = last === null
      ? 0
      : Math.max(0, Math.min(time - last, 0.05));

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

// =====================================
// LUXURY HALLWAY WALL ART
// =====================================

function buildWallArt() {

  const artGroup = new THREE.Group();

  artGroup.name = 'Hallway Wall Art';

  artGroup.position.set(1.20, 1.65, -0.3);

  artGroup.rotation.y = -Math.PI / 2;

  const frameMaterial = new THREE.MeshStandardMaterial({
    color: 0xc9ad85,
    metalness: 0.65,
    roughness: 0.35
  });

  for (let i = 0; i < 3; i++) {

    const canvas = document.createElement('canvas');

    canvas.width = 512;
    canvas.height = 768;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#e7d9c4';

    ctx.fillRect(0, 0, 512, 768);

    const colors = [
      '#a98b68',
      '#c4aa87',
      '#705340',
      '#f4e9d8',
      '#b79b69'
    ];

    // Abstract painting
    for (let j = 0; j < 5; j++) {

      ctx.fillStyle = colors[(j + i) % colors.length];

      ctx.beginPath();

      ctx.ellipse(
        110 + (j * 91 + i * 45) % 350,
        120 + j * 130,
        125 + j * 8,
        100,
        j * 0.55,
        0,
        Math.PI * 2
      );

      ctx.fill();
    }

    // Golden curves
    ctx.strokeStyle = '#b89a5f';

    ctx.lineWidth = 7;

    ctx.beginPath();

    ctx.moveTo(40, 700);

    ctx.bezierCurveTo(
      500, 400,
      20, 200,
      470, 50
    );

    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    // Golden frame
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 1.0, 0.045),
      frameMaterial
    );

    frame.position.set((i - 1) * 0.78, 0, 0);

    artGroup.add(frame);

    // Painting surface
    const painting = new THREE.Mesh(
      new THREE.PlaneGeometry(0.59, 0.94),
      new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.9
      })
    );

    painting.position.set(
      (i - 1) * 0.78,
      0,
      0.025
    );

    artGroup.add(painting);
  }

  return artGroup;
}

// =====================================
// CREATE HALLWAY
// =====================================

export function createHallway(room) {

  const group = createRoomGroup(room, 'Hallway');

  const m = getMaterials();

  buildRug(group, m);

  buildConsole(group, m);

  buildConsoleMirror(group, m);

  buildSculpture(group, m);

  buildEntrance(group, m);

  group.add(buildWallArt());

  return group;
}