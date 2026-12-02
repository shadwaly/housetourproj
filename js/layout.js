// js/layout.js
// Single source of truth for the floor plan. All units are metres.
// Axes: +X = east, +Z = south (toward the entrance), +Y = up. Floor top is y = 0.

export const WALL_HEIGHT = 3.0;
export const DOOR_HEIGHT = 2.4;
export const FLOOR_T = 0.1;   // floor slab thickness
export const T_EXT = 0.3;     // exterior wall thickness
export const T_INT = 0.15;    // interior wall thickness

// Clear interior of the house is 16 x 12 m
const HX = 8;        // half width  (x from -8 to +8)
const HZ = 6;        // half depth  (z from -6 to +6)
const HALL = 1.25;   // half width of hallway (so hallway is 2.5 m wide)
const DIV = -1.5;    // z of the wall separating front rooms from back rooms
const XI = HALL + T_INT / 2; // centre-line x of the hallway walls (±1.325)

// Outer footprint including exterior wall thickness (used by the foundation)
export const OUTER = { halfX: HX + T_EXT, halfZ: HZ + T_EXT };

// Helper: builds a room descriptor from its clear floor rectangle
function room(id, name, floor, b) {
  return {
    id, name, floor, bounds: b,
    width: b.maxX - b.minX,
    depth: b.maxZ - b.minZ,
    center: { x: (b.minX + b.maxX) / 2, z: (b.minZ + b.maxZ) / 2 },
  };
}

const southMinZ = DIV + T_INT / 2;  // front rooms start here  (-1.425)
const northMaxZ = DIV - T_INT / 2;  // back rooms end here     (-1.575)
const westMaxX = -(HALL + T_INT);   // west rooms end at       (-1.4)
const eastMinX = HALL + T_INT;      // east rooms start at     ( 1.4)

export const ROOMS = [
  room('hallway',  'Hallway',     'marble', { minX: -HALL, maxX: HALL,  minZ: -HZ,       maxZ: HZ }),
  room('living',   'Living Room', 'walnut', { minX: -HX,   maxX: westMaxX, minZ: southMinZ, maxZ: HZ }),
  room('kitchen',  'Kitchen',     'marble', { minX: eastMinX, maxX: HX,   minZ: southMinZ, maxZ: HZ }),
  room('bedroom',  'Bedroom',     'walnut', { minX: -HX,   maxX: westMaxX, minZ: -HZ,    maxZ: northMaxZ }),
  room('bathroom', 'Bathroom',    'marble', { minX: eastMinX, maxX: HX,   minZ: -HZ,     maxZ: northMaxZ }),
];

// ---------------------------------------------------------------
// WALLS. Each wall is a straight line:
//   axis 'x' -> runs along X, fixed at z = `at`, from x=`from` to x=`to`
//   axis 'z' -> runs along Z, fixed at x = `at`, from z=`from` to z=`to`
// `at` is the wall CENTRE-LINE. Openings are positioned by `center` along the wall.
// type 'door' (default): floor to DOOR_HEIGHT.  type 'window': needs bottom/top.
// ---------------------------------------------------------------
const win = (center, width, bottom = 0.9, top = 2.4) =>
  ({ type: 'window', center, width, bottom, top });
const door = (center, width) => ({ type: 'door', center, width });

export const WALLS = [
  // ---- Exterior (inner faces sit exactly at x=±8, z=±6) ----
  { id: 'ext-north', axis: 'x', at: -(HZ + T_EXT / 2), from: -OUTER.halfX, to: OUTER.halfX,
    thickness: T_EXT, cap: true,
    openings: [win(-4.7, 2.4), win(0, 1.4), win(4.7, 1.0, 1.5, 2.4)] },

  { id: 'ext-south', axis: 'x', at: HZ + T_EXT / 2, from: -OUTER.halfX, to: OUTER.halfX,
    thickness: T_EXT, cap: true,
    openings: [win(-4.7, 3.0, 0.3, 2.4), door(0, 2.2) /* MAIN ENTRANCE */, win(4.7, 2.0, 1.0, 2.4)] },

  { id: 'ext-west', axis: 'z', at: -(HX + T_EXT / 2), from: -HZ, to: HZ,
    thickness: T_EXT, cap: true,
    openings: [win(-3.8, 2.0), win(2.3, 3.0, 0.3, 2.4)] },

  { id: 'ext-east', axis: 'z', at: HX + T_EXT / 2, from: -HZ, to: HZ,
    thickness: T_EXT, cap: true,
    openings: [win(-3.8, 1.0, 1.5, 2.4), win(2.3, 2.5, 1.0, 2.4)] },

  // ---- Hallway walls (full depth) with a door to each room ----
  { id: 'hall-west', axis: 'z', at: -XI, from: -HZ, to: HZ, thickness: T_INT,
    openings: [door(-3.8, 1.0) /* bedroom */, door(3.0, 2.0) /* living */] },

  { id: 'hall-east', axis: 'z', at: XI, from: -HZ, to: HZ, thickness: T_INT,
    openings: [door(-3.8, 0.9) /* bathroom */, door(3.0, 1.6) /* kitchen */] },

  // ---- Dividers between front and back rooms (stop at hallway wall faces) ----
  { id: 'div-west', axis: 'x', at: DIV, from: -HX, to: westMaxX, thickness: T_INT },
  { id: 'div-east', axis: 'x', at: DIV, from: eastMinX, to: HX, thickness: T_INT },
];