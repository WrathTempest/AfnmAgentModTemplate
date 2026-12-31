import type { House } from '../types/house';
import { evalExp } from './evalExpNoFloor';

/** Matching upgrades apply in definition order; later values take precedence. */
export const resolveHouse = (house: House, flags: Record<string, number>): House => {
  let resolved = house;
  for (const upgrade of house.upgrades ?? []) {
    if (!evalExp(upgrade.condition, flags)) continue;
    resolved = {
      ...resolved,
      description: upgrade.description ?? resolved.description,
      qiDensity: upgrade.qiDensity ?? resolved.qiDensity,
      fixedRooms: upgrade.fixedRooms ?? resolved.fixedRooms,
      freeRooms: upgrade.freeRooms ?? resolved.freeRooms,
    };
  }
  return resolved;
};
