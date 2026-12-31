import { EndExpeditionStep } from '../../../../types';
import { doFinishExpedition } from '../../expeditionSlice';
import { recordQuestExpeditionCompletion } from '../../questSlice';
import type { QuestState } from '../../../../types/reduxState';
import {
  ExpeditionCompanionEventState,
  handleExpeditionCompanionEvents,
} from './handleExpeditionCompanionEvents';

export const handleEndExpedition = (
  state: ExpeditionCompanionEventState & { quests: QuestState },
  nextEvent: EndExpeditionStep,
  flags: Record<string, number>,
): boolean => {
  if (state.expedition.finishExpedition) return true;
  doFinishExpedition(state.expedition, nextEvent.failed);
  recordQuestExpeditionCompletion(state.quests, state.expedition, flags);
  return handleExpeditionCompanionEvents(state, nextEvent.failed ? 'failure' : 'success');
};
