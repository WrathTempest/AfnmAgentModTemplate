import type { ManualItem, StoredStyle, StoredStance } from '../types';

/**
 * Build a StoredStyle from a ManualItem, pinning both the style's autoName
 * and every stance's autoName to false. The pin is what stops
 * `modifyStance`'s `currentStyle?.autoName ?? true` from later flipping the
 * style back to auto-named, and stops `modifyStance`'s
 * `if (stance.autoName) generateStanceName(...)` from regenerating the
 * manual's stance names. Without it, the Stances tab and the Manuals tab
 * drift apart on the player's first stance edit (issue #8370
 * "names dont match manual").
 */
export const buildStyleFromManual = (
  manual: ManualItem,
  id: string,
): StoredStyle => {
  const stances: StoredStance[] = manual.style.stances.map((stance) => ({
    name: stance.name,
    autoName: false,
    techniques: [...stance.stance],
    stanceRule: stance.stanceRule,
  }));

  return {
    id,
    name: manual.style.name,
    autoName: false,
    stances,
  };
};