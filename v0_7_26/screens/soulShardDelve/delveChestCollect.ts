// Interaction gating for the delve remnant (chest) collect overlay.
//
// These two decisions used to be conflated: the collect keybinding rode on the
// visible "Take All" button, which is hidden for a single remnant so it doesn't
// sit on top of it. That left a single remnant collectable only by mouse click,
// with Space/Enter doing nothing. Splitting the decisions keeps the button hidden
// for one remnant while still arming the keybinding whenever anything is pending.

/**
 * Whether the collect-all keybinding (Space/Enter) should be armed. Active whenever
 * there is at least one pending remnant, regardless of whether the visible button
 * is shown.
 */
export const shouldEnableCollectAllKeybinding = (chestCount: number): boolean => chestCount >= 1;

/**
 * Whether the visible "Take All" button should be rendered. Shown only for multiple
 * remnants; a lone remnant is collected by clicking it (or the keybinding) so the
 * button does not cover it.
 */
export const shouldShowTakeAllButton = (chestCount: number): boolean => chestCount > 1;
