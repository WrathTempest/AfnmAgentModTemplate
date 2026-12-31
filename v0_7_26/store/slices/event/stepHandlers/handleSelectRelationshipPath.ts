import { RootState } from '../../..';
import { characterMap } from '../../../../data/characters/characters';
import { SelectRelationshipPathStep } from '../../../../types/event';
import { t } from '../../../../util/translation';
import { selectCharacterRelationshipPath } from '../../charactersSlice';

export const handleSelectRelationshipPath = (
  state: RootState,
  nextEvent: SelectRelationshipPathStep,
) => {
  selectCharacterRelationshipPath(state.characters, nextEvent.character, nextEvent.path);

  const character = characterMap[nextEvent.character];
  const baseRelationship = character?.relationship;
  const pathDefs = character?.relationshipPaths?.[nextEvent.path];
  const fromRankName = baseRelationship?.[baseRelationship.length - 1]?.name;
  const toRankName = pathDefs?.[0]?.name;

  if (toRankName) {
    state.gameEvent.textHistory.push({
      text: t(
        '{character} relationship rank up. <char>{fromRank}</char> to <char>{toRank}</char>.',
        {
          character: t(nextEvent.character),
          fromRank: t(fromRankName ?? ''),
          toRank: t(toRankName),
        },
      ),
      sfx: 'Text',
    });

    state.gameEvent.analyticsToReport = [
      ...(state.gameEvent.analyticsToReport ?? []),
      {
        kind: 'analytics',
        type: 'progression',
        eventName: `${nextEvent.character}: ${toRankName}`,
      },
    ];
  }
};
