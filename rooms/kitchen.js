// rooms/kitchen.js
import { createRoomGroup } from './roomBase.js';
export function createKitchen(room) {
  const group = createRoomGroup(room, 'Kitchen');
  // TODO: island, counters, fridge, dining table...
  return group;
}