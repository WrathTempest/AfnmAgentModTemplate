/**
 * Regression test for issue #10168: teammate buff created by handleTeamUp
 * must carry an executeImage, otherwise BuffCompanion renders the idle
 * frame for every stance and the teammate appears frozen.
 */

import { describe, it, expect, vi } from 'vitest';

import * as getCharacterCombatVisualsModule from '../../../../util/getCharacterVisuals';

vi.mock('../../../../util/getFlags', () => ({
  getFlags: () => ({}),
}));
vi.mock('../../../../util/globalModFlags', () => ({
  getGlobalModFlags: () => ({}),
}));
vi.mock('../../../../util/getCharacterVisuals', async () => {
  const actual = await vi.importActual<typeof getCharacterCombatVisualsModule>(
    '../../../../util/getCharacterVisuals',
  );
  return {
    getCharacterCombatVisuals: vi.fn(actual.getCharacterCombatVisuals),
  };
});

import type { RootState } from '../../..';
import { aeiMa } from '../../../../data/characters/aeiMa/aeiMa';
import { aeiMaName } from '../../../../data/characters/aeiMa/aeiMaFlags';
import { handleTeamUp } from './handleTeamUp';
import { getCharacterCombatVisuals } from '../../../../util/getCharacterVisuals';
import type { TeamUpStep } from '../../../../types/event';
import type { CompanionCombatImage } from '../../../../types/buff';

const makeState = (relationshipIndex: number): RootState => {
  return {
    characters: {
      characterData: {
        [aeiMaName]: {
          relationshipIndex,
        },
      },
      characterNotifications: [],
      globalEncounterCooldown: 0,
      followingCharacter: undefined,
    },
    gameData: { flags: {} },
    gameEvent: {},
  } as unknown as RootState;
};

const companionImage = (
  buff: { combatImage?: unknown } | undefined,
): CompanionCombatImage | undefined =>
  buff?.combatImage as CompanionCombatImage | undefined;

describe('handleTeamUp - companion executeImage (issue #10168)', () => {
  it("wires Aei Ma's offensiveImage onto the companion buff's executeImage", () => {
    const state = makeState(1);

    const step: TeamUpStep = { kind: 'teamUp', character: aeiMaName };
    const advanced = handleTeamUp(state, step);

    expect(advanced).toBe(true);
    const buff = state.gameEvent.teamUpOverride;
    expect(buff?.companionId).toBe(aeiMaName);
    const image = companionImage(buff);
    expect(image?.position).toBe('companion');
    expect(image?.executeImage).toBeDefined();
    expect(image?.executeImage?.image).toBe(aeiMa.offensiveImage?.image);
  });

  it('walks past higher-priority poses and picks the next available one', () => {
    const state = makeState(1);

    const step: TeamUpStep = { kind: 'teamUp', character: aeiMaName };

    vi.mocked(getCharacterCombatVisuals).mockReturnValueOnce({
      image: aeiMa.image,
      portrait: aeiMa.portrait,
      supportImage: aeiMa.supportImage,
    });

    handleTeamUp(state, step);

    const buff = state.gameEvent.teamUpOverride;
    const image = companionImage(buff);
    expect(image?.executeImage?.image).toBe(aeiMa.supportImage?.image);
  });

  it('falls back to the idle portrait when no authored pose is available', () => {
    const state = makeState(1);

    const step: TeamUpStep = { kind: 'teamUp', character: aeiMaName };

    vi.mocked(getCharacterCombatVisuals).mockReturnValueOnce({
      image: aeiMa.image,
      portrait: aeiMa.portrait,
    });

    handleTeamUp(state, step);

    const buff = state.gameEvent.teamUpOverride;
    const image = companionImage(buff);
    expect(image?.executeImage?.image).toBe(aeiMa.image);
  });

  it('does not create an event buff when the character is already following', () => {
    const state = makeState(1);
    state.characters.followingCharacter = aeiMaName;

    const step: TeamUpStep = { kind: 'teamUp', character: aeiMaName };

    expect(handleTeamUp(state, step)).toBe(true);
    expect(state.gameEvent.teamUpOverride).toBeUndefined();
  });
});
