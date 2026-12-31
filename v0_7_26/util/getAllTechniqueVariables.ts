import { Buff } from '../types/buff';
import { techniqueMap } from '../data/techniques/techniques';
import { collectBuffsFromTechniques } from '../components/game/techniques/stanceConditionUtils';
import { flag } from './flag';

/*
 * Build a record of every buff-derived variable that any technique in the game
 * could ever surface, all defaulted to 0. Used to seed the pose-variant
 * condition tester so an expression referencing any in-game buff (e.g.
 * `burning > 3`) is recognised rather than flagged as a missing variable, even
 * when that buff is not currently active.
 *
 * Reuses collectBuffsFromTechniques (the same walk the stance condition picker
 * uses) but passes every technique in the game. The buff -> variable key forms
 * mirror getVariablesFromEntity exactly (flagged name, max_/min_ aggregates,
 * instances_ counts for multi-instance buffs, and flag/buffType groupings) so
 * the tester's symbol set matches what runtime actually exposes. Every buff is
 * also surfaced under `target.*` to mirror the opponent sub-object.
 */

// Add every variable key getVariablesFromEntity would emit for a single buff.
const addBuffKeys = (buff: Buff, out: Record<string, number>) => {
  const flaggedName = flag(buff.name);
  out[buff.name] = 0;
  out[flaggedName] = 0;
  out['max_' + flaggedName] = 0;
  out['min_' + flaggedName] = 0;

  if (buff.allowMultipleInstances) {
    out['instances_' + flaggedName] = 0;
  }

  if (buff.flag) {
    const flaggedFlag = flag(buff.flag);
    out[flaggedFlag] = 0;
    out['max_' + flaggedFlag] = 0;
    out['min_' + flaggedFlag] = 0;
    out['unique_' + flaggedFlag] = 0;
    if (buff.allowMultipleInstances) out['instances_' + flaggedFlag] = 0;
  }

  if (buff.buffType && buff.buffType !== buff.flag) {
    const flaggedType = flag(buff.buffType);
    out[flaggedType] = 0;
    out['max_' + flaggedType] = 0;
    out['min_' + flaggedType] = 0;
    out['unique_' + flaggedType] = 0;
    if (buff.allowMultipleInstances) out['instances_' + flaggedType] = 0;
    out['weakest_' + flaggedType] = 0;
    out['average_' + flaggedType] = 0;
  }
};

let cached: Record<string, number> | undefined;

export const getAllTechniqueVariables = (): Record<string, number> => {
  if (cached) return cached;

  const techniques = Object.values(techniqueMap).filter((t): t is NonNullable<typeof t> => !!t);
  const { selfBuffs, targetBuffs } = collectBuffsFromTechniques(techniques);
  const allBuffs = [...selfBuffs, ...targetBuffs];

  // Both the player and the opponent are full entities at runtime that can hold
  // any buff, so build one full key set and expose it at the top level (self)
  // and under `target.*` (opponent), matching getVariablesFromEntity.
  const out: Record<string, number> = {};
  const targetOut: Record<string, number> = {};
  for (const buff of allBuffs) {
    addBuffKeys(buff, out);
    addBuffKeys(buff, targetOut);
  }
  (out as Record<string, number | Record<string, number>>).target = targetOut;

  cached = out;
  return out;
};
