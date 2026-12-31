/**
 * Regression test for issue #9040:
 * "Aei Ma events triggering without Aei Ma in party or location of event"
 *
 * When the player visits a location (e.g. Xidian Outpost), triggered events
 * gated on `getPartyUpFlag(aeiMaName) == 1` (i.e. Aei Ma in the party) fire
 * even though Aei Ma was already dismissed by an event step of kind
 * `'breakParty'` earlier in the run.
 *
 * Root cause: `handleBreakParty` modifies the party state directly
 * (`followingCharacter = undefined`, `additionalFollowingCharacters =
 * undefined`) but never clears the per-character party-up flag in
 * `state.gameData.flags`. The companion thunks `formParty` / `breakParty`
 * dispatch `setFlag({ flag: getPartyUpFlag(character), value: 1|0 })`, but
 * the event step path bypasses those thunks, so the flag stays stale.
 *
 * The Xidian Outpost team-up trigger (and others like it) read that flag
 * directly:
 *
 *   `((${getPartyUpFlag(aeiMaName)} == 1) && (${xidianTeamUpAM} != 1))`
 *
 * With the flag stuck at 1, the trigger fires on the next Xidian Outpost
 * visit even though Aei Ma is no longer in the party. The dialogue is
 * narrated at the stall in Xidian Outpost while Aei Ma is currently
 * posted at Tomb of Lu Bu Lin, exactly the symptom the reporter
 * described.
 *
 * These tests call `handleBreakParty` directly on a hand-built state
 * (the same pattern used by `handleAddItem.test.ts`,
 * `handleAddGuildApproval.issue8932.test.ts`, etc.) and assert the
 * party-up flag is cleared for every member that was broken. They fail
 * on the current buggy code and pass once the fix lands.
 */

import { describe, it, expect } from 'vitest';
import type { RootState } from '../../..';
import { aeiMaName } from '../../../../data/characters/aeiMa/aeiMaFlags';
import { getPartyUpFlag } from '../../../../util/getPartyUpFlag';
import { handleBreakParty } from './handleBreakParty';

const aeiMaPartyFlag = getPartyUpFlag(aeiMaName);

const makeState = (followingCharacter?: string, additional?: string[]): RootState => {
  const flags: Record<string, number> = {};
  if (followingCharacter) {
    flags[getPartyUpFlag(followingCharacter)] = 1;
  }
  for (const a of additional ?? []) {
    flags[getPartyUpFlag(a)] = 1;
  }

  return {
    characters: {
      characterData: {},
      characterNotifications: [],
      globalEncounterCooldown: 0,
      followingCharacter,
      followingRemainingMonths: 3,
      additionalFollowingCharacters: (additional ?? []).map((character) => ({
        character,
        remainingMonths: 3,
      })),
    },
    gameData: { flags },
  } as unknown as RootState;
};

describe('handleBreakParty - clears party-up flag (issue #9040)', () => {
  it('clears the party-up flag for the primary following character', () => {
    const state = makeState(aeiMaName);

    // Sanity: party-up flag is set to 1 while Aei Ma follows the player.
    expect(state.gameData.flags[aeiMaPartyFlag]).toBe(1);
    expect(state.characters.followingCharacter).toBe(aeiMaName);

    handleBreakParty(state);

    // Bug repro: party-up flag must be cleared (0). With the broken code
    // it stays at 1, which makes the Xidian Outpost team-up trigger fire
    // on the next visit even though Aei Ma is no longer following.
    expect(state.gameData.flags[aeiMaPartyFlag]).toBe(0);
    // The party state itself is already cleared by the current code.
    expect(state.characters.followingCharacter).toBeUndefined();
    expect(state.characters.additionalFollowingCharacters).toBeUndefined();
  });

  it('clears the party-up flag for every member when multiple characters are in the party', () => {
    const additional = ['Pi Lip'];
    const state = makeState(aeiMaName, additional);
    const piLipPartyFlag = getPartyUpFlag(additional[0]);

    expect(state.gameData.flags[aeiMaPartyFlag]).toBe(1);
    expect(state.gameData.flags[piLipPartyFlag]).toBe(1);

    handleBreakParty(state);

    expect(state.gameData.flags[aeiMaPartyFlag]).toBe(0);
    expect(state.gameData.flags[piLipPartyFlag]).toBe(0);
    expect(state.characters.followingCharacter).toBeUndefined();
    expect(state.characters.additionalFollowingCharacters).toBeUndefined();
  });

  it('does not crash when no character is currently following', () => {
    const state = makeState(undefined);

    handleBreakParty(state);

    // No-op when the party was already empty; flag should still be 0.
    expect(state.characters.followingCharacter).toBeUndefined();
    expect(state.characters.additionalFollowingCharacters).toBeUndefined();
  });
});
