import { describe, it, expect } from 'vitest';

import { migrateTournamentToConfigReference } from './versionMigrator';
import { tournamentEntrants } from '../data/tournament/tournamentEntrants';
import { diaoGianLiangTiaoI } from '../data/tournament/configs/diaoGianLiangTiaoI';
import type { RootState } from '../store';
import type { EnemyEntity } from '../types/entity';

/**
 * A tournament used to carry its whole configuration and its whole field in redux:
 * the event step it came from, the candidate pool, the drawn fighters, and a copy of
 * each fighter inside every match they stood in. A save taken mid-tournament still
 * holds all of that, and the player is sitting on a bracket that has to keep
 * resolving after the update.
 */

const fighter = (name: string): EnemyEntity => ({ name, realm: 'bodyForging' }) as EnemyEntity;

/** The fields the migration is supposed to have taken away, which the live types no longer carry. */
type LegacyTournament = { sourceStep?: unknown; participantPool?: unknown; participants?: unknown };
type LegacyMatch = { first?: unknown; second?: unknown };

const legacyFields = (state: RootState): LegacyTournament =>
  state.tournament as unknown as LegacyTournament;

/** A save written mid-tournament by the version before this one. */
const legacySave = () => {
  const yun = fighter('tournament_diao_yun');
  const bao = fighter('tournament_diao_bao');
  const mei = fighter('tournament_diao_mei');

  return {
    tournament: {
      sourceStep: {
        kind: 'tournament',
        tournamentId: diaoGianLiangTiaoI.id,
        title: 'Diao Gian Tournament (I)',
        buildPool: [fighter('authored-one'), fighter('authored-two')],
        participantBuffs: [],
        victory: [],
        defeat: [],
      },
      participantPool: [fighter('authored-one'), fighter('authored-two')],
      participants: [yun, bao, mei],
      previousRounds: [
        { matches: [{ isPlayer: true, second: mei, victor: 'first' }] },
      ],
      currentRound: { matches: [{ isPlayer: false, first: yun, second: bao }] },
      fighterHealth: { [yun.name]: { hp: 40, maxHp: 100 } },
      tournamentBuffs: { player: { damage: 2 } },
    },
  } as unknown as RootState;
};

describe('migrating a tournament left running in an older save', () => {
  it('turns the stored step into a reference to the tournament it came from', () => {
    const state = legacySave();

    expect(migrateTournamentToConfigReference(state)).toBe(true);

    expect(state.tournament.tournamentId).toBe(diaoGianLiangTiaoI.id);
    expect(legacyFields(state).sourceStep).toBeUndefined();
    expect(legacyFields(state).participantPool).toBeUndefined();
    expect(legacyFields(state).participants).toBeUndefined();
  });

  it('moves the bracket onto the new draw, slot for slot', () => {
    const state = legacySave();
    migrateTournamentToConfigReference(state);

    const entrants = tournamentEntrants(state.tournament);
    expect(entrants.length).toBeGreaterThanOrEqual(3);

    // The three stored fighters stood at positions 0, 1 and 2 of the old draw, so
    // the fighters the new draw put there take their places.
    const played = state.tournament.previousRounds![0].matches[0];
    expect(played.secondKey).toBe(entrants[2].name);
    expect(played.victor).toBe('first');

    const live = state.tournament.currentRound!.matches[0];
    expect(live.firstKey).toBe(entrants[0].name);
    expect(live.secondKey).toBe(entrants[1].name);
  });

  it('leaves no fighter behind in a match', () => {
    const state = legacySave();
    migrateTournamentToConfigReference(state);

    for (const round of [...state.tournament.previousRounds!, state.tournament.currentRound!]) {
      for (const match of round.matches) {
        expect((match as LegacyMatch).first).toBeUndefined();
        expect((match as LegacyMatch).second).toBeUndefined();
      }
    }
  });

  it('carries health and boosts over to whoever now stands in that slot', () => {
    const state = legacySave();
    migrateTournamentToConfigReference(state);

    const entrants = tournamentEntrants(state.tournament);
    expect(state.tournament.fighterHealth?.[entrants[0].name]).toEqual({ hp: 40, maxHp: 100 });
    expect(state.tournament.fighterHealth?.['tournament_diao_yun']).toBeUndefined();
    // The player is not a drawn fighter, so their own key is untouched.
    expect(state.tournament.tournamentBuffs?.['player']).toEqual({ damage: 2 });
  });

  it('always resolves the same way for the same save', () => {
    const first = legacySave();
    const second = legacySave();
    migrateTournamentToConfigReference(first);
    migrateTournamentToConfigReference(second);

    expect(second.tournament.seed).toBe(first.tournament.seed);
    expect(second.tournament.currentRound).toEqual(first.tournament.currentRound);
  });

  it('drops a bracket whose tournament this build no longer declares', () => {
    const state = legacySave();
    (state.tournament as unknown as { sourceStep: { tournamentId: string } }).sourceStep = {
      tournamentId: 'a-tournament-that-was-removed',
    };

    expect(migrateTournamentToConfigReference(state)).toBe(true);
    expect(state.tournament.tournamentId).toBeUndefined();
    expect(state.tournament.currentRound).toBeUndefined();
  });

  it('does nothing to a save with no tournament under way', () => {
    const state = { tournament: {} } as unknown as RootState;

    expect(migrateTournamentToConfigReference(state)).toBe(false);
    expect(state.tournament.tournamentId).toBeUndefined();
  });
});
