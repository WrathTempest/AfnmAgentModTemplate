import type { CombatEntity, LazyStatSlot } from '../types/entity';
import type { Buff } from '../types/buff';
import {
  combatStatIndex,
  CombatStatistic,
  getPercentStackMultiplier,
  multiplicativePercentStats,
  type Scaling,
} from '../types/stat';
import { evaluateScaling } from './evaluateScaling';
import { evaluateCondition } from './evaluateCondition';
import { getTechniqueSlots } from './getTechniqueSlots';
import { flag } from './flag';
import { calculateCombatEntityHash } from './combatEntityHash';
import { getBuffIndexes } from './buffIndexes';
import { StatScope } from './statScope';
import { internSymbol } from './symbolTable';
import { readVar, readVarObject, type LazyScope, type VariableScope } from './variableScope';

export interface StatContribution {
  buff: Buff;
  value: number;
  inputs?: Record<string, number | undefined>;
}

const EXPRESSION_SYNTAX_PATTERN = /[-+*/%^()<>=!&|,?:{}\.]/;

// Observe the same reads as combat, including expressions, caps and opponent variables.
function recordInputs(
  scope: VariableScope,
  inputs: NonNullable<StatContribution['inputs']>,
  prefix = '',
): LazyScope {
  return {
    get(name) {
      const value = readVar(scope, name);
      // evalExpNoFloor first probes the complete expression as a direct variable
      // for backwards compatibility. It is not an input when the scope has no
      // value for that expression and the evaluator continues parsing it.
      if (value !== undefined || !EXPRESSION_SYNTAX_PATTERN.test(name)) {
        inputs[prefix + name] = value;
      }
      return value;
    },
    getObject(name) {
      const child = readVarObject(scope, name);
      return child && recordInputs(child, inputs, prefix + name + '.');
    },
  };
}

function usesStanceLength(scaling: Scaling): boolean {
  return Boolean(
    scaling.multiplyByStanceLength ||
    scaling.divideByStanceLength ||
    (scaling.max && usesStanceLength(scaling.max)) ||
    (scaling.scalingMax && usesStanceLength(scaling.scalingMax)) ||
    (scaling.multiplier && usesStanceLength(scaling.multiplier)),
  );
}

type CombatMaxima = Pick<CombatEntity['stats'], 'maxhp' | 'maxbarrier' | 'maxtoxicity'>;

export function getActualStat(
  stat: CombatStatistic,
  entity: CombatEntity,
  actualMax: CombatMaxima,
  baseStats?: Record<string, number>,
  // Buff-stack aggregations keyed by interned id, FROZEN at stat-slot build. Must
  // not be resolved live: a slot is reused across a generation while the entity
  // mutates, and every stat read in a step has to see one consistent buff set.
  aggsById?: Record<number, number>,
  // Opponent for this entity's stat slot, so a buff scaling that reads `target.*`
  // can resolve it. Undefined when the slot is opponent-invariant.
  opponent?: CombatEntity,
  contributions?: StatContribution[],
  slot?: Pick<LazyStatSlot, 'noneTypeBoosts'>,
): number {
  const conversion = entity.barrierLife;
  if (conversion && stat === 'maxhp') return 1;
  if (
    stat === 'barrierBleed' &&
    getActualStat('barrierBleedImmunity', entity, actualMax, baseStats, aggsById, opponent) > 0
  ) {
    return 0;
  }
  const value = getBuffedStat(
    stat,
    entity.stats[stat] ?? 0,
    entity,
    actualMax,
    baseStats,
    aggsById,
    opponent,
    contributions,
    slot,
  );
  if (conversion && stat === 'maxbarrier') {
    const baseMaxes = {
      maxhp: conversion.baseMaxHp,
      maxbarrier: entity.stats.maxbarrier,
      maxtoxicity: entity.stats.maxtoxicity,
    };
    const health = getBuffedStat(
      'maxhp',
      conversion.baseMaxHp,
      entity,
      baseMaxes,
      baseStats,
      aggsById,
      opponent,
    );
    return value + (health - 1) * conversion.barrierPerHealth;
  }
  return value;
}

function getBuffedStat(
  stat: CombatStatistic,
  baseValue: number,
  entity: CombatEntity,
  actualMax: CombatMaxima,
  baseStats?: Record<string, number>,
  aggsById?: Record<number, number>,
  opponent?: CombatEntity,
  contributions?: StatContribution[],
  slot?: Pick<LazyStatSlot, 'noneTypeBoosts'>,
): number {
  let value = baseValue;

  // Use the per-entity stat→buff index instead of filtering the full buff list
  // for every stat. The index already contains only buffs whose stats[stat] is
  // defined.
  //
  // Checked BEFORE the base-stat/aggregation build below, not after. Neither is
  // read on this path, and the fallback build is not cheap: a ~60-key copy of the
  // entity's stats plus a walk of every buff. clampEntityStats asks for maxhp and
  // maxtoxicity on every entity after every step through that fallback, and on an
  // entity whose buffs do not touch those stats the whole build was discarded one
  // line later.
  const indexed = getBuffIndexes(entity).byStat[combatStatIndex[stat]];
  if (!indexed || indexed.length === 0) {
    // No buffs touch this stat. For additive stats the answer is the base; for
    // multiplicative percent stats the formula collapses to basePct as well
    // (value = (1 - (1 - basePct/100)) * 100 = basePct when no buffs apply).
    return value;
  }

  // Use pre-computed values if provided (HUGE optimization - avoids O(n) work per stat!)
  // Otherwise compute them (fallback for external callers)
  let finalBaseStats: Record<string, number>;
  let finalAggsById: Record<number, number>;

  if (baseStats && aggsById) {
    // Fast path: use pre-computed values
    finalBaseStats = baseStats;
    finalAggsById = aggsById;
  } else {
    // Slow path: compute now (for external callers)
    finalBaseStats = { ...entity.stats };
    finalAggsById = {};

    // Deliberately NOT getBuffAggregationsById: this fallback has always had its
    // own, subtly different rules (assign rather than add for the name keys, and
    // no buffType at all). Combat reaches it through the applier-itemEffectiveness
    // branch, so switching it to the canonical aggregation changes fight results.
    for (const buff of entity.buffs) {
      const flaggedName = flag(buff.name);
      finalBaseStats[buff.name] = buff.stacks;
      finalBaseStats[flaggedName] = buff.stacks;

      if (buff.flag) {
        const flagged = flag(buff.flag);
        finalBaseStats[flagged] = (finalBaseStats[flagged] ?? 0) + buff.stacks;
      }

      if (buff.stacks > 0) {
        finalAggsById[internSymbol(buff.name)] = buff.stacks;
        finalAggsById[internSymbol(flaggedName)] = buff.stacks;

        if (buff.flag) {
          const flaggedId = internSymbol(flag(buff.flag));
          finalAggsById[flaggedId] = (finalAggsById[flaggedId] ?? 0) + buff.stacks;
        }
      }
    }
  }

  const isMultiplicative = multiplicativePercentStats.has(stat);
  // A modifier that scales off its own stat reads the same base used to start the sum.
  if (baseValue !== (entity.stats[stat] ?? 0)) {
    finalBaseStats = { ...finalBaseStats, [stat]: baseValue };
  }

  // Multiplicative percent stats track a running multiplier starting at 1.
  // The base entity stat is applied as a source, then each buff source applies on top.
  // Each source uses (1 - baseValue/100)^scaleFactor so stacks decompose correctly.
  let multiplicativeMultiplier = 1;
  if (isMultiplicative) {
    const basePct = entity.stats[stat] ?? 0;
    if (basePct > 0) {
      multiplicativeMultiplier *= Math.max(0, 1 - basePct / 100);
    }
  }

  // Pre-cache the technique slots so we don't call getTechniqueSlots per buff.
  const stanceLength = getTechniqueSlots(entity.realm);

  // The scope every buff's scaling is evaluated against. Nothing is materialised:
  // StatScope resolves base stats, buff aggregations and the computed maxes on
  // read, replacing a ~200-key merge per stat slot plus another per applier per
  // debuff. One small allocation per call is far cheaper than either.
  const scope = new StatScope(
    finalBaseStats,
    finalAggsById,
    opponent,
    entity.combatStartMaxhp ?? finalBaseStats.maxhp ?? entity.stats.maxhp,
    entity.partyCount ?? entity.party?.length ?? 0,
  );
  // Synthetic Zeal evaluates max HP modifiers against the health pool before reservation.
  const rawMaxHp = stat === 'maxhp' ? baseValue : entity.stats.maxhp;
  scope.setMaxes(actualMax, stat, entity.stats.maxbarrier, rawMaxHp);

  // Lazily-computed IE for self-buffs; calculated at most once, on the first buff that uses isItem.
  // When stat === 'itemEffectiveness' fall back to the base stat to avoid infinite recursion.
  let selfItemEffectiveness: number | undefined;

  // Cache computed itemEffectiveness per applicationEntity so multiple buffs from the same
  // applier don't repeat the (expensive) recursive getActualStat calls.
  let applicationEntityIECache: Map<string, number> | undefined;

  for (const buff of indexed) {
    if (buff.stacks <= 0) continue;

    const scaling = buff.stats?.[stat];
    if (!scaling) continue;

    // A buff may scale a stat off its own internal state (e.g. a per-round
    // counter), and a debuff's scaling is computed against whoever applied it
    // rather than against this entity. Both are layers on the one scope now, so
    // there is no per-buff dict to allocate and nothing to restore afterwards:
    // forBuff overwrites the whole per-buff layer, including any isItem override
    // the previous buff installed.
    const internalState =
      buff.internalState && Object.keys(buff.internalState).length > 0
        ? buff.internalState
        : undefined;

    scope.withBaseStats(
      buff.applicationEntity
        ? (buff.applicationEntity.stats as unknown as Record<string, number>)
        : finalBaseStats,
    );
    scope.forBuff(buff.stacks, { ...buff.additionalVariables, ...internalState });

    const inputs: StatContribution['inputs'] =
      contributions && (stat === 'power' || stat === 'artefactpower') ? {} : undefined;
    const variables = inputs ? recordInputs(scope, inputs) : scope;
    if (inputs && buff.condition?.kind === 'buff' && buff.condition.buff === 'self') {
      inputs.stacks = buff.stacks;
    }

    if (buff.condition && !evaluateCondition(buff.condition, variables, buff.stacks)) continue;

    // Only compute itemEffectiveness when this buff actually uses isItem scaling.
    if (scaling.isItem) {
      let ieValue: number;
      // For debuffs, item scaling should use the applier's final computed item effectiveness.
      if (buff.applicationEntity && stat !== 'itemEffectiveness') {
        if (!applicationEntityIECache) applicationEntityIECache = new Map();
        const cacheKey =
          buff.applicationEntity._cachedHash ?? calculateCombatEntityHash(buff.applicationEntity);
        let cached = applicationEntityIECache.get(cacheKey);
        if (cached === undefined) {
          const applicationBaseMax = {
            maxhp: buff.applicationEntity.stats.maxhp,
            maxtoxicity: buff.applicationEntity.stats.maxtoxicity,
            maxbarrier: buff.applicationEntity.stats.maxbarrier,
          };
          const applicationActualMax = {
            maxhp: getActualStat('maxhp', buff.applicationEntity, applicationBaseMax),
            maxtoxicity: getActualStat('maxtoxicity', buff.applicationEntity, applicationBaseMax),
            maxbarrier: getActualStat('maxbarrier', buff.applicationEntity, applicationBaseMax),
          };
          cached = getActualStat('itemEffectiveness', buff.applicationEntity, applicationActualMax);
          applicationEntityIECache.set(cacheKey, cached);
        }
        ieValue = cached;
      } else {
        if (selfItemEffectiveness === undefined) {
          selfItemEffectiveness =
            stat !== 'itemEffectiveness'
              ? getActualStat('itemEffectiveness', entity, actualMax, finalBaseStats, finalAggsById)
              : (finalBaseStats['itemEffectiveness'] ?? 0);
        }
        ieValue = selfItemEffectiveness;
      }
      // Lives in the per-buff layer, so the next buff's forBuff clears it and the
      // scope needs no save/restore bookkeeping.
      scope.setItemEffectiveness(ieValue);
    }

    if (scaling.scalesWithCharisma) {
      scope.setCharismaMultiplier(
        buff.applicationEntity?.charismaMultiplier ?? entity.charismaMultiplier ?? 1,
      );
    }

    const buffValue = evaluateScaling(scaling, variables, stanceLength);
    if (inputs && usesStanceLength(scaling)) inputs.stanceLength = stanceLength;

    // A scoped boost must never contribute to the global neutral stat.
    if (stat === 'noneBoost' && buff.noneType) {
      if (slot) {
        const boosts: Record<string, number> = (slot.noneTypeBoosts ??= Object.create(null));
        boosts[buff.noneType] = (boosts[buff.noneType] ?? 0) + buffValue;
      }
      continue;
    }

    if (isMultiplicative) {
      const baseValue = scaling.value;
      const multiplier =
        baseValue === 0 ? 1 : getPercentStackMultiplier(baseValue, buffValue / baseValue);
      multiplicativeMultiplier *= multiplier;
      // Show this source after its own scaling and stacks, independent of buff order.
      contributions?.push({ buff, value: (1 - multiplier) * 100, inputs });
    } else {
      value += buffValue;
      contributions?.push({ buff, value: buffValue, inputs });
    }
  }

  if (isMultiplicative) {
    value = (1 - multiplicativeMultiplier) * 100;
  }

  return value;
}
