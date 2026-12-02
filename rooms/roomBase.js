// rooms/roomBase.js
// Shared helpers for every room module.
// A room Group's ORIGIN is the room's centre on the floor (y = 0).
// Furniture uses LOCAL coordinates: x in [-width/2, +width/2], z in [-depth/2, +depth/2].
// Door side: living & bedroom doors are on the EAST (+x) side,
//            kitchen & bathroom doors are on the WEST (-x) side.
import * as THREE from 'three';

// Creates the empty Group for a room, placed at the room's centre
export function createRoomGroup(room, name) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(room.center.x, 0, room.center.z);
  group.userData = { roomId: room.id, width: room.width, depth: room.depth };
  return group;
}

// Creates a mesh, enables shadows, positions it and adds it to `parent`
export function addMesh(parent, geometry, material, position = [0, 0, 0], opts = {}) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = opts.cast ?? true;
  mesh.receiveShadow = opts.receive ?? true;
  parent.add(mesh);
  return mesh;
}

// Adds a warm PointLight at the room's centre (toggleable with toggleLight)
export function addRoomLight(group, opts = {}) {
  const { color = 0xffd9a0, intensity = 20, distance = 9, y = 2.5, castShadow = false } = opts;
  const light = new THREE.PointLight(color, intensity, distance, 2);
  light.position.set(0, y, 0);
  light.castShadow = castShadow; // point-light shadows are expensive; use sparingly
  light.userData.baseIntensity = intensity;
  group.add(light);
  group.userData.light = light;
  return light;
}

// Turns a room light on/off by changing intensity (changing .visible would
// force a shader recompile and cause a visible stutter). Returns the new state.
export function toggleLight(light) {
  const wasOn = light.intensity > 0;
  light.intensity = wasOn ? 0 : light.userData.baseIntensity;
  return !wasOn;
}