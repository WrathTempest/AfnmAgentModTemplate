import {
  Character,
  CharacterRelationshipDefinition,
  CharacterState,
} from '../../../types/character';
import { t } from '../../../util/translation';

export const getApprovalTooltip = (
  selected: Character,
  relDef: CharacterRelationshipDefinition | undefined,
  data: CharacterState,
): string => {
  if (!relDef) {
    return '';
  }

  const path = data.relationshipPath;
  const relationshipArray =
    path && selected.relationshipPaths?.[path]
      ? selected.relationshipPaths[path]
      : (selected.relationship ?? []);

  if (relationshipArray.length === 0) {
    return '';
  }

  if (relDef === relationshipArray[relationshipArray.length - 1]) {
    if ((data.approval ?? 0) >= relDef.requiredApproval) {
      if (!relDef.progressionEvent) {
        return t('Reached maximum relationship.');
      }
      if (relDef.progressionEvent.event.length === 0) {
        return t('Not available in this version.');
      }
      return t('Ready to progress relationship.');
    }
    const currentApproval = data.approval ?? 0;
    const remainingApproval = relDef.requiredApproval - currentApproval;
    return t(
      `<num>{currentApproval}</num> approval. <num>{remainingApproval}</num> more to reach maximum relationship.`,
      { currentApproval, remainingApproval },
    );
  }

  const currentApproval = data.approval ?? 0;
  const remainingApproval = Math.max(0, relDef.requiredApproval - currentApproval);

  if (remainingApproval > 0) {
    return t(
      `<num>{currentApproval}</num> approval. <num>{remainingApproval}</num> more to progress relationship.`,
      { currentApproval, remainingApproval },
    );
  }

  if (!relDef.progressionEvent) {
    return t('Reached maximum relationship.');
  }

  return t(`Complete '{eventName}' to progress relationship.`, {
    eventName: relDef.progressionEvent.name,
  });
};
