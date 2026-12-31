import { describe, it, expect } from 'vitest';
import {
  getRankBand,
  getTournamentFinalStandings,
  playerRoundsWon,
  TOURNAMENT_PLAYER_KEY,
} from './tournamentStanding';
import type { TournamentMatch, TournamentRound } from '../../types/tournament';

/** The player's own bout, which the bracket always keeps at match 0 of a round. */
function playerMatch(victor: 'first' | 'second'): TournamentMatch {
  return { isPlayer: true, secondKey: 'them', victor };
}

/** A bout between two of the field, simulated alongside the player's. */
function sideMatch(victor: 'first' | 'second'): TournamentMatch {
  return { isPlayer: false, firstKey: 'a', secondKey: 'b', victor };
}

/** A round the player fought, padded out with the side bouts of that round. */
function round(playerVictor: 'first' | 'second', sideCount: number): TournamentRound {
  return {
    matches: [
      playerMatch(playerVictor),
      ...Array.from({ length: sideCount }, () => sideMatch('first')),
    ],
  };
}

describe('playerRoundsWon', () => {
  it('counts nothing before the first bout resolves', () => {
    expect(playerRoundsWon(undefined)).toBe(0);
    expect(playerRoundsWon([])).toBe(0);
  });

  it('counts the rounds the player took', () => {
    expect(playerRoundsWon([round('first', 15), round('first', 7)])).toBe(2);
  });

  it('stops counting at the round the player lost', () => {
    const rounds = [round('first', 15), round('first', 7), round('second', 3)];
    expect(playerRoundsWon(rounds)).toBe(3 - 1);
  });

  it('ignores the side bouts of a round the player lost', () => {
    // Every other fighter in the round won theirs; only match 0 is the player's.
    expect(playerRoundsWon([round('second', 15)])).toBe(0);
  });

  it('ignores a round the player was not in', () => {
    // The bracket keeps running after an elimination, and those rounds carry no
    // player match at all.
    const eliminated: TournamentRound = { matches: [sideMatch('first'), sideMatch('first')] };
    expect(playerRoundsWon([round('first', 15), eliminated])).toBe(1);
  });
});

describe('getRankBand', () => {
  it('reads the bottom band before the first bout', () => {
    // A 16 match opening round is a field of 32, so five rounds in all: a fighter
    // who loses now finishes somewhere in 17th to 32nd.
    expect(getRankBand([], round('first', 15))).toEqual({ start: 17, end: 32 });
  });

  it('climbs a band for every round taken', () => {
    expect(getRankBand([round('first', 15)], round('first', 7))).toEqual({ start: 9, end: 16 });
    expect(getRankBand([round('first', 15), round('first', 7)], round('first', 3))).toEqual({
      start: 5,
      end: 8,
    });
  });

  it('reads champion once every round is won', () => {
    const won = [
      round('first', 15),
      round('first', 7),
      round('first', 3),
      round('first', 1),
      round('first', 0),
    ];
    expect(getRankBand(won, undefined)).toEqual({ start: 1, end: 1 });
  });

  it('holds the band a loss lands in', () => {
    // Two rounds won then out: the losers of round three share 5th to 8th.
    const rounds = [round('first', 15), round('first', 7), round('second', 3)];
    expect(getRankBand(rounds, undefined)).toEqual({ start: 5, end: 8 });
  });

  it('has no band without a bracket', () => {
    expect(getRankBand(undefined, undefined)).toBeNull();
  });
});

describe('getTournamentFinalStandings', () => {
  it('returns the exact finishing order from the resolved bracket', () => {
    const rounds: TournamentRound[] = [
      {
        matches: [
          { isPlayer: true, secondKey: 'disciple-a', victor: 'second' },
          {
            isPlayer: false,
            firstKey: 'disciple-b',
            secondKey: 'disciple-c',
            victor: 'first',
          },
        ],
      },
      {
        matches: [
          {
            isPlayer: false,
            firstKey: 'disciple-a',
            secondKey: 'disciple-b',
            victor: 'second',
          },
        ],
      },
    ];

    expect(getTournamentFinalStandings(rounds)).toEqual([
      'disciple-b',
      'disciple-a',
      'disciple-c',
      TOURNAMENT_PLAYER_KEY,
    ]);
  });

  it('does not report standings until every visible match is resolved', () => {
    expect(
      getTournamentFinalStandings([
        {
          matches: [{ isPlayer: true, secondKey: 'disciple-a' }],
        },
      ]),
    ).toEqual([]);
  });
});
