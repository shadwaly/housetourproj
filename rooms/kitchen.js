// rooms/kitchen.js
// Kitchen: island with stools & fruit bowl, back-wall cabinets, sink + faucet,
// stove, oven, extractor hood, fridge, pendant lights, main light + wall switch.
import * as THREE from 'three';
import { createRoomGroup, addMesh } from './roomBase.js';
import { getMaterials } from '../js/materials.js';
import { makeInteractive } from '../js/interaction.js';

// ---------------------------------------------------------------
// Helper: one cabinet door that opens/closes around its left hinge
// ---------------------------------------------------------------
function createCabinetDoor(m, { x, y, z, width, height, handleY, label }) {
  // Pivot group placed on the LEFT edge of the door, so rotation swings from the hinge
  const door = new THREE.Group();
  door.position.set(x - width / 2, y, z);

  // Wooden door panel (shifted right by half its width so the edge sits on the pivot)
  addMesh(door, new THREE.BoxGeometry(width, height, 0.035), m.wood, [width / 2, 0, 0]);

  // Gold handle near the free edge
  addMesh(door, new THREE.BoxGeometry(0.3, 0.035, 0.035), m.gold, [width - 0.25, handleY, 0.04]);

  // Click to open / close the door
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

// ---------------------------------------------------------------
// Main ceiling light (fixture + glowing bulb + real point light)
// Returns the pieces so the wall switch can control them
// ---------------------------------------------------------------
function buildMainLight(m) {
  const g = new THREE.Group();

  // Gold ceiling mount
  addMesh(g, new THREE.CylinderGeometry(0.28, 0.28, 0.08, 32), m.gold, [0, 2.92, -0.8]);

  // Glowing white diffuser under the mount
  const bulbMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: 0xffe2b5, emissiveIntensity: 1,
  });
  const bulb = addMesh(g, new THREE.CylinderGeometry(0.24, 0.24, 0.045, 32), bulbMaterial, [0, 2.86, -0.8]);

  // The actual light that illuminates the room
  const light = new THREE.PointLight(0xffe2b5, 65, 12, 2);
  light.position.set(0, 2.65, -0.8);
  g.add(light);

  return { group: g, light, bulb };
}

// ---------------------------------------------------------------
// Kitchen island: wooden base, marble top, gold strip, fruit bowl
// The group sits at the island centre, so parts use small local offsets
// ---------------------------------------------------------------
function buildIsland(m) {
  const g = new THREE.Group();
  g.position.set(0, 0, 0.7);

  // Wooden base
  addMesh(g, new THREE.BoxGeometry(2.2, 0.85, 1.1), m.wood, [0, 0.425, 0]);

  // Marble countertop
  addMesh(g, new THREE.BoxGeometry(2.35, 0.08, 1.25), m.ceramic, [0, 0.89, 0]);

  // Gold decorative strip on the front face
  addMesh(g, new THREE.BoxGeometry(2.2, 0.035, 0.025), m.gold, [0, 0.7, -0.555]);

  // Fruit bowl sitting on the countertop
  addMesh(g, new THREE.CylinderGeometry(0.28, 0.2, 0.1, 24), m.ceramic, [0.65, 0.99, 0]);

  // Three fruits inside the bowl (each has its own colour)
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

// ---------------------------------------------------------------
// Two bar stools in front of the island
// ---------------------------------------------------------------
function buildStools(m) {
  const g = new THREE.Group();
  g.position.set(0, 0, 1.85);

  // Offsets of the four legs relative to the seat centre
  const legOffsets = [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]];

  for (const x of [-0.65, 0.65]) {
    // Round wooden seat
    addMesh(g, new THREE.CylinderGeometry(0.23, 0.23, 0.08, 24), m.wood, [x, 0.68, 0]);

    // Four gold legs
    for (const [dx, dz] of legOffsets) {
      addMesh(g, new THREE.CylinderGeometry(0.025, 0.025, 0.64, 8), m.gold, [x + dx, 0.32, dz]);
    }
  }

  return g;
}

// ---------------------------------------------------------------
// Back-wall counter: lower cabinets + marble top + backsplash
// ---------------------------------------------------------------
function buildLowerCabinets(m) {
  const g = new THREE.Group();
  const w = 1.9, h = 0.85, d = 0.55;

  [-1.95, 1.95].forEach((x, i) => {
    // Cabinet body
    addMesh(g, new THREE.BoxGeometry(w, h, d), m.wood, [x, h / 2, -3.28]);

    // Interactive door on the front of the body
    g.add(createCabinetDoor(m, {
      x, y: h / 2, z: -2.9975, width: w - 0.08, height: h - 0.08, handleY: 0.255,
      label: `Lower Cabinet ${i + 1}`,
    }));
  });

  // Long marble countertop over the whole back wall
  addMesh(g, new THREE.BoxGeometry(6.0, 0.08, 0.72), m.ceramic, [0, 0.89, -3.28]);

  // Marble backsplash against the wall
  addMesh(g, new THREE.BoxGeometry(5.9, 0.55, 0.04), m.ceramic, [0, 1.25, -3.62]);

  return g;
}

// ---------------------------------------------------------------
// Upper wall cabinets (with interactive doors)
// ---------------------------------------------------------------
function buildUpperCabinets(m) {
  const g = new THREE.Group();

  [-1.95, 1.95].forEach((x, i) => {
    // Cabinet body
    addMesh(g, new THREE.BoxGeometry(1.85, 0.85, 0.4), m.wood, [x, 2.1, -3.45]);

    // Interactive door (handle at the bottom edge)
    g.add(createCabinetDoor(m, {
      x, y: 2.1, z: -3.2325, width: 1.77, height: 0.77, handleY: -0.25,
      label: `Upper Cabinet ${i + 1}`,
    }));
  });

  return g;
}

// ---------------------------------------------------------------
// Extractor hood (shafat) above the stove
// ---------------------------------------------------------------
function buildHood(m) {
  const g = new THREE.Group();

  // Vertical chimney going up to the ceiling
  addMesh(g, new THREE.BoxGeometry(0.45, 0.65, 0.22), m.mirror, [0, 2.25, -3.48]);

  // Main hood body
  addMesh(g, new THREE.BoxGeometry(1.25, 0.16, 0.55), m.mirror, [0, 1.85, -3.38]);

  // Dark ventilation panel under the hood
  addMesh(g, new THREE.BoxGeometry(1.05, 0.025, 0.38), m.plinth, [0, 1.755, -3.38]);

  // Gold decorative strip on the front
  addMesh(g, new THREE.BoxGeometry(1.15, 0.025, 0.025), m.gold, [0, 1.84, -3.095]);

  // Five small gold vents under the panel
  for (let i = 0; i < 5; i++) {
    addMesh(g, new THREE.BoxGeometry(0.12, 0.008, 0.015), m.gold, [-0.3 + i * 0.15, 1.74, -3.38]);
  }

  return g;
}

// ---------------------------------------------------------------
// Sink basin and its rim (4 sides)
// ---------------------------------------------------------------
function buildSink(m) {
  const g = new THREE.Group();

  // Basin surface
  addMesh(g, new THREE.BoxGeometry(0.9, 0.025, 0.48), m.plinth, [-1.95, 0.945, -3.28]);

  // Left and right rim pieces
  for (const x of [-2.425, -1.475]) {
    addMesh(g, new THREE.BoxGeometry(0.05, 0.035, 0.52), m.ceramic, [x, 0.96, -3.28]);
  }

  // Front and back rim pieces
  for (const z of [-3.02, -3.54]) {
    addMesh(g, new THREE.BoxGeometry(0.9, 0.035, 0.04), m.ceramic, [-1.95, 0.96, z]);
  }

  return g;
}

// ---------------------------------------------------------------
// Interactive gold faucet: click to turn the water on / off
// Returns the group and an update(time) function for the droplets
// ---------------------------------------------------------------
function buildFaucet(m) {
  const g = new THREE.Group();

  // Round base on the counter
  addMesh(g, new THREE.CylinderGeometry(0.055, 0.055, 0.025, 24), m.gold, [-1.95, 0.97, -3.55]);

  // Vertical stem
  addMesh(g, new THREE.CylinderGeometry(0.025, 0.025, 0.28, 16), m.gold, [-1.95, 1.12, -3.55]);

  // Horizontal spout (cylinder rotated to lie flat)
  const spout = addMesh(g, new THREE.CylinderGeometry(0.018, 0.018, 0.22, 16), m.gold, [-1.95, 1.25, -3.44]);
  spout.rotation.x = Math.PI / 2;

  // Downward outlet where the water comes out
  addMesh(g, new THREE.CylinderGeometry(0.018, 0.018, 0.1, 16), m.gold, [-1.95, 1.2, -3.335]);

  // Shared transparent blue material for the stream and droplets
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x62c9ff, transparent: true, opacity: 0.75, roughness: 0.1, metalness: 0,
  });

  // Water stream (hidden until the faucet is clicked)
  const stream = addMesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.18, 12), waterMat, [-1.95, 1.055, -3.335]);
  stream.visible = false;

  // Three small droplets that fall when the water is on
  const droplets = [];
  for (let i = 0; i < 3; i++) {
    const drop = addMesh(g, new THREE.SphereGeometry(0.014, 12, 12), waterMat, [-1.95, 1.12 - i * 0.055, -3.335]);
    drop.visible = false;
    droplets.push(drop);
  }

  // Click toggles water visibility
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

  // Animation: droplets move down repeatedly (only while the water is on)
  const update = (time) => {
    if (!waterOn) return;
    droplets.forEach((drop, i) => {
      const progress = (time * 2 + i * 0.055) % 0.18;
      drop.position.y = 1.12 - progress;
    });
  };

  return { group: g, update };
}

// ---------------------------------------------------------------
// Built-in oven: frame, interactive glass door, control knobs
// ---------------------------------------------------------------
function buildOven(m) {
  const g = new THREE.Group();

  // Dark outer frame
  addMesh(g, new THREE.BoxGeometry(0.9, 0.58, 0.06), m.plinth, [0, 0.43, -2.94]);

  // Door group with its pivot on the BOTTOM edge (so it folds down)
  const door = new THREE.Group();
  door.position.set(0, 0.23, -2.9);

  // Glass window
  addMesh(door, new THREE.BoxGeometry(0.68, 0.34, 0.025), m.mirror, [0, 0.17, 0.015]);

  // Gold handle at the top of the door
  addMesh(door, new THREE.BoxGeometry(0.55, 0.035, 0.04), m.gold, [0, 0.35, 0.045]);

  // Click to open / close the oven door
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

  // Three gold control knobs above the door
  for (const x of [-0.28, 0, 0.28]) {
    const knob = addMesh(g, new THREE.CylinderGeometry(0.035, 0.035, 0.035, 20), m.gold, [x, 0.72, -2.88]);
    knob.rotation.x = Math.PI / 2;
  }

  return g;
}

// ---------------------------------------------------------------
// Stove cooktop: black glass surface + four burners
// ---------------------------------------------------------------
function buildStove(m) {
  const g = new THREE.Group();

  // Black glass surface
  addMesh(g, new THREE.BoxGeometry(1.0, 0.025, 0.58), m.plinth, [0, 0.95, -3.28]);

  // [x, z] position of each burner
  const burners = [[-0.25, -3.13], [0.25, -3.13], [-0.25, -3.43], [0.25, -3.43]];

  for (const [x, z] of burners) {
    // Gold ring
    addMesh(g, new THREE.TorusGeometry(0.085, 0.012, 8, 24), m.gold, [x, 0.972, z]);

    // Dark centre disc
    addMesh(g, new THREE.CylinderGeometry(0.045, 0.045, 0.015, 20), m.dark || m.plinth, [x, 0.968, z]);
  }

  return g;
}

// ---------------------------------------------------------------
// Refrigerator: group placed at the fridge position, local offsets inside
// ---------------------------------------------------------------
function buildFridge(m) {
  const g = new THREE.Group();
  g.position.set(2.65, 0, 2.65);

  // Main body
  addMesh(g, new THREE.BoxGeometry(0.95, 2.0, 0.85), m.ceramic, [0, 1.0, 0]);

  // Freezer door (top) and fridge door (bottom)
  addMesh(g, new THREE.BoxGeometry(0.91, 0.55, 0.035), m.ceramic, [0, 1.7, -0.43]);
  addMesh(g, new THREE.BoxGeometry(0.91, 1.35, 0.035), m.ceramic, [0, 0.775, -0.43]);

  // Gold handles (short for freezer, long for fridge)
  addMesh(g, new THREE.BoxGeometry(0.035, 0.35, 0.045), m.gold, [0.37, 1.7, -0.47]);
  addMesh(g, new THREE.BoxGeometry(0.035, 0.65, 0.045), m.gold, [0.37, 0.8, -0.47]);

  return g;
}

// ---------------------------------------------------------------
// Two interactive pendant lights above the island
// FIX: each lamp is moved to its own x, so they no longer overlap
// ---------------------------------------------------------------
function buildPendants(m) {
  const result = new THREE.Group();

  [-0.65, 0.65].forEach((x, i) => {
    // Lamp group: positioned once, parts inside use local coordinates
    const lamp = new THREE.Group();
    lamp.position.set(x, 0, 0.7);

    // Ceiling mount
    addMesh(lamp, new THREE.CylinderGeometry(0.09, 0.09, 0.04, 16), m.gold, [0, 2.96, 0]);

    // Hanging cable
    addMesh(lamp, new THREE.CylinderGeometry(0.012, 0.012, 0.75, 8), m.plinth, [0, 2.55, 0]);

    // Gold lampshade
    addMesh(lamp, new THREE.CylinderGeometry(0.08, 0.23, 0.25, 24), m.gold, [0, 2.0, 0]);

    // Glowing bulb
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xffdca8, emissive: 0xffb45c, emissiveIntensity: 0.8,
    });
    const bulb = addMesh(lamp, new THREE.SphereGeometry(0.07, 16, 16), bulbMat, [0, 1.85, 0]);

    // Real light source inside the shade
    const light = new THREE.PointLight(0xffdca8, 2.5, 5, 2);
    light.position.set(0, 1.85, 0);
    lamp.add(light);

    // Click toggles this lamp on / off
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

// ---------------------------------------------------------------
// Wall switch (west wall) that controls the main ceiling light
// ---------------------------------------------------------------
function buildSwitch(m, mainLight) {
  const sw = new THREE.Group();
  sw.position.set(-3.22, 1.35, 2.0);
  sw.rotation.y = Math.PI / 2;

  // Switch plate
  addMesh(sw, new THREE.BoxGeometry(0.18, 0.28, 0.035), m.plinth, [0, 0, 0]);

  // Switch button (green glow when ON)
  const buttonMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: 0x44cc66, emissiveIntensity: 0.5,
  });
  const button = addMesh(sw, new THREE.BoxGeometry(0.09, 0.13, 0.045), buttonMat, [0, 0, 0.04]);

  // Click toggles the main light, the diffuser glow, and the button look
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

// ===============================================================
// MAIN FUNCTION: builds the kitchen by combining all the pieces
// ===============================================================
export function createKitchen(room) {
  // Room group + shared materials
  const group = createRoomGroup(room, 'Kitchen');
  const m = getMaterials();

  // Main light is created first because the wall switch needs it
  const mainLight = buildMainLight(m);

  // Faucet is created first because its animation is needed below
  const faucet = buildFaucet(m);

  // Add every piece of the kitchen to the room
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
    buildFridge(m),
    buildPendants(m),
    buildSwitch(m, mainLight),
  );

  // Per-frame animation hook (water droplets)
  group.userData.update = (time) => faucet.update(time);

  return group;
}