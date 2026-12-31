import type { CombatEntity } from '../types/entity';

// ---------------------------------------------------------------------------
// Combat variable generation / boundary state
// ---------------------------------------------------------------------------
//
// The lazy CombatVariables cache memoises each entity's computed stat values
// under a per-generation key. A generation is a window within which computed
// stats (the expensive getActualStat results) are reused across the many
// getVariablesFromEntity calls a combat step makes. The generation is bumped at
// defined BOUNDARIES (markStatSnapshotBoundary, e.g. each phase of
// executeTechnique) and at scope end, which simply invalidates the memo by key
// mismatch: the next read recomputes lazily against the CURRENT entity state.
//
// Reusing a value captured at the last boundary is a performance optimisation,
// not a correctness contract: capturing it LATER only makes it more accurate.
// Only current resources / buff counts must always be live (those are never
// memoised across calls; see CombatVariables).
let snapshotScopeDepth = 0;
let snapshotGeneration = 0;

export const getSnapshotScopeDepth = (): number => snapshotScopeDepth;
export const getSnapshotGeneration = (): number => snapshotGeneration;

// Enter a snapshot scope (wraps a whole combat step: advanceRound, beginRound,
// each executeTechnique). Re-entrant: nested calls push/pop. Does NOT bump the
// generation (entities are freshly cloned per step, so they have no memo to
// stale-reuse; only real phase boundaries should force a recapture).
export function beginStatSnapshotScope(): void {
  snapshotScopeDepth++;
}

// Mark a recompute boundary within the active scope. The next stat read per
// entity recaptures its value; reads between boundaries reuse the memoised one.
// This is the ONLY thing that bumps the generation while a scope is open, so the
// recapture count equals the number of real boundaries (e.g. the 3 technique
// phases), not the number of nested scopes entered.
export function markStatSnapshotBoundary(): void {
  snapshotGeneration++;
}

// Leave a snapshot scope. When the outermost scope ends, bumps the generation so
// a later step on a reused entity object cannot stale-reuse a previous step's
// memo. The memo objects themselves die with the (per-step cloned) entity.
export function endStatSnapshotScope(): void {
  if (snapshotScopeDepth > 0) snapshotScopeDepth--;
  if (snapshotScopeDepth === 0) {
    snapshotGeneration++;
  }
}

// Stable per-object id for opponent memo slotting. A WeakMap so it never touches
// the entity (no serialization pollution); the id VALUE is irrelevant to combat
// maths (only same-object => same-slot matters), so this stays deterministic.
let entityIdCounter = 0;
const entityIds = new WeakMap<CombatEntity, string>();
export const entityId = (e: CombatEntity): string => {
  let id = entityIds.get(e);
  if (id === undefined) {
    entityIdCounter += 1;
    id = 'e' + entityIdCounter;
    entityIds.set(e, id);
  }
  return id;
};
