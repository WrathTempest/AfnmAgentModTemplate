import { describe, expect, it } from 'vitest';
import type { RootState } from '../../..';
import { zhiwuName } from '../../../../data/characters/characterNames';
import { getPartyUpFlag } from '../../../../util/getPartyUpFlag';
import { handleBreakParty } from './handleBreakParty';

const partyState = (
  primary: string,
  additional: string,
): Pick<RootState, 'characters' | 'gameData'> => ({
  gameData: {
    flags: { [getPartyUpFlag(primary)]: 1, [getPartyUpFlag(additional)]: 1 },
    mapExploration: {},
  },
  characters: {
    characterData: {},
    characterNotifications: [],
    globalEncounterCooldown: 0,
    followingCharacter: primary,
    followingRemainingMonths: 12,
    additionalFollowingCharacters: [{ character: additional, remainingMonths: 7 }],
  },
});

describe('Zhiwu departure preserves other companions', () => {
  it('promotes the other companion when Zhiwu is primary', () => {
    const state = partyState(zhiwuName, 'Pi Lip');
    handleBreakParty(state, zhiwuName);
    expect(state.characters.followingCharacter).toBe('Pi Lip');
    expect(state.characters.followingRemainingMonths).toBe(7);
    expect(state.characters.additionalFollowingCharacters).toBeUndefined();
    expect(state.gameData.flags[getPartyUpFlag(zhiwuName)]).toBe(0);
    expect(state.gameData.flags[getPartyUpFlag('Pi Lip')]).toBe(1);
  });

  it('removes only Zhiwu when he is additional', () => {
    const state = partyState('Pi Lip', zhiwuName);
    handleBreakParty(state, zhiwuName);
    expect(state.characters.followingCharacter).toBe('Pi Lip');
    expect(state.characters.followingRemainingMonths).toBe(12);
    expect(state.characters.additionalFollowingCharacters).toBeUndefined();
    expect(state.gameData.flags[getPartyUpFlag('Pi Lip')]).toBe(1);
  });

  it('leaves a party without Zhiwu intact', () => {
    const state = partyState('Pi Lip', 'Aei Ma');
    const before = structuredClone(state);
    handleBreakParty(state, zhiwuName);
    expect(state).toEqual(before);
  });
});
