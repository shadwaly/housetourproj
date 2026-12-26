import * as THREE from 'three';

import {
  createRoomGroup,
  addMesh,
  addRoomLight,
  toggleLight
} from './roomBase.js';

import {
  getMaterials,
  createFloorMaterial
} from '../js/materials.js';

import { makeInteractive } from '../js/interaction.js';

// =====================================
// INTERACTIVE BATHTUB WITH RUNNING WATER
// =====================================

function buildBathtub(m) {

  const tub = new THREE.Group();

  tub.name = 'Bathtub';
  tub.position.set(2.55, 0, 0);

  // =====================================
  // 1. HOLLOW BATHTUB
  // =====================================

  // Bottom
  addMesh(
    tub,
    new THREE.BoxGeometry(1.0, 0.12, 2.2),
    m.ceramic,
    [0, 0.06, 0]
  );

  // Left and right sides
  for (const side of [-1, 1]) {

    addMesh(
      tub,
      new THREE.BoxGeometry(0.10, 0.43, 2.2),
      m.ceramic,
      [side * 0.45, 0.335, 0]
    );
  }

  // Front and back sides
  for (const side of [-1, 1]) {

    addMesh(
      tub,
      new THREE.BoxGeometry(0.8, 0.43, 0.10),
      m.ceramic,
      [0, 0.335, side * 1.05]
    );
  }

  // =====================================
  // 2. WATER SURFACE
  // =====================================

  const waterMaterial = new THREE.MeshStandardMaterial({

    color: 0x9ed5dc,
    transparent: true,
    opacity: 0.78,
    roughness: 0.15,
    metalness: 0.05

  });

  const water = addMesh(
    tub,
    new THREE.BoxGeometry(0.79, 0.02, 1.99),
    waterMaterial,
    [0, 0.13, 0],
    { cast: false }
  );

  water.visible = false;

  // =====================================
  // 3. GOLDEN FAUCET
  // =====================================

  addMesh(
    tub,
    new THREE.CylinderGeometry(0.025, 0.025, 0.3, 12),
    m.gold,
    [0, 0.7, -1.0]
  );

  const spout = addMesh(
    tub,
    new THREE.CylinderGeometry(0.02, 0.02, 0.15, 12),
    m.gold,
    [0, 0.84, -0.93]
  );

  spout.rotation.x = Math.PI / 2;

  // =====================================
  // 4. RUNNING WATER STREAM
  // =====================================

  const streamMaterial = new THREE.MeshStandardMaterial({

    color: 0xb7e8ff,
    transparent: true,
    opacity: 0.65,
    roughness: 0.1

  });

  const waterStream = addMesh(
    tub,
    new THREE.CylinderGeometry(0.018, 0.027, 1, 16),
    streamMaterial,
    [0, 0.5, -0.85],
    { cast: false }
  );

  waterStream.visible = false;

  // =====================================
  // 5. WATER DROPLETS
  // =====================================

  const droplets = [];

  for (let i = 0; i < 7; i++) {

    const drop = addMesh(
      tub,
      new THREE.SphereGeometry(0.012, 12, 12),
      streamMaterial,
      [0, 0.8, -0.85],
      { cast: false }
    );

    drop.visible = false;

    droplets.push(drop);
  }

  // =====================================
  // 6. WATER ANIMATION STATE
  // =====================================

  let waterLevel = 0;
  let targetLevel = 0;
  let previousTime = null;

  // Toggle filling and draining
  makeInteractive(tub, {

    label: 'Bathtub - Click to fill / drain',

    onClick: () => {

      targetLevel = targetLevel === 1 ? 0 : 1;
    }
  });

  // =====================================
  // 7. ANIMATION LOOP
  // =====================================

  tub.userData.update = (time) => {

    const delta = previousTime === null
      ? 0
      : Math.max(
          0,
          Math.min(time - previousTime, 0.05)
        );

    previousTime = time;

    const filling = targetLevel > waterLevel + 0.001;
    const draining = targetLevel < waterLevel - 0.001;

    // Slowly fill the bathtub
    if (filling) {

      waterLevel = Math.min(
        targetLevel,
        waterLevel + delta * 0.15
      );
    }

    // Slowly drain the bathtub
    if (draining) {

      waterLevel = Math.max(
        targetLevel,
        waterLevel - delta * 0.22
      );
    }

    // Update water height
    const surfaceY = 0.13 + waterLevel * 0.38;

    water.position.y = surfaceY;

    water.visible = waterLevel > 0.001;

    // Water stream
    const running = targetLevel === 1
      && waterLevel < 0.999;

    const faucetY = 0.82;

    const streamHeight =
      Math.max(0.02, faucetY - surfaceY);

    waterStream.visible = running;

    waterStream.scale.y = streamHeight;

    waterStream.position.y =
      surfaceY + streamHeight / 2;

    // Animated water droplets
    droplets.forEach((drop, i) => {

      drop.visible = running;

      const progress =
        (time * 2.5 + i / droplets.length) % 1;

      drop.position.y =
        faucetY - progress * streamHeight;

      drop.position.x =
        Math.sin(time * 15 + i) * 0.012;

      drop.position.z = -0.85;
    });
  };

  return tub;
}

// =====================================
// VANITY AND MIRROR
// =====================================

function buildVanity(group, m) {

  const x = -1.2;
  const zWall = -2.2125;

  const vanity = new THREE.Group();

  vanity.name = 'Vanity';
  vanity.position.set(x, 0, -1.92);

  // Wooden cabinet
  addMesh(
    vanity,
    new THREE.BoxGeometry(1.8, 0.8, 0.55),
    m.wood,
    [0, 0.4, 0]
  );

  // Marble countertop
  addMesh(
    vanity,
    new THREE.BoxGeometry(1.9, 0.05, 0.6),
    createFloorMaterial('marble', 1.9, 0.6),
    [0, 0.825, 0]
  );

  // Sink
  addMesh(
    vanity,
    new THREE.CylinderGeometry(0.22, 0.18, 0.05, 32),
    m.ceramic,
    [0, 0.875, 0.02]
  );

  // Faucet
  addMesh(
    vanity,
    new THREE.CylinderGeometry(0.02, 0.02, 0.25, 12),
    m.gold,
    [0, 1.0, -0.2]
  );

  // Golden cabinet handles
  for (const dx of [-0.4, 0.4]) {

    const handle = addMesh(
      vanity,
      new THREE.CylinderGeometry(0.02, 0.02, 0.04, 12),
      m.gold,
      [dx, 0.6, 0.29]
    );

    handle.rotation.x = Math.PI / 2;
  }

  // Mark wooden meshes
  vanity.traverse((child) => {

    if (child.isMesh && child.material === m.wood) {
      child.userData.isWood = true;
    }
  });

  // Change vanity color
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
        ((vanity.userData.colorIndex ?? -1) + 1)
        % colors.length;

      vanity.traverse((child) => {

        if (child.isMesh && child.userData.isWood) {

          child.material.color.setHex(
            colors[vanity.userData.colorIndex]
          );
        }
      });
    }
  });

  group.add(vanity);

  // =====================================
  // MIRROR
  // =====================================

  const mirror = new THREE.Group();

  mirror.name = 'Mirror';
  mirror.position.set(x, 1.55, zWall + 0.015);

  // Golden mirror frame
  addMesh(
    mirror,
    new THREE.BoxGeometry(1.28, 0.98, 0.016),
    m.gold,
    [0, 0, 0]
  );

  // Mirror surface
  addMesh(
    mirror,
    new THREE.BoxGeometry(1.2, 0.9, 0.02),
    m.mirror,
    [0, 0, 0.012],
    { cast: false }
  );

  group.add(mirror);

  // =====================================
  // LIGHTS ABOVE THE MIRROR
  // =====================================

  const sconceMat = new THREE.MeshStandardMaterial({

    color: 0xfff1d6,
    emissive: 0xffd9a0,
    emissiveIntensity: 1.5

  });

  for (const dx of [-0.43, 0.43]) {

    const plate = addMesh(
      group,
      new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16),
      m.gold,
      [x + dx, 2.25, zWall + 0.015]
    );

    plate.rotation.x = Math.PI / 2;

    addMesh(
      group,
      new THREE.SphereGeometry(0.09, 20, 14),
      sconceMat,
      [x + dx, 2.25, zWall + 0.1],
      { cast: false }
    );
  }

  return sconceMat;
}

// =====================================
// TOILET
// =====================================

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

  // Toilet tank
  addMesh(
    wc,
    new THREE.BoxGeometry(0.4, 0.45, 0.2),
    m.ceramic,
    [0, 0.62, -0.25]
  );

  // Wooden toilet seat
  const seat = addMesh(
    wc,
    new THREE.TorusGeometry(0.17, 0.03, 12, 32),
    m.wood,
    [0, 0.42, 0.02]
  );

  seat.scale.set(1, 1.3, 1);
  seat.rotation.x = Math.PI / 2;

  // Golden flush button
  addMesh(
    wc,
    new THREE.CylinderGeometry(0.03, 0.03, 0.03, 16),
    m.gold,
    [0, 0.86, -0.25]
  );

  return wc;
}

// =====================================
// LIGHT SWITCH
// =====================================

function buildSwitch(light, sconceMat, m) {

  const sw = new THREE.Group();

  sw.name = 'LightSwitch';
  sw.position.set(-3.28, 1.25, 0.9);

  addMesh(
    sw,
    new THREE.BoxGeometry(0.04, 0.24, 0.14),
    m.gold
  );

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

      sconceMat.emissiveIntensity =
        on ? 1.5 : 0;
    }
  });

  return sw;
}

// =====================================
// CREATE BATHROOM
// =====================================
// =====================================
// BATHROBE AND TOWEL HOOKS
// =====================================

function buildBathroomAccessories(group, m) {

  const wallZ = 2.2125;

  // Fabric materials
  const robeMaterial = new THREE.MeshStandardMaterial({
    color: 0xf2eadb,
    roughness: 1
  });

  const towelMaterial = new THREE.MeshStandardMaterial({
    color: 0xc4ae90,
    roughness: 1
  });

  const fabricDetails = new THREE.MeshStandardMaterial({
    color: 0xd5c5ad,
    roughness: 1
  });

  // =====================================
  // GOLDEN WALL HOOK
  // =====================================

  function addHook(x) {

    const plate = addMesh(
      group,
      new THREE.CylinderGeometry(0.065, 0.065, 0.025, 24),
      m.gold,
      [x, 2.05, wallZ - 0.02]
    );

    plate.rotation.x = Math.PI / 2;

    addMesh(
      group,
      new THREE.BoxGeometry(0.045, 0.045, 0.15),
      m.gold,
      [x, 2.05, wallZ - 0.09]
    );

    addMesh(
      group,
      new THREE.SphereGeometry(0.05, 16, 16),
      m.gold,
      [x, 2.08, wallZ - 0.16]
    );
  }

  // =====================================
  // 1. HANGING BATHROBE
  // =====================================

  const robeX = 0.45;

  addHook(robeX);

  const robe = new THREE.Group();

  robe.name = 'Bathrobe';

  robe.position.set(
    robeX,
    2.00,
    wallZ - 0.17
  );

  // Bathrobe silhouette
  const robeShape = new THREE.Shape();

  robeShape.moveTo(-0.12, 0);
  robeShape.lineTo(-0.30, -0.12);
  robeShape.lineTo(-0.45, -0.55);
  robeShape.lineTo(-0.28, -0.62);
  robeShape.lineTo(-0.20, -0.38);
  robeShape.lineTo(-0.25, -1.12);
  robeShape.lineTo(0.25, -1.12);
  robeShape.lineTo(0.20, -0.38);
  robeShape.lineTo(0.28, -0.62);
  robeShape.lineTo(0.45, -0.55);
  robeShape.lineTo(0.30, -0.12);
  robeShape.lineTo(0.12, 0);
  robeShape.lineTo(0, -0.20);
  robeShape.closePath();

  const robeGeometry = new THREE.ExtrudeGeometry(
    robeShape,
    {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
      steps: 1
    }
  );

  addMesh(
    robe,
    robeGeometry,
    robeMaterial,
    [0, 0, 0]
  );

  // Bathrobe collar
  for (const side of [-1, 1]) {

    const collar = addMesh(
      robe,
      new THREE.BoxGeometry(0.07, 0.33, 0.025),
      fabricDetails,
      [side * 0.075, -0.18, -0.025]
    );

    collar.rotation.z = side * 0.40;
  }

  // Bathrobe belt
  addMesh(
    robe,
    new THREE.BoxGeometry(0.45, 0.07, 0.04),
    fabricDetails,
    [0, -0.58, -0.025]
  );

  // Belt ends
  const beltLeft = addMesh(
    robe,
    new THREE.BoxGeometry(0.055, 0.22, 0.025),
    fabricDetails,
    [-0.035, -0.72, -0.05]
  );

  beltLeft.rotation.z = -0.15;

  const beltRight = addMesh(
    robe,
    new THREE.BoxGeometry(0.055, 0.25, 0.025),
    fabricDetails,
    [0.035, -0.73, -0.05]
  );

  beltRight.rotation.z = 0.15;

  // Bathrobe pockets
  for (const side of [-1, 1]) {

    addMesh(
      robe,
      new THREE.BoxGeometry(0.13, 0.17, 0.025),
      fabricDetails,
      [side * 0.13, -0.84, -0.02]
    );
  }

  group.add(robe);

  // =====================================
  // 2. HANGING TOWEL
  // =====================================

  const towelX = 1.65;

  addHook(towelX);

  const towel = new THREE.Group();

  towel.name = 'Bathroom Towel';

  towel.position.set(
    towelX,
    1.65,
    wallZ - 0.15
  );

  // Main towel body
  addMesh(
    towel,
    new THREE.BoxGeometry(0.42, 0.70, 0.065),
    towelMaterial,
    [0, 0, 0]
  );

  // Fabric folds
  for (const dx of [-0.14, -0.07, 0, 0.07, 0.14]) {

    addMesh(
      towel,
      new THREE.CylinderGeometry(
        0.022, 0.025, 0.66, 10
      ),
      towelMaterial,
      [dx, 0, -0.035]
    );
  }

  // Decorative bottom stripes
  for (let i = 0; i < 3; i++) {

    addMesh(
      towel,
      new THREE.BoxGeometry(0.42, 0.015, 0.012),
      fabricDetails,
      [0, -0.23 - i * 0.035, -0.06]
    );
  }

  group.add(towel);
}
// =====================================
// INTERACTIVE WATER HEATER
// =====================================

function buildWaterHeater(m) {

  const heater = new THREE.Group();

  heater.name = 'Water Heater';

  heater.position.set(-2.0, 2.05, 1.94);

  // Materials
  const heaterMaterial = new THREE.MeshStandardMaterial({
    color: 0xf5f3ed,
    roughness: 0.45
  });

  const darkMaterial = new THREE.MeshStandardMaterial({
    color: 0x252525,
    roughness: 0.4
  });

  const indicatorMaterial = new THREE.MeshStandardMaterial({
    color: 0x555555,
    emissive: 0x000000,
    emissiveIntensity: 0
  });

  // Main heater tank
  addMesh(
    heater,
    new THREE.CylinderGeometry(0.26, 0.26, 0.65, 32),
    heaterMaterial,
    [0, 0, 0]
  );

  // Rounded top
  const top = addMesh(
    heater,
    new THREE.SphereGeometry(0.26, 32, 16),
    heaterMaterial,
    [0, 0.325, 0]
  );

  top.scale.y = 0.35;

  // Rounded bottom
  const bottom = addMesh(
    heater,
    new THREE.SphereGeometry(0.26, 32, 16),
    heaterMaterial,
    [0, -0.325, 0]
  );

  bottom.scale.y = 0.35;

  // Decorative golden ring
  addMesh(
    heater,
    new THREE.CylinderGeometry(0.265, 0.265, 0.025, 32),
    m.gold,
    [0, -0.25, 0]
  );

  // Control panel
  addMesh(
    heater,
    new THREE.BoxGeometry(0.18, 0.12, 0.035),
    darkMaterial,
    [0, -0.12, -0.255]
  );

  // Power indicator
  const indicator = addMesh(
    heater,
    new THREE.SphereGeometry(0.025, 16, 16),
    indicatorMaterial,
    [0, -0.10, -0.28]
  );

  // Power button
  const button = addMesh(
    heater,
    new THREE.CylinderGeometry(0.025, 0.025, 0.02, 20),
    m.gold,
    [0, -0.16, -0.28]
  );

  button.rotation.x = Math.PI / 2;

  // Decorative hot and cold water pipes
  for (const side of [-1, 1]) {

    addMesh(
      heater,
      new THREE.CylinderGeometry(0.025, 0.025, 0.28, 16),
      m.gold,
      [side * 0.12, -0.49, 0]
    );

    const pipe = addMesh(
      heater,
      new THREE.CylinderGeometry(0.025, 0.025, 0.25, 16),
      m.gold,
      [side * 0.12, -0.63, 0.12]
    );

    pipe.rotation.x = Math.PI / 2;
  }

  // =====================================
  // ON / OFF INTERACTION
  // =====================================

  heater.userData.isOn = false;

  makeInteractive(heater, {

    label: 'Water Heater - Click to turn ON / OFF',

    onClick: () => {

      heater.userData.isOn =
        !heater.userData.isOn;

      if (heater.userData.isOn) {

        indicator.material.color.setHex(0x22cc55);

        indicator.material.emissive.setHex(0x22cc55);

        indicator.material.emissiveIntensity = 2;

      } else {

        indicator.material.color.setHex(0x555555);

        indicator.material.emissive.setHex(0x000000);

        indicator.material.emissiveIntensity = 0;
      }
    }
  });

  return heater;
}
// =====================================
// TOILET PAPER HOLDER
// =====================================

function buildToiletPaperHolder(m) {

  const holder = new THREE.Group();

  holder.name = 'Toilet Paper Holder';

  holder.position.set(1.85, 0.8, -2.17);

  // Materials
  const paperMaterial = new THREE.MeshStandardMaterial({
    color: 0xfffaf2,
    roughness: 1
  });

  const cardboardMaterial = new THREE.MeshStandardMaterial({
    color: 0xb39a7b,
    roughness: 0.9
  });

  // Golden wall mount
  const mount = addMesh(
    holder,
    new THREE.CylinderGeometry(0.065, 0.065, 0.025, 24),
    m.gold,
    [-0.13, 0, 0]
  );

  mount.rotation.x = Math.PI / 2;

  // Golden supporting arm
  addMesh(
    holder,
    new THREE.BoxGeometry(0.035, 0.035, 0.22),
    m.gold,
    [-0.13, 0, 0.10]
  );

  // Horizontal golden bar
  const bar = addMesh(
    holder,
    new THREE.CylinderGeometry(0.018, 0.018, 0.27, 20),
    m.gold,
    [0, 0, 0.20]
  );

  bar.rotation.z = Math.PI / 2;

  // White toilet paper roll
  const paperRoll = addMesh(
    holder,
    new THREE.CylinderGeometry(0.095, 0.095, 0.20, 40),
    paperMaterial,
    [0, 0, 0.20]
  );

  paperRoll.rotation.z = Math.PI / 2;

  // Cardboard core
  for (const side of [-1, 1]) {

    const core = addMesh(
      holder,
      new THREE.CylinderGeometry(
        0.035, 0.035, 0.008, 24
      ),
      cardboardMaterial,
      [side * 0.102, 0, 0.20]
    );

    core.rotation.z = Math.PI / 2;
  }

  // Hanging paper
  addMesh(
    holder,
    new THREE.BoxGeometry(0.19, 0.20, 0.004),
    paperMaterial,
    [0, -0.10, 0.287]
  );

  // Golden end cap
  addMesh(
    holder,
    new THREE.SphereGeometry(0.028, 16, 16),
    m.gold,
    [0.14, 0, 0.20]
  );

  return holder;
}
export function createBathroom(room) {

  const group = createRoomGroup(room, 'Bathroom');

  const m = getMaterials();

  // Bathroom lighting
  const light = addRoomLight(group, {

    intensity: 20,
    y: 2.5

  });

  // Bathroom furniture
 const tub = buildBathtub(m);
 group.add(tub);

  const sconceMat = buildVanity(group, m);

  group.add(buildToilet());
  group.add(buildToiletPaperHolder(m));
  buildBathroomAccessories(group, m);
  group.add(buildWaterHeater(m));

  // =====================================
  // BATHROOM MAT MATERIALS
  // =====================================

  const bathroomMatMaterial =
    new THREE.MeshStandardMaterial({

      color: 0xc4ae90,
      roughness: 1,
      metalness: 0

    });

  const matBorderMaterial =
    new THREE.MeshStandardMaterial({

      color: 0x927557,
      roughness: 1

    });

  const fabricMaterial =
    new THREE.MeshStandardMaterial({

      color: 0xb8a183,
      roughness: 1

    });

  // =====================================
  // VANITY MAT
  // =====================================

  addMesh(
    group,
    new THREE.BoxGeometry(1.6, 0.035, 0.85),
    matBorderMaterial,
    [-1.2, 0.0175, -1.0],
    { cast: false }
  );

  addMesh(
    group,
    new THREE.BoxGeometry(1.48, 0.015, 0.73),
    bathroomMatMaterial,
    [-1.2, 0.038, -1.0],
    { cast: false }
  );

  // Fabric details
  for (let i = 0; i < 18; i++) {

    addMesh(
      group,
      new THREE.BoxGeometry(1.44, 0.006, 0.012),
      fabricMaterial,
      [-1.2, 0.048, -1.34 + i * 0.04],
      { cast: false }
    );
  }

  // =====================================
  // MATCHING BATHTUB MAT
  // =====================================

  addMesh(
    group,
    new THREE.BoxGeometry(0.85, 0.035, 1.6),
    matBorderMaterial,
    [1.3, 0.0175, 0.2],
    { cast: false }
  );

  addMesh(
    group,
    new THREE.BoxGeometry(0.73, 0.015, 1.48),
    bathroomMatMaterial,
    [1.3, 0.038, 0.2],
    { cast: false }
  );

  // Fabric details
  for (let i = 0; i < 18; i++) {

    addMesh(
      group,
      new THREE.BoxGeometry(0.012, 0.006, 1.44),
      fabricMaterial,
      [0.96 + i * 0.04, 0.048, 0.2],
      { cast: false }
    );
  }

  // Add interactive light switch
  group.add(buildSwitch(light, sconceMat, m));
  // Update bathtub animation every frame
group.userData.update = (time) => {

  tub.userData.update?.(time);

};

  return group;
}