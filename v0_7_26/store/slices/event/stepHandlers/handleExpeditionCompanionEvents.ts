import type { RootState } from '../../..';
import type { ExpeditionCompanionEventsStep } from '../../../../types/event';
import { characterMap } from '../../../../data/characters/characters';
import { getCurrentRelDef } from '../../../../util/getRelationshipArray';

export type ExpeditionCompanionEventState = Pick<RootState, 'expedition' | 'characters'> & {
  gameEvent: Pick<RootState['gameEvent'], 'eventStepStack' | 'indexStack'>;
};

export const handleExpeditionCompanionEvents = (
  state: ExpeditionCompanionEventState,
  phase: ExpeditionCompanionEventsStep['phase'],
): boolean => {
  const names = [...new Set(state.expedition.team.map((member) => member.name))];
  const steps = names.flatMap((name) => {
    const character = characterMap[name];
    if (!character) return [];
    const relationship = getCurrentRelDef(character, state.characters);
    const follow = relationship ? relationship.followCharacter : character.followInteraction;
    return follow?.expeditionEvents?.[phase] ?? [];
  });

  if (steps.length > 0) {
    // Follow the same nested-step convention as conditional events.
    state.gameEvent.eventStepStack.push(steps);
    state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;
    state.gameEvent.indexStack.push(-1);
  }
  return true;
};
