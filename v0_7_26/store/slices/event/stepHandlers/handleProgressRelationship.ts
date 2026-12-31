import { RootState } from '../../..';
import { characterMap } from '../../../../data/characters/characters';
import { ProgressRelationshipStep } from '../../../../types/event';
import { getRelationshipArray } from '../../../../util/getRelationshipArray';
import { t } from '../../../../util/translation';
import { progressCharacterRelationship } from '../../charactersSlice';

export const handleProgressRelationship = (
  state: RootState,
  nextEvent: ProgressRelationshipStep,
) => {
  state.characters = { ...state.characters };
  let relationshipChange = progressCharacterRelationship(state.characters, nextEvent.character);

  if (!relationshipChange.from || !relationshipChange.to) {
    // A saved progression event can resume after its relationship rank has
    // already advanced. In that case show the latest completed transition.
    const character = characterMap[nextEvent.character];
    const relationshipArray = character
      ? getRelationshipArray(character, state.characters)
      : [];
    const index = state.characters.characterData[nextEvent.character]?.relationshipIndex ?? 0;
    const from = relationshipArray[index - 1]?.name;
    const to = relationshipArray[index]?.name;

    if (from && to) {
      relationshipChange = { from, to };
    }
  }

  state.gameEvent.textHistory.push({
    text: t('{character} relationship rank up. <char>{fromRank}</char> to <char>{toRank}</char>.', {
      character: t(nextEvent.character),
      fromRank: t(relationshipChange.from),
      toRank: t(relationshipChange.to),
    }),
    sfx: 'Text',
  });

  state.gameEvent.analyticsToReport = [
    ...(state.gameEvent.analyticsToReport ?? []),
    {
      kind: 'analytics',
      type: 'progression',
      eventName: `${nextEvent.character}: ${relationshipChange.to}`,
    },
  ];
};
