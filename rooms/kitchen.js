
import * as THREE from 'three';
import { createRoomGroup, addMesh } from './roomBase.js';
import { getMaterials } from '../js/materials.js';
import { makeInteractive } from '../js/interaction.js';

// =====================================================
// CABINET DOOR
// =====================================================

function createCabinetDoor(m, { x, y, z, width, height, handleY, label }) {
  const door = new THREE.Group();
  door.position.set(x - width / 2, y, z);

  addMesh(door, new THREE.BoxGeometry(width, height, 0.035), m.wood, [width / 2, 0, 0]);
  addMesh(door, new THREE.BoxGeometry(0.3, 0.035, 0.035), m.gold, [width - 0.25, handleY, 0.04]);

  let isOpen = false;

  makeInteractive(door, {
    label: `${label} - CLOSED`,
    onClick: (object) => {
      isOpen = !isOpen;
      door.rotation.y = isOpen ? -Math.PI / 2 : 0;
      object.userData.label = `${label} - ${isOpen ? 'OPEN' : 'CLOSED'}`;
    },
  });

  return door;
}

// =====================================================
// MAIN CEILING LIGHT
// =====================================================

function buildMainLight(m) {
  const g = new THREE.Group();

  addMesh(g, new THREE.CylinderGeometry(0.28, 0.28, 0.08, 32), m.gold, [0, 2.92, -0.8]);

  const bulbMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffe2b5,
    emissiveIntensity: 1,
  });

  const bulb = addMesh(g, new THREE.CylinderGeometry(0.24, 0.24, 0.045, 32), bulbMaterial, [0, 2.86, -0.8]);

  const light = new THREE.PointLight(0xffe2b5, 65, 12, 2);
  light.position.set(0, 2.65, -0.8);
  g.add(light);

  return { group: g, light, bulb };
}

// =====================================================
// KITCHEN ISLAND
// =====================================================

function buildIsland(m) {
  const g = new THREE.Group();
  g.position.set(0, 0, 0.7);

  addMesh(g, new THREE.BoxGeometry(2.2, 0.85, 1.1), m.wood, [0, 0.425, 0]);
  addMesh(g, new THREE.BoxGeometry(2.35, 0.08, 1.25), m.ceramic, [0, 0.89, 0]);
  addMesh(g, new THREE.BoxGeometry(2.2, 0.035, 0.025), m.gold, [0, 0.7, -0.555]);

  addMesh(g, new THREE.CylinderGeometry(0.28, 0.2, 0.1, 24), m.ceramic, [0.65, 0.99, 0]);

  const fruits = [
    { color: 0xc0392b, pos: [0.53, 1.12, 0] },
    { color: 0xf39c12, pos: [0.72, 1.12, 0] },
    { color: 0xe74c3c, pos: [0.65, 1.16, 0.12] },
  ];

  for (const { color, pos } of fruits) {
    const fruitMat = new THREE.MeshStandardMaterial({ color, roughness: 0.4 });
    addMesh(g, new THREE.SphereGeometry(0.1, 16, 16), fruitMat, pos);
  }

  return g;
}

// =====================================================
// STOOLS
// =====================================================

function buildStools(m) {
  const g = new THREE.Group();
  g.position.set(0, 0, 1.85);

  const legOffsets = [
    [-0.14, -0.14],
    [0.14, -0.14],
    [-0.14, 0.14],
    [0.14, 0.14],
  ];

  for (const x of [-0.65, 0.65]) {
    addMesh(g, new THREE.CylinderGeometry(0.23, 0.23, 0.08, 24), m.wood, [x, 0.68, 0]);

    for (const [dx, dz] of legOffsets) {
      addMesh(g, new THREE.CylinderGeometry(0.025, 0.025, 0.64, 8), m.gold, [x + dx, 0.32, dz]);
    }
  }

  return g;
}

// =====================================================
// LOWER CABINETS
// =====================================================

function buildLowerCabinets(m) {
  const g = new THREE.Group();

  const w = 1.9;
  const h = 0.85;
  const d = 0.55;

  [-1.95, 1.95].forEach((x, i) => {
    addMesh(g, new THREE.BoxGeometry(w, h, d), m.wood, [x, h / 2, -3.28]);

    g.add(createCabinetDoor(m, {
      x,
      y: h / 2,
      z: -2.9975,
      width: w - 0.08,
      height: h - 0.08,
      handleY: 0.255,
      label: `Lower Cabinet ${i + 1}`,
    }));
  });

  addMesh(g, new THREE.BoxGeometry(6.0, 0.08, 0.72), m.ceramic, [0, 0.89, -3.28]);
  addMesh(g, new THREE.BoxGeometry(5.9, 0.55, 0.04), m.ceramic, [0, 1.25, -3.62]);

  return g;
}

// =====================================================
// UPPER CABINETS
// =====================================================

function buildUpperCabinets(m) {
  const g = new THREE.Group();

  [-1.95, 1.95].forEach((x, i) => {
    addMesh(g, new THREE.BoxGeometry(1.85, 0.85, 0.4), m.wood, [x, 2.1, -3.45]);

    g.add(createCabinetDoor(m, {
      x,
      y: 2.1,
      z: -3.2325,
      width: 1.77,
      height: 0.77,
      handleY: -0.25,
      label: `Upper Cabinet ${i + 1}`,
    }));
  });

  return g;
}

// =====================================================
// EXTRACTOR HOOD
// =====================================================

function buildHood(m) {
  const g = new THREE.Group();

  addMesh(g, new THREE.BoxGeometry(0.45, 0.65, 0.22), m.mirror, [0, 2.25, -3.48]);
  addMesh(g, new THREE.BoxGeometry(1.25, 0.16, 0.55), m.mirror, [0, 1.85, -3.38]);
  addMesh(g, new THREE.BoxGeometry(1.05, 0.025, 0.38), m.plinth, [0, 1.755, -3.38]);
  addMesh(g, new THREE.BoxGeometry(1.15, 0.025, 0.025), m.gold, [0, 1.84, -3.095]);

  for (let i = 0; i < 5; i++) {
    addMesh(g, new THREE.BoxGeometry(0.12, 0.008, 0.015), m.gold, [-0.3 + i * 0.15, 1.74, -3.38]);
  }

  return g;
}

// =====================================================
// SINK
// =====================================================

function buildSink(m) {
  const g = new THREE.Group();

  addMesh(g, new THREE.BoxGeometry(0.9, 0.025, 0.48), m.plinth, [-1.95, 0.945, -3.28]);

  for (const x of [-2.425, -1.475]) {
    addMesh(g, new THREE.BoxGeometry(0.05, 0.035, 0.52), m.ceramic, [x, 0.96, -3.28]);
  }

  for (const z of [-3.02, -3.54]) {
    addMesh(g, new THREE.BoxGeometry(0.9, 0.035, 0.04), m.ceramic, [-1.95, 0.96, z]);
  }

  return g;
}

// =====================================================
// FAUCET
// =====================================================

function buildFaucet(m) {
  const g = new THREE.Group();

  addMesh(g, new THREE.CylinderGeometry(0.055, 0.055, 0.025, 24), m.gold, [-1.95, 0.97, -3.55]);
  addMesh(g, new THREE.CylinderGeometry(0.025, 0.025, 0.28, 16), m.gold, [-1.95, 1.12, -3.55]);

  const spout = addMesh(g, new THREE.CylinderGeometry(0.018, 0.018, 0.22, 16), m.gold, [-1.95, 1.25, -3.44]);
  spout.rotation.x = Math.PI / 2;

  addMesh(g, new THREE.CylinderGeometry(0.018, 0.018, 0.1, 16), m.gold, [-1.95, 1.2, -3.335]);

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x62c9ff,
    transparent: true,
    opacity: 0.75,
    roughness: 0.1,
    metalness: 0,
  });

  const stream = addMesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.18, 12), waterMat, [-1.95, 1.055, -3.335]);
  stream.visible = false;

  const droplets = [];

  for (let i = 0; i < 3; i++) {
    const drop = addMesh(g, new THREE.SphereGeometry(0.014, 12, 12), waterMat, [-1.95, 1.12 - i * 0.055, -3.335]);
    drop.visible = false;
    droplets.push(drop);
  }

  let waterOn = false;

  makeInteractive(g, {
    label: 'Faucet - OFF',
    onClick: (object) => {
      waterOn = !waterOn;
      stream.visible = waterOn;
      droplets.forEach((d) => { d.visible = waterOn; });
      object.userData.label = `Faucet - ${waterOn ? 'WATER ON' : 'WATER OFF'}`;
    },
  });

  const update = (time) => {
    if (!waterOn) return;

    droplets.forEach((drop, i) => {
      const progress = (time * 2 + i * 0.055) % 0.18;
      drop.position.y = 1.12 - progress;
    });
  };

  return { group: g, update };
}

// =====================================================
// OVEN
// =====================================================

function buildOven(m) {
  const g = new THREE.Group();

  addMesh(g, new THREE.BoxGeometry(0.9, 0.58, 0.06), m.plinth, [0, 0.43, -2.94]);

  const door = new THREE.Group();
  door.position.set(0, 0.23, -2.9);

  addMesh(door, new THREE.BoxGeometry(0.68, 0.34, 0.025), m.mirror, [0, 0.17, 0.015]);
  addMesh(door, new THREE.BoxGeometry(0.55, 0.035, 0.04), m.gold, [0, 0.35, 0.045]);

  let ovenOpen = false;

  makeInteractive(door, {
    label: 'Oven - CLOSED',
    onClick: (object) => {
      ovenOpen = !ovenOpen;
      door.rotation.x = ovenOpen ? Math.PI / 2 : 0;
      object.userData.label = `Oven - ${ovenOpen ? 'OPEN' : 'CLOSED'}`;
    },
  });

  g.add(door);

  for (const x of [-0.28, 0, 0.28]) {
    const knob = addMesh(g, new THREE.CylinderGeometry(0.035, 0.035, 0.035, 20), m.gold, [x, 0.72, -2.88]);
    knob.rotation.x = Math.PI / 2;
  }

  return g;
}

// =====================================================
// STOVE
// =====================================================

function buildStove(m) {
  const g = new THREE.Group();

  addMesh(g, new THREE.BoxGeometry(1.0, 0.025, 0.58), m.plinth, [0, 0.95, -3.28]);

  const burners = [
    [-0.25, -3.13],
    [0.25, -3.13],
    [-0.25, -3.43],
    [0.25, -3.43],
  ];

  for (const [x, z] of burners) {
    addMesh(g, new THREE.TorusGeometry(0.085, 0.012, 8, 24), m.gold, [x, 0.972, z]);
    addMesh(g, new THREE.CylinderGeometry(0.045, 0.045, 0.015, 20), m.dark || m.plinth, [x, 0.968, z]);
  }

  return g;
}

// =====================================================
// INTERACTIVE COFFEE MACHINE
// =====================================================

function buildCoffeeMachine(m) {
  const g = new THREE.Group();

  g.position.set(1.35, 0, -3.39);

  // Main body
  addMesh(g, new THREE.BoxGeometry(0.72, 0.70, 0.42), m.plinth, [0, 1.30, 0]);

  // Silver front
  addMesh(g, new THREE.BoxGeometry(0.59, 0.39, 0.025), m.mirror, [0, 1.34, 0.221]);
  addMesh(g, new THREE.BoxGeometry(0.58, 0.018, 0.012), m.gold, [0, 1.105, 0.24]);

  // Bean container
  const beanContainer = new THREE.Group();

  addMesh(beanContainer, new THREE.CylinderGeometry(0.15, 0.17, 0.17, 24), m.ceramic, [0, 0, 0]);

  const beanMaterial = new THREE.MeshStandardMaterial({ color: 0x4b2818 });

  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2;

    const bean = addMesh(
      beanContainer,
      new THREE.SphereGeometry(0.025, 10, 8),
      beanMaterial,
      [Math.cos(angle) * 0.08, (i % 3) * 0.025 - 0.02, Math.sin(angle) * 0.08]
    );

    bean.scale.set(1.3, 0.65, 0.8);
  }

  addMesh(beanContainer, new THREE.CylinderGeometry(0.17, 0.17, 0.025, 24), m.gold, [0, 0.095, 0]);

  beanContainer.position.set(0, 1.68, -0.02);
  g.add(beanContainer);

  // Water tank
  const tankMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x7ec8e8,
    transparent: true,
    opacity: 0.65,
    roughness: 0.1,
  });

  addMesh(g, new THREE.BoxGeometry(0.11, 0.47, 0.32), tankMaterial, [0.38, 1.35, -0.015]);

  const tankWater = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.27, 0.27),
    new THREE.MeshStandardMaterial({
      color: 0x38a9db,
      transparent: true,
      opacity: 0.5,
    })
  );

  tankWater.position.set(0.38, 1.25, -0.015);
  g.add(tankWater);

  addMesh(g, new THREE.BoxGeometry(0.13, 0.035, 0.34), m.plinth, [0.38, 1.60, -0.015]);

  // Display
  const displayMaterial = new THREE.MeshStandardMaterial({
    color: 0x111827,
    emissive: 0x142d38,
    emissiveIntensity: 0.6,
  });

  addMesh(g, new THREE.BoxGeometry(0.30, 0.13, 0.025), displayMaterial, [0, 1.51, 0.24]);

  const displayLightMaterial = new THREE.MeshStandardMaterial({
    color: 0x65e6b4,
    emissive: 0x27d99a,
    emissiveIntensity: 1.5,
  });

  addMesh(g, new THREE.CircleGeometry(0.025, 16), displayLightMaterial, [-0.10, 1.51, 0.256]);

  // Drink options
  const drinks = [
    { name: 'Espresso', coffee: 0x3b180b, amount: 0.35, foam: 0, duration: 3 },
    { name: 'Cappuccino', coffee: 0x6b351b, amount: 0.65, foam: 0.035, duration: 5 },
    { name: 'Latte', coffee: 0x98613c, amount: 0.85, foam: 0.025, duration: 7 },
  ];

  let selectedDrink = 0;
  let isBrewing = false;
  let isReady = false;
  let isDrinking = false;
  let brewStartTime = null;
  let brewProgress = 0;

  // Selection buttons
  const selectionButtons = [];

  drinks.forEach((drink, i) => {
    const buttonGroup = new THREE.Group();

    const buttonMaterial = new THREE.MeshStandardMaterial({
      color: i === 0 ? 0x33cc77 : 0xc9a24b,
      metalness: 0.5,
      roughness: 0.3,
    });

    const button = addMesh(
      buttonGroup,
      new THREE.CylinderGeometry(0.035, 0.035, 0.025, 20),
      buttonMaterial,
      [0, 0, 0]
    );

    button.rotation.x = Math.PI / 2;
    buttonGroup.position.set(-0.18 + i * 0.18, 1.17, 0.255);

    makeInteractive(buttonGroup, {
      label: `${drink.name} - SELECT`,

      onClick: () => {
        if (isBrewing || isReady || isDrinking) return;

        selectedDrink = i;

        selectionButtons.forEach((item, index) => {
          item.material.color.set(index === i ? 0x33cc77 : 0xc9a24b);
        });

        g.userData.label = `${drink.name} SELECTED - CLICK MACHINE TO BREW`;
      },
    });

    g.add(buttonGroup);
    selectionButtons.push(button);
  });

  // Coffee outlet
  addMesh(g, new THREE.BoxGeometry(0.13, 0.10, 0.08), m.plinth, [0, 1.08, 0.29]);
  addMesh(g, new THREE.CylinderGeometry(0.025, 0.018, 0.10, 16), m.gold, [0, 1.005, 0.32]);

  // Drip tray
  addMesh(g, new THREE.BoxGeometry(0.48, 0.045, 0.22), m.mirror, [0, 0.97, 0.36]);

  for (let i = 0; i < 5; i++) {
    addMesh(g, new THREE.BoxGeometry(0.012, 0.006, 0.14), m.plinth, [-0.16 + i * 0.08, 0.996, 0.36]);
  }

  // ---------------------------------------------------
  // CUP GROUP
  // All cup parts move together during the drinking animation.
  // ---------------------------------------------------

  const cupGroup = new THREE.Group();
  const cupZ = 0.49;

  const cupMaterial = new THREE.MeshStandardMaterial({
    color: 0xf4eee4,
    roughness: 0.25,
  });

  addMesh(
    cupGroup,
    new THREE.CylinderGeometry(0.105, 0.085, 0.20, 32, 1, true),
    cupMaterial,
    [0, 1.075, 0]
  );

  addMesh(
    cupGroup,
    new THREE.CylinderGeometry(0.085, 0.085, 0.025, 24),
    cupMaterial,
    [0, 0.975, 0]
  );

  const handle = addMesh(
    cupGroup,
    new THREE.TorusGeometry(0.065, 0.012, 8, 20),
    cupMaterial,
    [0.115, 1.08, 0]
  );

  handle.rotation.y = Math.PI / 2;

  // Coffee
  const coffeeMaterial = new THREE.MeshStandardMaterial({
    color: 0x3b180b,
    roughness: 0.3,
  });

  const coffee = addMesh(
    cupGroup,
    new THREE.CylinderGeometry(0.078, 0.078, 0.13, 24),
    coffeeMaterial,
    [0, 0.995, 0]
  );

  coffee.scale.y = 0.01;

  // Milk
  const milkMaterial = new THREE.MeshStandardMaterial({
    color: 0xf5e5c8,
    roughness: 0.4,
  });

  const milk = addMesh(
    cupGroup,
    new THREE.CylinderGeometry(0.078, 0.078, 0.025, 24),
    milkMaterial,
    [0, 1.05, 0]
  );

  milk.visible = false;

  // Foam
  const foamMaterial = new THREE.MeshStandardMaterial({
    color: 0xfff3dc,
    roughness: 0.65,
  });

  const foam = addMesh(
    cupGroup,
    new THREE.SphereGeometry(0.078, 24, 16),
    foamMaterial,
    [0, 1.14, 0]
  );

  foam.scale.y = 0.01;

  // Position the entire cup on the drip tray.
  cupGroup.position.set(0, 0, cupZ);
  g.add(cupGroup);

  // Steam particles
  const steamMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.35,
  });

  const steamParticles = [];

  for (let i = 0; i < 3; i++) {
    const steam = addMesh(
      g,
      new THREE.SphereGeometry(0.025, 12, 12),
      steamMaterial,
      [0, 1.22, cupZ]
    );

    steam.visible = false;
    steamParticles.push(steam);
  }

  // Coffee stream
  const coffeeStream = addMesh(
    g,
    new THREE.CylinderGeometry(0.014, 0.018, 0.20, 12),
    coffeeMaterial,
    [0, 0.90, 0.32]
  );

  coffeeStream.visible = false;

  // Coffee drops
  const drops = [];

  for (let i = 0; i < 3; i++) {
    const drop = addMesh(
      g,
      new THREE.SphereGeometry(0.014, 12, 12),
      coffeeMaterial,
      [0, 0.95, 0.32]
    );

    drop.visible = false;
    drops.push(drop);
  }

  // Status light
  const statusMaterial = new THREE.MeshStandardMaterial({
    color: 0x33cc66,
    emissive: 0x22cc55,
    emissiveIntensity: 1,
  });

  addMesh(g, new THREE.SphereGeometry(0.025, 16, 16), statusMaterial, [0.24, 1.51, 0.255]);

  // Reset cup contents
  function resetCup() {
    coffee.scale.y = 0.01;
    coffee.position.y = 0.995;
    coffee.material.color.set(drinks[selectedDrink].coffee);

    milk.visible = false;
    milk.position.y = 1.05;

    foam.visible = false;
    foam.scale.y = 0.01;

    steamParticles.forEach((steam) => {
      steam.visible = false;
      steam.material.opacity = 0.35;
      steam.scale.setScalar(1);
    });
  }

  // ---------------------------------------------------
  // CUP INTERACTION
  // ---------------------------------------------------

  makeInteractive(cupGroup, {
    label: 'Coffee Cup - NOT READY',

    onClick: () => {
      if (!isReady || isBrewing || isDrinking) return;

      isDrinking = true;

      g.userData.label = 'DRINKING COFFEE...';

      window.dispatchEvent(
        new CustomEvent('coffee:drink', {
          detail: {
            cup: cupGroup,

            // Called after the drinking animation finishes.
            onComplete: () => {
              isDrinking = false;
              isReady = false;

              resetCup();

              g.userData.label = 'COFFEE FINISHED - SELECT A DRINK';

              cupGroup.userData.label = 'Coffee Cup - EMPTY';

              statusMaterial.color.set(0x33cc66);
              statusMaterial.emissive.set(0x22cc55);
            },

            // Called if drinking cannot start, for example outside first-person mode.
            onCancel: () => {
              isDrinking = false;

              g.userData.label = `${drinks[selectedDrink].name} READY - CLICK THE CUP IN FIRST-PERSON MODE`;

              cupGroup.userData.label = 'Coffee Cup - READY TO DRINK';
            },
          },
        })
      );
    },
  });

  // ---------------------------------------------------
  // MACHINE INTERACTION
  // ---------------------------------------------------

  makeInteractive(g, {
    label: 'Coffee Machine - ESPRESSO SELECTED',

    onClick: (object) => {
      if (isBrewing || isReady || isDrinking) return;

      isBrewing = true;
      brewStartTime = null;
      brewProgress = 0;

      resetCup();

      coffeeStream.visible = true;
      drops.forEach((drop) => {
        drop.visible = true;
      });

      statusMaterial.color.set(0xffaa22);
      statusMaterial.emissive.set(0xff8800);

      cupGroup.userData.label = 'Coffee Cup - BREWING';

      object.userData.label = `BREWING ${drinks[selectedDrink].name.toUpperCase()}...`;
    },
  });

  // ---------------------------------------------------
  // ANIMATION
  // ---------------------------------------------------

  const update = (time) => {
    if (!isBrewing) return;

    if (brewStartTime === null) {
      brewStartTime = time;
    }

    const drink = drinks[selectedDrink];

    brewProgress = Math.min((time - brewStartTime) / drink.duration, 1);

    // Fill coffee
    const fillAmount = Math.max(0.01, brewProgress * drink.amount);

    coffee.scale.y = fillAmount;
    coffee.position.y = 0.995 + 0.065 * fillAmount;

    // Milk
    if (selectedDrink !== 0 && brewProgress > 0.35) {
      milk.visible = true;
      milk.position.y = 1.00 + brewProgress * 0.035;
    }

    // Foam
    if (drink.foam > 0 && brewProgress > 0.75) {
      foam.visible = true;
      foam.scale.y = Math.max(0.01, ((brewProgress - 0.75) / 0.25) * 0.4);
    }

    // Coffee drops
    drops.forEach((drop, i) => {
      const progress = (time * 2 + i * 0.12) % 0.20;
      drop.position.y = 0.98 - progress;
    });

    // Steam animation
    steamParticles.forEach((steam, i) => {
      steam.visible = true;

      const progress = (time * 0.55 + i * 0.33) % 1;

      steam.position.y = 1.19 + progress * 0.35;
      steam.position.x = Math.sin(time * 2 + i) * 0.035;
      steam.material.opacity = 0.35 * (1 - progress);
      steam.scale.setScalar(0.7 + progress * 0.7);
    });

    // Brewing finished
    if (brewProgress >= 1) {
      isBrewing = false;
      isReady = true;

      coffeeStream.visible = false;

      drops.forEach((drop) => {
        drop.visible = false;
      });

      statusMaterial.color.set(0x33cc66);
      statusMaterial.emissive.set(0x22cc55);

      g.userData.label = `${drink.name} READY - CLICK THE CUP TO DRINK`;

      cupGroup.userData.label = 'Coffee Cup - READY TO DRINK';
    }
  };

  return { group: g, update };
}

// =====================================================
// REFRIGERATOR
// =====================================================

function buildFridge(m) {
  const g = new THREE.Group();
  g.position.set(2.65, 0, 2.65);

  addMesh(g, new THREE.BoxGeometry(0.95, 2.0, 0.85), m.ceramic, [0, 1.0, 0]);

  addMesh(g, new THREE.BoxGeometry(0.91, 0.55, 0.035), m.ceramic, [0, 1.7, -0.43]);
  addMesh(g, new THREE.BoxGeometry(0.91, 1.35, 0.035), m.ceramic, [0, 0.775, -0.43]);

  addMesh(g, new THREE.BoxGeometry(0.035, 0.35, 0.045), m.gold, [0.37, 1.7, -0.47]);
  addMesh(g, new THREE.BoxGeometry(0.035, 0.65, 0.045), m.gold, [0.37, 0.8, -0.47]);

  return g;
}

// =====================================================
// PENDANT LIGHTS
// =====================================================

function buildPendants(m) {
  const result = new THREE.Group();

  [-0.65, 0.65].forEach((x, i) => {
    const lamp = new THREE.Group();
    lamp.position.set(x, 0, 0.7);

    addMesh(lamp, new THREE.CylinderGeometry(0.09, 0.09, 0.04, 16), m.gold, [0, 2.96, 0]);
    addMesh(lamp, new THREE.CylinderGeometry(0.012, 0.012, 0.75, 8), m.plinth, [0, 2.55, 0]);
    addMesh(lamp, new THREE.CylinderGeometry(0.08, 0.23, 0.25, 24), m.gold, [0, 2.0, 0]);

    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xffdca8,
      emissive: 0xffb45c,
      emissiveIntensity: 0.8,
    });

    const bulb = addMesh(lamp, new THREE.SphereGeometry(0.07, 16, 16), bulbMat, [0, 1.85, 0]);

    const light = new THREE.PointLight(0xffdca8, 2.5, 5, 2);
    light.position.set(0, 1.85, 0);
    lamp.add(light);

    let isOn = true;

    makeInteractive(lamp, {
      label: `Pendant Light ${i + 1} - ON`,
      onClick: (object) => {
        isOn = !isOn;
        light.intensity = isOn ? 2.5 : 0;
        bulb.material.emissiveIntensity = isOn ? 0.8 : 0;
        object.userData.label = `Pendant Light ${i + 1} - ${isOn ? 'ON' : 'OFF'}`;
      },
    });

    result.add(lamp);
  });

  return result;
}

// =====================================================
// WALL SWITCH
// =====================================================

function buildSwitch(m, mainLight) {
  const sw = new THREE.Group();
  sw.position.set(-3.22, 1.35, 2.0);
  sw.rotation.y = Math.PI / 2;

  addMesh(sw, new THREE.BoxGeometry(0.18, 0.28, 0.035), m.plinth, [0, 0, 0]);

  const buttonMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x44cc66,
    emissiveIntensity: 0.5,
  });

  const button = addMesh(sw, new THREE.BoxGeometry(0.09, 0.13, 0.045), buttonMat, [0, 0, 0.04]);

  let lightOn = true;

  makeInteractive(sw, {
    label: 'Kitchen Main Light - ON',
    onClick: (object) => {
      lightOn = !lightOn;
      mainLight.light.intensity = lightOn ? 65 : 0;
      mainLight.bulb.material.emissiveIntensity = lightOn ? 1 : 0;
      button.material.emissive.set(lightOn ? 0x44cc66 : 0x333333);
      button.position.z = lightOn ? 0.04 : 0.015;
      object.userData.label = `Kitchen Main Light - ${lightOn ? 'ON' : 'OFF'}`;
    },
  });

  return sw;
}

// =====================================================
// MAIN KITCHEN FUNCTION
// =====================================================

export function createKitchen(room) {
  const group = createRoomGroup(room, 'Kitchen');
  const m = getMaterials();

  const mainLight = buildMainLight(m);
  const faucet = buildFaucet(m);
  const coffeeMachine = buildCoffeeMachine(m);

  group.add(
    mainLight.group,
    buildIsland(m),
    buildStools(m),
    buildLowerCabinets(m),
    buildUpperCabinets(m),
    buildHood(m),
    buildSink(m),
    faucet.group,
    buildOven(m),
    buildStove(m),
    coffeeMachine.group,
    buildFridge(m),
    buildPendants(m),
    buildSwitch(m, mainLight),
  );

  // Update animations every frame
  group.userData.update = (time) => {
    faucet.update(time);
    coffeeMachine.update(time);
  };

  return group;
}