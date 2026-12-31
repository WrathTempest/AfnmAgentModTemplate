import type { Buff, TechniqueCondition } from '../types/buff';
import type { BuffIndexes } from '../types/buffIndexes';
import type { CombatEntity } from '../types/entity';
import { combatStatCount, combatStatIndex, type CombatStatistic, type Scaling } from '../types/stat';
import { getExpressionDependencies } from './evalExpNoFloor';

// Variables whose value changes during combat from resource drain (not from a
// buff/stat change), and which therefore are NOT captured by the structural
// hash. If a buff's stat contribution reads any of these, or anything on the
// opponent (`target.*`), the entity's computed stats are not static and the
// structural-variables fast path in getVariablesFromEntity must be skipped.
const DYNAMIC_SCALAR_VARS = new Set<string>([
  'hp',
  'barrier',
  'toxicity',
  'temphp',
  'qiDroplets',
  'missingQiDroplets',
]);

// Stat keys that hold a current-resource value. A buff contributing to one of
// these can't be patched directly from entity.stats on the fast path.
const RESOURCE_STAT_KEYS = new Set<string>(['hp', 'barrier', 'toxicity', 'temphp', 'qiDroplets']);

// Dependency predicates over a single token. getExpressionDependencies returns
// the object half of a parsed dot accessor (`target`), but for an operator-free
// expression it early-outs and returns the whole token (`target.unique_X`), so
// the target check handles both forms.
const isTargetDep = (d: string): boolean => d === 'target' || d.startsWith('target.');
const isResourceDep = (d: string): boolean => DYNAMIC_SCALAR_VARS.has(d);
const isDynamicDep = (d: string): boolean => isTargetDep(d) || isResourceDep(d);

const varReads = (v: string | undefined, pred: (d: string) => boolean): boolean => {
  if (!v) return false;
  // A dotted variable (e.g. `target.hp`) is matched on its object half.
  if (v.includes('.')) return pred(v.split('.')[0]);
  return pred(v);
};

const eqnReads = (eqn: string | undefined, pred: (d: string) => boolean): boolean => {
  if (!eqn) return false;
  return getExpressionDependencies(eqn).some(pred);
};

const scalingReads = (s: Scaling | undefined, pred: (d: string) => boolean): boolean => {
  if (!s) return false;
  if (s.stat && pred(s.stat)) return true;
  if (varReads(s.scaling, pred)) return true;
  if (s.customScaling && varReads(s.customScaling.scaling, pred)) return true;
  if (eqnReads(s.eqn, pred)) return true;
  if (eqnReads(s.additiveEqn, pred)) return true;
  if (scalingReads(s.max, pred)) return true;
  if (scalingReads(s.scalingMax, pred)) return true;
  return false;
};

const conditionReads = (
  c: TechniqueCondition | undefined,
  pred: (d: string) => boolean,
): boolean => {
  if (!c) return false;
  // An hp condition reads hp/maxhp; treat it as resource-dependent.
  if (c.kind === 'hp') return pred('hp');
  if (c.kind === 'condition') return eqnReads(c.condition, pred);
  // 'buff' counts, 'chance' rolls and 'inventoryItem' checks do not vary with
  // resource drain (chance is already frozen by the existing variables cache).
  return false;
};

// True when every buff that touches a resource stat (hp/barrier/etc.) is absent,
// so getVariablesFromEntity can patch resources directly from entity.stats when
// building from a snapshot.
const noResourceStatBuffs = (buffs: Buff[]): boolean => {
  for (const buff of buffs) {
    if (!buff.stats) continue;
    for (const key in buff.stats) {
      if (RESOURCE_STAT_KEYS.has(key)) return false;
    }
  }
  return true;
};

/**
 * Detects "self-negating at end of round" buffs: buffs whose terminal
 * `onRoundEffects` action is an unconditional `negate`, so the buff's only
 * lasting effect across the round is to disappear (and apply whatever
 * side-effects it queued just before). These are the buffs the game wants to
 * run AFTER every other end-of-round effect, including the opponent's, so
 * their protective behavior is still in force when the opponent's damage
 * lands. The current key trigger is Isolated Space, which has the pattern
 * `[buffSelf(Fractured Space), negate]`. The detection only fires for the
 * unconditional form; a final negate gated by a condition would suggest the
 * buff performs meaningful behavior past that negate, which would itself
 * need to land before the consume step.
 */
export const isSelfNegatingRoundBuff = (buff: Buff): boolean => {
  const effects = buff.onRoundEffects;
  if (!effects || effects.length === 0) {
    return false;
  }
  const last = effects[effects.length - 1];
  return last.kind === 'negate' && last.condition === undefined;
};

// See BuffIndexes.statsStatic. The strict flag: computed stats are invariant
// under per-hit resource drain AND opponent changes, so a snapshot can be reused
// across them with NO staleness. Used out of a snapshot scope, where there is no
// boundary to refresh at. Cleared by any resource/target/applicationEntity
// dependency or a resource-stat buff.
const computeStatsStatic = (buffs: Buff[]): boolean => {
  if (!noResourceStatBuffs(buffs)) return false;
  for (const buff of buffs) {
    if (!buff.stats) continue;
    // A buff applied by the opponent computes its stats off the live applier
    // entity, which the structural hash does not cover.
    if (buff.applicationEntity) return false;
    if (conditionReads(buff.condition, isDynamicDep)) return false;
    for (const key in buff.stats) {
      if (scalingReads(buff.stats[key as CombatStatistic], isDynamicDep)) return false;
    }
  }
  return true;
};

/**
 * The parts of {@link computeStatsStatic} that depend only on a buff's DEFINITION.
 *
 * Exported for the Rust bake, which cannot walk scaling and condition expressions
 * at runtime. Deliberately not a second implementation: it calls the same
 * predicates this file's own check does, so the two cannot drift. The remaining
 * input, `applicationEntity`, is per-instance and stays a live check on the sim
 * side.
 */
export const buffStatsStaticFlags = (
  buff: Buff,
): { touchesResourceStat: boolean; hasStats: boolean; readsDynamic: boolean } => {
  const stats = buff.stats;
  if (!stats) {
    return { touchesResourceStat: false, hasStats: false, readsDynamic: false };
  }
  let touchesResourceStat = false;
  let readsDynamic = conditionReads(buff.condition, isDynamicDep);
  for (const key in stats) {
    if (RESOURCE_STAT_KEYS.has(key)) touchesResourceStat = true;
    if (scalingReads(stats[key as CombatStatistic], isDynamicDep)) readsDynamic = true;
  }
  return { touchesResourceStat, hasStats: true, readsDynamic };
};


/**
 * Which index buckets a buff belongs to, plus the keys it contributes under.
 *
 * Every input here is a static field of the buff, but the index is rebuilt on each
 * buff-set change (a few hundred times a round on a heavy build), so the classifying
 * was being redone for every buff every time. Deriving it once per buff instance
 * turns the rebuild into "read the plan, push into the listed buckets".
 *
 * Held in a WeakMap rather than on the buff, because dev mode deep-freezes buffs
 * after every clone.
 */
interface BuffIndexPlan {
  beforeTechnique: boolean;
  afterTechnique: boolean;
  onRound: boolean;
  onRoundLast: boolean;
  onRoundStart: boolean;
  damageIntercept: boolean;
  vfxModifiers: boolean;
  guardian: boolean;
  buffAmplifier: boolean;
  techniqueAmplifier: boolean;
  interceptBuff: boolean;
  setupPercent: boolean;
  /** Indices into `byStat`, from `combatStatIndex`. */
  statIds: number[];
  /** Trigger names this buff listens for, and whether each also listens to the
   *  opponent. Flattened from triggeredBuffEffects + blockTriggerEffects. */
  triggers: { trigger: string; listenToSelf: boolean; listenToOpponent: boolean }[];
}

const planByBuff = new WeakMap<Buff, BuffIndexPlan>();

const planFor = (buff: Buff): BuffIndexPlan => {
  let plan = planByBuff.get(buff);
  if (plan !== undefined) return plan;

  const hasRoundEffects = (buff.onRoundEffects?.length ?? 0) > 0;
  const selfNegating = hasRoundEffects && isSelfNegatingRoundBuff(buff);

  const statIds: number[] = [];
  if (buff.stats) {
    for (const key in buff.stats) {
      const id = combatStatIndex[key];
      if (id !== undefined) statIds.push(id);
    }
  }

  const triggers: { trigger: string; listenToSelf: boolean; listenToOpponent: boolean }[] = [];
  if (buff.triggeredBuffEffects) {
    for (const te of buff.triggeredBuffEffects) {
      triggers.push({
        trigger: te.trigger,
        listenToSelf: te.listenToSelf !== false,
        listenToOpponent: te.listenToOpponent === true,
      });
    }
  }
  if (buff.blockTriggerEffects) {
    for (const bte of buff.blockTriggerEffects) {
      triggers.push({ trigger: bte.trigger, listenToSelf: true, listenToOpponent: false });
    }
  }

  plan = {
    beforeTechnique: (buff.beforeTechniqueEffects?.length ?? 0) > 0,
    afterTechnique: (buff.afterTechniqueEffects?.length ?? 0) > 0,
    onRound: hasRoundEffects && !selfNegating,
    onRoundLast: selfNegating,
    onRoundStart: (buff.onRoundStartEffects?.length ?? 0) > 0,
    damageIntercept: (buff.damageInterceptorEffects?.length ?? 0) > 0,
    guardian: buff.guardianIntercept !== undefined,
    buffAmplifier: (buff.buffAmplifierEffects?.length ?? 0) > 0,
    techniqueAmplifier: (buff.techniqueAmplifierEffects?.length ?? 0) > 0,
    interceptBuff: (buff.interceptBuffEffects?.length ?? 0) > 0,
    vfxModifiers: !!buff.vfxState?.modifier,
    setupPercent: buff.setupPercent !== undefined,
    statIds,
    triggers,
  };
  planByBuff.set(buff, plan);
  return plan;
};

const emptyIndexes = (): BuffIndexes => ({
  beforeTechnique: [],
  afterTechnique: [],
  onRound: [],
  onRoundLast: [],
  onRoundStart: [],
  damageIntercept: [],
  vfxModifiers: [],
  guardian: [],
  buffAmplifier: [],
  techniqueAmplifier: [],
  interceptBuff: [],
  setupPercent: [],
  // Plain object keyed by stat name. Was previously a Map which Redux
  // Toolkit's serializableCheck flagged as non-serializable when the entity
  // ended up in store state.
  byStat: new Array<Buff[] | undefined>(combatStatCount),
  // Per-trigger pre-computed matching buff lists. Was previously
  // `Record<string, true>` (boolean) which forced triggerEffectsImpl to
  // re-filter entity.buffs on every cascade level (O(N x M) per call where
  // N is buff count and M is the number of triggeredBuffEffects per buff).
  // Storing the list directly lets triggerEffectsImpl read the matching
  // buffs in O(1) per cascade level, and the existing truthiness checks
  // (`!index[trigger]`) keep working because empty arrays are falsy.
  triggerListeners: {} as Record<string, Buff[]>,
  opponentTriggerListeners: {} as Record<string, Buff[]>,
});

/** Appends one buff to every bucket its plan names. Shared by the wholesale build
 *  and the incremental add so the two cannot drift apart. Appending (rather than
 *  inserting) is what keeps bucket order equal to entity.buffs order, which the
 *  effect-execution order depends on. */
const addToBuckets = (idx: BuffIndexes, buff: Buff): void => {
  const plan = planFor(buff);
  if (plan.beforeTechnique) idx.beforeTechnique.push(buff);
  if (plan.afterTechnique) idx.afterTechnique.push(buff);
  // Self-negating buffs go to the dedicated run-last bucket only. Their
  // protective behaviour (e.g. Isolated Space's setupPercent: 0) has to still be
  // in force when the opponent's end-of-round damage lands, so they execute after
  // every normal end-of-round effect across both combatants. Keeping them out of
  // `onRound` is what stops Phase 1 consuming them early.
  if (plan.onRound) idx.onRound.push(buff);
  if (plan.onRoundLast) idx.onRoundLast.push(buff);
  if (plan.onRoundStart) idx.onRoundStart.push(buff);
  if (plan.damageIntercept) idx.damageIntercept.push(buff);
  if (plan.guardian) idx.guardian.push(buff);
  if (plan.vfxModifiers) idx.vfxModifiers.push(buff);
  if (plan.buffAmplifier) idx.buffAmplifier.push(buff);
  if (plan.techniqueAmplifier) idx.techniqueAmplifier.push(buff);
  if (plan.interceptBuff) idx.interceptBuff.push(buff);
  if (plan.setupPercent) idx.setupPercent.push(buff);

  for (let i = 0; i < plan.statIds.length; i++) {
    const statId = plan.statIds[i];
    const list = idx.byStat[statId];
    if (list === undefined) idx.byStat[statId] = [buff];
    else list.push(buff);
  }

  for (let i = 0; i < plan.triggers.length; i++) {
    const { trigger, listenToSelf, listenToOpponent } = plan.triggers[i];
    if (listenToSelf) {
      const list = idx.triggerListeners[trigger];
      if (list === undefined) idx.triggerListeners[trigger] = [buff];
      else list.push(buff);
    }
    if (listenToOpponent) {
      const oppList = idx.opponentTriggerListeners[trigger];
      if (oppList === undefined) idx.opponentTriggerListeners[trigger] = [buff];
      else oppList.push(buff);
    }
  }
};

/** Drops one entry from a bucket list by identity. */
const dropFrom = (list: Buff[], buff: Buff): void => {
  const i = list.indexOf(buff);
  if (i !== -1) list.splice(i, 1);
};

/** Removes one buff from every bucket its plan names, leaving the index exactly as
 *  a wholesale rebuild without that buff would have produced. That equality is why
 *  emptied `byStat` slots are reset to undefined and emptied trigger lists are
 *  deleted rather than left as empty arrays: a rebuild never creates those keys,
 *  and callers distinguish the two (`!index[trigger]`). */
const removeFromBuckets = (idx: BuffIndexes, buff: Buff): void => {
  const plan = planFor(buff);
  if (plan.beforeTechnique) dropFrom(idx.beforeTechnique, buff);
  if (plan.afterTechnique) dropFrom(idx.afterTechnique, buff);
  if (plan.onRound) dropFrom(idx.onRound, buff);
  if (plan.onRoundLast) dropFrom(idx.onRoundLast, buff);
  if (plan.onRoundStart) dropFrom(idx.onRoundStart, buff);
  if (plan.damageIntercept) dropFrom(idx.damageIntercept, buff);
  if (plan.guardian) dropFrom(idx.guardian, buff);
  if (plan.vfxModifiers) dropFrom(idx.vfxModifiers, buff);
  if (plan.buffAmplifier) dropFrom(idx.buffAmplifier, buff);
  if (plan.techniqueAmplifier) dropFrom(idx.techniqueAmplifier, buff);
  if (plan.interceptBuff) dropFrom(idx.interceptBuff, buff);
  if (plan.setupPercent) dropFrom(idx.setupPercent, buff);

  for (let i = 0; i < plan.statIds.length; i++) {
    const statId = plan.statIds[i];
    const list = idx.byStat[statId];
    if (list === undefined) continue;
    dropFrom(list, buff);
    if (list.length === 0) idx.byStat[statId] = undefined;
  }

  for (let i = 0; i < plan.triggers.length; i++) {
    const { trigger, listenToSelf, listenToOpponent } = plan.triggers[i];
    if (listenToSelf) {
      const list = idx.triggerListeners[trigger];
      if (list !== undefined) {
        dropFrom(list, buff);
        if (list.length === 0) delete idx.triggerListeners[trigger];
      }
    }
    if (listenToOpponent) {
      const oppList = idx.opponentTriggerListeners[trigger];
      if (oppList !== undefined) {
        dropFrom(oppList, buff);
        if (oppList.length === 0) delete idx.opponentTriggerListeners[trigger];
      }
    }
  }
};

const buildBuffIndexes = (buffs: Buff[]): BuffIndexes => {
  const idx = emptyIndexes();
  for (const buff of buffs) addToBuckets(idx, buff);
  return idx;
};

/**
 * Returns the entity's buff index, building it lazily on first access.
 * The cache is stored on entity._buffIndexes and cleared by invalidateEntityHash.
 */
export const getBuffIndexes = (entity: CombatEntity): BuffIndexes => {
  if (entity._buffIndexes !== undefined) return entity._buffIndexes;
  const idx = buildBuffIndexes(entity.buffs);
  entity._buffIndexes = idx;
  return idx;
};

/** When set, every incremental patch is checked against a wholesale rebuild and any
 *  difference throws. Off in normal play (the comparison costs more than the rebuild
 *  it is verifying); switched on by the combat regression tests so a patch that
 *  diverges fails at the mutation that caused it rather than as a wrong fight result. */
let assertPatchedIndexes = false;
export const setBuffIndexAssert = (on: boolean): void => {
  assertPatchedIndexes = on;
};

type BucketName =
  | 'beforeTechnique'
  | 'afterTechnique'
  | 'onRound'
  | 'onRoundLast'
  | 'onRoundStart'
  | 'vfxModifiers'
  | 'damageIntercept'
  | 'guardian'
  | 'buffAmplifier'
  | 'techniqueAmplifier'
  | 'interceptBuff'
  | 'setupPercent';

const bucketNames: BucketName[] = [
  'beforeTechnique',
  'afterTechnique',
  'onRound',
  'onRoundLast',
  'onRoundStart',
  'vfxModifiers',
  'damageIntercept',
  'guardian',
  'buffAmplifier',
  'techniqueAmplifier',
  'interceptBuff',
  'setupPercent',
];

const assertMatches = (patched: BuffIndexes, entity: CombatEntity, where: string): void => {
  const fresh = buildBuffIndexes(entity.buffs);
  const fail = (what: string): never => {
    throw new Error(`buff index diverged after ${where}: ${what}`);
  };
  for (const name of bucketNames) {
    const a = patched[name];
    const b = fresh[name];
    if (a.length !== b.length) fail(`${name} length ${a.length} vs ${b.length}`);
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) fail(`${name}[${i}] identity`);
  }
  for (let s = 0; s < combatStatCount; s++) {
    const a = patched.byStat[s];
    const b = fresh.byStat[s];
    if (a === undefined || b === undefined) {
      if (a !== b) fail(`byStat[${s}] presence`);
      continue;
    }
    if (a.length !== b.length) fail(`byStat[${s}] length ${a.length} vs ${b.length}`);
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) fail(`byStat[${s}][${i}] identity`);
  }
  const triggerMaps: ('triggerListeners' | 'opponentTriggerListeners')[] = [
    'triggerListeners',
    'opponentTriggerListeners',
  ];
  for (const map of triggerMaps) {
    const a = patched[map];
    const b = fresh[map];
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of keys) {
      const la = a[k];
      const lb = b[k];
      if (la === undefined || lb === undefined) fail(`${map}.${k} presence`);
      if (la.length !== lb.length) fail(`${map}.${k} length ${la.length} vs ${lb.length}`);
      for (let i = 0; i < la.length; i++) if (la[i] !== lb[i]) fail(`${map}.${k}[${i}] identity`);
    }
  }
};

/**
 * Runs a buff-set mutation while carrying the entity's existing buff index across
 * it, patching in only what changed instead of dropping the whole index.
 *
 * The index is rebuilt on every buff-set change, and a heavy build changes the set
 * ~150 times a round with ~65 buffs each time. Almost every one of those changes is
 * a single add or a single removal, so `patch` restates it in O(1) buckets.
 *
 * Fail-safe by construction: `mutateCombatEntity` still clears `_buffIndexes` as
 * before, and this only reinstates a patched copy afterwards. Any buff-set change
 * that does NOT go through here simply leaves the index cleared and the next read
 * rebuilds it, exactly as today.
 *
 * Skipped entirely in DEV, where mutateCombatEntity replaces every buff with a fresh
 * clone, so an index holding the pre-mutation buff objects would be stale by identity.
 */
export const withBuffIndexPatch = (
  entity: CombatEntity,
  mutate: () => void,
  patch: (add: (b: Buff) => void, remove: (b: Buff) => void) => void,
  where = 'patch',
): void => {
  const prev = import.meta.env.DEV ? undefined : entity._buffIndexes;
  mutate();
  if (prev === undefined) return;
  // A persisted index from an older save may lack the modifier bucket.
  if (!prev.vfxModifiers) {
    entity._buffIndexes = undefined;
    return;
  }
  let didAdd = false;
  let didRemove = false;
  patch(
    (b) => {
      didAdd = true;
      addToBuckets(prev, b);
    },
    (b) => {
      didRemove = true;
      removeFromBuckets(prev, b);
    },
  );
  // statsStatic is an AND over every buff, so a set change moves it in one direction
  // only: adding a buff can turn it true -> false but never false -> true, and
  // removing one can turn it false -> true but never true -> false. Keeping the
  // value that cannot have changed avoids re-walking every buff's scaling and
  // condition expressions, which is what computeStatsStatic does and is more
  // expensive than the index rebuild this function exists to avoid.
  if (didAdd && didRemove) prev.statsStaticCache = undefined;
  else if (didAdd && prev.statsStaticCache === true) prev.statsStaticCache = undefined;
  else if (didRemove && prev.statsStaticCache === false) prev.statsStaticCache = undefined;
  entity._buffIndexes = prev;
  if (assertPatchedIndexes) assertMatches(prev, entity, where);
};

/**
 * Whether the entity's computed stats are invariant under per-hit resource drain
 * and under the opponent. The walk inspects every buff's scaling and condition
 * expression dependencies, so it is deferred to first read and cached on the index
 * (which is discarded whenever the buff set changes).
 */
export const isStatsStatic = (entity: CombatEntity): boolean => {
  const idx = getBuffIndexes(entity);
  let cached = idx.statsStaticCache;
  if (cached === undefined) {
    cached = computeStatsStatic(entity.buffs);
    idx.statsStaticCache = cached;
  }
  return cached;
};


/**
 * Look up the buffs that contribute to a given stat. Returns undefined when no
 * buffs in the index touch this stat (callers can skip the loop entirely).
 */
export const getBuffsForStat = (
  entity: CombatEntity,
  stat: CombatStatistic,
): Buff[] | undefined => {
  return getBuffIndexes(entity).byStat[combatStatIndex[stat]];
};
