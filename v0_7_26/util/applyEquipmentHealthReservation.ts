import type { CombatEntity } from '../types/entity';
import { getActualStat } from './getActualStat';
import { mutateCombatEntity } from './mutateCombatEntity';

/** Keep base HP for stat scaling. Combat and its outcome consumers use the reserved HP pool. */
export function applyEquipmentHealthReservation(entity: CombatEntity) {
  if (entity.barrierLife) return;
  const barrierPerHealth = getActualStat('lifeToBarrier', entity, entity.stats);
  if (barrierPerHealth <= 0) return;
  mutateCombatEntity(entity, (e) => {
    e.barrierLife = { baseMaxHp: e.stats.maxhp, barrierPerHealth };
    e.stats.maxhp = 1;
    e.stats.hp = Math.min(e.stats.hp, 1);
  });
}
