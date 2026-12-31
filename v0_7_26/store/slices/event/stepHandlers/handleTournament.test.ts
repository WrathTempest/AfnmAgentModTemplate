import { describe, expect, it } from 'vitest';

import type { RootState } from '../../..';
import type { TournamentStep } from '../../../../types/event';
import { realms } from '../../../../types/realm';
import {
  lingxiGianName,
  lingxiGianUnlocked,
} from '../../../../data/characters/lingxiGian/lingxiGianFlags';
import { shenHendaArenaIII } from '../../../../data/tournament/configs/shenHendaArenaIII';
import { getCharacterRealmFlag } from '../../../../util/getCharacterRealmFlag';
import { handleTournament } from './handleTournament';

/**
 * Lingxi used to be entered into the Shen Henda arena brackets unconditionally, so a
 * player who had never met her fought her anyway, and she kept standing in the Qi
 * Condensation card years after her definitions moved her up to Core Formation and
 * beyond. A named participant fights at her own realm rather than being scaled to the
 * field, so both cases put the wrong woman on the sand.
 *
 * The real `shenHendaArenaIII` config is used here, so these run against the condition
 * the game actually ships on that bracket.
 */

const lingxiRealmFlag = getCharacterRealmFlag(lingxiGianName);

/** Realm names evaluate to their index in a condition, exactly as `getFlags` exposes them. */
const makeFlags = (overrides: Record<string, number>): Record<string, number> => {
  const flags: Record<string, number> = {};
  realms.forEach((realm, index) => {
    flags[realm] = index;
  });
  return { ...flags, ...overrides };
};

const makeState = (): RootState =>
  ({
    characters: {
      characterData: {
        [lingxiGianName]: { defIndex: 0, approval: 0, relationshipIndex: 0 },
      },
    },
    tournament: {},
    gameEvent: { textHistory: [] },
  }) as unknown as RootState;

const step: TournamentStep = {
  kind: 'tournament',
  tournamentId: shenHendaArenaIII.id,
  victory: [],
  defeat: [],
};

const enteredCast = (flags: Record<string, number>): string[] => {
  const state = makeState();
  handleTournament(state, step, flags);
  return (state.tournament.characterFighters ?? []).map((fighter) => fighter.name);
};

describe('handleTournament - the named cast is entered on condition', () => {
  it('enters Lingxi when she has been met and the bracket is her realm', () => {
    const cast = enteredCast(
      makeFlags({
        [lingxiGianUnlocked]: 1,
        [lingxiRealmFlag]: realms.indexOf('qiCondensation'),
      }),
    );

    expect(cast).toContain(lingxiGianName);
  });

  it('leaves Lingxi out for a player who has not met her', () => {
    const cast = enteredCast(
      makeFlags({
        [lingxiGianUnlocked]: 0,
        [lingxiRealmFlag]: realms.indexOf('qiCondensation'),
      }),
    );

    expect(cast).not.toContain(lingxiGianName);
  });

  it('leaves Lingxi out of a bracket below the realm she now stands at', () => {
    const cast = enteredCast(
      makeFlags({
        [lingxiGianUnlocked]: 1,
        [lingxiRealmFlag]: realms.indexOf('coreFormation'),
      }),
    );

    expect(cast).not.toContain(lingxiGianName);
  });
});
