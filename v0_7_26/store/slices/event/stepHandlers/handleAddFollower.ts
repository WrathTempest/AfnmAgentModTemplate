import { RootState } from '../../..';
import { characterMap } from '../../../../data/characters/characters';
import { AddFollowerStep } from '../../../../types';
import { resolveFollowMonths } from '../../../../util/followDuration';
import { getPlayerCompanionProgression } from '../../../../util/companionProgression';
import { getJoinPlan } from '../../../../util/partySlots';
import { isCharacterInParty } from '../../../../util/isCharacterInParty';

export const handleAddFollower = (state: RootState, nextEvent: AddFollowerStep): boolean => {
  const character = characterMap[nextEvent.character];

  if (!character || isCharacterInParty(character.name, state.characters)) {
    return true;
  }

  const capacity = getPlayerCompanionProgression(state.player.player, state.breakthrough).capacity;
  if (getJoinPlan(state.characters, capacity, nextEvent.character).kind === 'chooseReplace') {
    return false;
  }

  const followData = nextEvent.followDef ?? character.followInteraction;
  if (!followData) {
    return true;
  }

  const remainingMonths = resolveFollowMonths(followData.duration);
  if (state.characters.followingCharacter) {
    state.characters.additionalFollowingCharacters = [
      ...(state.characters.additionalFollowingCharacters ?? []),
      { character: character.name, remainingMonths },
    ];
  } else {
    state.characters.followingCharacter = character.name;
    state.characters.followingRemainingMonths = remainingMonths;
  }

  return true;
};
