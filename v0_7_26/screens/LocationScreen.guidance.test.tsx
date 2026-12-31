// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../store';
import { addQuest, completeGuidance, getQuestCurrentStep } from '../store/slices/questSlice';
import { updateLocations } from '../store/slices/locationSlice';
import { guidanceSlipMissions } from '../data/quests/sectLocations/slipMissions';
import { nineMountainSectName, thirdMountainName } from '../data/locations/locationNames';
import { nineMountainSect } from '../data/locations/sect/nineMountainSect';
import { LocationScreen } from './LocationScreen';
import { makeEventButtonsBuilder } from './worldMap/locationEventButtons';

vi.mock('../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../components/hooks/useDiscordPresence', () => ({ useDiscordPresence: () => {} }));
vi.mock('../components/audio/AudioManagerContext', () => ({
  SfxManagerContext: React.createContext({ playSfx: () => {} }),
}));
vi.mock('./expedition/ExpeditionTeamsDisplay', () => ({ ExpeditionTeamsDisplay: () => null }));
vi.mock('./location/LocationQuestButton', () => ({
  LocationQuestButton: ({ name, onClick }: { name: string; onClick: () => void }) => (
    <button onClick={onClick}>{name}</button>
  ),
}));
vi.mock('../components/game/PlayerComponent', () => ({ default: () => null }));
vi.mock('../components/mui/BackgroundImage', () => ({ default: () => null }));
vi.mock('../components/effects/TwinkleStars', () => ({ default: () => null }));
vi.mock('../components/game/LocationCharacterList', () => ({ default: () => null }));
vi.mock('../components/game/MonthEndDialog', () => ({ MonthEndDialog: () => null }));
vi.mock('../components/game/DemoCompleteDialog', () => ({ DemoCompleteDialog: () => null }));
vi.mock('../components/game/GameDialog', () => ({ GameDialog: () => null }));
vi.mock('./location/ServiceEmblem', () => ({ ServiceEmblem: () => null }));

const quest = guidanceSlipMissions[0];
const makeStore = () => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(
    addQuest(quest.name, {
      guidance: {
        discipleId: 'guidance-disciple',
        puppetId: 'guidance-puppet',
        targetTier: 1,
        completed: false,
      },
    }),
  );
  return store;
};

afterEach(cleanup);

describe('guidance quest location actions', () => {
  it('opens guidance from the normal quest button at Nine Mountain Sect', () => {
    const store = makeStore();
    expect(store.getState().location.current).toBe(nineMountainSectName);
    render(
      <Provider store={store}>
        <LocationScreen />
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Disciple Guidance' }));
    expect(store.getState().screen.screen).toBe('discipleGuidance');
    expect(store.getState().screen.selectedGuidanceQuest).toBe(quest.name);
    expect(store.getState().quests.quests[0].guidance?.completed).toBe(false);
  });

  it('opens guidance from the normal quest button at Third Mountain', () => {
    const store = makeStore();
    store.dispatch(updateLocations({ ...store.getState().location, current: thirdMountainName }));
    render(
      <Provider store={store}>
        <LocationScreen />
      </Provider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Disciple Guidance' }));
    expect(store.getState().screen.screen).toBe('discipleGuidance');
  });

  it('removes the trial action after victory and advances to the mission hall reward', () => {
    const store = makeStore();
    store.dispatch(completeGuidance(quest.name));
    render(
      <Provider store={store}>
        <LocationScreen />
      </Provider>,
    );
    expect(screen.queryByRole('button', { name: 'Disciple Guidance' })).toBeNull();
    expect(getQuestCurrentStep(store.getState().quests.quests[0], {}).kind).toBe('missionHall');
  });

  it.each([true, false])('offers the world map quest action with isCurrent=%s', (isCurrent) => {
    const store = makeStore();
    const state = store.getState();
    const actions: { name: string; onClick: () => void; isCurrent: boolean; distance?: number }[] =
      [];
    const buildButtons = makeEventButtonsBuilder({
      player: state.player.player,
      flags: {},
      dispatch: store.dispatch,
      playSfx: () => {},
      questsWithSteps: [],
      getLocationQuests: () => state.quests.quests,
      getLocationCalendarEvents: () => [],
      getMissionHallQuests: () => [],
      inventory: state.inventory,
      calculateEventTravelDistance: () => 1,
      calculateTravelDistance: () => 1,
      createEventButton: (name, onClick, current, distance) => {
        actions.push({ name, onClick, isCurrent: current, distance });
        return null;
      },
    });
    buildButtons(
      nineMountainSect,
      {
        buildingState: {},
        currentMapEventName: undefined,
        currentMapEventDuration: 0,
        mapEventCooldown: {},
      },
      isCurrent,
    );
    expect(actions).toHaveLength(1);
    expect(actions[0].name).toBe('Disciple Guidance');
    expect(actions[0].isCurrent).toBe(isCurrent);
    expect(actions[0].distance).toBe(isCurrent ? undefined : 1);
    actions[0].onClick();
    expect(store.getState().screen.selectedGuidanceQuest).toBe(quest.name);
    expect(store.getState().screen.screen).toBe('discipleGuidance');
  });
});
