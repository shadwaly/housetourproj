// rooms/bedroom.js
// Bedroom: double bed with pillows & duvet, 2 nightstands with clickable lamps,
// wardrobe, desk/vanity with chair & mirror, area rug & room light switch.
// Room local coords: x -3.3..3.3, z -2.2125..2.2125, door on the EAST side (z ~ -0.01).
import * as THREE from 'three';
import { createRoomGroup, addMesh, addRoomLight, toggleLight } from './roomBase.js';
import { getMaterials, COLORS } from '../js/materials.js';
import { makeInteractive } from '../js/interaction.js';

function createBedroomMaterials() {
  return {
    darkWood: new THREE.MeshStandardMaterial({ color: COLORS.walnut, roughness: 0.45 }),
    sheets: new THREE.MeshStandardMaterial({ color: 0xfaf6ef, roughness: 0.85 }),
    duvet: new THREE.MeshStandardMaterial({ color: 0xb89f7d, roughness: 0.9 }),
    pillow: new THREE.MeshStandardMaterial({ color: COLORS.cream, roughness: 0.8 }),
    lampShade: new THREE.MeshStandardMaterial({
      color: 0xfff3dc, emissive: 0xffd28a, emissiveIntensity: 1.2, roughness: 0.6,
    }),
    chairFabric: new THREE.MeshStandardMaterial({ color: 0x6e5846, roughness: 0.8 }),
  };
}

// Double Bed against the solid south wall (z = +2.2125)
function buildBed(m, bm) {
  const bed = new THREE.Group();
  bed.name = 'DoubleBed';
  bed.position.set(-0.3, 0, 1.08);

  // Frame, headboard & gold legs
  addMesh(bed, new THREE.BoxGeometry(1.9, 0.25, 2.15), bm.darkWood, [0, 0.225, 0]);
  addMesh(bed, new THREE.BoxGeometry(2.0, 1.15, 0.12), bm.darkWood, [0, 0.575, 1.05]);
  addMesh(bed, new THREE.BoxGeometry(1.86, 0.04, 0.02), m.gold, [0, 0.95, 0.98]); // gold headboard inlay

  // Four gold bed legs
  addMesh(bed, new THREE.CylinderGeometry(0.025, 0.018, 0.1, 12), m.gold, [-0.88, 0.05, -1.0]);
  addMesh(bed, new THREE.CylinderGeometry(0.025, 0.018, 0.1, 12), m.gold, [-0.88, 0.05,  1.0]);
  addMesh(bed, new THREE.CylinderGeometry(0.025, 0.018, 0.1, 12), m.gold, [ 0.88, 0.05, -1.0]);
  addMesh(bed, new THREE.CylinderGeometry(0.025, 0.018, 0.1, 12), m.gold, [ 0.88, 0.05,  1.0]);

  // Mattress, folded duvet & two pillows
  addMesh(bed, new THREE.BoxGeometry(1.8, 0.22, 2.02), bm.sheets, [0, 0.46, -0.02]);
  addMesh(bed, new THREE.BoxGeometry(1.84, 0.24, 1.32), bm.duvet, [0, 0.47, -0.38]);
  // Left and right bed pillows
  addMesh(bed, new THREE.BoxGeometry(0.68, 0.12, 0.42), bm.pillow, [-0.46, 0.62, 0.72]);
  addMesh(bed, new THREE.BoxGeometry(0.68, 0.12, 0.42), bm.pillow, [ 0.46, 0.62, 0.72]);
  return bed;
}

// Nightstand with an interactive bedside lamp
function buildNightstand(m, bm, x, index) {
  const ns = new THREE.Group();
  ns.name = `Nightstand_${index}`;
  ns.position.set(x, 0, 1.92);

  addMesh(ns, new THREE.BoxGeometry(0.55, 0.48, 0.48), bm.darkWood, [0, 0.32, 0]);
  addMesh(ns, new THREE.BoxGeometry(0.58, 0.03, 0.5), m.wood, [0, 0.575, 0]);
  addMesh(ns, new THREE.BoxGeometry(0.14, 0.02, 0.02), m.gold, [0, 0.42, -0.25]); // drawer pull
  // Four gold nightstand legs
  addMesh(ns, new THREE.CylinderGeometry(0.018, 0.015, 0.08, 10), m.gold, [-0.22, 0.04, -0.19]);
  addMesh(ns, new THREE.CylinderGeometry(0.018, 0.015, 0.08, 10), m.gold, [-0.22, 0.04,  0.19]);
  addMesh(ns, new THREE.CylinderGeometry(0.018, 0.015, 0.08, 10), m.gold, [ 0.22, 0.04, -0.19]);
  addMesh(ns, new THREE.CylinderGeometry(0.018, 0.015, 0.08, 10), m.gold, [ 0.22, 0.04,  0.19]);

  // Bedside Lamp (each lamp has its own cloned material so they toggle independently)
  const shadeMat = bm.lampShade.clone();
  addMesh(ns, new THREE.CylinderGeometry(0.07, 0.09, 0.04, 16), m.gold, [0, 0.61, 0]);
  addMesh(ns, new THREE.CylinderGeometry(0.015, 0.015, 0.2, 12), m.gold, [0, 0.72, 0]);
  const shadeMesh = addMesh(ns, new THREE.CylinderGeometry(0.11, 0.16, 0.22, 20), shadeMat, [0, 0.88, 0], { cast: false });
let lampOn = true;
makeInteractive(ns, {
  label: `Bedside lamp ${index} (click to toggle)`,
  onClick: () => {
    lampOn = !lampOn;
    shadeMesh.material.emissiveIntensity = lampOn ? 1.2 : 0;
    shadeMesh.material.color.setHex(lampOn ? 0xfff3dc : 0x333333);
  },
});
  return ns;
}

// Large Wardrobe in the north-east solid corner
function buildWardrobe(m, bm) {
  const ward = new THREE.Group();
  ward.name = 'Wardrobe';
  ward.position.set(2.05, 0, -1.86);

  addMesh(ward, new THREE.BoxGeometry(1.9, 2.25, 0.62), bm.darkWood, [0, 1.125, 0]);
  addMesh(ward, new THREE.BoxGeometry(1.96, 0.06, 0.66), m.wood, [0, 2.27, 0]); // crown molding

  // Three wardrobe doors
  addMesh(ward, new THREE.BoxGeometry(0.58, 2.1, 0.02), m.wood, [-0.62, 1.12, 0.315]);
  addMesh(ward, new THREE.BoxGeometry(0.58, 2.1, 0.02), m.wood, [    0, 1.12, 0.315]);
  addMesh(ward, new THREE.BoxGeometry(0.58, 2.1, 0.02), m.wood, [ 0.62, 1.12, 0.315]);

  // Three gold door handles
  addMesh(ward, new THREE.CylinderGeometry(0.012, 0.012, 0.35, 10), m.gold, [-0.38, 1.15, 0.34]);
  addMesh(ward, new THREE.CylinderGeometry(0.012, 0.012, 0.35, 10), m.gold, [-0.24, 1.15, 0.34]);
  addMesh(ward, new THREE.CylinderGeometry(0.012, 0.012, 0.35, 10), m.gold, [ 0.38, 1.15, 0.34]);
  return ward;
}

// Desk / Vanity + Chair in the north-west area
function buildDeskAndChair(m, bm) {
  const desk = new THREE.Group();
  desk.name = 'DeskAndChair';
  desk.position.set(-2.25, 0, -1.55);

  // Desk tabletop & legs
  addMesh(desk, new THREE.BoxGeometry(1.3, 0.045, 0.6), m.wood, [0, 0.75, 0]);
  addMesh(desk, new THREE.BoxGeometry(0.38, 0.22, 0.54), bm.darkWood, [0.42, 0.62, 0]); // side drawer
  addMesh(desk, new THREE.BoxGeometry(0.1, 0.015, 0.02), m.gold, [0.42, 0.62, 0.28]);
  // Four gold desk legs
  addMesh(desk, new THREE.CylinderGeometry(0.02, 0.015, 0.73, 12), m.gold, [-0.58, 0.365, -0.24]);
  addMesh(desk, new THREE.CylinderGeometry(0.02, 0.015, 0.73, 12), m.gold, [-0.58, 0.365,  0.24]);
  addMesh(desk, new THREE.CylinderGeometry(0.02, 0.015, 0.73, 12), m.gold, [ 0.58, 0.365, -0.24]);
  addMesh(desk, new THREE.CylinderGeometry(0.02, 0.015, 0.73, 12), m.gold, [ 0.58, 0.365,  0.24]);

  // Tabletop vanity mirror
  addMesh(desk, new THREE.BoxGeometry(0.54, 0.64, 0.02), m.gold, [-0.15, 1.12, -0.2]);
  addMesh(desk, new THREE.BoxGeometry(0.48, 0.58, 0.025), m.mirror, [-0.15, 1.12, -0.19], { cast: false });

  // Chair tucked in front of desk
  const chair = new THREE.Group();
  chair.position.set(-0.1, 0, 0.45);
  addMesh(chair, new THREE.BoxGeometry(0.46, 0.08, 0.44), bm.chairFabric, [0, 0.45, 0]);
  addMesh(chair, new THREE.BoxGeometry(0.46, 0.42, 0.07), bm.chairFabric, [0, 0.68, 0.19]);
  // Four gold desk chair legs
  addMesh(chair, new THREE.CylinderGeometry(0.016, 0.012, 0.42, 10), m.gold, [-0.19, 0.21, -0.18]);
  addMesh(chair, new THREE.CylinderGeometry(0.016, 0.012, 0.42, 10), m.gold, [-0.19, 0.21,  0.18]);
  addMesh(chair, new THREE.CylinderGeometry(0.016, 0.012, 0.42, 10), m.gold, [ 0.19, 0.21, -0.18]);
  addMesh(chair, new THREE.CylinderGeometry(0.016, 0.012, 0.42, 10), m.gold, [ 0.19, 0.21,  0.18]);
  
  desk.add(chair);
  return desk;
}

// Room Light Switch on east wall beside the bedroom door
function buildSwitch(light, m) {
  const sw = new THREE.Group();
  sw.name = 'BedroomLightSwitch';
  sw.position.set(3.28, 1.25, -0.8);
  addMesh(sw, new THREE.BoxGeometry(0.04, 0.24, 0.14), m.gold);
  addMesh(sw, new THREE.BoxGeometry(0.05, 0.08, 0.05), m.wall, [-0.01, 0, 0]);

  makeInteractive(sw, {
    label: 'Bedroom light switch (click)',
    onClick: () => { toggleLight(light); },
  });
  return sw;
}

export function createBedroom(room) {
  const group = createRoomGroup(room, 'Bedroom');
  const m = getMaterials();
  const bm = createBedroomMaterials();

  const light = addRoomLight(group, { intensity: 22, distance: 10, y: 2.55 });

  // Area rug under the bed
  const rug = addMesh(group, new THREE.PlaneGeometry(2.8, 2.3), m.rug, [-0.3, 0.006, 0.85], { cast: false });
  rug.rotation.x = -Math.PI / 2;

  group.add(buildBed(m, bm));
  group.add(buildNightstand(m, bm, -1.65, 1));
  group.add(buildNightstand(m, bm, 1.05, 2));
  group.add(buildWardrobe(m, bm));
  group.add(buildDeskAndChair(m, bm));
  group.add(buildSwitch(light, m));

  return group;
}