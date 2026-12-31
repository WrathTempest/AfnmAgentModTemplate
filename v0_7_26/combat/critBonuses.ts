import { calculateOvercrit, getOvercritChainGrowth } from '../util/crit';
import { readVar, type VariableScope } from '../util/variableScope';
import type { Buff, CombatEntity, Technique } from '../types';

export function getFinisherCritBonus(
  source: CombatEntity,
  technique?: Technique,
  activeBuff?: Buff,
) {
  const bonus = { critchance: 0, overcrit: 0 };
  if (source.noCrit || !technique?.isLastInStance || activeBuff) return bonus;
  for (const buff of source.buffs) {
    if (buff.stacks <= 0 || !buff.finisherCritBonus) continue;
    bonus.critchance += buff.finisherCritBonus.critchance;
    bonus.overcrit += buff.finisherCritBonus.overcrit;
  }
  return bonus;
}

/** Preserve each effect's crit rules while sharing finisher and cap resolution. */
export function calculateTechniqueCrit(
  source: CombatEntity,
  variables: VariableScope,
  kind: 'damage' | 'support',
  technique?: Technique,
  activeBuff?: Buff,
) {
  const bonus = getFinisherCritBonus(source, technique, activeBuff);
  return calculateOvercrit(
    (readVar(variables, 'critchance') ?? 0) + bonus.critchance,
    readVar(variables, 'critmultiplier') ?? 0,
    bonus.overcrit + (kind === 'damage' ? (readVar(variables, 'overcrit') ?? 0) : 0),
    readVar(variables, 'overcritCapBonus') ?? 0,
    kind === 'damage' ? getOvercritChainGrowth(source) : 0,
  );
}
