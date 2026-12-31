import type { CombatEntity } from '../types/entity';
import type { Buff } from '../types/buff';
import { flag, SECOND_SPRING_ELIGIBLE_GROUP_PREFIX } from './flag';
import {
  NO_SYMBOL,
  instancesWithStacksId,
  internSymbol,
  makeBuffSymbols,
  symbolName,
  type BuffSymbols,
  type DerivedGroupSymbols,
} from './symbolTable';
import { calculateStructuralHash } from './combatEntityHash';

/**
 * Buff-stack aggregation: the variables that expose a buff's stack count under its
 * name, its flag-safe name, its `flag` and its `buffType`, plus the per-instance
 * `unique_` / `instances_` / `max_` / `min_` derivatives.
 *
 * Built as one dict per structural hash rather than resolved per key. A stat slot
 * needs the whole set frozen together anyway: the slot is reused across a
 * generation while the entity keeps mutating, so every stat read within a step has
 * to see one consistent buff set, and capturing that snapshot is the same O(buffs)
 * walk whichever way the keys are then read.
 */

/**
 * The ids a buff contributes under, resolved once per buff instance.
 *
 * Held in a WeakMap rather than written onto the buff: dev mode deep-freezes buffs
 * after every clone, so a lazily-assigned field throws there. Keying on identity
 * also keeps the ids off anything Redux serialises. In production buffs mutate in
 * place, so an entry survives a whole round and is only re-derived when
 * cloneCombatEntity makes fresh buff objects.
 */
const symbolsByBuff = new WeakMap<Buff, BuffSymbols>();

const symbolsFor = (buff: Buff): BuffSymbols => {
  let symbols = symbolsByBuff.get(buff);
  if (symbols === undefined) {
    symbols = makeBuffSymbols(
      buff.name,
      flag(buff.name),
      buff.flag === undefined ? undefined : flag(buff.flag),
      buff.buffType === undefined || buff.buffType === buff.flag
        ? undefined
        : flag(buff.buffType),
      buff.allowMultipleInstances === true,
    );
    symbolsByBuff.set(buff, symbols);
  }
  return symbols;
};

/** Applies one allowMultipleInstances buff to a group's max_/min_/instances_
 *  totals. `countInstance` mirrors the string builder's odd guard on the flag
 *  group, which skips the instances_ bump when the flag matches the buff name. */
const foldDerived = (
  totals: Record<number, number>,
  group: DerivedGroupSymbols,
  stacks: number,
  countInstance = true,
): void => {
  totals[group.max] = Math.max(totals[group.max] ?? -Infinity, stacks);
  totals[group.min] = Math.min(totals[group.min] ?? Infinity, stacks);
  if (countInstance) totals[group.instances] = (totals[group.instances] ?? 0) + 1;
};

const addInstanceStacks = <K extends string | number>(
  totals: Record<K, number>,
  group: string,
  stacks: number,
  key: (name: string) => K,
): void => {
  const max = key('max_' + group);
  const min = key('min_' + group);
  const instances = key('instances_' + group);
  const exact = key('instances_' + group + '_' + stacks);
  totals[max] = Math.max(totals[max] ?? -Infinity, stacks);
  totals[min] = Math.min(totals[min] ?? Infinity, stacks);
  totals[instances] = (totals[instances] ?? 0) + 1;
  totals[exact] = (totals[exact] ?? 0) + 1;
};

const stringKey = (name: string): string => name;
const eligiblePlants = flag(SECOND_SPRING_ELIGIBLE_GROUP_PREFIX + 'Plant');

const addSecondSpringInstances = <K extends string | number>(
  totals: Record<K, number>,
  buff: Buff,
  key: (name: string) => K,
): void => {
  if (buff.buffType !== 'Plant' || (buff.internalState?.secondSpringUsed ?? 0) !== 0) return;
  addInstanceStacks(totals, eligiblePlants, buff.stacks, key);
  addInstanceStacks(totals, flag(SECOND_SPRING_ELIGIBLE_GROUP_PREFIX + buff.name), buff.stacks, key);
};

/** `unique_<group>` id for a group symbol id, resolved once per group. */
const uniqueIdByGroup = new Map<number, number>();
const uniqueIdFor = (groupId: number): number => {
  let id = uniqueIdByGroup.get(groupId);
  if (id === undefined) {
    id = internSymbol('unique_' + symbolName(groupId));
    uniqueIdByGroup.set(groupId, id);
  }
  return id;
};

/**
 * Aggregation totals keyed by interned symbol id: what the combat hot path reads.
 *
 * Same walk and same double-count rules as the string dict below, but with no
 * string hashing at all, because every id comes from the per-buff cache. A plain
 * integer-keyed object rather than a Map so it stays immer- and
 * serializable-check-safe when the entity rides into Redux state.
 *
 * The derivatives keep their Set/min/max bookkeeping in the string builder, so an
 * entity carrying an allowMultipleInstances buff folds that dict in. Entities
 * without one, the overwhelming majority, never build it.
 */
export function getBuffAggregationsById(entity: CombatEntity): Record<number, number> {
  const h = calculateStructuralHash(entity);
  const cached = entity._aggByIdCache;
  if (cached !== undefined && entity._aggByIdCacheHash === h) {
    return cached;
  }

  const totals: Record<number, number> = {};
  // Distinct buff names per flag / buffType group, which is what `unique_` counts.
  let groups: Map<number, Set<number>> | undefined;
  const addToGroup = (groupId: number, nameId: number): void => {
    groups ??= new Map();
    let set = groups.get(groupId);
    if (set === undefined) {
      set = new Set();
      groups.set(groupId, set);
    }
    set.add(nameId);
  };

  for (const buff of entity.buffs) {
    const stacks = buff.stacks;
    if (stacks <= 0) continue;
    const symbols = symbolsFor(buff);
    totals[symbols.name] = (totals[symbols.name] ?? 0) + stacks;
    if (symbols.flagName !== symbols.name) {
      totals[symbols.flagName] = (totals[symbols.flagName] ?? 0) + stacks;
    }
    if (symbols.flag !== NO_SYMBOL) {
      totals[symbols.flag] = (totals[symbols.flag] ?? 0) + stacks;
      addToGroup(symbols.flag, symbols.name);
    }
    if (symbols.buffType !== NO_SYMBOL) {
      totals[symbols.buffType] = (totals[symbols.buffType] ?? 0) + stacks;
      addToGroup(symbols.buffType, symbols.name);
    }

    const derived = symbols.derived;
    if (derived !== undefined) {
      addSecondSpringInstances(totals, buff, internSymbol);
      foldDerived(totals, derived.name, stacks);
      totals[instancesWithStacksId(symbolName(symbols.flagName), stacks)] =
        (totals[instancesWithStacksId(symbolName(symbols.flagName), stacks)] ?? 0) + 1;
      if (derived.flag !== undefined) {
        foldDerived(totals, derived.flag, stacks, symbols.flag !== symbols.name);
      }
      if (derived.buffType !== undefined) {
        foldDerived(totals, derived.buffType, stacks);
      }
    }
  }

  if (groups !== undefined) {
    for (const [groupId, names] of groups) {
      totals[uniqueIdFor(groupId)] = names.size;
    }
  }


  entity._aggByIdCache = totals;
  entity._aggByIdCacheHash = h;
  return totals;
}

/**
 * The full aggregation dict, cached on the entity and invalidated by its structural
 * hash. Returned by reference; treat as read-only.
 */
export function getBuffAggregationsMaster(entity: CombatEntity): Record<string, number> {
  const h = calculateStructuralHash(entity);
  const cached = entity._aggCache;
  if (cached !== undefined && entity._aggCacheHash === h) {
    return cached;
  }
  const agg = computeBuffStackAggregations(entity);
  entity._aggCache = agg;
  entity._aggCacheHash = h;
  return agg;
}

function computeBuffStackAggregations(entity: CombatEntity): Record<string, number> {
  const buffVariables: Record<string, number> = {};
  let buffFlagMap: Record<string, Set<string>> | undefined;

  for (const buff of entity.buffs) {
    if (buff.stacks <= 0) {
      continue;
    }

    const buffName = buff.name;
    const buffStacks = buff.stacks;
    const flaggedName = flag(buffName);

    buffVariables[buffName] = (buffVariables[buffName] ?? 0) + buffStacks;
    if (flaggedName !== buffName) {
      buffVariables[flaggedName] = (buffVariables[flaggedName] ?? 0) + buffStacks;
    }

    if (buff.allowMultipleInstances) {
      addInstanceStacks(buffVariables, flaggedName, buffStacks, stringKey);
      addSecondSpringInstances(buffVariables, buff, stringKey);
    }

    if (buff.flag) {
      const flaggedFlag = flag(buff.flag);
      buffVariables[flaggedFlag] = (buffVariables[flaggedFlag] ?? 0) + buffStacks;

      if (!buffFlagMap) buffFlagMap = {};
      let flagSet = buffFlagMap[buff.flag];
      if (!flagSet) {
        flagSet = new Set<string>();
        buffFlagMap[buff.flag] = flagSet;
      }
      flagSet.add(buffName);

      if (buff.allowMultipleInstances) {
        if (flaggedFlag !== buffName) {
          const insKey = 'instances_' + flaggedFlag;
          buffVariables[insKey] = (buffVariables[insKey] ?? 0) + 1;
        }
        const maxFlagKey = 'max_' + flaggedFlag;
        const minFlagKey = 'min_' + flaggedFlag;
        buffVariables[maxFlagKey] = Math.max(buffVariables[maxFlagKey] ?? -Infinity, buffStacks);
        buffVariables[minFlagKey] = Math.min(buffVariables[minFlagKey] ?? Infinity, buffStacks);
      }
    }

    if (buff.buffType && buff.buffType !== buff.flag) {
      const flaggedType = flag(buff.buffType);
      buffVariables[flaggedType] = (buffVariables[flaggedType] ?? 0) + buffStacks;

      if (!buffFlagMap) buffFlagMap = {};
      let typeSet = buffFlagMap[buff.buffType];
      if (!typeSet) {
        typeSet = new Set<string>();
        buffFlagMap[buff.buffType] = typeSet;
      }
      typeSet.add(buffName);

      if (buff.allowMultipleInstances) {
        const insKey = 'instances_' + flaggedType;
        buffVariables[insKey] = (buffVariables[insKey] ?? 0) + 1;
        const maxTypeKey = 'max_' + flaggedType;
        const minTypeKey = 'min_' + flaggedType;
        buffVariables[maxTypeKey] = Math.max(buffVariables[maxTypeKey] ?? -Infinity, buffStacks);
        buffVariables[minTypeKey] = Math.min(buffVariables[minTypeKey] ?? Infinity, buffStacks);
      }
    }
  }

  if (buffFlagMap) {
    for (const flagName in buffFlagMap) {
      buffVariables['unique_' + flag(flagName)] = buffFlagMap[flagName].size;
    }
  }

  return buffVariables;
}

/**
 * Live layer: guardian health variables (weakest_/average_ per buffType group).
 * guardianHp changes as guardians absorb damage, so these are recomputed on read
 * rather than baked into any per-generation memo.
 */
export function addGuardianGroups(entity: CombatEntity, output: Record<string, number>): void {
  const guardianGroups: Record<string, { min: number; total: number; count: number }> = {};
  for (const buff of entity.buffs) {
    if (
      buff.buffType &&
      buff.guardianHp !== undefined &&
      buff.guardianMaxHp !== undefined &&
      buff.guardianMaxHp > 0
    ) {
      const pct = buff.guardianHp / buff.guardianMaxHp;
      const groupKey = flag(buff.buffType);
      let group = guardianGroups[groupKey];
      if (!group) {
        group = { min: 1, total: 0, count: 0 };
        guardianGroups[groupKey] = group;
      }
      group.count++;
      group.total += pct;
      if (pct < group.min) group.min = pct;
    }
  }
  for (const groupKey in guardianGroups) {
    const { min, total, count } = guardianGroups[groupKey];
    output[`weakest_${groupKey}`] = min;
    output[`average_${groupKey}`] = total / count;
  }
}
