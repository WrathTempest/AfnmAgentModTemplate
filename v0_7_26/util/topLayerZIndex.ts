/**
 * Z-index ordering for the top-most UI layers, kept together here so the
 * relationship is explicit in one place and cannot drift out of sync:
 *
 *   tutorial overlay  <  tutorial highlight and popup  <  bug-report button  <  tooltip overlay
 *
 * The bug report dialog is hosted in the browser's native modal top layer, so
 * no document z-index can place another game layer above it. Its large z-index
 * keeps content portalled inside that host ordered above the report surface.
 */

/** The spotlit element and its description popper during a tutorial. */
export const TUTORIAL_HIGHLIGHT_Z_INDEX = 998500;

/** The tutorial darkening frames and tutorial chrome (skip button, dot, box). */
export const TUTORIAL_OVERLAY_Z_INDEX = 998000;

/** The persistent bug-report button: above all game UI, below the tooltip overlay. */
export const BUG_REPORT_BUTTON_Z_INDEX = 999000;

/** The bug-report dialog is the highest normal document layer in the app. */
export const BUG_REPORT_DIALOG_Z_INDEX = 2_147_483_647;

export const BUFF_PANEL_Z_INDEX_BASE = 1100;
