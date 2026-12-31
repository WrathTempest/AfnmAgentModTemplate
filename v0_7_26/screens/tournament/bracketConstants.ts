// Shared numeric/geometry constants for the tournament bracket presentation layer.
// Pure data (no React, no side effects) so both the layout math and the render
// components can import them without cycles.
import type { CSSProperties } from 'react';

/** Round nameplate (banner) height, in world units. Edge width preserves the plate art aspect. */
export const PLATE_H = 126;

/** Harmony icon and multiplier figure sizes on a crafting round's judges' board. */
export const BOARD_ICON_SIZE = 44;
export const BOARD_FIGURE_SIZE = 30;
/** The exact band the board occupies, which the round panel reserves above itself. */
export const HARMONY_BOARD_HEIGHT = BOARD_ICON_SIZE + BOARD_FIGURE_SIZE;

/** How far the nameplate hangs below the top edge of its panel, joining the two together. */
const PLATE_STRADDLE = 20;
/** Breathing room above and below the judges' board when a plate carries one. */
const BOARD_PAD = 14;

/**
 * A round's header: how tall its nameplate is, and where it sits relative to the top edge of
 * its panel (negative is above it).
 *
 * The plate ALWAYS hangs PLATE_STRADDLE over the panel's edge, whatever it carries. That
 * overlap is what joins the header to the body; float the plate off it and the round reads as
 * two unrelated pieces. So a crafting round does not push its plate up to make room for the
 * judges' board, it grows the plate and carries the board inside it.
 */
export const roundHeaderLayout = (
  isCrafting: boolean,
): { plateHeight: number; plateTop: number; carriesBoard: boolean } => {
  const plateHeight = isCrafting ? PLATE_H + HARMONY_BOARD_HEIGHT + BOARD_PAD : PLATE_H;
  return {
    plateHeight,
    plateTop: -(plateHeight - PLATE_STRADDLE),
    carriesBoard: isCrafting,
  };
};

/** Antique-gold filigree corner size (world units). */
export const CORNER_SIZE = 48;
/** Per-corner placement + mirroring for the filigree that hugs each panel corner. The inset
 *  scales with the filigree, so a small panel keeps the same tucked-in proportions. */
export const cornerStyles = (
  size: number = CORNER_SIZE,
): { key: string; style: CSSProperties }[] => {
  const inset = (size * 13) / 48;
  return [
    { key: 'tl', style: { top: inset, left: inset } },
    { key: 'tr', style: { top: inset, right: inset, transform: 'scaleX(-1)' } },
    { key: 'bl', style: { bottom: inset, left: inset, transform: 'scaleY(-1)' } },
    { key: 'br', style: { bottom: inset, right: inset, transform: 'scale(-1, -1)' } },
  ];
};
