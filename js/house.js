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
// =====================================
// LUXURY WOODEN GABLE ROOF
// =====================================

function buildRoof() {

    const roof = new THREE.Group();
    roof.name = 'Roof';

    // =====================================
    // ROOF DIMENSIONS
    // =====================================

    const overhang = 0.45;
    const roofThickness = 0.18;
    const roofRise = 3.4;

    const halfWidth = OUTER.halfX;
    const halfDepth = OUTER.halfZ;

    const baseY = WALL_HEIGHT + 0.06;

    const angle = Math.atan(roofRise / halfWidth);

    const run = halfWidth + overhang;

    const slopeLength = run / Math.cos(angle);

    const roofDepth = (halfDepth + overhang) * 2;

    // =====================================
    // WOOD MATERIALS
    // =====================================

    const roofMaterial = createFloorMaterial(
        'walnut',
        slopeLength,
        roofDepth
    );

    const seamMaterial = new THREE.MeshStandardMaterial({
        color: 0x4b3528,
        metalness: 0.0,
        roughness: 0.8
    });

    const gableMaterial = new THREE.MeshStandardMaterial({
        color: 0xd8c4a8,
        roughness: 0.85
    });

    const trimMaterial = new THREE.MeshStandardMaterial({
        color: 0x6b4932,
        roughness: 0.75
    });

    // =====================================
    // 1. SLOPED WOODEN ROOF PANELS
    // =====================================

    for (const side of [-1, 1]) {

        const panelGroup = new THREE.Group();

        const panel = new THREE.Mesh(
            new THREE.BoxGeometry(
                slopeLength,
                roofThickness,
                roofDepth
            ),
            roofMaterial
        );

        panel.castShadow = true;
        panel.receiveShadow = true;

        panelGroup.add(panel);

        // Wooden decorative lines
        const seamSpacing = 0.35;

        for (
            let z = -roofDepth / 2 + 0.15;
            z < roofDepth / 2;
            z += seamSpacing
        ) {

            const seam = new THREE.Mesh(
                new THREE.BoxGeometry(
                    slopeLength,
                    0.045,
                    0.045
                ),
                seamMaterial
            );

            seam.position.set(
                0,
                roofThickness / 2 + 0.02,
                z
            );

            seam.castShadow = true;
            seam.receiveShadow = true;

            panelGroup.add(seam);
        }

        // Front and back wooden borders
        for (const edge of [-1, 1]) {

            const border = new THREE.Mesh(
                new THREE.BoxGeometry(
                    slopeLength + 0.05,
                    0.24,
                    0.15
                ),
                trimMaterial
            );

            border.position.set(
                0,
                0,
                edge * roofDepth / 2
            );

            border.castShadow = true;

            panelGroup.add(border);
        }

        // Position and rotate roof panel
        panelGroup.position.set(
            side * run / 2,
            baseY + roofRise
                - (run / 2) * Math.tan(angle)
                + roofThickness / (2 * Math.cos(angle)),
            0
        );

        panelGroup.rotation.z = -side * angle;

        roof.add(panelGroup);
    }

    // =====================================
    // 2. FRONT AND BACK TRIANGULAR WALLS
    // =====================================

    const gableShape = new THREE.Shape();

    gableShape.moveTo(-halfWidth, 0);
    gableShape.lineTo(halfWidth, 0);
    gableShape.lineTo(0, roofRise);
    gableShape.closePath();

    const gableThickness = 0.30;

    const gableGeometry = new THREE.ExtrudeGeometry(
        gableShape,
        {
            depth: gableThickness,
            bevelEnabled: false
        }
    );

    // Front triangular wall
    const frontGable = new THREE.Mesh(
        gableGeometry,
        gableMaterial
    );

    frontGable.position.set(
        0,
        baseY,
        halfDepth - gableThickness
    );

    frontGable.castShadow = true;
    frontGable.receiveShadow = true;

    roof.add(frontGable);

    // Back triangular wall
    const backGable = new THREE.Mesh(
        gableGeometry,
        gableMaterial
    );

    backGable.position.set(
        0,
        baseY,
        -halfDepth
    );

    backGable.castShadow = true;
    backGable.receiveShadow = true;

    roof.add(backGable);

    // =====================================
    // 3. TOP WOODEN RIDGE
    // =====================================

    const ridge = new THREE.Mesh(
        new THREE.BoxGeometry(
            0.24,
            0.15,
            roofDepth
        ),
        trimMaterial
    );

    ridge.position.set(
        0,
        baseY + roofRise
            + roofThickness / Math.cos(angle)
            + 0.03,
        0
    );

    ridge.castShadow = true;
    ridge.receiveShadow = true;

    roof.add(ridge);

    return roof;
}

// =====================================
// LUXURY EXTERIOR LANDSCAPING
// =====================================

function buildExterior() {

    const exterior = new THREE.Group();
    exterior.name = 'Exterior Landscaping';

    const groundY = -0.5;
    const frontZ = OUTER.halfZ;

    // =====================================
    // MATERIALS
    // =====================================

    const planterMaterial = new THREE.MeshStandardMaterial({
        color: 0xd8c7ae,
        roughness: 0.85
    });

    const trunkMaterial = new THREE.MeshStandardMaterial({
        color: 0x79553b,
        roughness: 0.95
    });

    const leavesMaterial = new THREE.MeshStandardMaterial({
        color: 0x52683b,
        roughness: 0.9
    });

    const lightLeavesMaterial = new THREE.MeshStandardMaterial({
        color: 0x74894c,
        roughness: 0.9
    });

    const soilMaterial = new THREE.MeshStandardMaterial({
        color: 0x49382a,
        roughness: 1
    });

    const stoneMaterial = new THREE.MeshStandardMaterial({
        color: 0xc8bba8,
        roughness: 0.85
    });

    const darkMaterial = new THREE.MeshStandardMaterial({
        color: 0x39332e,
        roughness: 0.6
    });

    const lampMaterial = new THREE.MeshStandardMaterial({
        color: 0xffe4b5,
        emissive: 0xffc477,
        emissiveIntensity: 1.5
    });

    // Helper function
    function addMesh(geometry, material, x, y, z) {

        const mesh = new THREE.Mesh(
            geometry,
            material
        );

        mesh.position.set(x, y, z);

        mesh.castShadow = true;
        mesh.receiveShadow = true;

        exterior.add(mesh);

        return mesh;
    }

    // =====================================
    // 1. DECORATIVE POTTED TREES
    // =====================================

    function addTree(x, z) {

        // Luxury planter
        addMesh(
            new THREE.CylinderGeometry(
                0.48, 0.35, 0.65, 32
            ),
            planterMaterial,
            x, groundY + 0.325, z
        );

        // Soil
        addMesh(
            new THREE.CylinderGeometry(
                0.43, 0.43, 0.04, 32
            ),
            soilMaterial,
            x, groundY + 0.66, z
        );

        // Tree trunk
        addMesh(
            new THREE.CylinderGeometry(
                0.06, 0.09, 1.3, 12
            ),
            trunkMaterial,
            x, groundY + 1.3, z
        );

        // Natural-looking foliage
        addMesh(
            new THREE.SphereGeometry(0.62, 24, 20),
            leavesMaterial,
            x, groundY + 2.0, z
        );

        addMesh(
            new THREE.SphereGeometry(0.45, 20, 16),
            lightLeavesMaterial,
            x - 0.3, groundY + 2.3, z
        );

        addMesh(
            new THREE.SphereGeometry(0.48, 20, 16),
            leavesMaterial,
            x + 0.3, groundY + 2.2, z + 0.1
        );

        addMesh(
            new THREE.SphereGeometry(0.4, 20, 16),
            lightLeavesMaterial,
            x, groundY + 2.55, z
        );
    }

    // Trees beside main entrance
    addTree(-2.6, frontZ + 1.3);
    addTree(2.6, frontZ + 1.3);

    // =====================================
    // 2. GARDEN BEDS
    // =====================================

    function addGardenBed(x, z) {

        // Stone border
        addMesh(
            new THREE.BoxGeometry(3.6, 0.3, 1.1),
            planterMaterial,
            x, groundY + 0.15, z
        );

        // Soil
        addMesh(
            new THREE.BoxGeometry(3.4, 0.06, 0.9),
            soilMaterial,
            x, groundY + 0.3, z
        );

        // Small decorative bushes
        for (let i = 0; i < 5; i++) {

            const bushX = x - 1.35 + i * 0.675;

            const bush = addMesh(
                new THREE.SphereGeometry(
                    0.36, 20, 16
                ),
                i % 2 === 0
                    ? leavesMaterial
                    : lightLeavesMaterial,
                bushX,
                groundY + 0.55,
                z
            );

            bush.scale.set(1, 0.85, 0.9);
        }
    }

    addGardenBed(-5.8, frontZ + 1.1);
    addGardenBed(5.8, frontZ + 1.1);

    // =====================================
    // 3. STONE WALKWAY
    // =====================================

    for (let i = 0; i < 6; i++) {

        addMesh(
            new THREE.BoxGeometry(
                2.6, 0.08, 0.65
            ),
            stoneMaterial,
            0,
            groundY + 0.04,
            frontZ + 2.65 + i * 0.8
        );
    }

    // =====================================
    // 4. ENTRANCE STEPS
    // =====================================

    addMesh(
        new THREE.BoxGeometry(2.9, 0.33, 0.4),
        stoneMaterial,
        0,
        groundY + 0.165,
        frontZ + 1.8
    );

    addMesh(
        new THREE.BoxGeometry(2.9, 0.16, 0.4),
        stoneMaterial,
        0,
        groundY + 0.08,
        frontZ + 2.2
    );

    // =====================================
    // 5. GARDEN LIGHTS
    // =====================================

    function addGardenLight(x, z) {

        // Base
        addMesh(
            new THREE.BoxGeometry(
                0.18, 0.08, 0.18
            ),
            darkMaterial,
            x, groundY + 0.04, z
        );

        // Lamp pole
        addMesh(
            new THREE.BoxGeometry(
                0.1, 0.6, 0.1
            ),
            darkMaterial,
            x, groundY + 0.38, z
        );

        // Glowing lamp
        addMesh(
            new THREE.BoxGeometry(
                0.14, 0.16, 0.14
            ),
            lampMaterial,
            x, groundY + 0.76, z
        );

        // Top cover
        addMesh(
            new THREE.BoxGeometry(
                0.18, 0.05, 0.18
            ),
            darkMaterial,
            x, groundY + 0.865, z
        );

        // Warm light
        const light = new THREE.PointLight(
            0xffd39a,
            3,
            3
        );

        light.position.set(
            x,
            groundY + 0.76,
            z
        );

        exterior.add(light);
    }

    for (const side of [-1, 1]) {

        addGardenLight(
            side * 1.7,
            frontZ + 3.5
        );

        addGardenLight(
            side * 1.7,
            frontZ + 5.5
        );
    }
    // =====================================
// LUXURY WELCOME MAT
// =====================================

// Create welcome mat texture
const matCanvas = document.createElement('canvas');

matCanvas.width = 1024;
matCanvas.height = 512;

const ctx = matCanvas.getContext('2d');

// Dark brown background
ctx.fillStyle = '#392b22';
ctx.fillRect(0, 0, 1024, 512);

// Fabric texture
for (let i = 0; i < 12000; i++) {

    const x = Math.random() * 1024;
    const y = Math.random() * 512;

    ctx.fillStyle = i % 2 === 0
        ? 'rgba(255,255,255,0.04)'
        : 'rgba(0,0,0,0.10)';

    ctx.fillRect(x, y, 3, 2);
}

// Golden outer border
ctx.strokeStyle = '#c9ad85';
ctx.lineWidth = 8;
ctx.strokeRect(26, 26, 972, 460);

// Inner border
ctx.lineWidth = 3;
ctx.strokeRect(42, 42, 940, 428);

// Welcome text
ctx.fillStyle = '#e8d4b0';
ctx.font = 'bold 110px Georgia';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';

ctx.fillText('WELCOME', 512, 256);

// Decorative lines
ctx.fillRect(310, 150, 404, 3);
ctx.fillRect(310, 362, 404, 3);

// Convert canvas into Three.js texture
const welcomeTexture = new THREE.CanvasTexture(matCanvas);

welcomeTexture.colorSpace = THREE.SRGBColorSpace;

// Mat base material
const matBaseMaterial = new THREE.MeshStandardMaterial({
    color: 0x392b22,
    roughness: 1
});

// Mat base
const welcomeMatBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.03, 0.8),
    matBaseMaterial
);

welcomeMatBase.position.set(
    0,
    0.015,
    OUTER.halfZ + 0.8
);

welcomeMatBase.receiveShadow = true;

exterior.add(welcomeMatBase);

// Mat top surface
const welcomeMat = new THREE.Mesh(

    new THREE.PlaneGeometry(1.65, 0.8),

    new THREE.MeshStandardMaterial({
        map: welcomeTexture,
        roughness: 1,
        metalness: 0
    })
);

welcomeMat.rotation.x = -Math.PI / 2;

welcomeMat.position.set(
    0,
    0.031,
    OUTER.halfZ + 0.8
);

welcomeMat.receiveShadow = true;

exterior.add(welcomeMat);

    return exterior;
}

    

export function createHouse() {
  const house = new THREE.Group();
  house.name = 'LuxuryHouse';
  const mats = getMaterials();

 const wallGroup = buildWalls(mats);
 const roof = buildRoof();

house.add(
  buildFoundation(mats),
  buildFloors(),
  wallGroup,
  roof,
  buildExterior()
);
// =====================================
// ROOF TOGGLE INTERACTION
// =====================================

const roofButton = document.getElementById('roof-toggle');

if (roofButton) {

    roofButton.onclick = () => {

        roof.visible = !roof.visible;

        roofButton.textContent = roof.visible
            ? 'Hide Roof'
            : 'Show Roof';
    };
}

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