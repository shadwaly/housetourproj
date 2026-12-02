// js/wallBuilder.js
// Builds ONE straight wall from a definition in layout.js.
// The wall is cut into solid pieces around each opening, so there is no
// boolean geometry and no overlapping boxes. Each opening gets a gold frame
// (and glass if it is a window).
import * as THREE from 'three';
import { FLOOR_T, DOOR_HEIGHT } from './layout.js';

const TRIM = 0.06;       // width of the gold frame
const TRIM_DEPTH = 0.04; // how far the frame sticks out of each wall face

export function buildWall(def, wallHeight, mats) {
  const group = new THREE.Group();
  group.name = def.id;
  group.userData.type = 'wall';

  // Adds a box spanning a..b ALONG the wall and y0..y1 vertically.
  function addBox(a, b, y0, y1, thickness, material, castShadow = true) {
    const length = b - a;
    const height = y1 - y0;
    if (length < 1e-4 || height < 1e-4) return;
    const geo = def.axis === 'x'
      ? new THREE.BoxGeometry(length, height, thickness)
      : new THREE.BoxGeometry(thickness, height, length);
    const mesh = new THREE.Mesh(geo, material);
    const mid = (a + b) / 2;
    const y = (y0 + y1) / 2;
    if (def.axis === 'x') mesh.position.set(mid, y, def.at);
    else mesh.position.set(def.at, y, mid);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  const t = def.thickness;
  const solid = (a, b, y0, y1) => addBox(a, b, y0, y1, t, mats.wall);
  const trim = (a, b, y0, y1) => addBox(a, b, y0, y1, t + 2 * TRIM_DEPTH, mats.gold);

  // Normalise and sort openings along the wall
  const openings = (def.openings ?? [])
    .map((raw) => {
      const o = { type: 'door', bottom: 0, top: DOOR_HEIGHT, ...raw };
      o.a = o.center - o.width / 2;
      o.b = o.center + o.width / 2;
      return o;
    })
    .sort((p, q) => p.a - q.a);

  // Walk along the wall: solid piece, opening, solid piece, opening, ...
  let cursor = def.from;
  for (const o of openings) {
    solid(cursor, o.a, -FLOOR_T, wallHeight);   // solid section before the opening
    solid(o.a, o.b, o.top, wallHeight);         // lintel above the opening

    if (o.type === 'window') {
      solid(o.a, o.b, -FLOOR_T, o.bottom);                 // wall below the window
      trim(o.a, o.b, o.bottom, o.bottom + TRIM);           // gold sill
      trim(o.a, o.a + TRIM, o.bottom + TRIM, o.top - TRIM); // left jamb
      trim(o.b - TRIM, o.b, o.bottom + TRIM, o.top - TRIM); // right jamb
      addBox(o.a + TRIM, o.b - TRIM, o.bottom + TRIM, o.top - TRIM, 0.02, mats.glass, false);
    } else {
      trim(o.a, o.b, -FLOOR_T, 0.01);                       // gold threshold
      trim(o.a, o.a + TRIM, 0.01, o.top - TRIM);            // left jamb
      trim(o.b - TRIM, o.b, 0.01, o.top - TRIM);            // right jamb
    }
    trim(o.a, o.b, o.top - TRIM, o.top);                    // head (top frame)
    cursor = o.b;
  }
  solid(cursor, def.to, -FLOOR_T, wallHeight);              // last solid section

  // Gold cap on exterior walls (inset on Z-walls to avoid coplanar corners)
  if (def.cap) {
    const inset = def.axis === 'z' ? 0.02 : 0;
    addBox(def.from + inset, def.to - inset, wallHeight, wallHeight + 0.06, t + 0.04, mats.gold);
  }

  return group;
}