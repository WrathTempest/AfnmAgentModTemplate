import { CombatEntity } from '../types/entity';

/**
 * The only sanctioned way to mutate a CombatEntity's stats or buffs.
 *
 * DEV:  stats and buffs are deep-frozen after every clone (see cloneCombatState).
 *       This function temporarily replaces them with mutable copies, runs your
 *       recipe, then re-freezes.  Any direct mutation of entity.stats.X or
 *       entity.buffs outside this function throws a TypeError immediately at the
 *       mutation site, catching the bug at the source.
 *
 * PROD: no freezing overhead. Recipe runs in-place and the hash cache is
 *       invalidated.
 *
 * Messages and animations are intentionally NOT frozen. They are high-frequency
 * UI state that never affects combat calculations.
 *
 * buffsChanged: pass true when the recipe changes the buff SET (add/remove/swap)
 * WITHOUT changing entity.buffs' array reference or length, the only case the
 * automatic guard below cannot see (currently just createBuff's at-capacity
 * eviction, which splices one out and pushes one in for a net-zero length). Every
 * other buff-set change (push, splice-remove, filter-reassign) alters the array's
 * length or identity and is detected for free, so resource/stat-only mutations
 * (the hot per-hit case) skip the ~60-buff index rebuild with no per-mutation
 * signature walk.
 *
 * Usage:
 *   mutateCombatEntity(entity, e => { e.stats.hp -= damage; });
 *   mutateCombatEntity(entity, e => { e.buffs.push(newBuff); });
 */
export function mutateCombatEntity(
  entity: CombatEntity,
  recipe: (entity: CombatEntity) => void,
  buffsChanged = false,
): void {
  if (import.meta.env.DEV) {
    // Only re-freeze if the entity was already frozen (i.e. it's mid-round, not being created).
    // Entity creation functions call createBuff which calls mutateCombatEntity — we must not
    // freeze those entities prematurely before they finish being set up.
    const wasStatsFrozen = Object.isFrozen(entity.stats);
    const wasBuffsFrozen = Object.isFrozen(entity.buffs);
    // Replace frozen objects with fresh mutable copies.
    // combatImage is intentionally not respread here. cloneCombatState already
    // gave us a state-private combatImage for this step, and combatImage itself
    // is not frozen, so mutations through it are safe within the step.
    entity.stats = { ...entity.stats };
    entity.buffs = entity.buffs.map((b) => ({ ...b }));
    recipe(entity);
    // Re-freeze only if frozen before — preserves the dev-mode catch for in-round mutations
    if (wasStatsFrozen) Object.freeze(entity.stats);
    if (wasBuffsFrozen) {
      Object.freeze(entity.buffs);
      entity.buffs.forEach((b) => Object.freeze(b));
    }
    entity._cachedHash = undefined;
    entity._structuralHash = undefined;
    entity._buffIndexes = undefined;
    entity._preTriggerSnapshot = undefined;
    entity._statStamp = (entity._statStamp ?? 0) + 1;
  } else {
    // Snapshot the buff array identity + length before the recipe so a buff-set
    // change (add / remove / filter-reassign) is detected for free afterwards.
    // A resource-only or in-place-stacks mutation leaves both unchanged, so it
    // keeps the existing index (the common per-hit case) with no per-buff walk.
    // buildBuffIndexes was the single hottest function; this removes most of its
    // calls. In DEV the buffs are recloned above so the index is always cleared
    // (handled in the DEV branch); this path is prod-only, where buffs mutate in
    // place, so identity + length fully captures a set change except the net-zero
    // splice+push, for which callers pass buffsChanged.
    const prevBuffs = entity.buffs;
    const prevLen = prevBuffs.length;
    recipe(entity);
    entity._cachedHash = undefined;
    entity._structuralHash = undefined;
    entity._preTriggerSnapshot = undefined;
    entity._statStamp = (entity._statStamp ?? 0) + 1;
    if (buffsChanged || entity.buffs !== prevBuffs || entity.buffs.length !== prevLen) {
      entity._buffIndexes = undefined;
    }
  }
}

/** These stats are excluded from the structural hash. Resource-dependent stat reads
 * still invalidate through the normal mutation stamp and full hash. */
type CombatResources = Pick<
  CombatEntity['stats'],
  'hp' | 'barrier' | 'temphp' | 'toxicity' | 'qiDroplets'
> &
  Readonly<Pick<CombatEntity['stats'], 'maxhp'>>;
export function mutateCombatResources(
  entity: CombatEntity,
  recipe: (stats: CombatResources) => void,
): void {
  const structuralHash = entity._structuralHash;
  const buffCounts = entity._preTriggerSnapshot;
  mutateCombatEntity(entity, (current) => recipe(current.stats));
  entity._structuralHash = structuralHash;
  entity._preTriggerSnapshot = buffCounts;
}
