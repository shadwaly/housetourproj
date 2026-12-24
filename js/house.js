// js/house.js
// Assembles the house: foundation, floors, walls and the room modules.
// Usage in main.js:  scene.add(createHouse());
import * as THREE from 'three';
import { ROOMS, WALLS, WALL_HEIGHT, FLOOR_T, OUTER } from './layout.js';
import { getMaterials, createFloorMaterial } from './materials.js';
import { buildWall } from './wallBuilder.js';

import { createHallway } from '../rooms/hallway.js';
import { createLivingRoom } from '../rooms/livingRoom.js';
import { createKitchen } from '../rooms/kitchen.js';
import { createBedroom } from '../rooms/bedroom.js';
import { createBathroom } from '../rooms/bathroom.js';

const DEBUG_ROOM_COLORS = false; // true = coloured overlay on every room

// Each room id maps to the function that fills that room
const ROOM_FACTORIES = {
  hallway: createHallway,
  living: createLivingRoom,
  kitchen: createKitchen,
  bedroom: createBedroom,
  bathroom: createBathroom,
};

// Plinth, ground plane and entrance porch
function buildFoundation(mats) {
  const group = new THREE.Group();
  group.name = 'foundation';

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(OUTER.halfX * 2 + 0.8, 0.4, OUTER.halfZ * 2 + 0.8),
    mats.plinth
  );
  plinth.position.y = -FLOOR_T - 0.2;
  plinth.receiveShadow = true;
  plinth.castShadow = true;

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mats.ground);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.5;
  ground.receiveShadow = true;

  const porch = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.5, 1.6),
    createFloorMaterial('marble', 3.2, 1.6)
  );
  porch.position.set(0, -0.25, OUTER.halfZ + 0.8);
  porch.receiveShadow = true;
  porch.castShadow = true;

  group.add(plinth, ground, porch);
  return group;
}

// One floor slab per room so each can have its own material
function buildFloors() {
  const group = new THREE.Group();
  group.name = 'floors';
  for (const r of ROOMS) {
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(r.width, FLOOR_T, r.depth),
      createFloorMaterial(r.floor, r.width, r.depth)
    );
    slab.position.set(r.center.x, -FLOOR_T / 2, r.center.z);
    slab.receiveShadow = true;
    slab.name = `floor-${r.id}`;
    slab.userData = { roomId: r.id };
    group.add(slab);
  }
  return group;
}

function buildWalls(mats) {
  const group = new THREE.Group();
  group.name = 'walls';

  for (const def of WALLS) {
    group.add(buildWall(def, WALL_HEIGHT, mats));
  }

  // Update animations inside every wall
  group.userData.update = (time) => {
    for (const wall of group.children) {
      wall.userData.update?.(time);
    }
  };

  return group;
}

export function createHouse() {
  const house = new THREE.Group();
  house.name = 'LuxuryHouse';
  const mats = getMaterials();

 const wallGroup = buildWalls(mats);

house.add(
  buildFoundation(mats),
  buildFloors(),
  wallGroup
);

  // Room modules: each returns a Group positioned at its room's centre
  const roomGroups = {};
  for (const r of ROOMS) {
    const factory = ROOM_FACTORIES[r.id];
    if (!factory) continue;
    roomGroups[r.id] = factory(r);
    house.add(roomGroups[r.id]);
  }

  if (DEBUG_ROOM_COLORS) {
    ROOMS.forEach((r, i) => {
      const p = new THREE.Mesh(
        new THREE.PlaneGeometry(r.width, r.depth),
        new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(i / 5, 0.7, 0.5), transparent: true, opacity: 0.4 })
      );
      p.rotation.x = -Math.PI / 2;
      p.position.set(r.center.x, 0.02, r.center.z);
      house.add(p);
    });
  }

  house.userData.rooms = roomGroups;
  // Used by first-person collision detection.
// Contains wall sections, door frames, and animated door panels.
house.userData.collisionRoot = wallGroup;
  // Called every frame by main.js; forwards the time to each room's animation
  house.userData.update = (time) => {

  // Update door animations
  wallGroup.userData.update?.(time);

  // Update room animations
  for (const g of Object.values(roomGroups)) {
    g.userData.update?.(time);
  }

};

  return house;
}