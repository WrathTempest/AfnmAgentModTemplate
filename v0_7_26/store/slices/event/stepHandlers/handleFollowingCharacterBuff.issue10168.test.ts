/**
 * Regression test for issue #10168: every follower buff created for the player
 * (not just ones that join via event-local teamUp) must carry an executeImage
 * through the same fallback chain used by addHordeBuffs, otherwise BuffCompanion
 * renders the idle frame for every stance.
 *
 * dharmaProtector is the right character to drive here: it has a
 * followInteraction (so it joins combat as a follower) and only an
 * offensiveImage, no aggressiveImage. The old code picked aggressiveImage by
 * hand, which left executeImage undefined for this character and produced a
 * frozen companion.
 */

import { describe, it, expect, vi } from 'vitest';

import * as getCharacterVisualsModule from '../../../../util/getCharacterVisuals';
vi.mock('../../../../util/getCharacterVisuals', async () => {
  const actual = await vi.importActual<typeof getCharacterVisualsModule>(
    '../../../../util/getCharacterVisuals',
  );
  return {
    getCharacterCombatVisuals: vi.fn(actual.getCharacterCombatVisuals),
  };
});
vi.mock('../../../../util/companionProgression', () => ({
  getPlayerCompanionProgression: () => ({ charisma: 0, capacity: 5, aidMultiplier: 1 }),
}));
vi.mock('../../../../util/isCharacterInParty', () => ({
  getActivePartyMembers: (
    characters: { characterData: Record<string, { remainingMonths?: number } | undefined> },
    capacity: number,
  ) => {
    const remaining: { character: string; remainingMonths: number }[] = [];
    for (let i = 0; i < capacity; i++) {
      const name = Object.keys(characters.characterData)[0];
      if (!name) break;
      remaining.push({
        character: name,
        remainingMonths: characters.characterData[name]?.remainingMonths ?? 0,
      });
    }
    return remaining;
  },
}));

import type { CombatEntity } from '../../../../types';
import type { RootState } from '../../..';
import type { Buff } from '../../../../types/buff';
import { dharmaProtector } from '../../../../data/characters/nineMountain/dharmaProtector/sectDharmaProtector';
import { handleFollowingCharacterBuff } from './handleFollowingCharacterBuff';
import { getCharacterCombatVisuals } from '../../../../util/getCharacterVisuals';

const dharmaProtectorName = dharmaProtector.name;

const makeState = (): RootState => {
  return {
    characters: {
      characterData: {
        [dharmaProtectorName]: {
          relationshipIndex: 0,
          remainingMonths: 5,
        },
      },
      characterNotifications: [],
      globalEncounterCooldown: 0,
    },
    gameData: { flags: {} },
    gameEvent: {},
    expedition: { team: [] },
    player: { player: {} },
    breakthrough: {},
  } as unknown as RootState;
};

const companionBuff = (playerState: CombatEntity): Buff | undefined =>
  playerState.buffs.find(
    (b): b is Buff => !!b.combatImage && (b.combatImage as { position?: string }).position === 'companion',
  );

describe('handleFollowingCharacterBuff - companion executeImage (issue #10168)', () => {
  it('resolves a follower without aggressiveImage to its offensiveImage', () => {
    const state = makeState();
    const playerState = { buffs: [] } as unknown as CombatEntity;

    handleFollowingCharacterBuff(state, state.characters, playerState, {});

    const buff = companionBuff(playerState);
    expect(buff?.companionId).toBe(dharmaProtectorName);
    const image = buff?.combatImage as { executeImage?: { image: string; scale: number } };
    expect(image?.executeImage).toBeDefined();
    expect(image?.executeImage?.image).toBe(dharmaProtector.offensiveImage?.image);
  });

  it('walks past higher-priority poses when the chain forces it to', () => {
    const state = makeState();
    const playerState = { buffs: [] } as unknown as CombatEntity;

    vi.mocked(getCharacterCombatVisuals).mockReturnValueOnce({
      image: dharmaProtector.image,
      portrait: dharmaProtector.portrait,
      supportImage: dharmaProtector.offensiveImage,
    });

    handleFollowingCharacterBuff(state, state.characters, playerState, {});

    const buff = companionBuff(playerState);
    const image = buff?.combatImage as { executeImage?: { image: string; scale: number } };
    expect(image?.executeImage?.image).toBe(dharmaProtector.offensiveImage?.image);
  });
});
