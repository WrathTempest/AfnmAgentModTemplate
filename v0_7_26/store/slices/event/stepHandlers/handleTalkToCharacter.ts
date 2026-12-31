import { RootState } from '../../..';
import { characterMap } from '../../../../data/characters/characters';
import { TalkToCharacterStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';

export const handleTalkToCharacter = (
  state: RootState,
  nextEvent: TalkToCharacterStep,
  flags: Record<string, number>,
  location: string,
): boolean => {
  const characterToTalk = characterMap[nextEvent.character];
  const characterToTalkData = state.characters.characterData[characterToTalk.name];
  const characterToTalkDef =
    characterToTalk && characterToTalkData && characterToTalk.definitions.length > 0
      ? characterToTalk.definitions[characterToTalkData.defIndex]
      : undefined;

  if (characterToTalkDef && characterToTalkDef.kind !== 'enemy') {
    const talk = characterToTalkDef.talkInteraction?.findLast(
      (e) =>
        evalExpWithCatch(e.condition, flags, 0) && (!e.locations || e.locations.includes(location)),
    );
    if (talk) {
      state.gameEvent.eventStepStack.push([...talk.event]);
      state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;
      state.gameEvent.indexStack.push(-1);
    }
  }

  return true;
};
