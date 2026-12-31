import type { ItemDesc } from '../types/item';

interface FlameEquipment<T> {
  flame?: T;
  supportFlame?: T;
  extraFlames?: T[];
}

export function getEquippedFlames<T>(equipment: FlameEquipment<T>): T[] {
  const extra = equipment.extraFlames ?? (equipment.supportFlame ? [equipment.supportFlame] : []);
  return equipment.flame ? [equipment.flame, ...extra] : [...extra];
}

export function flameEquipment(flames: ItemDesc[]) {
  return { flame: flames[0], extraFlames: flames.slice(1), supportFlame: undefined };
}
