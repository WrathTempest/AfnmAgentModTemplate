import { describe, it, expect } from 'vitest';
import { MASTER_MAX_DIM, displayPixelScale } from './glCanvasSize';

// The formation rim canvas is the largest display canvas in the game: it spans
// the whole mandala (mandalaOuter * 2 + padding). For the Shugou Chasm altar
// (a 9x9 grid) that works out at ~3465 CSS px square.
const RIM_CANVAS_CSS = 3465;

describe('displayPixelScale', () => {
  it('keeps a normal-sized canvas at the full device pixel ratio', () => {
    expect(displayPixelScale(1600, 1600, 2)).toBe(2);
    expect(displayPixelScale(800, 600, 1)).toBe(1);
  });

  it('never scales a canvas below its CSS size', () => {
    expect(displayPixelScale(400, 300, 0.5)).toBe(1);
  });

  it('falls back to 1 for a bogus device pixel ratio', () => {
    expect(displayPixelScale(400, 300, 0)).toBe(1);
    expect(displayPixelScale(400, 300, Number.NaN)).toBe(1);
  });

  // The master canvas every effect renders through is capped at MASTER_MAX_DIM,
  // so a display canvas bigger than that can never be filled: the viewport
  // clamps to the master's bounds and the blit then reads outside the source
  // image. It is also a vast allocation (6931 x 6931 x 4 bytes is ~192 MB),
  // which is what pushes a low-memory GPU into failing it outright.
  it('clamps an oversized canvas to the master cap', () => {
    const scale = displayPixelScale(RIM_CANVAS_CSS, RIM_CANVAS_CSS, 2);
    expect(Math.round(RIM_CANVAS_CSS * scale)).toBe(MASTER_MAX_DIM);
  });

  it('holds the invariant that a display canvas always fits the master', () => {
    const dprs = [1, 1.25, 1.5, 2, 3];
    const sizes = [200, 1600, 3465, 5000, 12000];
    for (const dpr of dprs) {
      for (const size of sizes) {
        const px = Math.round(size * displayPixelScale(size, size, dpr));
        expect(px).toBeLessThanOrEqual(MASTER_MAX_DIM);
      }
    }
  });
});
