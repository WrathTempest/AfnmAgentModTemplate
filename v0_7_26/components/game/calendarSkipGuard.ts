import type { RootState } from '../../store';
import { festivalLocationId, festivalNightLocationId } from '../../data/locations/locationNames';
import {
  festivalActive,
} from '../../data/tutorial/festivalFlags';

export const shouldBlockCalendarAccess = (state: RootState): boolean =>
  Boolean(state.gameData.flags?.[festivalActive]) ||
  state.location.current === festivalLocationId ||
  state.location.current === festivalNightLocationId ||
  state.tutorial.currentTutorial !== undefined;

export const shouldBlockCalendarSkip = (state: RootState): boolean =>
  shouldBlockCalendarAccess(state) || state.gameEvent.gameEvent !== undefined;
