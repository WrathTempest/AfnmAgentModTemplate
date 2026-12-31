import { RootState } from '../../..';
import { AdvanceMysticalRegionStep } from '../../../../types/event';
import { doAdvanceMysticalRegion, doFailMysticalRegion } from '../../mysticalRegionSlice';

export const handleAdvanceMysticalRegion = (
  state: RootState,
  nextEvent: AdvanceMysticalRegionStep,
): boolean => {
  if (nextEvent.success) {
    doAdvanceMysticalRegion(state.mysticalRegion, [], [], []);
  } else {
    doFailMysticalRegion(state.mysticalRegion);
  }
  return true;
};
