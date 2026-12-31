import { Buff } from '../types/buff';

/**
 * Three-way classification of a combat buff, used to colour the icon outline on
 * every surface that renders buffs. Centralised here so the compact bar under
 * the HP readout, the expanded effects panel, the popup tooltip, combat
 * details, and combat results all share the same colour map.
 *
 *  - STATIC: a buff that won't change this combat (no stacks, or stack-tracked
 *    as stable). Blue outline.
 *  - DYNAMIC: a buff whose stacks are actively changing. Green outline.
 *  - AFFLICTION: a debuff applied by the opponent (`applicationEntity` is set).
 *    Red outline.
 */
export type BuffCategory = 'static' | 'dynamic' | 'affliction';

/** Outline colour for each category. 2px is the standard width. */
export const CATEGORY_OUTLINE_COLOUR: Record<BuffCategory, string> = {
  static: '#4aa3df', // blue
  dynamic: '#3fae5a', // green
  affliction: '#d8413a', // red
};

/** MUI `sx` value applying the 2px category outline. Pass to BuffIcon's
 *  `avatarSx`, or spread into a raw Avatar's `sx`, to colour the icon. */
export const getCategoryOutlineSx = (category: BuffCategory): { border: string } => ({
  border: `2px solid ${CATEGORY_OUTLINE_COLOUR[category]}`,
});

/**
 * Classify a buff by its category without needing round tracking. Used by
 * surfaces that don't already run `useRecentBuffs` (popup, combat details,
 * combat results). The compact bar / expanded panel keep using the round-aware
 * version, since they're the source of truth.
 *
 *  - Afflictions: opponent-applied (have an `applicationEntity`).
 *  - Static: non-stacking buffs, which never change once applied.
 *  - Dynamic: everything else (active stack-tracked buffs).
 */
export const getBuffCategory = (buff: Buff): BuffCategory => {
  if (buff.displayCategory) {
    return buff.displayCategory;
  }
  if (buff.applicationEntity !== undefined) {
    return 'affliction';
  }
  if (!buff.canStack) {
    return 'static';
  }
  return 'dynamic';
};
