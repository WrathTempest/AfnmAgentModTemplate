// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AppRouter } from './AppRouter';
import { rootReducer } from './store';
import { MusicManagerContext } from './components/audio/AudioManagerContext';
import { musicMap } from './data/audio/music';
import { findQuestBattle } from './data/quests/sectBattleQuests';
import { updateBattleState } from './store/slices/battleSlice';
import { endEvent, updateState } from './store/slices/event/eventSlice';
import { navigate } from './store/slices/screenSlice';
import { changeCurrentLocation } from './store/slices/locationSlice';
import { MineRendererCacheContext } from './screens/mine/MineRendererCache';
import {
  updateFormationPuzzleState,
  cleanupFormationPuzzle,
} from './store/slices/formationPuzzleSlice';

// Exercise the router's real Redux subscriptions and fade timers without
// mounting unrelated game screens, audio, or GPU effects.
vi.mock('./screens/combat/CombatScreen', () => ({ CombatScreen: () => null }));
vi.mock('./screens/battles/BattleScreen', () => ({ BattleScreen: () => null }));
vi.mock('./screens/crafting/CraftingScreen', () => ({ CraftingScreen: () => null }));
vi.mock('./screens/cultivation/CultivationChamberScreen', () => ({
  CultivationChamberScreen: () => null,
}));
vi.mock('./screens/event/EventScreen', () => ({ EventScreen: () => <div>Event content</div> }));
vi.mock('./screens/FavourExchangeScreen', () => ({ FavourExchangeScreen: () => null }));
vi.mock('./screens/TreasureVaultScreen', () => ({ TreasureVaultScreen: () => null }));
vi.mock('./screens/HealerScreen', () => ({ HealerScreen: () => null }));
vi.mock('./screens/herbGarden/HerbGardenScreen', () => ({ HerbGardenScreen: () => null }));
vi.mock('./screens/LocationScreen', () => ({ LocationScreen: () => null }));
vi.mock('./screens/ManualPavilionScreen', () => ({ ManualPavilionScreen: () => null }));
vi.mock('./screens/MarketScreen', () => ({ MarketScreen: () => null }));
const mineCaches = new Set<NonNullable<React.ContextType<typeof MineRendererCacheContext>>>();
vi.mock('./screens/MineScreen', () => ({
  MineScreen: function MineScreen() {
    const cache = React.useContext(MineRendererCacheContext);
    if (cache) mineCaches.add(cache);
    return null;
  },
}));
vi.mock('./screens/MissionHallScreen', () => ({ MissionHallScreen: () => null }));
vi.mock('./screens/NewGameScreen', () => ({ NewGameScreen: () => null }));
vi.mock('./screens/RecipeLibraryScreen', () => ({ RecipeLibraryScreen: () => null }));
vi.mock('./screens/RecipeScreen', () => ({ RecipeScreen: () => null }));
vi.mock('./screens/RequestBoardScreen', () => ({ RequestBoardScreen: () => null }));
vi.mock('./screens/RumoursScreen', () => ({ RumoursScreen: () => null }));
vi.mock('./screens/worldMap/WorldMapScreen', () => ({ WorldMapScreen: () => null }));
vi.mock('./screens/CompendiumScreen', () => ({ CompendiumScreen: () => null }));
vi.mock('./screens/AuctionScreen', () => ({ AuctionScreen: () => null }));
vi.mock('./screens/mysticalRegion/MysticalRegionScreen', () => ({
  MysticalRegionScreen: () => null,
}));
vi.mock('./screens/TournamentScreen', () => ({ TournamentScreen: () => null }));
vi.mock('./screens/LibraryScreen', () => ({ LibraryScreen: () => null }));
vi.mock('./screens/house/HouseScreen', () => ({ HouseScreen: () => null }));
vi.mock('./screens/compressionAltar/CompressionAltarScreen', () => ({
  CompressionAltarScreen: () => null,
}));
vi.mock('./screens/ResearchScreen', () => ({ ResearchScreen: () => null }));
vi.mock('./screens/dualCultivation/DualCultivationScreen', () => ({
  DualCultivationScreen: () => null,
}));
vi.mock('./screens/GuildScreen', () => ({ GuildScreen: () => null }));
vi.mock('./screens/pillarGrid/PillarGridScreen', () => ({ PillarGridScreen: () => null }));
vi.mock('./screens/JadeCuttingScreen', () => ({ default: () => null }));
vi.mock('./screens/fallenStar/FallenStarScreen', () => ({ FallenStarScreen: () => null }));
vi.mock('./screens/trainingGround', () => ({ TrainingGroundScreen: () => null }));
vi.mock('./screens/discipleGuidance/DiscipleGuidanceScreen', () => ({
  DiscipleGuidanceScreen: () => null,
}));
vi.mock('./screens/challengeBoard/ChallengeBoardScreen', () => ({
  ChallengeBoardScreen: () => null,
}));
vi.mock('./screens/furnace', () => ({ FurnaceScreen: () => null }));
vi.mock('./screens/reforge/ReforgeScreen', () => ({ ReforgeScreen: () => null }));
vi.mock('./screens/lifeFlourishing/LifeScreen', () => ({ LifeScreen: () => null }));
vi.mock('./screens/soulShardDelve/SoulShardDelveScreen', () => ({
  SoulShardDelveScreen: () => null,
}));
vi.mock('./screens/enchantmentShop/EnchantmentShopScreen', () => ({
  EnchantmentShopScreen: () => null,
}));
vi.mock('./screens/SectRegistryScreen', () => ({ SectRegistryScreen: () => null }));
vi.mock('./screens/formationPuzzle/FormationGrid', () => ({ FormationGrid: () => null }));
vi.mock('./screens/formationPuzzle/FormationParchment', () => ({
  FORMATION_GOLD_BRIGHT: '#fff',
  FORMATION_GOLD_DEEP: '#000',
  FormationGlobalStyles: () => null,
  FormationParchment: () => null,
  FormationSvgDefs: () => null,
}));
vi.mock('./components/mui/BackgroundImage', () => ({
  BackgroundImageVisual: () => <div data-testid="ambient-background" />,
}));
vi.mock('./mod/ModUISlot', () => ({ ModUISlot: () => null }));
vi.mock('./components/hooks/analytics/AnalyticsContext', () => ({
  useAnalytics: () => ({ trackScreenView: () => {} }),
}));
vi.mock('./util/preloadLocationArt', () => ({ preloadLocationArt: async () => {} }));
vi.mock('./util/preloadPlayerCustomImages', () => ({ preloadPlayerCustomImages: () => {} }));

beforeEach(() => {
  vi.useFakeTimers();
  mineCaches.clear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it('shows the loading transition when travelling between locations on the location screen', async () => {
  const initial = rootReducer(undefined, { type: 'init' });
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initial,
      screen: { ...initial.screen, screen: 'location' },
      newGame: { ...initial.newGame, characterCreated: true },
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
  const calendarBefore = store.getState().calendar;
  render(
    <Provider store={store}>
      <MusicManagerContext.Provider
        value={{
          setBgm: () => {},
          setBgmOverride: () => {},
          setAmbience: () => {},
          setAmbienceOverlay: () => {},
        }}
      >
        <AppRouter />
      </MusicManagerContext.Provider>
    </Provider>,
  );
  expect(screen.queryByLabelText('Loading...')).toBeNull();
  act(() => store.dispatch(changeCurrentLocation('Third Mountain')));
  expect(screen.getByLabelText('Loading...')).toBeTruthy();
  expect(store.getState().screen.screen).toBe('location');
  expect(store.getState().calendar).toEqual(calendarBefore);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000);
  });
  expect(screen.queryByLabelText('Loading...')).toBeNull();
  expect(store.getState().location.current).toBe('Third Mountain');
});

it('keeps the mine renderer cache through covering screens and disposes it on leaving the mine', async () => {
  const initial = rootReducer(undefined, { type: 'init' });
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initial,
      screen: { ...initial.screen, screen: 'mine' },
      location: { ...initial.location, current: 'Spirit Ore Mine' },
      newGame: { ...initial.newGame, characterCreated: true },
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
  render(
    <Provider store={store}>
      <MusicManagerContext.Provider
        value={{
          setBgm: () => {},
          setBgmOverride: () => {},
          setAmbience: () => {},
          setAmbienceOverlay: () => {},
        }}
      >
        <AppRouter />
      </MusicManagerContext.Provider>
    </Provider>,
  );
  const cache = [...mineCaches][0];
  if (!cache) throw new Error('Missing backing mine cache');
  const dispose = vi.spyOn(cache, 'dispose');
  async function finishTransition() {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(450);
    });
  }

  act(() => {
    store.dispatch(
      updateState({
        ...initial.gameEvent,
        gameEvent: { location: 'Spirit Ore Mine', steps: [] },
      }),
    );
  });
  await finishTransition();
  expect(screen.getByText('Event content')).toBeTruthy();
  expect(dispose).not.toHaveBeenCalled();

  act(() => {
    store.dispatch(
      updateFormationPuzzleState({
        active: {
          displayName: 'Twin Wells',
          flagPrefix: 'tutor3',
          cells: [],
          pool: { nodes: [], glyphs: [] },
          winCondition: [],
        },
        placements: [],
      }),
    );
  });
  await finishTransition();
  expect(screen.getByRole('region', { name: 'Formation puzzle' })).toBeTruthy();
  expect(dispose).not.toHaveBeenCalled();
  act(() => store.dispatch(cleanupFormationPuzzle()));
  await finishTransition();
  expect(screen.getByText('Event content')).toBeTruthy();

  act(() => store.dispatch(updateState(initial.gameEvent)));
  await finishTransition();
  expect(mineCaches.size).toBe(1);
  expect(dispose).not.toHaveBeenCalled();

  act(() => store.dispatch(navigate('location')));
  await finishTransition();
  expect(dispose).toHaveBeenCalledTimes(1);
});

it('plays the encounter battle cue, falls back to combat music, and clears it on leaving', () => {
  const initial = rootReducer(undefined, { type: 'init' });
  const definition = findQuestBattle('training', 'meridianOpening');
  if (!definition) throw new Error('Missing training encounter');
  const event = {
    ...initial.gameEvent,
    gameEvent: { location: initial.location.current, steps: [] },
  };
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initial,
      screen: { ...initial.screen, screen: 'location' },
      newGame: { ...initial.newGame, characterCreated: true },
      gameEvent: event,
      battles: {
        ...initial.battles,
        eventStateSnapshot: event,
        raid: {
          id: 'training',
          realm: 'meridianOpening',
          rosterIds: [],
          definition: { ...definition, music: 'Crafting' },
        },
      },
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
  const setBgmOverride = vi.fn();
  render(
    <Provider store={store}>
      <MusicManagerContext.Provider
        value={{
          setBgm: () => {},
          setBgmOverride,
          setAmbience: () => {},
          setAmbienceOverlay: () => {},
        }}
      >
        <AppRouter />
      </MusicManagerContext.Provider>
    </Provider>,
  );
  expect(setBgmOverride).toHaveBeenLastCalledWith(musicMap.Crafting, { shuffleLoop: true });
  act(() => {
    const state = store.getState().battles;
    if (!state.raid) throw new Error('Missing preparation');
    store.dispatch(updateBattleState({ ...state, raid: { ...state.raid, definition } }));
  });
  expect(setBgmOverride).toHaveBeenLastCalledWith(musicMap.Combat, { shuffleLoop: true });
  act(() => {
    store.dispatch(endEvent());
  });
  expect(setBgmOverride).toHaveBeenLastCalledWith(undefined);
});

it('keeps the ambient background behind the entire formation-to-event transition', async () => {
  const initial = rootReducer(undefined, { type: 'init' });
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initial,
      newGame: { ...initial.newGame, characterCreated: true },
      gameEvent: {
        ...initial.gameEvent,
        gameEvent: { location: initial.location.current, steps: [] },
      },
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
  const puzzle = {
    active: {
      displayName: 'Twin Wells',
      flagPrefix: 'tutor3',
      cells: [],
      pool: { nodes: [], glyphs: [] },
      winCondition: [],
    },
    placements: [],
  };
  store.dispatch(updateFormationPuzzleState(puzzle));
  render(
    <Provider store={store}>
      <MusicManagerContext.Provider
        value={{
          setBgm: () => {},
          setBgmOverride: () => {},
          setAmbience: () => {},
          setAmbienceOverlay: () => {},
        }}
      >
        <AppRouter />
      </MusicManagerContext.Provider>
    </Provider>,
  );

  // Fully opaque puzzle screens should still suspend hidden background VFX.
  expect(screen.queryByTestId('ambient-background')).toBeNull();
  expect(screen.getByRole('region', { name: 'Formation puzzle' })).toBeTruthy();

  act(() => {
    store.dispatch(cleanupFormationPuzzle());
  });
  expect(screen.queryByRole('region', { name: 'Formation puzzle' })).toBeNull();
  expect(screen.getByTestId('ambient-background')).toBeTruthy();
  expect(screen.queryByText('Event content')).toBeNull();

  for (const elapsed of [180, 90, 180]) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(elapsed);
    });
    expect(screen.getByTestId('ambient-background')).toBeTruthy();
  }
  expect(screen.getByText('Event content')).toBeTruthy();
  expect(screen.queryByLabelText('Loading...')).toBeNull();

  // On the return trip, don't hide the background while the puzzle fades in.
  act(() => {
    store.dispatch(updateFormationPuzzleState(puzzle));
  });
  for (const elapsed of [180, 90]) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(elapsed);
    });
    expect(screen.getByTestId('ambient-background')).toBeTruthy();
  }
  await act(async () => {
    await vi.advanceTimersByTimeAsync(180);
  });
  expect(screen.queryByTestId('ambient-background')).toBeNull();
});
