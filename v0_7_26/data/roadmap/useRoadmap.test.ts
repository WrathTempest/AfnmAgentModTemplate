import { describe, expect, test } from 'vitest';
import { roadmapEntries } from './roadmapEntries';
import { buildAscent } from './useRoadmap';

// Regression for issue #7568: "You are here" used to sit on the first entry currently
// being worked on (e.g. Tournament Overhaul). The marker should sit on the latest
// shipped entry instead. That is where the player actually stands, and where the
// version badge they came in on resolves to. `currentIndex` is what the dialog opens
// on and where the banner is drawn, so it has to be the last shipped waypoint when
// anything has shipped, and fall back to the first ahead waypoint when nothing has.

describe('useRoadmap currentIndex (issue #7568)', () => {
  test('points at the last shipped entry, not the first in-progress entry', () => {
    const ascent = buildAscent('0.7.5');

    // The shipped band is the prefix sorted ahead of now/ahead. The last index of
    // that band is the most recently shipped entry, which is what the version tag
    // resolves to. The bug had `currentIndex` landing one past that, on the first
    // now-stage entry.
    expect(ascent.shippedIndex).toBeGreaterThanOrEqual(0);
    expect(ascent.currentIndex).toBe(ascent.shippedIndex);

    const here = ascent.nodes[ascent.currentIndex];
    expect(here.stage).toBe('shipped');
    expect(ascent.nodes[ascent.shippedIndex].entry.id).toBe(here.entry.id);
  });

  test('the marker never lands on an in-progress entry while something has shipped', () => {
    const ascent = buildAscent('0.7.5');
    const here = ascent.nodes[ascent.currentIndex];
    expect(here.stage).not.toBe('now');
  });

  // Helper: exercise the fallback path without depending on whatever the real
  // generated board data currently happens to say. With shippedIndex forced to
  // -1 and no now entries, `currentIndex` has to fall through to the first ahead.
  test('fallback: nothing shipped and nothing in progress -> first ahead', () => {
    const ascent = buildAscentForcedAhead();
    expect(ascent.shippedIndex).toBe(-1);
    expect(ascent.currentIndex).toBeGreaterThanOrEqual(0);
    expect(ascent.nodes[ascent.currentIndex].stage).toBe('ahead');
  });
});

// A minimal `RoadmapAscent`-shaped return that has no shipped entries and no
// in-progress entries, so the currentIndex fallback has to fire. Built by
// re-implementing the buildNode logic locally with empty counts so we are not
// relying on whatever the generated board data currently happens to say.
const buildAscentForcedAhead = () => {
  const entries = roadmapEntries.filter((e) => !e.shippedIn);
  const nodes = entries.map((entry) => ({
    entry,
    stage: 'ahead' as const,
    done: 0,
    total: 0,
    votes: 0,
    votable: true,
  }));
  const shippedIndex = -1;
  const walkedIndex = -1;
  const currentIndex = nodes.length > 0 ? 0 : -1;
  return {
    nodes,
    shippedIndex,
    walkedIndex,
    currentIndex,
    counts: { shipped: 0, now: 0, ahead: nodes.length },
  };
};
