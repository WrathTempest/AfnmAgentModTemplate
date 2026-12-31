import { describe, expect, it } from 'vitest';

import { HARMONY_BOARD_HEIGHT, PLATE_H, roundHeaderLayout } from './bracketConstants';

/**
 * The band above a round's panel is the only strip of a column the fighters' standees do not
 * reach up into, so the nameplate and (on a crafting round) the judges' board both live in it
 * and must not touch. This got it wrong once, with the board riding up over the round's name.
 */
describe('roundHeaderLayout', () => {
  it('keeps a fought round exactly as it always was', () => {
    const { plateHeight, plateTop, carriesBoard } = roundHeaderLayout(false);
    expect(carriesBoard).toBe(false);
    expect(plateHeight).toBe(PLATE_H);
    expect(plateTop).toBe(-(PLATE_H - 20));
  });

  it('joins the header to the body, whatever the round carries', () => {
    // This is the invariant that matters: the plate's bottom always hangs the same distance
    // over the panel's top edge (0), so the two read as one piece. A crafting round grows its
    // plate upwards to hold the board; it never floats off the panel to make room.
    for (const isCrafting of [false, true]) {
      const { plateHeight, plateTop } = roundHeaderLayout(isCrafting);
      expect(plateTop + plateHeight, String(isCrafting)).toBe(20);
    }
  });

  it('grows the plate on a crafting round by enough to hold the board', () => {
    const { plateHeight, carriesBoard } = roundHeaderLayout(true);
    expect(carriesBoard).toBe(true);
    expect(plateHeight).toBeGreaterThanOrEqual(PLATE_H + HARMONY_BOARD_HEIGHT);
  });
});
