import { describe, expect, it } from 'vitest';

import type { TournamentConfig } from '../../types/event';
import {
  futureRoundKinds,
  roundCountOf,
  roundKindFor,
  tournamentRoundCount,
} from './tournamentRoundKinds';

const config = (roundKinds?: TournamentConfig['roundKinds']): TournamentConfig => ({
  id: 'test',
  title: 'Test',
  realm: 'qiCondensation',
  participantBuffs: [],
  roster: () => [],
  roundKinds,
});

describe('roundKindFor', () => {
  it('fights every round when a tournament declares nothing', () => {
    expect(roundKindFor(config(), 0)).toBe('combat');
    expect(roundKindFor(config(), 5)).toBe('combat');
    expect(roundKindFor(undefined, 3)).toBe('combat');
  });

  it('applies a single declared kind to every round', () => {
    const c = config('crafting');
    expect(roundKindFor(c, 0)).toBe('crafting');
    expect(roundKindFor(c, 9)).toBe('crafting');
  });

  it('reads a list from the opening round outwards', () => {
    const c = config(['combat', 'crafting', 'combat']);
    expect(roundKindFor(c, 0)).toBe('combat');
    expect(roundKindFor(c, 1)).toBe('crafting');
    expect(roundKindFor(c, 2)).toBe('combat');
  });

  it('carries the last entry over every round past the end of the list', () => {
    const c = config(['combat', 'crafting']);
    expect(roundKindFor(c, 2)).toBe('crafting');
    expect(roundKindFor(c, 40)).toBe('crafting');
  });
});

describe('tournamentRoundCount', () => {
  it('counts a 32-match opening round down to the final', () => {
    // 32 -> 16 -> 8 -> 4 -> 2 -> 1
    expect(tournamentRoundCount(32)).toBe(6);
  });

  it('counts a single-match card as one round', () => {
    expect(tournamentRoundCount(1)).toBe(1);
  });

  it('rounds an odd field up rather than losing a fighter', () => {
    // 5 -> 3 -> 2 -> 1
    expect(tournamentRoundCount(5)).toBe(4);
  });

  it('reads the count off the rounds a bracket has produced', () => {
    const opening = { matches: new Array(8).fill({ isPlayer: false }) };
    expect(roundCountOf([opening], undefined)).toBe(4);
    expect(roundCountOf([], opening)).toBe(4);
    // Once the opening round is behind it, the total is still read off the opening round.
    expect(roundCountOf([opening, { matches: new Array(4).fill({ isPlayer: false }) }], undefined)).toBe(4);
  });
});

describe('futureRoundKinds', () => {
  const mixed = config(['combat', 'combat', 'crafting', 'combat', 'crafting', 'combat']);

  it('lists everything still to be contested, in declaration order', () => {
    expect(futureRoundKinds(mixed, 0, 6)).toEqual(['combat', 'crafting']);
  });

  it('drops a kind once no round of it remains', () => {
    // From round 5 (the final) only the platform is left.
    expect(futureRoundKinds(mixed, 5, 6)).toEqual(['combat']);
  });

  it('includes the round asked about, not just the ones after it', () => {
    expect(futureRoundKinds(mixed, 4, 6)).toEqual(['crafting', 'combat']);
  });

  it('is empty past the end of the card', () => {
    expect(futureRoundKinds(mixed, 6, 6)).toEqual([]);
  });

  it('sees only fighting in a card that declares nothing', () => {
    expect(futureRoundKinds(config(), 0, 6)).toEqual(['combat']);
  });
});
