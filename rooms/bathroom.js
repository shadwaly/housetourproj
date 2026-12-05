
import * as THREE from 'three';
import { createRoomGroup, addMesh, addRoomLight, toggleLight } from './roomBase.js';
import { getMaterials, createFloorMaterial } from '../js/materials.js';
import { makeInteractive } from '../js/interaction.js';

// Bathtub under the east window. Click = drain / fill the water.
function buildBathtub(m) {
  const tub = new THREE.Group();
  tub.name = 'Bathtub';
  tub.position.set(2.55, 0, 0);

  addMesh(tub, new THREE.BoxGeometry(1.0, 0.55, 2.2), m.ceramic, [0, 0.275, 0]);

  const water = addMesh(
    tub,
    new THREE.BoxGeometry(0.8, 0.02, 2.0),
    m.water,
    [0, 0.56, 0],
    { cast: false }
  );

  addMesh(tub, new THREE.CylinderGeometry(0.025, 0.025, 0.3, 12), m.gold, [0, 0.7, -1.0]);

  const spout = addMesh(
    tub,
    new THREE.CylinderGeometry(0.02, 0.02, 0.15, 12),
    m.gold,
    [0, 0.84, -0.93]
  );
  spout.rotation.x = Math.PI / 2;

  makeInteractive(tub, {
    label: 'Bathtub (click to drain / fill)',
    onClick: () => {
      water.visible = !water.visible;
    },
  });

  return tub;
}

// Vanity cabinet with marble top, basin, faucet, mirror and two sconces.
function buildVanity(group, m) {
  const x = -1.2, zWall = -2.2125;

  const vanity = new THREE.Group();
  vanity.name = 'Vanity';
  vanity.position.set(x, 0, -1.92);

  addMesh(vanity, new THREE.BoxGeometry(1.8, 0.8, 0.55), m.wood, [0, 0.4, 0]);

  addMesh(
    vanity,
    new THREE.BoxGeometry(1.9, 0.05, 0.6),
    createFloorMaterial('marble', 1.9, 0.6),
    [0, 0.825, 0]
  );

  addMesh(vanity, new THREE.CylinderGeometry(0.22, 0.18, 0.05, 32), m.ceramic, [0, 0.875, 0.02]);

  addMesh(vanity, new THREE.CylinderGeometry(0.02, 0.02, 0.25, 12), m.gold, [0, 1.0, -0.2]);

  for (const dx of [-0.4, 0.4]) {
    addMesh(
      vanity,
      new THREE.CylinderGeometry(0.02, 0.02, 0.04, 12),
      m.gold,
      [dx, 0.6, 0.29]
    ).rotation.x = Math.PI / 2;
  }

  // Mark wooden meshes BEFORE makeInteractive clones their materials.
  vanity.traverse((child) => {
    if (child.isMesh && child.material === m.wood) {
      child.userData.isWood = true;
    }
  });

  // Click vanity to change its wooden cabinet color.
  makeInteractive(vanity, {
    label: 'Vanity - Click to change color',

    onClick: () => {
      const colors = [
        0x6b4428,
        0xf3ead8,
        0x3b2314,
        0x808080
      ];

      vanity.userData.colorIndex =
        ((vanity.userData.colorIndex ?? -1) + 1) % colors.length;

      vanity.traverse((child) => {
        if (child.isMesh && child.userData.isWood) {
          child.material.color.setHex(colors[vanity.userData.colorIndex]);
        }
      });
    },
  });

  group.add(vanity);

  // Mirror with gold backing frame.
  const mirror = new THREE.Group();
  mirror.name = 'Mirror';
  mirror.position.set(x, 1.55, zWall + 0.015);

  addMesh(mirror, new THREE.BoxGeometry(1.28, 0.98, 0.016), m.gold, [0, 0, 0]);

  addMesh(
    mirror,
    new THREE.BoxGeometry(1.2, 0.9, 0.02),
    m.mirror,
    [0, 0, 0.012],
    { cast: false }
  );

  group.add(mirror);

  // Wall sconces.
  const sconceMat = new THREE.MeshStandardMaterial({
    color: 0xfff1d6,
    emissive: 0xffd9a0,
    emissiveIntensity: 1.5,
  });

  for (const dx of [-0.85, 0.85]) {
    const plate = addMesh(
      group,
      new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16),
      m.gold,
      [x + dx, 1.7, zWall + 0.015]
    );

    plate.rotation.x = Math.PI / 2;

    addMesh(
      group,
      new THREE.SphereGeometry(0.09, 20, 14),
      sconceMat,
      [x + dx, 1.7, zWall + 0.1],
      { cast: false }
    );
  }

  return sconceMat;
}

// Toilet.
function buildToilet() {
  const m = getMaterials();

  const wc = new THREE.Group();
  wc.name = 'Toilet';
  wc.position.set(1.2, 0, -1.82);

  const bowl = addMesh(
    wc,
    new THREE.CylinderGeometry(0.2, 0.16, 0.4, 28),
    m.ceramic,
    [0, 0.2, 0]
  );

  bowl.scale.z = 1.3;

  addMesh(
    wc,
    new THREE.BoxGeometry(0.4, 0.45, 0.2),
    m.ceramic,
    [0, 0.62, -0.25]
  );

  const seat = addMesh(
    wc,
    new THREE.TorusGeometry(0.17, 0.03, 12, 32),
    m.wood,
    [0, 0.42, 0.02]
  );

  seat.scale.set(1, 1.3, 1);
  seat.rotation.x = Math.PI / 2;

  addMesh(
    wc,
    new THREE.CylinderGeometry(0.03, 0.03, 0.03, 16),
    m.gold,
    [0, 0.86, -0.25]
  );

  return wc;
}

// Light switch on the wall beside the door.
function buildSwitch(light, sconceMat, m) {
  const sw = new THREE.Group();
  sw.name = 'LightSwitch';
  sw.position.set(-3.28, 1.25, 0.9);

  addMesh(sw, new THREE.BoxGeometry(0.04, 0.24, 0.14), m.gold);

  addMesh(
    sw,
    new THREE.BoxGeometry(0.05, 0.08, 0.05),
    m.wall,
    [0.01, 0, 0]
  );

  makeInteractive(sw, {
    label: 'Light switch (click)',

    onClick: () => {
      const on = toggleLight(light);
      sconceMat.emissiveIntensity = on ? 1.5 : 0;
    },
  });

  return sw;
}

// Create bathroom.
export function createBathroom(room) {
  const group = createRoomGroup(room, 'Bathroom');
  const m = getMaterials();

  const light = addRoomLight(group, {
    intensity: 20,
    y: 2.5,
  });

  group.add(buildBathtub(m));

  const sconceMat = buildVanity(group, m);

  group.add(buildToilet());

  const mat = addMesh(
    group,
    new THREE.PlaneGeometry(0.7, 1.2),
    m.rug,
    [1.3, 0.006, 0.2],
    { cast: false }
  );

  mat.rotation.x = -Math.PI / 2;

  group.add(buildSwitch(light, sconceMat, m));

  return group;
}
