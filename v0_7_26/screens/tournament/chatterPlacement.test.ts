import { describe, expect, it } from 'vitest';

import { BUBBLE_HALF_PCT, chatterXPct } from './chatterPlacement';

/** The crafting screen: the bench and its action bar hold everything left of 75%. */
const CRAFT_GAP = { from: 0, to: 75 };
/** Combat: the action bar sits in the middle, crowd down both sides. */
const COMBAT_GAP = { from: 30, to: 70 };

describe('chatterXPct', () => {
  it('keeps a bubble a full bubble clear of the gap it stands beside', () => {
    // A spectator at the very edge of the crowd used to throw a bubble straight across the
    // action bar, because the bubble is centred on them and is far wider than they are.
    const x = chatterXPct(76, CRAFT_GAP, 100);
    expect(x).toBeDefined();
    expect(x! - BUBBLE_HALF_PCT).toBeGreaterThanOrEqual(CRAFT_GAP.to);
  });

  it('keeps a bubble clear of the right edge of the screen', () => {
    const x = chatterXPct(99, CRAFT_GAP, 100);
    expect(x).toBe(100 - BUBBLE_HALF_PCT);
  });

  it('leaves a spectator where they stand when there is room either side', () => {
    expect(chatterXPct(88, CRAFT_GAP, 100)).toBe(88);
  });

  it('holds a left-side speaker clear of the gap on their right', () => {
    const x = chatterXPct(29, COMBAT_GAP, 70);
    expect(x).toBeDefined();
    expect(x! + BUBBLE_HALF_PCT).toBeLessThanOrEqual(COMBAT_GAP.from);
  });

  it('refuses a band with no room for a bubble instead of squeezing one in', () => {
    // In combat the announcer takes everything past 70%, which is exactly where the crowd on
    // the far side of the action bar starts. There is nowhere for them to speak from.
    expect(chatterXPct(80, COMBAT_GAP, 70)).toBeUndefined();
  });

  it('uses the whole screen when nothing has been cleared out of it', () => {
    expect(chatterXPct(50, undefined, 70)).toBe(50);
    expect(chatterXPct(2, undefined, 70)).toBe(BUBBLE_HALF_PCT);
    expect(chatterXPct(95, undefined, 70)).toBe(70 - BUBBLE_HALF_PCT);
  });
});
