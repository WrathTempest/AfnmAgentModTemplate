import { RootState } from '../../..';
import { MarkDidEncounterStep } from '../../../../types/event';
import { markDidEncounter } from '../../charactersSlice';

export const handleMarkDidEncounter = (
  state: RootState,
  nextEvent: MarkDidEncounterStep,
): boolean => {
  state.characters = { ...state.characters };
  markDidEncounter(state.characters, nextEvent.character);
  return true;
};
