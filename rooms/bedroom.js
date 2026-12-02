// rooms/bedroom.js
import { createRoomGroup } from './roomBase.js';
export function createBedroom(room) {
  const group = createRoomGroup(room, 'Bedroom');
  // TODO: bed, nightstands, wardrobe...
  return group;
}