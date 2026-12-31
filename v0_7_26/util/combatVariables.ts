import type { CombatEntity, LazyStatSlot } from '../types/entity';
import {
  CombatStatistic,
  combatStatCount,
  combatStatIndex,
  combatStatistics,
  multiplicativePercentStats,
} from '../types/stat';
import { realms } from '../types/realm';
import { getActualStat, type StatContribution } from './getActualStat';
import { calculateMitigation } from './calculateDamage';
import { flag } from './flag';
import { RESOURCE_STATS, calculateStructuralHash } from './combatEntityHash';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import {
  addGuardianGroups,
  getBuffAggregationsById,
  getBuffAggregationsMaster,
} from './buffAggregations';
import { internSymbol } from './symbolTable';
import type { OriginalSnapshot } from './originalSnapshotVars';
import type { LazyScope, VariableScope } from './variableScope';
import { getTotalWeaponTemper, TOTAL_WEAPON_TEMPER_VARIABLE } from './weaponTemper';

const RESOURCE_SET = new Set<string>(RESOURCE_STATS);

// The same membership keyed by stat index, so the check on the hot path is an array
// probe rather than a second string-hashed Set lookup. Sparse by construction: a
// resource stat that is somehow not in combatStatIndex simply leaves its slot unset
// and falls through to the RESOURCE_SET test below.
const RESOURCE_BY_INDEX: boolean[] = new Array<boolean>(combatStatCount).fill(false);
for (const stat of RESOURCE_STATS) {
  const idx = combatStatIndex[stat];
  if (idx !== undefined) RESOURCE_BY_INDEX[idx] = true;
}

// Memoized flag function - regex is expensive, cache the results.
const flagCache = new Map<string, string>();
const memoFlag = (n: string): string => {
  let r = flagCache.get(n);
  if (r === undefined) {
    r = flag(n);
    flagCache.set(n, r);
  }
  return r;
};

// ---------------------------------------------------------------------------
// CombatVariables
// ---------------------------------------------------------------------------
//
// A lazily-evaluated variables scope for combat expression evaluation. Each name
// is computed the FIRST time it is read and memoised on the object, so nothing is
// built that no expression touches (the eager builder produced ~200 keys of which
// a given evaluation reads a handful). The object is created fresh per
// getVariablesFromEntity call and holds a point-in-time view: expensive computed
// stats are shared across calls via a per-generation memo on the entity, while
// current resources / buff counts are read live on first access.
//
// Reads go through get(); scopes that inject values (a per-buff `stacks`, an
// effect's captured state) use child()/set() instead of a spread. It also serves
// directly as a read source for the expression evaluator (evalExpNoFloor pulls
// only the symbols an expression names).

// Upper bound on distinct opponent slots kept in one stat memo. Well above any real
// party size, so live opponents are never evicted in normal play; it only caps the
// dead-slot churn that paced combat's per-step opponent cloning would otherwise leak
// into the memo (which rides into Redux state). See statSlot.
const MAX_OPP_SLOTS = 16;

/** The scope surface a buff execution needs: the lazy reads plus the two mutators
 *  executeBuff uses. Satisfied by CombatVariables and by DeferredCombatVariables. */
export interface BuffScope extends LazyScope {
  has(name: string): boolean;
  set(name: string, value: number): void;
  child(overrides: Record<string, number>): CombatVariables;
}

/**
 * A CombatVariables that is not built until something reads it.
 *
 * executeBuff builds a buff's scope before running its effects, but most executions
 * never read a variable: on the lag build, 844 scopes are built a round and 334 are
 * read. Building one allocates three CombatVariables, two Maps and five closures,
 * and for a debuff it also walks the applier's whole buff list twice. Deferring all
 * of that to the first access costs one small object when it turns out to be needed
 * and nothing when it is not.
 */
export class DeferredCombatVariables implements BuffScope {
  private built?: CombatVariables;

  constructor(private readonly build: () => CombatVariables) {}

  private scope(): CombatVariables {
    return (this.built ??= this.build());
  }

  get(name: string): number | undefined {
    return this.scope().get(name);
  }

  getObject(name: string): VariableScope | undefined {
    return this.scope().getObject(name);
  }

  has(name: string): boolean {
    return this.scope().has(name);
  }

  set(name: string, value: number): void {
    this.scope().set(name, value);
  }

  child(overrides: Record<string, number>): CombatVariables {
    return this.scope().child(overrides);
  }
}

export class CombatVariables implements LazyScope {
  entity!: CombatEntity;
  opponent?: CombatEntity;

  // Memo key for the per-generation stat block and the opponent slot within it.
  private statKey = '';
  private oppSlot = '';
  // True when this entity's computed stats are invariant under resource drain and
  // under the opponent (BuffIndexes.statsStatic). Supplied by getVariablesFromEntity,
  // which already resolves it to pick the opponent slot, so statSlot does not have to
  // recompute it (nor import buffIndexes, which would close an import cycle).
  private oppInvariant = false;

  // Per-object resolved-value memo (a key present here, even 0, is resolved).
  private v: Record<string, number> = {};
  // set()/child()/derive() injected overrides, checked before any computation.
  // Also serves as the memo for resolved evaluator results.
  private overrides?: Record<string, number>;
  // Parent scope for child()/derive(): non-overridden reads delegate to it.
  private parent?: CombatVariables;
  // Custom on-demand evaluators (e.g. a buff's `power`/`artefactpower`), computed
  // the first time the key is read and memoised into `overrides`.
  private evaluators?: Map<string, () => number | undefined>;
  // Named child scopes for dot access (e.g. `target` pointing at ANOTHER entity's
  // CombatVariables, so its cached stats are shared; `original` a captured record).
  private childScopes?: Map<string, VariableScope>;
  // Lazily-built opponent scope for the default `target` / `target.*`.
  private targetScope?: CombatVariables;
  // Buff-stack aggregation snapshot, captured on first buff-count access and then
  // held for this scope's lifetime. getBuffAggregationsMaster returns an object
  // cached by structural hash and REPLACED (never mutated) when buffs change, so
  // holding the reference freezes every buff count to the entity state at first
  // access. This matches the pre-lazy-rework record semantics: a buff's effect
  // sequence sees a consistent buff set, so a stack count read early (e.g. Blood
  // Corruption's damageSelf) stays stable across a nested trigger that adds stacks
  // mid-resolution (its consumeSelf must see the pre-trigger count, not the live
  // one). Counts are still live ACROSS scopes: each getVariablesFromEntity builds a
  // fresh CombatVariables that captures the aggregations current at its creation.
  private aggsSnapshot?: Record<number, number>;
  // Pre-technique `original_*` values, on a layer withOriginals built.
  private originals?: OriginalSnapshot;

  init(
    entity: CombatEntity,
    opponent: CombatEntity | undefined,
    statKey: string,
    oppSlot: string,
    oppInvariant: boolean,
  ): this {
    this.entity = entity;
    this.opponent = opponent;
    this.statKey = statKey;
    this.oppSlot = oppSlot;
    this.oppInvariant = oppInvariant;
    return this;
  }

  set(name: string, value: number): void {
    (this.overrides ??= {})[name] = value;
  }

  has(name: string): boolean {
    return this.get(name) !== undefined;
  }

  get(name: string): number | undefined {
    if (this.overrides !== undefined) {
      const o = this.overrides[name];
      if (o !== undefined) return o;
    }
    if (this.evaluators !== undefined) {
      const evaluator = this.evaluators.get(name);
      if (evaluator !== undefined) {
        const value = evaluator();
        if (value !== undefined) (this.overrides ??= {})[name] = value;
        return value;
      }
    }
    if (this.originals !== undefined) {
      const original = this.originals.get(name);
      if (original !== undefined) return original;
    }
    if (this.parent !== undefined) return this.parent.get(name);

    const cached = this.v[name];
    if (cached !== undefined) return cached;

    const value = this.compute(name);
    if (value !== undefined) this.v[name] = value;
    return value;
  }

  // Returns a named child scope for dot access (`obj.prop`). An explicit child
  // scope (e.g. a buff's `target` pointing at the applier, or `original`) wins;
  // otherwise the default `target` resolves to this entity's opponent, built
  // lazily and shared. Delegates to the parent so a child() layer inherits its
  // parent's child scopes.
  getObject(name: string): VariableScope | undefined {
    if (this.childScopes !== undefined) {
      const scope = this.childScopes.get(name);
      if (scope !== undefined) return scope;
    }
    if (name === 'original' && this.originals !== undefined) return this.originals.objectScope;
    if (this.parent !== undefined) return this.parent.getObject(name);
    if (name === 'noneTypeAffinities') return this.entity.noneTypeAffinities;
    if (name === 'noneTypeBoosts') {
      this.get('noneBoost');
      return this.statSlot().noneTypeBoosts;
    }
    if (name !== 'target') return undefined;
    if (this.targetScope !== undefined) return this.targetScope;
    if (this.opponent === undefined) return undefined;
    this.targetScope = getVariablesFromEntity(this.opponent);
    return this.targetScope;
  }

  // Creates a layered scope that overrides the given keys and delegates every
  // other read (and all dot access / evaluators) to this scope. Replaces
  // `{ ...variables, ...overrides }`.
  child(overrides: Record<string, number>): CombatVariables {
    const c = new CombatVariables();
    c.entity = this.entity;
    c.opponent = this.opponent;
    c.parent = this;
    c.overrides = overrides;
    return c;
  }

  // Layers the `original_*` namespace over this scope. Its own field rather than
  // child() overrides because the snapshot is shared across a technique's effects,
  // and an overrides record is what set() writes into.
  withOriginals(originals: OriginalSnapshot): CombatVariables {
    const c = new CombatVariables();
    c.entity = this.entity;
    c.opponent = this.opponent;
    c.parent = this;
    c.originals = originals;
    return c;
  }

  // Creates a hierarchical scope over this one with optional eager `overrides`,
  // on-demand `evaluators` (custom derived values), and named `childScopes` (dot
  // access targets). Everything not provided delegates to this parent scope, so
  // the parent's cached stats/aggregations are reused. Used to build a buff's
  // variable scope on top of the holder's lazy entity variables.
  derive(config: {
    overrides?: Record<string, number>;
    evaluators?: Map<string, () => number | undefined>;
    childScopes?: Map<string, VariableScope>;
  }): CombatVariables {
    const c = new CombatVariables();
    c.entity = this.entity;
    c.opponent = this.opponent;
    c.parent = this;
    c.overrides = config.overrides;
    c.evaluators = config.evaluators;
    c.childScopes = config.childScopes;
    return c;
  }

  private compute(name: string): number | undefined {
    const entity = this.entity;
    const stats = entity.stats;

    // One index lookup replaces the STAT_SET membership test plus the string-keyed
    // read inside computeStat: a hit gives both "is this a stat" and the slot
    // position its computed value is memoised at. Checked before the resource test
    // because 85% of computes are stat reads, and the resource answer falls out of
    // the same index.
    const statIdx = combatStatIndex[name];
    if (statIdx !== undefined) {
      // A resource scalar keeps its live raw value rather than resolving through the
      // slot, which is what the RESOURCE_SET check ahead of this used to decide.
      if (RESOURCE_BY_INDEX[statIdx]) return stats[name] ?? 0;
      return this.computeStat(name, statIdx);
    }

    if (RESOURCE_SET.has(name)) return stats[name] ?? 0;

    if (name === TOTAL_WEAPON_TEMPER_VARIABLE) {
      return getTotalWeaponTemper(entity.buffs);
    }

    switch (name) {
      case 'ally_count':
        return entity.partyCount ?? entity.party?.length ?? 0;
      case 'vitalityMultiplier':
        return entity.vitalityMultiplier ?? 1;
      case 'defensivePowerMultiplier':
        return entity.defensivePowerMultiplier ?? 1;
      case 'base_maxhp':
        return entity.barrierLife?.baseMaxHp ?? stats.maxhp;
      case 'combatStartMaxhp':
        return entity.combatStartMaxhp ?? stats.maxhp;
      case 'charismaMultiplier':
        return entity.charismaMultiplier ?? 1;
      case 'round':
        // 1-based to match the round number the player sees in the UI and in
        // the "Round N Started" log (see CombatHeader.tsx, which displays
        // combatState.roundNum + 1, and endRound in roundHandling.ts, which
        // seeds entity.currentRound from the still 0-based roundNum). Without
        // the +1 a "Round is equal to 1" conditional fires on the round the UI
        // labels "Round 2" instead of the round labelled "Round 1" (issue
        // #8589). Pre-round-1 baseline: undefined currentRound defaults to 0
        // here, giving a UI of "Round 1" so the very first round also matches
        // what the player expects when they pick "Round = 1".
        return (entity.currentRound ?? 0) + 1;
      case 'enemyCount':
        return entity.enemyCount ?? 1;
      case 'missingQiDroplets':
        return Math.max(0, (entity.maxqiDroplets ?? 0) - (stats.qiDroplets ?? 0));
      case 'qiDropletsUsed':
        return entity.qiDropletsUsed ?? 0;
      case 'defenseMitigation':
        return calculateMitigation(this.get('defense') ?? 0, entity.realm, entity.realmProgress);
      case 'realm':
        // Realm as a realms-array index so stance rules can compare `target.realm` numerically.
        return realms.indexOf(entity.realm);
    }

    if (name.startsWith('base_')) return stats[name.slice(5)] ?? 0;

    if (name.startsWith('weakest_') || name.startsWith('average_')) {
      return this.resolveGuardian(name);
    }

    return this.resolveBuffKey(name);
  }

  // Returns (building on miss) the per-generation stat slot for this entity and
  // opponent. Shared across every CombatVariables of the same generation so the
  // expensive getActualStat block is computed at most once per accessed stat per
  // generation.
  private statSlot(): LazyStatSlot {
    const entity = this.entity;
    const stamp = entity._statStamp ?? 0;
    // Cross-generation reuse applies ONLY in a snapshot scope ('g' keys), where all
    // stat-affecting mutations flow through mutateCombatEntity and bump _statStamp.
    // Out of scope (tooltips / UI, 's' and 'd' keys) the key itself encodes content
    // (structural / full hash) and callers may mutate stats directly without a stamp
    // bump, so a key mismatch there must always rebuild.
    const inScope = this.statKey.charCodeAt(0) === 103; // 'g'
    let memo = entity._lazyStatMemo;
    if (memo === undefined || memo.key !== this.statKey) {
      // Generation boundary. In scope, if the entity has not mutated since these
      // slots were built (stamp unchanged), the entity-derived data
      // (base/aggs/maxes/scope) is still valid, so adopt the new generation key and
      // keep the slots, skipping the rebuild. Within a generation (key match) this
      // whole block is skipped, preserving the intra-generation freeze.
      // The entity may have mutated, but when it is statsStatic its computed stats
      // are invariant under per-hit resource drain and under the opponent (that is
      // exactly what the flag certifies). The stamp bumps on every hp/barrier change,
      // so on its own it rejects slots that are still perfectly valid. Fall back to
      // the structural hash, which excludes the resource scalars: unchanged means
      // nothing a computed stat depends on has moved, so keep the slots.
      const existing = memo;
      if (
        inScope &&
        existing !== undefined &&
        (existing.entStamp === stamp ||
          (this.oppInvariant && existing.entStructural === calculateStructuralHash(entity)))
      ) {
        existing.key = this.statKey;
        existing.entStamp = stamp;
        memo = existing;
      } else {
        memo = {
          key: this.statKey,
          entStamp: stamp,
          entStructural: calculateStructuralHash(entity),
          byOpp: {},
        };
        entity._lazyStatMemo = memo;
      }
    }
    let entry = memo.byOpp[this.oppSlot];
    if (entry === undefined) {
      // Bound byOpp. Adopting the key above keeps slots across generations, but paced
      // combat clones the opponent every step, so its identity (the byOpp key) churns
      // and dead slots would pile up here without limit. This memo lives in Redux
      // state, so the DEV serializableCheck walks the growing map every dispatch
      // (firing each slot's scope.target getter) and combat grinds to a halt. Dead
      // slots are keyed by opponent identities that never recur, so evicting them is
      // safe; a rare live overflow (a large party) just rebuilds on next access. The
      // '' (no-opponent) slot is genuinely reused, so it is preserved. Burst / in-place
      // combat keeps a single opponent identity per round and never trips this.
      if (Object.keys(memo.byOpp).length >= MAX_OPP_SLOTS) {
        const noOpp = memo.byOpp[''];
        memo.byOpp = noOpp !== undefined ? { '': noOpp } : {};
      }
      entry = { slot: this.buildStatSlot(), oppStamp: this.opponentStamp(), vKey: this.statKey };
      memo.byOpp[this.oppSlot] = entry;
    } else if (inScope && entry.vKey !== this.statKey) {
      // First read of this opponent slot in a new generation. The entity is known
      // unchanged (handled above); a slot's only other input is the opponent, whose
      // `target.*` values are baked into scope. Re-check the opponent stamp once per
      // generation (not per read, so the intra-generation freeze holds): rebuild the
      // slot only if the opponent has mutated, else adopt the key and reuse it.
      const oppStamp = this.opponentStamp();
      if (entry.oppStamp === oppStamp) {
        entry.vKey = this.statKey;
      } else {
        entry = { slot: this.buildStatSlot(), oppStamp, vKey: this.statKey };
        memo.byOpp[this.oppSlot] = entry;
      }
    }
    return entry.slot;
  }

  private opponentStamp(): number {
    // The no-opponent slot carries no `target` getter and no opponent-derived
    // values (see buildStatSlot), so the opponent cannot invalidate it. Reporting a
    // constant here keeps a statsStatic entity's shared '' slot alive across the
    // opponent's own per-hit mutations.
    if (this.oppSlot === '') return 0;
    return this.opponent !== undefined ? (this.opponent._statStamp ?? 0) : 0;
  }

  private buildStatSlot(): LazyStatSlot {
    const entity = this.entity;
    // Frozen for the slot's lifetime, in the id-keyed form the scaling scope reads.
    const aggs = getBuffAggregationsById(entity);
    const rawMax = {
      maxhp: entity.stats.maxhp,
      maxtoxicity: entity.stats.maxtoxicity,
      maxbarrier: entity.stats.maxbarrier,
    };
    // A snapshot of the entity's stats, frozen for the slot's lifetime: the slot is
    // reused within a generation while the entity keeps mutating, so the scaling
    // scope must not see later resource drain.
    const base: Record<string, number> = { ...entity.stats };

    // The opponent a buff scaling can reach through `target.*`. statsStatic entities
    // share the '' slot and never resolve it, so it is left undefined there.
    const opponent = this.oppSlot !== '' ? this.opponent : undefined;

    // The three maxes see the RAW values: getActualStat installs `rawMax` as the max
    // layer, and rawMax IS what `base` already holds, so this reproduces the old
    // `if (stat !== 'maxhp')` arrangement exactly.
    const maxes = {
      maxhp: getActualStat('maxhp', entity, rawMax, base, aggs, opponent),
      maxtoxicity: getActualStat('maxtoxicity', entity, rawMax, base, aggs, opponent),
      maxbarrier: getActualStat('maxbarrier', entity, rawMax, base, aggs, opponent),
    };
    const values: number[] = new Array<number>(combatStatCount).fill(NaN);
    values[combatStatIndex.maxhp] = maxes.maxhp;
    values[combatStatIndex.maxtoxicity] = maxes.maxtoxicity;
    values[combatStatIndex.maxbarrier] = maxes.maxbarrier;
    return { base, aggs, maxes, values, opponent };
  }

  private computeStat(name: string, statIdx: number): number {
    const slot = this.statSlot();
    const cached = slot.values[statIdx];
    if (!Number.isNaN(cached)) return cached;

    const entity = this.entity;
    let value: number;
    if (name === 'critchance' && entity.noCrit) {
      value = 0;
    } else {
      value = getActualStat(
        name as CombatStatistic,
        entity,
        slot.maxes,
        slot.base,
        slot.aggs,
        slot.opponent,
        undefined,
        slot,
      );
      if (name === 'critchance') {
        value = Math.max(0, value);
      } else if (name === 'power') {
        // Weakness reduces attacker power multiplicatively (mirrors the eager path).
        const weakness = this.get('weakness') ?? 0;
        value = Math.floor(value * Math.max(0.1, 1 - weakness / 100));
      }
    }
    slot.values[statIdx] = value;
    return value;
  }

  private resolveGuardian(name: string): number | undefined {
    const wantWeakest = name.startsWith('weakest_');
    // 'weakest_' and 'average_' are both 8 chars.
    const groupKey = name.slice(8);
    let min = 1;
    let total = 0;
    let count = 0;
    for (const buff of this.entity.buffs) {
      if (
        buff.buffType &&
        buff.guardianHp !== undefined &&
        buff.guardianMaxHp !== undefined &&
        buff.guardianMaxHp > 0 &&
        memoFlag(buff.buffType) === groupKey
      ) {
        const pct = buff.guardianHp / buff.guardianMaxHp;
        count++;
        total += pct;
        if (pct < min) min = pct;
      }
    }
    if (count === 0) return undefined;
    return wantWeakest ? min : total / count;
  }

  // Resolves a buff-derived aggregation key (a buff's stack count by
  // name/flag/buffType, the unique_X distinct counts, and the per-instance
  // max_/min_/instances_ derivatives). All are produced by
  // computeBuffStackAggregations, so a single frozen-snapshot lookup covers every
  // case and keeps a scope's buff counts consistent across a nested mutation.
  private resolveBuffKey(name: string): number | undefined {
    // Captured once per scope, exactly as the master dict was, so a nested
    // mutation cannot move a count this scope has already started reading.
    const aggs = (this.aggsSnapshot ??= getBuffAggregationsById(this.entity));
    return aggs[internSymbol(name)];
  }

  // Resolve exact per-buff stat effects for the statistics tooltip. The total
  // still comes from the same lazy stat evaluator used by combat.
  getStatBreakdown(stat: CombatStatistic): { base: number; buffs: StatContribution[] } {
    if ((stat === 'critchance' && this.entity.noCrit) || RESOURCE_SET.has(stat)) {
      return { base: this.get(stat) ?? 0, buffs: [] };
    }

    const slot = this.statSlot();
    const contributions: StatContribution[] = [];
    const rawTotal = getActualStat(
      stat,
      this.entity,
      slot.maxes,
      slot.base,
      slot.aggs,
      slot.opponent,
      contributions,
    );
    const buffTotal = contributions.reduce((sum, contribution) => sum + contribution.value, 0);
    const base =
      stat === 'power'
        ? this.entity.stats.power
        : multiplicativePercentStats.has(stat)
          ? (this.entity.stats[stat] ?? 0)
          : rawTotal - buffTotal;

    return { base, buffs: contributions };
  }

  // Materialises the full variables record (every aggregation + computed stat +
  // derived scalar + the opponent's record under `target`). Used by cold callers
  // (tooltips, entity creation, UI) that need a plain dict; combat hot paths read
  // via get() instead. Byte-identical to the eager builder's output.
  asRecord(): Record<string, number> {
    if (this.parent !== undefined) {
      const base = this.parent.asRecord();
      if (this.overrides !== undefined) {
        for (const k in this.overrides) base[k] = this.overrides[k];
      }
      return base;
    }

    const out: Record<string, number> = {};
    const aggs = getBuffAggregationsMaster(this.entity);
    for (const k in aggs) out[k] = aggs[k];
    for (const stat of combatStatistics) {
      out[stat] = this.get(stat) ?? 0;
    }
    out['vitalityMultiplier'] = this.get('vitalityMultiplier') ?? 1;
    out['defensivePowerMultiplier'] = this.get('defensivePowerMultiplier') ?? 1;
    out['base_power'] = this.entity.stats.power;
    out['base_maxhp'] = this.get('base_maxhp') ?? this.entity.stats.maxhp;
    out['combatStartMaxhp'] = this.get('combatStartMaxhp') ?? this.entity.stats.maxhp;
    out['defenseMitigation'] = this.get('defenseMitigation') ?? 0;
    out['missingQiDroplets'] = this.get('missingQiDroplets') ?? 0;
    out['round'] = this.get('round') ?? 0;
    out['enemyCount'] = this.get('enemyCount') ?? 1;
    out['ally_count'] = this.get('ally_count') ?? 0;
    out['charismaMultiplier'] = this.get('charismaMultiplier') ?? 1;
    out['realm'] = this.get('realm') ?? 0;
    out[TOTAL_WEAPON_TEMPER_VARIABLE] = this.get(TOTAL_WEAPON_TEMPER_VARIABLE) ?? 0;
    addGuardianGroups(this.entity, out);
    const { noneTypeAffinities } = this.entity;
    const { noneTypeBoosts } = this.statSlot();
    if (noneTypeAffinities) Object.assign(out, { noneTypeAffinities });
    if (noneTypeBoosts) Object.assign(out, { noneTypeBoosts });
    if (this.opponent !== undefined) {
      (out as Record<string, number | Record<string, number>>)['target'] = getVariablesFromEntity(
        this.opponent,
      ).asRecord();
    }
    if (this.overrides !== undefined) {
      for (const k in this.overrides) out[k] = this.overrides[k];
    }
    return out;
  }
}
