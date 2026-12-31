import { combatStatCount, combatStatistics } from '../types/stat';

/**
 * Interns every variable name combat resolves (stat names, buff names, flags,
 * buff types) to a dense integer id.
 *
 * Combat's scopes were keyed by string, so every stat read and every buff-stack
 * lookup was a string hash into a dictionary-mode object, tens of thousands of
 * times a round on a heavy build. An id lets the hot path index an array (stats)
 * or hash a small integer (everything else), and lets a compiled expression or a
 * Scaling resolve its variable names ONCE instead of per evaluation.
 *
 * The first {@link combatStatCount} ids are the combat stats in `combatStatistics`
 * order, so `id < combatStatCount` both identifies a stat and IS its index into a
 * stat vector. Everything else is interned on first sight. The table only grows,
 * and game data is static, so it plateaus shortly after load.
 */
const idsByName = new Map<string, number>();
const namesById: string[] = [];

for (const stat of combatStatistics) {
  idsByName.set(stat, namesById.length);
  namesById.push(stat);
}

/** Absent flag / buffType. */
export const NO_SYMBOL = -1;

/** True when the id denotes a combat stat, and therefore its stat-vector index. */
export const isStatId = (id: number): boolean => id < combatStatCount;

/** Interns a name, returning its stable id. Repeat calls return the same id. */
export const internSymbol = (name: string): number => {
  const existing = idsByName.get(name);
  if (existing !== undefined) return existing;
  const id = namesById.length;
  idsByName.set(name, id);
  namesById.push(name);
  return id;
};

/** The name an id was interned from. */
export const symbolName = (id: number): string => namesById[id];

/** Number of interned symbols. Diagnostics only. */
export const symbolCount = (): number => namesById.length;

/**
 * The ids a buff contributes stack counts under. All come from static fields, so
 * this is resolved once per buff instance and cached on it (like `_staticHash`,
 * and carried forward by the spread in cloneCombatEntity). Without the cache the
 * aggregation walk would still hash the same handful of strings a few hundred
 * times a round, which is the whole cost being removed.
 *
 * `flagName` is the id of `flag(name)`; it equals `name` when flagging is a no-op,
 * which is how the aggregation walk knows not to double count.
 */
export interface BuffSymbols {
  name: number;
  flagName: number;
  flag: number;
  buffType: number;
  /** Ids for the per-instance derivative keys (max_/min_/instances_ under each of
   *  the name, flag and buffType groups). Only allowMultipleInstances buffs emit
   *  these, so they are resolved only for those buffs. */
  derived?: DerivedSymbols;
}

/** max_/min_/instances_ ids for one group, plus the group's own id. */
export interface DerivedGroupSymbols {
  max: number;
  min: number;
  instances: number;
}

export interface DerivedSymbols {
  name: DerivedGroupSymbols;
  flag?: DerivedGroupSymbols;
  buffType?: DerivedGroupSymbols;
}

const derivedGroup = (groupName: string): DerivedGroupSymbols => ({
  max: internSymbol('max_' + groupName),
  min: internSymbol('min_' + groupName),
  instances: internSymbol('instances_' + groupName),
});

/** `instances_<group>_<stacks>` id. Depends on a live stack count, so it is
 *  interned on demand and cached by the composed name. */
export const instancesWithStacksId = (groupName: string, stacks: number): number =>
  internSymbol('instances_' + groupName + '_' + stacks);

/** `flaggedFlag` / `flaggedType` are the FLAGGED spellings, already filtered for
 *  the "buffType equals flag" case the aggregation skips. */
export const makeBuffSymbols = (
  name: string,
  flaggedName: string,
  flaggedFlag: string | undefined,
  flaggedType: string | undefined,
  withDerived: boolean,
): BuffSymbols => ({
  name: internSymbol(name),
  flagName: internSymbol(flaggedName),
  flag: flaggedFlag === undefined ? NO_SYMBOL : internSymbol(flaggedFlag),
  buffType: flaggedType === undefined ? NO_SYMBOL : internSymbol(flaggedType),
  derived: withDerived
    ? {
        name: derivedGroup(flaggedName),
        flag: flaggedFlag === undefined ? undefined : derivedGroup(flaggedFlag),
        buffType: flaggedType === undefined ? undefined : derivedGroup(flaggedType),
      }
    : undefined,
});
