import { describe, it, expect, afterEach } from 'vitest';

import reducer, {
  cleanupTournament,
  initTournament,
  markRoundLost,
  markRoundWon,
  resolveMatch,
  watchNextRound,
} from './tournamentSlice';
import {
  clearTournamentEntrants,
  tournamentEntrants,
} from '../../data/tournament/tournamentEntrants';
import { diaoGianLiangTiaoI } from '../../data/tournament/configs/diaoGianLiangTiaoI';
import type { TournamentSliceState } from '../../types/reduxState';
import type { TournamentMatch, TournamentRound } from '../../types/tournament';
import { nineMountainInnerPromotion } from '../../data/tournament/configs/nineMountainInnerPromotion';
import { getTournamentFinalStandings } from '../../data/tournament/tournamentStanding';

/**
 * Bracket progression, now that a round is fighter ids rather than fighters.
 *
 * The field is derived from the seed, so nothing here can lean on stored entities:
 * a round has to name its fighters with the same ids the draw generated, and the
 * next round has to be assembled from the winners' ids alone.
 */

const SEED = 777;

afterEach(() => clearTournamentEntrants());

const start = (): TournamentSliceState =>
  reducer(undefined, initTournament({ tournamentId: diaoGianLiangTiaoI.id, seed: SEED }));

const fightResult = {
  playerHp: 80,
  playerMaxHp: 100,
  opponentHp: 0,
  opponentMaxHp: 90,
};

/** Resolves every match of the round being played out, the way the cascade does. */
const resolveWholeRound = (
  state: TournamentSliceState,
  round: TournamentRound,
  victorOf: (match: TournamentMatch, index: number) => 'first' | 'second',
): TournamentSliceState => {
  let next = state;
  round.matches.forEach((match, index) => {
    const victor = victorOf(match, index);
    next = reducer(
      next,
      resolveMatch({
        matchIndex: index,
        victor,
        firstKey: match.firstKey ?? 'player',
        secondKey: match.secondKey!,
        health: {
          firstHp: victor === 'first' ? 50 : 0,
          firstMaxHp: 100,
          secondHp: victor === 'second' ? 50 : 0,
          secondMaxHp: 100,
        },
      }),
    );
  });
  return next;
};

describe('tournamentSlice', () => {
  it('finishes the real roster with byes after the player loses and assigns third place', () => {
    const template = nineMountainInnerPromotion.roster()[0];
    const fighters = Array.from({ length: 5 }, (_, index) => ({
      ...template,
      name: `disciple-${index}`,
    }));
    let state = reducer(
      undefined,
      initTournament({
        tournamentId: nineMountainInnerPromotion.id,
        seed: 3,
        characterFighters: fighters,
        sectPromotionYear: 1068,
      }),
    );
    expect(state.currentRound?.matches).toHaveLength(4);
    const field = state.currentRound?.matches
      .flatMap((match) => [match.firstKey, match.secondKey])
      .filter(Boolean);
    expect(field).toEqual(fighters.map((fighter) => fighter.name));
    let index = 0;
    while (state.currentRound && index < 5) {
      const round = state.currentRound;
      state = reducer(state, index === 0 ? markRoundLost(fightResult) : watchNextRound());
      state = resolveWholeRound(state, round, (match) =>
        match.isPlayer || !match.firstKey ? 'second' : 'first',
      );
      if (index > 0)
        expect(state.currentRound?.matches.some((match) => match.isPlayer) ?? false).toBe(false);
      index += 1;
    }
    expect(index).toBe(3);
    expect(state.currentRound).toBeUndefined();
    expect(state.thirdPlaceRound?.matches[0].victor).toBeDefined();
    const standings = getTournamentFinalStandings(state.previousRounds, state.thirdPlaceRound);
    expect(new Set(standings)).toEqual(
      new Set(['player', ...fighters.map((fighter) => fighter.name)]),
    );
    expect(standings).toHaveLength(6);
    expect(new Set(standings.slice(2, 4))).toEqual(
      new Set(
        state.previousRounds?.[state.previousRounds.length - 2]?.matches.map((match) =>
          match.victor === 'first'
            ? match.secondKey
            : match.isPlayer
              ? 'player'
              : match.firstKey,
        ).filter((key): key is string => !!key),
      ),
    );
  });

  it('opens on a 32-match round drawn from the tournament and its seed', () => {
    const state = start();
    const entrants = tournamentEntrants({ tournamentId: diaoGianLiangTiaoI.id, seed: SEED });

    expect(state.tournamentId).toBe(diaoGianLiangTiaoI.id);
    expect(state.seed).toBe(SEED);
    expect(state.currentRound?.matches.length).toBe(32);
    // The player holds the first slot of match 0; every other slot is a drawn fighter.
    expect(state.currentRound?.matches[0].isPlayer).toBe(true);
    expect(state.currentRound?.matches[0].firstKey).toBeUndefined();

    const ids = state
      .currentRound!.matches.flatMap((m) => [m.firstKey, m.secondKey])
      .filter(Boolean);
    expect(ids.length).toBe(63);
    for (const id of ids) {
      expect(
        entrants.some((f) => f.name === id),
        id,
      ).toBe(true);
    }
  });

  it('stores no fighters, only their ids', () => {
    const state = start();
    // What the save is: a reference, a seed, and a bracket of ids.
    expect(JSON.stringify(state).includes('"stances"')).toBe(false);
  });

  it('carries the winners of a resolved round into the next one', () => {
    let state = start();
    const opening = state.currentRound!;

    state = reducer(state, markRoundWon(fightResult));
    // The live round moves aside to be played out, with nothing decided yet.
    expect(state.currentRound).toBeUndefined();
    expect(state.previousRounds?.[0].matches.every((m) => m.victor === undefined)).toBe(true);

    state = resolveWholeRound(state, opening, () => 'first');

    // 32 matches decided, so 32 fighters advance: the player plus 31 first slots.
    expect(state.currentRound?.matches.length).toBe(16);
    const advanced = state
      .currentRound!.matches.flatMap((m) => [m.firstKey, m.secondKey])
      .filter(Boolean);
    const expected = opening.matches.filter((m) => !m.isPlayer).map((m) => m.firstKey);
    expect(new Set(advanced)).toEqual(new Set(expected));
    expect(state.currentRound?.matches[0].isPlayer).toBe(true);
  });

  it('drops the player out of the bracket when their bout is lost', () => {
    let state = start();
    const opening = state.currentRound!;

    state = reducer(state, markRoundLost(fightResult));
    state = resolveWholeRound(state, opening, (match) => (match.isPlayer ? 'second' : 'first'));

    expect(state.currentRound?.matches[0].isPlayer).toBe(false);
    // The fighter who beat the player takes their place in the next round.
    const advanced = state.currentRound!.matches.flatMap((m) => [m.firstKey, m.secondKey]);
    expect(advanced).toContain(opening.matches[0].secondKey);
  });

  it('records each fighter’s carried health under the id their match names them by', () => {
    let state = start();
    const opening = state.currentRound!;
    const match = opening.matches[1];

    state = reducer(state, markRoundWon(fightResult));
    state = reducer(
      state,
      resolveMatch({
        matchIndex: 1,
        victor: 'first',
        firstKey: match.firstKey!,
        secondKey: match.secondKey!,
        health: { firstHp: 42, firstMaxHp: 100, secondHp: 0, secondMaxHp: 100 },
      }),
    );

    expect(state.fighterHealth?.[match.firstKey!]).toEqual({ hp: 42, maxHp: 100 });
    expect(state.fighterHealth?.[match.secondKey!]).toEqual({ hp: 0, maxHp: 100 });
  });

  it('leaves nothing behind when the tournament ends', () => {
    let state = start();
    state = reducer(state, cleanupTournament());

    expect(state.tournamentId).toBeUndefined();
    expect(state.seed).toBeUndefined();
    expect(state.currentRound).toBeUndefined();
    expect(state.previousRounds).toBeUndefined();
    expect(state.fighterHealth).toBeUndefined();
  });
});
