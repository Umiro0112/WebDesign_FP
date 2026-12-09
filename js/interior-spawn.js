export function interiorSpawn(room) {
  const door = room.querySelector('[class$="-entrance"]');
  const area = room.getBoundingClientRect(), rect = door.getBoundingClientRect();
  const left = rect.left - area.left < area.width / 2;
  return { x: left ? 76 : area.width - 76, y: rect.top - area.top + rect.height / 2 };
}
