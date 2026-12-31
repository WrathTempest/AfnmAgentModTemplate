import { describe, expect, it } from 'vitest';
import { buildCrowd } from './crowdLayout';

/**
 * The crowd is lifted up the screen by `offset` on the crafting bench, where the stands
 * are only ever glimpsed over the top of the UI. Emotes and chatter bubbles are anchored
 * to `head`, so the lift has to reach that too: the bug was that only `bottom` moved, so
 * the spectators rose while everything they said stayed at the resting height, down
 * behind the action bar.
 */
describe('crowd layout', () => {
  it('anchors the head to the top of the sprite', () => {
    for (const s of buildCrowd()) {
      expect(s.head).toBeCloseTo(s.h + s.bottom);
    }
  });

  it('lifts the head anchor by the same amount as the spectator', () => {
    const rest = buildCrowd();
    const lifted = buildCrowd(96);

    expect(lifted).toHaveLength(rest.length);
    lifted.forEach((s, i) => {
      expect(s.bottom).toBeCloseTo(rest[i].bottom + 96);
      // The bug: this stayed at rest[i].head, 96px below the spectator it belonged to.
      expect(s.head).toBeCloseTo(rest[i].head + 96);
    });
  });

  it('keeps every spectator standing at or below the screen edge at the crafting lift', () => {
    // The crafting bench lifts the crowd by 96, taken from how far the far row sinks
    // below the screen at rest. Any further and the far row's feet float in mid air.
    for (const s of buildCrowd(96)) {
      expect(s.bottom).toBeLessThanOrEqual(0);
    }
  });
});
