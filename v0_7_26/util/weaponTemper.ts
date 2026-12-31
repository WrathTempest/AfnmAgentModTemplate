import type { Buff } from '../types/buff';
import { flag } from './flag';

export const DANCING_WEAPON_GROUP = 'Dancing Weapon';
export const TOTAL_WEAPON_TEMPER_CONDITION = 'Total Weapon Temper';
export const TOTAL_WEAPON_TEMPER_VARIABLE = flag(TOTAL_WEAPON_TEMPER_CONDITION);

export const isDancingWeaponBuff = (buff: Buff): boolean =>
  buff.name === DANCING_WEAPON_GROUP ||
  buff.buffType === DANCING_WEAPON_GROUP ||
  buff.flag === DANCING_WEAPON_GROUP;

/** Sum the temper held by all active Dancing Weapons. */
export const getTotalWeaponTemper = (buffs: readonly Buff[]): number =>
  buffs.reduce(
    (total, buff) =>
      buff.stacks > 0 && isDancingWeaponBuff(buff)
        ? total + (buff.internalState?.temper ?? 0) * buff.stacks
        : total,
    0,
  );
