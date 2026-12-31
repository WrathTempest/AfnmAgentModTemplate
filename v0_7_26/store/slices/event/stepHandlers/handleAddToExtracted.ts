import { RootState } from '../../..';
import { AddItemsToExtractedStep } from '../../../../types';

export const handleAddToExtracted = (state: RootState, nextEvent: AddItemsToExtractedStep) => {
  state.gameEvent.extractSlots = nextEvent.extractSlots;
};
