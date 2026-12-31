import React from 'react';
import { ReplacePartyMemberDialog } from '../../components/game/characterList/ReplacePartyMemberDialog';
import { characterMap } from '../../data/characters/characters';
import { resolveEventFollowerReplacement } from '../../store/slices/event/eventSlice';
import { getPlayerCompanionProgression } from '../../util/companionProgression';
import { getJoinPlan } from '../../util/partySlots';
import useEventData from './useEventData';

export const EventAddFollowerComponent: React.FC = () => {
  const { currentStep, characters, player, breakthrough, dispatch } = useEventData();
  if (currentStep?.kind !== 'addFollower') {
    return null;
  }

  const newCharacter = characterMap[currentStep.character];
  if (!newCharacter) {
    return null;
  }

  const capacity = getPlayerCompanionProgression(player, breakthrough).capacity;
  const plan = getJoinPlan(characters, capacity, currentStep.character);
  if (plan.kind !== 'chooseReplace') {
    return null;
  }

  return (
    <ReplacePartyMemberDialog
      newCharacter={newCharacter}
      candidates={plan.candidates}
      onPick={(dismissedCharacter) => {
        dispatch(resolveEventFollowerReplacement(dismissedCharacter));
      }}
    />
  );
};
