import type { Buff } from '../types/buff';
import type { Room } from '../types/house';
import { getRoomEffectivenessBonus } from './getRoomEffectivenessBonus';

/** Apply the current house's room bonus to active buffs granted by its rooms. */
export const applyHouseRoomEffectiveness = (buffs: Buff[], rooms: readonly Room[]): Buff[] => {
  if (buffs.length === 0) return buffs;

  const roomEffectiveness = getRoomEffectivenessBonus(rooms) * 100;
  if (roomEffectiveness <= 0) return buffs;

  const roomBuffNames = new Set(
    rooms.flatMap((room) => (room.kind === 'buff' ? room.buffs.map((buff) => buff.name) : [])),
  );
  if (roomBuffNames.size === 0) return buffs;

  let changed = false;
  const updatedBuffs = buffs.map((buff) => {
    if (
      !roomBuffNames.has(buff.name) ||
      buff.additionalVariables?.roomEffectiveness === roomEffectiveness
    ) {
      return buff;
    }

    changed = true;
    return {
      ...buff,
      additionalVariables: {
        ...buff.additionalVariables,
        roomEffectiveness,
      },
    };
  });

  return changed ? updatedBuffs : buffs;
};
