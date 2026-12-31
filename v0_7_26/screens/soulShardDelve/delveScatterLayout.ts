/**
 * Deterministic scatter positions for delve reward remnants, shared by the per-room
 * reward overlay and the end-of-delve completion screen so both lay their remnants
 * out identically.
 *
 * A handful of remnants read best as a clean, hand-tuned arrangement, so counts up
 * to the preset table use those offsets. Beyond that the remnants fall back to a
 * sunflower (phyllotaxis) spread inside a radius-bounded disk: any number of
 * remnants then overlaps happily in a fixed-size pile instead of growing a flex row
 * that overflows the screen when a room drops dozens of them.
 */

/** Centre offsets (px, relative to the pile centre) for small remnant counts. */
const REMNANT_PRESETS: Array<Array<[number, number]>> = [
  [[0, 0]],
  [
    [-95, 0],
    [95, 0],
  ],
  [
    [0, -90],
    [-85, 55],
    [85, 55],
  ],
  [
    [0, -105],
    [-100, 15],
    [100, 15],
    [0, 105],
  ],
  [
    [0, -115],
    [-110, -25],
    [110, -25],
    [-68, 95],
    [68, 95],
  ],
  [
    [-100, -90],
    [0, -110],
    [100, -90],
    [-115, 40],
    [115, 40],
    [0, 110],
  ],
];

// Golden angle: keeps a sunflower spread from collapsing into visible spokes.
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** The pile stays within this radius (px) no matter how many remnants there are. */
const MAX_SCATTER_RADIUS = 210;

/** Returns a centre offset [x, y] (px) per remnant, laid out around the pile centre. */
export function getDelveScatterPositions(n: number): Array<[number, number]> {
  if (n <= 0) return [];
  if (n <= REMNANT_PRESETS.length) return REMNANT_PRESETS[n - 1];

  const radius = Math.min(MAX_SCATTER_RADIUS, 60 + n * 12);
  return Array.from({ length: n }, (_, i) => {
    const r = radius * Math.sqrt((i + 0.5) / n);
    const angle = i * GOLDEN_ANGLE;
    return [Math.cos(angle) * r, Math.sin(angle) * r] as [number, number];
  });
}

/** Bounding box (px) large enough to hold the scattered remnants centred at its middle. */
export function getDelveScatterBounds(
  positions: Array<[number, number]>,
  chestSize: number,
): { width: number; height: number } {
  const maxAbsX = positions.reduce((m, [x]) => Math.max(m, Math.abs(x)), 0);
  const maxAbsY = positions.reduce((m, [, y]) => Math.max(m, Math.abs(y)), 0);
  return {
    width: maxAbsX * 2 + chestSize + 40,
    height: maxAbsY * 2 + chestSize + 64,
  };
}
