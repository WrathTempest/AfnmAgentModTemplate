import { describe, it, expect, vi } from 'vitest';
import type { RootState } from '../../..';
import type { AddDestinyStep } from '../../../../types/event';
import type { Destiny } from '../../../../types/destiny';

// ---------------------------------------------------------------------------
// Mock the destinies map so we can drive handleDestiny with deterministic
// upgradable destinies that share a single upgrade key but differ in rank.
// We deliberately do NOT load the real diaoGianChosen data here: we want a
// controlled fixture that matches the bug report without depending on the
// rest of the data graph.
// ---------------------------------------------------------------------------

const lowerRank: Destiny = {
  name: 'Diao Gian Chosen I',
  description: 'lower rank',
  upgradable: { key: 'diaoGianChosen', rank: 1 },
};

const higherRank: Destiny = {
  name: 'Diao Gian Chosen V',
  description: 'higher rank',
  upgradable: { key: 'diaoGianChosen', rank: 5 },
};

const otherKey: Destiny = {
  name: 'Other Tournament Chosen I',
  description: 'different upgrade key',
  upgradable: { key: 'otherTournament', rank: 1 },
};

vi.mock('../../../../data/destinies/destinies', () => ({
  destiniesMap: {
    [lowerRank.name]: lowerRank,
    [higherRank.name]: higherRank,
    [otherKey.name]: otherKey,
  },
}));

// Import after the mock is established so handleDestiny picks up our fixtures.
const { handleDestiny } = await import('./handleDestiny');

// ---------------------------------------------------------------------------
// Test helpers
// ---------------------------------------------------------------------------

const makeState = (existingDestiny: string[] = []): RootState =>
  ({
    player: { player: { destiny: [...existingDestiny] } },
    gameEvent: { textHistory: [] },
  }) as unknown as RootState;

// ---------------------------------------------------------------------------
// Regression tests for issue #8402
//
// Player Bug Report (issue #8402): "I got a message about getting the title,
// although I already have a higher tier one. It was not overwritten."
//
// Reproduces a tournament re-completion path where the event fires the
// `kind: 'destiny'` step for a lower-rank title while the player already
// owns the higher-rank version of the same upgradable family. The current
// handler only de-duplicates against an exact name match, so the lower
// rank is added to player.destiny and a "You gain the ..." text entry is
// pushed even though the title is silently overwritten (or worse, stacks
// duplicates) by getDestinies later.
// ---------------------------------------------------------------------------

describe('handleDestiny - upgradable rank dedup (issue #8402)', () => {
  it('adds and announces a destiny the player does not yet own', () => {
    const state = makeState();

    const step: AddDestinyStep = { kind: 'destiny', destiny: lowerRank.name };
    const advanced = handleDestiny(state, step);

    // New destiny is appended and the gain message is pushed.
    expect(advanced).toBe(false);
    expect(state.player.player.destiny).toContain(lowerRank.name);
    expect(state.gameEvent.textHistory).toHaveLength(1);
  });

  it('does NOT add a lower-rank destiny when the player already owns a higher rank of the same upgrade key', () => {
    // Pre-condition: player already owns rank V of 'diaoGianChosen'.
    const state = makeState([higherRank.name]);

    // The event pipeline re-fires a stale `kind: 'destiny'` step for the
    // rank-I title of the same family.
    const step: AddDestinyStep = { kind: 'destiny', destiny: lowerRank.name };
    const advanced = handleDestiny(state, step);

    // The handler must treat this the same as an exact-match duplicate and
    // signal "advanced" so the event pipeline moves on.
    expect(advanced).toBe(true);
    expect(state.player.player.destiny).toEqual([higherRank.name]);
    expect(state.player.player.destiny).not.toContain(lowerRank.name);
    // No "You gain the ..." entry should be pushed, because the player
    // already owns a strictly-better version of the same title.
    expect(state.gameEvent.textHistory).toHaveLength(0);
  });

  it('still adds a destiny of a different upgradable key, even when the player has another high-rank destiny', () => {
    // Player has rank V of 'diaoGianChosen', but rank I of 'otherTournament'
    // is a distinct upgrade key and must still be granted normally.
    const state = makeState([higherRank.name]);

    const step: AddDestinyStep = { kind: 'destiny', destiny: otherKey.name };
    const advanced = handleDestiny(state, step);

    expect(advanced).toBe(false);
    expect(state.player.player.destiny).toContain(otherKey.name);
    expect(state.gameEvent.textHistory).toHaveLength(1);
  });
});