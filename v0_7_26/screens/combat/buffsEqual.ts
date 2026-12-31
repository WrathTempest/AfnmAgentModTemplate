import { isEqualWith } from 'lodash';
import { Buff } from '../../types/buff';

/**
 * Deep-equality customizer that refuses to descend into `applicationEntity`.
 *
 * A buff records the entity that applied it (`Buff.applicationEntity`, set for
 * debuffs coming from the opponent), and that field is a WHOLE CombatEntity.
 * cloneCombatState rebuilds every entity each step, so a plain `isEqual` on a buff
 * array never short-circuits on reference equality for that field and instead walks
 * the applying entity in full: its stats, its ~60 buffs, its party, its artefacts,
 * and its cached `_buffIndexes` (which holds yet more buff arrays) - and each of
 * those buffs can carry its own `applicationEntity` in turn.
 *
 * On a heavy build that measured as ~11 SECONDS of lodash `isEqual` per manual
 * advance, spent inside React.memo comparers, i.e. spent deciding NOT to render.
 * It does not show up in Profiler `actualDuration` precisely because the comparer
 * returns true and the subtree is skipped, which is what made it hard to find.
 *
 * Returning `true` for the key treats the field as always-equal and stops the walk.
 * That is safe for rendering: no buff visual (icon, stacks, colour, combatImage)
 * reads `applicationEntity`. It is only consulted when computing stat
 * contributions, which is done from live state, not from these props.
 */
const ignoreApplicationEntity = (
  _value: unknown,
  _other: unknown,
  key?: PropertyKey,
): boolean | undefined => (key === 'applicationEntity' ? true : undefined);

/** Buff-array equality for React.memo comparers. See the note above. */
export const buffsEqual = (a: Buff[] | undefined, b: Buff[] | undefined): boolean =>
  isEqualWith(a, b, ignoreApplicationEntity);
