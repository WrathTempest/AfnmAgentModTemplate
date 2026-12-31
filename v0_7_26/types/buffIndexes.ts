import type { Buff } from './buff';

/**
 * Per-entity indexes built by walking entity.buffs once, then read repeatedly
 * during combat to avoid filtering the full buff list per category lookup.
 *
 * Invariant: indexes hold direct references into entity.buffs. They are valid
 * only while that array's contents are unchanged. cloneCombatEntity does not
 * carry the cache forward; invalidateEntityHash clears it after any mutation
 * routed through mutateCombatEntity.
 */
export interface BuffIndexes {
  beforeTechnique: Buff[];
  afterTechnique: Buff[];
  onRound: Buff[];
  /**
   * Subset of `onRound` whose final `onRoundEffects` entry is an unconditional
   * `negate`. The buff's terminal action at end-of-round is to consume itself
   * (for example Isolated Space). These are pushed into a separate run-last
   * bucket so they execute AFTER every other end-of-round effect across both
   * combatants. Without the bucket, a self-clearing buff would be gone before
   * the opponent's end-of-round damage lands, and its protective setupPercent
   * would not block that incoming damage.
   */
  onRoundLast: Buff[];
  onRoundStart: Buff[];
  damageIntercept: Buff[];
  vfxModifiers: Buff[];
  guardian: Buff[];
  buffAmplifier: Buff[];
  techniqueAmplifier: Buff[];
  /** Buffs carrying `interceptBuffEffects`. createBuff consults these on every
   *  buff application, which on a heavy build is several hundred times a round, and
   *  was flat-mapping the entire buff list to find the handful that have any. */
  interceptBuff: Buff[];
  /** Buffs carrying a `setupPercent`, in entity.buffs order. dealDamage, heal,
   *  barrier and damageSelf each want the FIRST such buff, so `[0]` here is what
   *  `buffs.find((e) => e.setupPercent !== undefined)` returned. */
  setupPercent: Buff[];
  // Buffs contributing to each stat, indexed by `combatStatIndex`. A dense array
  // rather than a name-keyed object: getActualStat probes this thousands of times a
  // round, and an integer index avoids the string hash on every one. A plain array
  // also keeps the CombatEntity Redux-serializable when the index is cached on it.
  byStat: (Buff[] | undefined)[];
  // Pre-computed matching buff lists keyed by trigger name. The lists hold
  // direct references into entity.buffs, so callers must copy before sorting
  // (triggerEffectsImpl does this on every cascade level). triggerListeners
  // covers source-side listeners (triggeredBuffEffects of any kind +
  // blockTriggerEffects); opponentTriggerListeners covers only the
  // listenToOpponent triggers, checked when this entity is the opponent.
  // Plain objects (not Maps) for the same Redux-serializability reason as byStat.
  // Truthiness checks (`!index[trigger]`) keep working because empty arrays
  // are falsy.
  triggerListeners: Record<string, Buff[]>;
  opponentTriggerListeners: Record<string, Buff[]>;
  // Strict: computed stats are invariant under per-hit resource drain
  // (hp/barrier/toxicity/temphp/qiDroplets) AND opponent changes, so a snapshot
  // can be reused with NO staleness. Used OUTSIDE a snapshot scope (where there
  // is no boundary to refresh at). Cleared by any resource/target/applicationEntity
  // dependency or a resource-stat buff. See getVariablesFromEntity.
  // Computed lazily on first read via `isStatsStatic`, and cached here. A plain
  // field rather than an accessor: defining a getter turns this whole index object
  // into a dictionary-mode object, and getActualStat reads `byStat` off it
  // thousands of times a round.
  statsStaticCache?: boolean;
}
