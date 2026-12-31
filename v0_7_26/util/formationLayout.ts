import { SavedFormationLayout } from '../types/formation';
import { FormationPuzzlePlacementState } from '../types/reduxState';

/** A single saved node placement (absolute grid coordinates). */
export type FormationLayoutPlacement = SavedFormationLayout['placements'][number];

/** Take the current grid placements and reduce them to a saveable layout: the
 *  player-placed (non-locked) nodes only, in absolute grid coordinates. Locked
 *  pre-placed nodes come from the puzzle definition and are re-applied when the
 *  layout loads, so they are never stored. */
export const snapshotFormationPlacements = (
  placements: FormationPuzzlePlacementState[],
): FormationLayoutPlacement[] =>
  placements
    .filter((p) => !p.locked)
    .map((p) => ({ nodeId: p.nodeId, x: p.x, y: p.y, rotation: p.rotation }));

/** Order-independent equality between two placement lists. Used to skip saving a
 *  duplicate layout on repeated completions of the same solution. */
export const formationPlacementsEqual = (
  a: FormationLayoutPlacement[],
  b: FormationLayoutPlacement[],
): boolean => {
  if (a.length !== b.length) return false;
  const key = (p: FormationLayoutPlacement) => `${p.x},${p.y},${p.nodeId},${p.rotation}`;
  const seen = new Set(a.map(key));
  return b.every((p) => seen.has(key(p)));
};
