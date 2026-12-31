import { describe, expect, it } from 'vitest';
import { fillHerbFieldGridGaps } from './fillHerbFieldGridGaps';
import { LocationHerbFieldState } from '../types/reduxState';
import { INITIAL_GRID_SIZE } from '../screens/herbGarden/constants';

type CropGrid = NonNullable<LocationHerbFieldState['cropGrid']>;

// Build a complete square grid anchored at (0,0) of the given side length.
const buildSquare = (side: number): CropGrid => {
  const grid: CropGrid = [];
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      grid.push({ x, y, crop: undefined });
    }
  }
  return grid;
};

describe('fillHerbFieldGridGaps', () => {
  it('returns null when the grid already matches the canonical size', () => {
    expect(fillHerbFieldGridGaps(buildSquare(INITIAL_GRID_SIZE), 0)).toBeNull();
    expect(fillHerbFieldGridGaps(buildSquare(INITIAL_GRID_SIZE + 2), 2)).toBeNull();
  });

  it('backfills a missing corner tile within the canonical square', () => {
    const holed = buildSquare(INITIAL_GRID_SIZE).filter((t) => !(t.x === 4 && t.y === 4));
    expect(holed).toHaveLength(INITIAL_GRID_SIZE * INITIAL_GRID_SIZE - 1);

    const healed = fillHerbFieldGridGaps(holed, 0);
    expect(healed).not.toBeNull();
    expect(healed).toHaveLength(INITIAL_GRID_SIZE * INITIAL_GRID_SIZE);
    expect(healed?.some((t) => t.x === 4 && t.y === 4 && !t.crop && !t.device)).toBe(true);
  });

  it('discards stray out-of-range tiles instead of expanding the grid', () => {
    // A corrupt tile far outside the canonical bounds must NOT blow up the size.
    const corrupt = [...buildSquare(INITIAL_GRID_SIZE), { x: 999, y: 999, crop: undefined }];

    const normalised = fillHerbFieldGridGaps(corrupt, 0);
    expect(normalised).not.toBeNull();
    expect(normalised).toHaveLength(INITIAL_GRID_SIZE * INITIAL_GRID_SIZE);
    expect(normalised?.some((t) => t.x === 999)).toBe(false);
  });

  it('uses upgradeLevel as the source of truth for size', () => {
    const normalised = fillHerbFieldGridGaps(buildSquare(INITIAL_GRID_SIZE), 3);
    const side = INITIAL_GRID_SIZE + 3;
    expect(normalised).toHaveLength(side * side);
    expect(normalised?.some((t) => t.x === side - 1 && t.y === side - 1)).toBe(true);
  });

  it('returns null for empty or undefined grids', () => {
    expect(fillHerbFieldGridGaps(undefined, 0)).toBeNull();
    expect(fillHerbFieldGridGaps([], 0)).toBeNull();
  });

  it('preserves existing tile contents when normalising', () => {
    const holed = buildSquare(INITIAL_GRID_SIZE).filter((t) => !(t.x === 4 && t.y === 4));
    holed[0] = {
      ...holed[0],
      crop: {
        cropRef: { itemName: 'x', realm: 'meridianOpening' },
        growthDays: 3,
        infusionCount: 0,
        isValid: true,
      },
    };

    const normalised = fillHerbFieldGridGaps(holed, 0);
    const original = normalised?.find((t) => t.x === 0 && t.y === 0);
    expect(original?.crop?.growthDays).toBe(3);
  });
});
