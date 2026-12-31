import type { CombatEntity } from '../types/entity';
import type { LazyScope, VariableScope } from './variableScope';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import { internSymbol, symbolName } from './symbolTable';

/**
 * The variable scope a buff's stat scaling is evaluated against, inside
 * {@link import('./getActualStat').getActualStat}.
 *
 * This used to be a flat `Record<string, number>` built by merging the entity's 65
 * stats with its ~135 buff-aggregation keys. On a heavy build that merge ran a few
 * hundred times a round, and the per-applier variant (`{ ...applier.stats, ...aggs }`)
 * ran again per debuff, for a combined six-figure count of dictionary writes per
 * round. Almost none of those keys were read: a scaling expression names a handful
 * of variables.
 *
 * So nothing is materialised. Reads resolve through the layers in the same
 * precedence the old merge produced, lowest first:
 *
 *   base stats  <  buff aggregations  <  computed maxes  <  per-buff overrides
 *
 * `stacks`, an `isItem` itemEffectiveness override, and a buff's `internalState`
 * form the per-buff layer, rewritten per buff rather than reallocating the scope.
 *
 * One instance serves one getActualStat call. It is deliberately NOT stored on the
 * entity's stat-slot memo: that memo lives in Redux state, and a class with private
 * fields breaks immer's draft round-tripping.
 */
const STACKS_ID = internSymbol('stacks');
const IE_ID = internSymbol('itemEffectiveness');
const CHARISMA_MULTIPLIER_ID = internSymbol('charismaMultiplier');
const MAXHP_ID = internSymbol('maxhp');
const COMBAT_START_MAXHP_ID = internSymbol('combatStartMaxhp');
const ALLY_COUNT_ID = internSymbol('ally_count');
const MAXBARRIER_ID = internSymbol('maxbarrier');
const MAXTOXICITY_ID = internSymbol('maxtoxicity');

export class StatScope implements LazyScope {
  /** Stats the scaling reads as plain variables. The entity's own, or an applier's
   *  for a debuff whose scaling is computed against whoever applied it. */
  private baseStats: Record<string, number>;
  /** The stat slot's FROZEN buff-stack aggregations. Always the aggregations of the
   *  entity the stat is being computed FOR, even when baseStats belongs to an
   *  applier: that mirrors the old `{ ...applier.stats, ...thisEntityAggs }` merge.
   *  Frozen rather than resolved live because a slot is reused across a generation
   *  while the entity keeps mutating, and every stat read within a step has to see
   *  one consistent buff set. */
  private readonly aggs: Record<number, number>;
  /** Opponent backing the `target` dot-accessor, when the slot has one. */
  private readonly opponent?: CombatEntity;
  private targetScope?: VariableScope;

  /** Computed maxes, layered over the raw ones in baseStats. */
  private maxes?: { maxhp: number; maxtoxicity: number; maxbarrier: number };
  /** Raw max barrier of the entity whose stat is being calculated. */
  private rawMaxBarrier = 0;
  /** Raw max health of the entity whose stat is being calculated. */
  private rawMaxHp = 0;
  /** The stat being computed. It keeps its RAW value rather than being overwritten
   *  by the computed max, matching the old `if (stat !== 'maxhp')` guards. */
  private computingStatId = -1;

  // Per-buff layer.
  private stacks = 0;
  private itemEffectiveness?: number;
  private charismaMultiplier?: number;
  private internalState?: Record<string, number>;

  constructor(
    baseStats: Record<string, number>,
    aggs: Record<number, number>,
    opponent?: CombatEntity,
    private readonly combatStartMaxhp?: number,
    private readonly allyCount = 0,
  ) {
    this.baseStats = baseStats;
    this.aggs = aggs;
    this.opponent = opponent;
  }

  /** Points the scope at a different stats source (an applier). */
  withBaseStats(baseStats: Record<string, number>): void {
    this.baseStats = baseStats;
  }

  setMaxes(
    maxes: { maxhp: number; maxtoxicity: number; maxbarrier: number },
    computingStat: string,
    rawMaxBarrier: number,
    rawMaxHp: number,
  ): void {
    this.maxes = maxes;
    this.computingStatId = internSymbol(computingStat);
    this.rawMaxBarrier = rawMaxBarrier;
    this.rawMaxHp = rawMaxHp;
  }

  /** Installs the per-buff layer, replacing whatever the previous buff left. */
  forBuff(stacks: number, internalState: Record<string, number> | undefined): void {
    this.stacks = stacks;
    this.internalState = internalState;
    this.itemEffectiveness = undefined;
    this.charismaMultiplier = undefined;
  }

  setItemEffectiveness(value: number): void {
    this.itemEffectiveness = value;
  }

  setCharismaMultiplier(value: number): void {
    this.charismaMultiplier = value;
  }

  get(name: string): number | undefined {
    return this.getById(internSymbol(name), name);
  }

  /**
   * The resolution order the old merged dict produced, highest first. `name` is
   * only needed for the two string-keyed layers (a buff's internalState, and the
   * base stats), so a caller that already holds an id pays no string cost for the
   * aggregation and max layers.
   */
  getById(id: number, name?: string): number | undefined {
    // Per-buff layer, in the order the old dict was written:
    // `{ ...shared, stacks, ...internalState }` then an itemEffectiveness
    // assignment, so IE beats internalState which beats stacks.
    if (this.itemEffectiveness !== undefined && id === IE_ID) {
      return this.itemEffectiveness;
    }
    if (this.charismaMultiplier !== undefined && id === CHARISMA_MULTIPLIER_ID) {
      return this.charismaMultiplier;
    }
    if (this.internalState !== undefined) {
      const fromState = this.internalState[name ?? symbolName(id)];
      if (fromState !== undefined) return fromState;
    }
    if (id === STACKS_ID) return this.stacks;
    if (id === COMBAT_START_MAXHP_ID) return this.combatStartMaxhp ?? this.baseStats.maxhp;
    if (id === ALLY_COUNT_ID) return this.allyCount;

    // Computed maxes, except for the max currently being computed. While
    // calculating max health or max barrier, keep its raw value available from
    // the affected entity. A debuff can be applied by its opponent, but must
    // scale from the affected entity's corresponding maximum rather than the
    // applier's.
    const maxes = this.maxes;
    if (maxes !== undefined) {
      if (id === MAXBARRIER_ID) {
        return this.computingStatId === MAXBARRIER_ID ? this.rawMaxBarrier : maxes.maxbarrier;
      }
      if (id === MAXHP_ID) {
        return this.computingStatId === MAXHP_ID ? this.rawMaxHp : maxes.maxhp;
      }
      if (id !== this.computingStatId) {
        if (id === MAXTOXICITY_ID) return maxes.maxtoxicity;
      }
    }

    // Aggregations beat base stats: the old merge spread aggs over the stats.
    const agg = this.aggs[id];
    if (agg !== undefined) return agg;

    // Not stats-only: getActualStat's fallback base dict also carries buff-name
    // keys, so every id has to be looked up here.
    return this.baseStats[name ?? symbolName(id)];
  }

  getObject(name: string): VariableScope | undefined {
    if (name !== 'target' || this.opponent === undefined) return undefined;
    // Lazy: the old scope exposed `target` as a getter that materialised the
    // opponent's whole record, and a scaling that reads it is rare.
    return (this.targetScope ??= getVariablesFromEntity(this.opponent));
  }
}
