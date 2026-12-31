import { LocationHerbFieldState } from '../types/reduxState';
import { INITIAL_GRID_SIZE } from '../screens/herbGarden/constants';

type CropGrid = NonNullable<LocationHerbFieldState['cropGrid']>;

/**
 * The herb garden is always a complete square. It starts as INITIAL_GRID_SIZE
 * and every upgrade level adds one row and one column toward the bottom-right,
 * keeping the existing top-left corner fixed (see HerbGardenUpgradeDialog). So
 * the side length is `INITIAL_GRID_SIZE + upgradeLevel`, anchored at the grid's
 * current top-left tile (which is not necessarily (0,0): the initial grid is
 * placed via `startX = floor((GRID_COLS - INITIAL_GRID_SIZE) / 2)`).
 *
 * This normalises a (possibly corrupted) `cropGrid` to that square: every
 * in-range tile keeps its contents, missing tiles are backfilled as empty
 * plots, and stray out-of-range tiles are discarded.
 *
 * Returns the normalised grid, or `null` when the grid already matches the
 * canonical layout (so callers can skip dispatching an unnecessary update).
 */
export const fillHerbFieldGridGaps = (
  cropGrid: CropGrid | undefined,
  upgradeLevel: number,
): CropGrid | null => {
  if (!cropGrid || cropGrid.length === 0) return null;

  const side = INITIAL_GRID_SIZE + Math.max(0, upgradeLevel);

  // Anchor at the existing top-left corner; the garden grows toward +x/+y.
  const originX = Math.min(...cropGrid.map((t) => t.x));
  const originY = Math.min(...cropGrid.map((t) => t.y));
  const maxX = originX + side - 1;
  const maxY = originY + side - 1;

  // Already canonical: correct count and every tile sits inside the square.
  if (
    cropGrid.length === side * side &&
    cropGrid.every((t) => t.x >= originX && t.x <= maxX && t.y >= originY && t.y <= maxY)
  ) {
    return null;
  }

  const normalised: CropGrid = [];
  for (let y = originY; y <= maxY; y++) {
    for (let x = originX; x <= maxX; x++) {
      const existing = cropGrid.find((t) => t.x === x && t.y === y);
      normalised.push(existing ?? { x, y, crop: undefined });
    }
  }

  return normalised;
};
