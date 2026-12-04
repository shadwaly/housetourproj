
import * as THREE from 'three';
import { createRoomGroup, addMesh } from './roomBase.js';
import { getMaterials } from '../js/materials.js';
import { makeInteractive } from '../js/interaction.js';

export function createKitchen(room) {

  // Create kitchen group
  const group = createRoomGroup(room, 'Kitchen');

  // Get shared materials
  const materials = getMaterials();

  // =====================================
  // MAIN KITCHEN CEILING LIGHT
  // =====================================

  addMesh(
    group,
    new THREE.CylinderGeometry(0.28, 0.28, 0.08, 32),
    materials.gold,
    [0, 2.92, -0.8]
  );

  const mainBulbMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffe2b5,
    emissiveIntensity: 1
  });

  const mainBulb = addMesh(
    group,
    new THREE.CylinderGeometry(0.24, 0.24, 0.045, 32),
    mainBulbMaterial,
    [0, 2.86, -0.8]
  );

  const kitchenMainLight = new THREE.PointLight(
    0xffe2b5,
    65,
    12,
    2
  );

  kitchenMainLight.position.set(0, 2.65, -0.8);
  group.add(kitchenMainLight);

  let kitchenLightOn = true;

  // =====================================
  // KITCHEN ISLAND
  // =====================================

  // Island wooden base
  addMesh(
    group,
    new THREE.BoxGeometry(2.2, 0.85, 1.1),
    materials.wood,
    [0, 0.425, 0.7]
  );

  // Marble countertop
  addMesh(
    group,
    new THREE.BoxGeometry(2.35, 0.08, 1.25),
    materials.ceramic,
    [0, 0.89, 0.7]
  );

  // Gold decorative strip
  addMesh(
    group,
    new THREE.BoxGeometry(2.2, 0.035, 0.025),
    materials.gold,
    [0, 0.7, 0.145]
  );

  // =====================================
  // CABINET DOOR CREATION FUNCTION
  // =====================================

  function createCabinetDoor({
    x,
    y,
    z,
    width,
    height,
    handleY,
    label
  }) {

    // Create a pivot at the left edge of the door.
    // The door rotates around this point.
    const doorGroup = new THREE.Group();

    doorGroup.position.set(
      x - width / 2,
      y,
      z
    );

    // Wooden door
    addMesh(
      doorGroup,
      new THREE.BoxGeometry(width, height, 0.035),
      materials.wood,
      [width / 2, 0, 0]
    );

    // Gold handle near the free edge
    addMesh(
      doorGroup,
      new THREE.BoxGeometry(0.3, 0.035, 0.035),
      materials.gold,
      [width - 0.25, handleY, 0.04]
    );

    let isOpen = false;

    makeInteractive(doorGroup, {
      label: `${label} - CLOSED`,

      onClick: (object) => {

        isOpen = !isOpen;

        // Rotate around the left hinge
        doorGroup.rotation.y = isOpen
          ? -Math.PI / 2
          : 0;

        object.userData.label =
          `${label} - ${isOpen ? 'OPEN' : 'CLOSED'}`;

        console.log(
          `${label}: ${isOpen ? 'OPEN' : 'CLOSED'}`
        );
      }
    });

    group.add(doorGroup);
  }

  // =====================================
  // LOWER KITCHEN CABINETS
  // =====================================

  const cabinetWidth = 1.9;
  const cabinetHeight = 0.85;
  const cabinetDepth = 0.55;

  const cabinetPositions = [-1.95,1.95];

  cabinetPositions.forEach((x, index) => {

    // Wooden cabinet body
    addMesh(
      group,
      new THREE.BoxGeometry(
        cabinetWidth,
        cabinetHeight,
        cabinetDepth
      ),
      materials.wood,
      [x, cabinetHeight / 2, -3.28]
    );

    // Interactive cabinet door
    createCabinetDoor({
      x,
      y: cabinetHeight / 2,
      z: -2.9975,
      width: cabinetWidth - 0.08,
      height: cabinetHeight - 0.08,
      handleY: 0.255,
      label: `Lower Cabinet ${index + 1}`
    });

  });

  // =====================================
  // MARBLE COUNTERTOP
  // =====================================

  addMesh(
    group,
    new THREE.BoxGeometry(6.0, 0.08, 0.72),
    materials.ceramic,
    [0, 0.89, -3.28]
  );

  // =====================================
  // MARBLE BACKSPLASH
  // =====================================

  addMesh(
    group,
    new THREE.BoxGeometry(5.9, 0.55, 0.04),
    materials.ceramic,
    [0, 1.25, -3.62]
  );

  // =====================================
  // UPPER KITCHEN CABINETS
  // =====================================

  const upperPositions = [-1.95, 1.95];

  upperPositions.forEach((x, index) => {

    // Upper wooden cabinet body
    addMesh(
      group,
      new THREE.BoxGeometry(1.85, 0.85, 0.4),
      materials.wood,
      [x, 2.1, -3.45]
    );

    // Interactive upper cabinet door
    createCabinetDoor({
      x,
      y: 2.1,
      z: -3.2325,
      width: 1.77,
      height: 0.77,
      handleY: -0.25,
      label: `Upper Cabinet ${index + 1}`
    });

  });

  // =====================================
  // KITCHEN EXTRACTOR HOOD (SHAFAT)
  // =====================================

  // Vertical chimney
  addMesh(
    group,
    new THREE.BoxGeometry(0.45, 0.65, 0.22),
    materials.mirror,
    [0, 2.25, -3.48]
  );

  // Main hood body
  addMesh(
    group,
    new THREE.BoxGeometry(1.25, 0.16, 0.55),
    materials.mirror,
    [0, 1.85, -3.38]
  );

  // Bottom ventilation panel
  addMesh(
    group,
    new THREE.BoxGeometry(1.05, 0.025, 0.38),
    materials.plinth,
    [0, 1.755, -3.38]
  );

  // Gold decorative strip
  addMesh(
    group,
    new THREE.BoxGeometry(1.15, 0.025, 0.025),
    materials.gold,
    [0, 1.84, -3.095]
  );

  // Ventilation details
  for (let i = 0; i < 5; i++) {
    addMesh(
      group,
      new THREE.BoxGeometry(0.12, 0.008, 0.015),
      materials.gold,
      [-0.3 + i * 0.15, 1.74, -3.38]
    );
  }

  // =====================================
  // KITCHEN SINK
  // =====================================

  // Sink basin
  addMesh(
    group,
    new THREE.BoxGeometry(0.9, 0.025, 0.48),
    materials.plinth,
    [-1.95, 0.945, -3.28]
  );

  // Sink rim - left side
  addMesh(
    group,
    new THREE.BoxGeometry(0.05, 0.035, 0.52),
    materials.ceramic,
    [-2.425, 0.96, -3.28]
  );

  // Sink rim - right side
  addMesh(
    group,
    new THREE.BoxGeometry(0.05, 0.035, 0.52),
    materials.ceramic,
    [-1.475, 0.96, -3.28]
  );

  // Sink rim - front and back
  [-3.02, -3.54].forEach((z) => {
    addMesh(
      group,
      new THREE.BoxGeometry(0.9, 0.035, 0.04),
      materials.ceramic,
      [-1.95, 0.96, z]
    );
  });

  // =====================================
  // INTERACTIVE GOLD FAUCET
  // =====================================

  const faucetGroup = new THREE.Group();

  // Faucet base
  addMesh(
    faucetGroup,
    new THREE.CylinderGeometry(0.055, 0.055, 0.025, 24),
    materials.gold,
    [-1.95, 0.97, -3.55]
  );

  // Vertical faucet stem
  addMesh(
    faucetGroup,
    new THREE.CylinderGeometry(0.025, 0.025, 0.28, 16),
    materials.gold,
    [-1.95, 1.12, -3.55]
  );

  // Horizontal spout
  const faucetSpout = addMesh(
    faucetGroup,
    new THREE.CylinderGeometry(0.018, 0.018, 0.22, 16),
    materials.gold,
    [-1.95, 1.25, -3.44]
  );

  faucetSpout.rotation.x = Math.PI / 2;

  // Downward outlet
  addMesh(
    faucetGroup,
    new THREE.CylinderGeometry(0.018, 0.018, 0.10, 16),
    materials.gold,
    [-1.95, 1.20, -3.335]
  );

  // Water material
  const waterMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x62c9ff,
    transparent: true,
    opacity: 0.75,
    roughness: 0.1,
    metalness: 0
  });

  // Water stream
  const waterStream = addMesh(
    faucetGroup,
    new THREE.CylinderGeometry(0.012, 0.012, 0.18, 12),
    waterMaterial,
    [-1.95, 1.055, -3.335]
  );

  waterStream.visible = false;

  // Animated droplets
  const droplets = [];

  for (let i = 0; i < 3; i++) {
    const droplet = addMesh(
      faucetGroup,
      new THREE.SphereGeometry(0.014, 12, 12),
      waterMaterial,
      [-1.95, 1.12 - i * 0.055, -3.335]
    );

    droplet.visible = false;
    droplets.push(droplet);
  }

  let waterOn = false;

  makeInteractive(faucetGroup, {
    label: 'Faucet - OFF',

    onClick: (object) => {

      waterOn = !waterOn;

      waterStream.visible = waterOn;

      droplets.forEach((droplet) => {
        droplet.visible = waterOn;
      });

      object.userData.label =
        `Faucet - ${waterOn ? 'WATER ON' : 'WATER OFF'}`;

      console.log(
        `Faucet: ${waterOn ? 'WATER ON' : 'WATER OFF'}`
      );
    }
  });

  group.add(faucetGroup);

  // =====================================
  // BUILT-IN OVEN
  // =====================================

  // Oven outer frame
  addMesh(
    group,
    new THREE.BoxGeometry(0.9, 0.58, 0.06),
    materials.plinth,
    [0, 0.43, -2.94]
  );

  // Create oven door group
  const ovenDoor = new THREE.Group();

  // Glass door
  addMesh(
    ovenDoor,
    new THREE.BoxGeometry(0.68, 0.34, 0.025),
    materials.mirror,
    [0, 0.17, 0.015]
  );

  // Gold oven handle
  addMesh(
    ovenDoor,
    new THREE.BoxGeometry(0.55, 0.035, 0.04),
    materials.gold,
    [0, 0.35, 0.045]
  );

  // Place pivot at the bottom hinge
  ovenDoor.position.set(0, 0.23, -2.90);

  let ovenOpen = false;

  makeInteractive(ovenDoor, {
    label: 'Oven - CLOSED',

    onClick: (object) => {

      ovenOpen = !ovenOpen;

      // Open or close the oven door
      ovenDoor.rotation.x = ovenOpen
        ? Math.PI / 2
        : 0;

      object.userData.label =
        `Oven - ${ovenOpen ? 'OPEN' : 'CLOSED'}`;

      console.log(
        `Oven: ${ovenOpen ? 'OPEN' : 'CLOSED'}`
      );
    }
  });

  group.add(ovenDoor);

  // Oven control knobs
  [-0.28, 0, 0.28].forEach((x) => {

    const knob = addMesh(
      group,
      new THREE.CylinderGeometry(0.035, 0.035, 0.035, 20),
      materials.gold,
      [x, 0.72, -2.88]
    );

    knob.rotation.x = Math.PI / 2;

  });

  // =====================================
  // STOVE / COOKTOP
  // =====================================

  // Black glass stove surface
  addMesh(
    group,
    new THREE.BoxGeometry(1.0, 0.025, 0.58),
    materials.plinth,
    [0, 0.95, -3.28]
  );

  // Four stove burners
  const burnerPositions = [
    [-0.25, -3.13],
    [0.25, -3.13],
    [-0.25, -3.43],
    [0.25, -3.43]
  ];

  burnerPositions.forEach(([x, z]) => {

    // Burner ring
    addMesh(
      group,
      new THREE.TorusGeometry(0.085, 0.012, 8, 24),
      materials.gold,
      [x, 0.972, z]
    );

    // Burner centre
    addMesh(
      group,
      new THREE.CylinderGeometry(0.045, 0.045, 0.015, 20),
      materials.dark || materials.plinth,
      [x, 0.968, z]
    );

  });

  // =====================================
  // REFRIGERATOR
  // =====================================

  // Main refrigerator body
  addMesh(
    group,
    new THREE.BoxGeometry(0.95, 2.0, 0.85),
    materials.ceramic,
    [2.65, 1.0, 2.65]
  );

  // Freezer door
  addMesh(
    group,
    new THREE.BoxGeometry(0.91, 0.55, 0.035),
    materials.ceramic,
    [2.65, 1.7, 2.22]
  );

  // Refrigerator door
  addMesh(
    group,
    new THREE.BoxGeometry(0.91, 1.35, 0.035),
    materials.ceramic,
    [2.65, 0.775, 2.22]
  );

  // Freezer handle
  addMesh(
    group,
    new THREE.BoxGeometry(0.035, 0.35, 0.045),
    materials.gold,
    [3.02, 1.7, 2.18]
  );

  // Refrigerator handle
  addMesh(
    group,
    new THREE.BoxGeometry(0.035, 0.65, 0.045),
    materials.gold,
    [3.02, 0.8, 2.18]
  );

  // =====================================
  // KITCHEN ISLAND BAR STOOLS
  // =====================================

  const stoolPositions = [-0.65, 0.65];

  stoolPositions.forEach((x) => {

    // Stool seat
    addMesh(
      group,
      new THREE.CylinderGeometry(0.23, 0.23, 0.08, 24),
      materials.wood,
      [x, 0.68, 1.85]
    );

    // Four stool legs
    const legOffsets = [
      [-0.14, -0.14],
      [0.14, -0.14],
      [-0.14, 0.14],
      [0.14, 0.14]
    ];

    legOffsets.forEach(([dx, dz]) => {
      addMesh(
        group,
        new THREE.CylinderGeometry(0.025, 0.025, 0.64, 8),
        materials.gold,
        [x + dx, 0.32, 1.85 + dz]
      );
    });

  });

  // =====================================
  // INTERACTIVE PENDANT LIGHTS
  // =====================================

  const pendantPositions = [-0.65, 0.65];

  pendantPositions.forEach((x, index) => {

    const lamp = new THREE.Group();

    // Ceiling mount
    addMesh(
      lamp,
      new THREE.CylinderGeometry(0.09, 0.09, 0.04, 16),
      materials.gold,
      [0, 2.96, 0.7]
    );

    // Hanging cable
    addMesh(
      lamp,
      new THREE.CylinderGeometry(0.012, 0.012, 0.75, 8),
      materials.plinth,
      [0, 2.55, 0.7]
    );

    // Gold lampshade
    addMesh(
      lamp,
      new THREE.CylinderGeometry(0.08, 0.23, 0.25, 24),
      materials.gold,
      [0, 2.0, 0.7]
    );

    // Light bulb
    const bulbMaterial = new THREE.MeshStandardMaterial({
      color: 0xffdca8,
      emissive: 0xffb45c,
      emissiveIntensity: 0.8
    });

    const bulb = addMesh(
      lamp,
      new THREE.SphereGeometry(0.07, 16, 16),
      bulbMaterial,
      [0, 1.85, 0.7]
    );

    // Actual light source
    const light = new THREE.PointLight(
      0xffdca8,
      2.5,
      5,
      2
    );

    light.position.set(0, 1.85, 0.7);
    lamp.add(light);

    let isOn = true;

    makeInteractive(lamp, {
      label: `Pendant Light ${index + 1} - ON`,

      onClick: (object) => {

        isOn = !isOn;

        light.intensity = isOn ? 2.5 : 0;
        bulb.material.emissiveIntensity = isOn ? 0.8 : 0;

        object.userData.label =
          `Pendant Light ${index + 1} - ${isOn ? 'ON' : 'OFF'}`;

        console.log(
          `Pendant Light ${index + 1}: ${isOn ? 'ON' : 'OFF'}`
        );
      }
    });

    group.add(lamp);

  });

  // =====================================
  // FRUIT BOWL
  // =====================================

  // Bowl base
  addMesh(
    group,
    new THREE.CylinderGeometry(0.28, 0.20, 0.10, 24),
    materials.ceramic,
    [0.65, 0.99, 0.7]
  );

  // Fruits
  const fruitColors = [
    0xc0392b,
    0xf39c12,
    0xe74c3c
  ];

  const fruitPositions = [
    [0.53, 1.12, 0.7],
    [0.72, 1.12, 0.7],
    [0.65, 1.16, 0.82]
  ];

  fruitPositions.forEach((position, i) => {

    const fruitMaterial = new THREE.MeshStandardMaterial({
      color: fruitColors[i],
      roughness: 0.4
    });

    addMesh(
      group,
      new THREE.SphereGeometry(0.10, 16, 16),
      fruitMaterial,
      position
    );

  });

  // =====================================
  // INTERACTIVE KITCHEN WALL SWITCH
  // =====================================

  const switchGroup = new THREE.Group();

  // Switch panel
  addMesh(
    switchGroup,
    new THREE.BoxGeometry(0.18, 0.28, 0.035),
    materials.plinth,
    [0, 0, 0]
  );

  // Switch button
  const switchMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x44cc66,
    emissiveIntensity: 0.5
  });

  const switchButton = addMesh(
    switchGroup,
    new THREE.BoxGeometry(0.09, 0.13, 0.045),
    switchMaterial,
    [0, 0, 0.04]
  );

  // Position switch on west wall
  switchGroup.position.set(-3.22, 1.35, 2.0);
  switchGroup.rotation.y = Math.PI / 2;

  makeInteractive(switchGroup, {
    label: 'Kitchen Main Light - ON',

    onClick: (object) => {

      kitchenLightOn = !kitchenLightOn;

      // Control main kitchen light
      kitchenMainLight.intensity = kitchenLightOn ? 65 : 0;

      // Change ceiling diffuser
      mainBulb.material.emissiveIntensity =
        kitchenLightOn ? 1 : 0;

      // Change switch indicator
      switchButton.material.emissive.set(
        kitchenLightOn ? 0x44cc66 : 0x333333
      );

      switchButton.position.z =
        kitchenLightOn ? 0.04 : 0.015;

      object.userData.label =
        `Kitchen Main Light - ${kitchenLightOn ? 'ON' : 'OFF'}`;

      console.log(
        `Kitchen Main Light: ${kitchenLightOn ? 'ON' : 'OFF'}`
      );
    }
  });

  group.add(switchGroup);

  // =====================================
  // KITCHEN ANIMATION UPDATE
  // =====================================

  group.userData.update = (time) => {

    if (!waterOn) return;

    droplets.forEach((droplet, index) => {

      const offset = index * 0.055;

      // Move each droplet downward repeatedly
      const progress = (time * 2 + offset) % 0.18;

      droplet.position.y = 1.12 - progress;

    });

  };

  return group;
}
