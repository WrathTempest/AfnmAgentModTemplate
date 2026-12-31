import { CombatEntity } from '../types/entity';
import { calculateCombatEntityHash, calculateStructuralHash } from './combatEntityHash';
import { isStatsStatic } from './buffIndexes';
import { CombatVariables } from './combatVariables';
import {
  getSnapshotScopeDepth,
  getSnapshotGeneration,
  entityId,
} from './statSnapshotScope';

// Returns a lazily-evaluated variables scope for the entity (and optional
// opponent). Nothing is computed here: every variable is resolved on first
// access and memoised (see CombatVariables). Expensive computed stats are shared
// across calls within a generation via a per-entity memo, keyed here:
//
//  - Inside a snapshot scope: keyed on the generation, so all of a step's calls
//    reuse the same stat block and it refreshes only at phase boundaries.
//  - Outside a scope, statsStatic entities: keyed on the structural hash, so the
//    block reuses across per-hit resource drain and refreshes on any structural
//    change.
//  - Outside a scope, dynamic entities: keyed on the full hash, so it recomputes
//    whenever any resource changes (no reuse across state changes).
//
// The opponent slot ('' when none) is folded in because target-scaling stats
// bake in the opponent; statsStatic entities (opponent-invariant) always use the
// '' slot so opponent and no-opponent calls share it.
export function getVariablesFromEntity(
  entity: CombatEntity,
  opponent?: CombatEntity,
): CombatVariables {
  let statKey: string;
  let oppSlot: string;

  // Certifies that neither the opponent nor per-hit resource drain can change this
  // entity's computed stats. Used twice below: to share the no-opponent slot, and
  // (passed into the scope) to let the slot survive resource-only mutations, which
  // bump the entity's mutation stamp but leave its structural hash alone.
  const oppInvariant = isStatsStatic(entity);

  if (getSnapshotScopeDepth() > 0) {
    statKey = `g${getSnapshotGeneration()}`;
    oppSlot = opponent && !oppInvariant ? entityId(opponent) : '';
  } else if (oppInvariant) {
    statKey = `s${calculateStructuralHash(entity)}`;
    oppSlot = '';
  } else {
    statKey = `d${calculateCombatEntityHash(entity)}`;
    oppSlot = opponent ? entityId(opponent) : '';
  }

  return new CombatVariables().init(entity, opponent, statKey, oppSlot, oppInvariant);
}
