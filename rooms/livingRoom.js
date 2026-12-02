// rooms/livingRoom.js
import { createRoomGroup } from './roomBase.js';
export function createLivingRoom(room) {
  const group = createRoomGroup(room, 'LivingRoom');
  // TODO: sofa, coffee table, TV unit, rug, chandelier...
  return group;
}