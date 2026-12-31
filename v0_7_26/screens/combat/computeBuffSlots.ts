// Gap, in px, between every item in the combat buff row.
export const GAP_PX = 4;
// The always-visible expand button is a GameIconButton, a fixed 42px wide (see
// GameIconButton.tsx). It is wider than a buff icon, so it cannot be treated as
// a single buff-sized slot when budgeting the row.
export const EXPAND_BUTTON_PX = 42;

/**
 * How many buff icons of `size` fit in the measured row `width`, once the fixed
 * leading indicators are subtracted: the always-visible expand button (wider
 * than an icon) and, when unlocked, the one-icon-wide droplet indicator. Each of
 * those, and every gap between items, is removed from the width before the
 * remainder is divided into buff-sized slots.
 *
 * Previously the row approximated the 42px expand button as a single 34px buff
 * slot and leaned on a negative margin to overhang the frame edge; with a full
 * row that left the outer buff a few px too wide, bleeding past the frame.
 */
export const computeBuffSlots = (
  width: number,
  size: number,
  dropletsUnlocked: boolean,
): number => {
  if (width <= 0) {
    return 0;
  }
  const leadingWidth = EXPAND_BUTTON_PX + GAP_PX + (dropletsUnlocked ? size + GAP_PX : 0);
  return Math.max(0, Math.floor((width - leadingWidth + GAP_PX) / (size + GAP_PX)));
};
