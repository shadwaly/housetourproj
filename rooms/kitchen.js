
import * as THREE from 'three';
import { createRoomGroup, addMesh } from './roomBase.js';
import { getMaterials } from '../js/materials.js';

export function createKitchen(room) {

  // Create kitchen group
  const group = createRoomGroup(room, 'Kitchen');

  // Get shared materials
  const materials = getMaterials();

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
  // LOWER KITCHEN CABINETS
  // =====================================

  const cabinetWidth = 1.9;
  const cabinetHeight = 0.85;
  const cabinetDepth = 0.55;

  const cabinetPositions = [-1.95, 0, 1.95];

  cabinetPositions.forEach((x) => {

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

    // Cabinet front door
    addMesh(
      group,
      new THREE.BoxGeometry(
        cabinetWidth - 0.08,
        cabinetHeight - 0.08,
        0.035
      ),
      materials.wood,
      [x, cabinetHeight / 2, -2.9975]
    );

    // Gold cabinet handle
    addMesh(
      group,
      new THREE.BoxGeometry(0.35, 0.035, 0.035),
      materials.gold,
      [x, 0.68, -2.975]
    );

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

  const upperPositions = [-1.95,1.95];

  upperPositions.forEach((x) => {

    // Upper wooden cabinet
    addMesh(
      group,
      new THREE.BoxGeometry(1.85, 0.85, 0.4),
      materials.wood,
      [x, 2.1, -3.45]
    );

    // Upper cabinet front door
    addMesh(
      group,
      new THREE.BoxGeometry(1.77, 0.77, 0.035),
      materials.wood,
      [x, 2.1, -3.2325]
    );

    // Gold handle
    addMesh(
      group,
      new THREE.BoxGeometry(0.3, 0.035, 0.035),
      materials.gold,
      [x, 1.85, -3.2075]
    );

  });


  // =====================================
  // KITCHEN EXTRACTOR HOOD (SHAFAT)
  // =====================================

  // Vertical chimney attached to the wall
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

  // Bottom dark ventilation panel
  addMesh(
    group,
    new THREE.BoxGeometry(1.05, 0.025, 0.38),
    materials.plinth,
    [0, 1.755, -3.38]
  );

  // Gold decorative front strip
  addMesh(
    group,
    new THREE.BoxGeometry(1.15, 0.025, 0.025),
    materials.gold,
    [0, 1.84, -3.095]
  );

  // Small ventilation details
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

  // Dark rectangular sink basin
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
  // GOLD FAUCET
  // =====================================

  // Faucet base
  addMesh(
    group,
    new THREE.CylinderGeometry(0.055, 0.055, 0.025, 24),
    materials.gold,
    [-1.95, 0.97, -3.55]
  );

  // Vertical faucet stem
  addMesh(
    group,
    new THREE.CylinderGeometry(0.025, 0.025, 0.28, 16),
    materials.gold,
    [-1.95, 1.12, -3.55]
  );

  // Horizontal faucet spout
  const faucetSpout = addMesh(
    group,
    new THREE.CylinderGeometry(0.018, 0.018, 0.22, 16),
    materials.gold,
    [-1.95, 1.25, -3.44]
  );

  faucetSpout.rotation.x = Math.PI / 2;

  // Downward water outlet
  addMesh(
    group,
    new THREE.CylinderGeometry(0.018, 0.018, 0.10, 16),
    materials.gold,
    [-1.95, 1.20, -3.335]
  );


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

  // Oven glass door
  addMesh(
    group,
    new THREE.BoxGeometry(0.68, 0.34, 0.025),
    materials.mirror,
    [0, 0.40, -2.90]
  );

  // Oven handle
  addMesh(
    group,
    new THREE.BoxGeometry(0.55, 0.035, 0.04),
    materials.gold,
    [0, 0.70, -2.88]
  );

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

  // =========================
// Refrigerator
// =========================

// Main refrigerator body
addMesh(
  group,
  new THREE.BoxGeometry(0.95, 2.0, 0.85),
  materials.ceramic,
  [2.65, 1.0, 2.65]
);

// Freezer door (upper section)
addMesh(
  group,
  new THREE.BoxGeometry(0.91, 0.55, 0.035),
  materials.wood,
  [2.65, 1.7, 2.22]
);

// Refrigerator door (lower section)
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

// =========================
// Kitchen Island Bar Stools
// =========================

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



  return group;
}
