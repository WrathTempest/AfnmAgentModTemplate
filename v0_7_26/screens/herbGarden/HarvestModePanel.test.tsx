// @vitest-environment jsdom
import React from 'react';
import { configureStore, freeze } from '@reduxjs/toolkit';
import { act, cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, expect, it, vi } from 'vitest';
import { ControllerContext } from '../../components/controller/ControllerContext';
import type {
  ControllerContextValue,
  ControllerTooltipSource,
} from '../../components/controller/controllerTypes';
import { createPlayerCombatTooltipEntity } from '../../util/createPlayerCombatEntity';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { HarvestModePanel } from './HarvestModePanel';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';

vi.mock('../../util/createPlayerCombatEntity', () => ({
  createPlayerCombatTooltipEntity: vi.fn(() => ({ name: 'combat' })),
}));
vi.mock('../../util/createPlayerCraftingEntity', () => ({
  createPlayerCraftingEntity: vi.fn(() => ({ name: 'crafting' })),
}));
vi.mock('../../util/getFullItem', () => ({
  getFullItem: ({ name }: { name: string }) => ({ name, kind: 'material' }),
}));
vi.mock('../../components/game/ItemComponent', () => ({
  default: ({ item }: { item: { name: string } }) => <div>{item.name}</div>,
}));
vi.mock('../../components/tooltip/ItemTooltip', () => ({ ItemTooltip: () => null }));
vi.mock('../../components/tutorial/TutorialWrapper', () => ({
  default: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));
vi.mock('../../store/slices/tutorialSlice', () => ({ advanceTutorial: vi.fn() }));
vi.mock('../../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

it('defers harvest stats until inspection, shares them across items and refreshes changed stats', () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  const initial = freeze(
    { player: { player: { name: 'Player' } }, breakthrough: { revision: 0 } },
    true,
  );
  const store = configureStore({
    reducer: (state = initial, action) => {
      if (action.type === 'player')
        return freeze({ ...state, player: { player: { name: 'Changed player' } } }, true);
      if (action.type === 'breakthrough')
        return freeze({ ...state, breakthrough: { revision: 1 } }, true);
      return state;
    },
  });
  const sources = new Map<string, ControllerTooltipSource>();
  const controller: ControllerContextValue = {
    active: true,
    inspecting: false,
    family: 'xbox',
    inspections: [],
    setInspectionTarget: () => {},
    focusTooltip: () => {},
    inspectTooltip: () => {},
    registerActions: () => () => {},
    registerTooltip: (source) => {
      sources.set(source.id, source);
      return () => sources.delete(source.id);
    },
  };
  const content = (count: number) => (
    <Provider store={store}>
      <PlayerEntitiesProvider>
        <ControllerContext.Provider value={controller}>
          <HarvestModePanel
            currentHarvest={[{ item: 'Ready herb', count }]}
            futureHarvest={[{ item: 'Growing herb', count: 3, daysRemaining: 2 }]}
            nextHarvestDaysRemaining={2}
            onHarvest={() => {}}
            onSwitchToPlant={() => {}}
            playSfx={() => {}}
          />
        </ControllerContext.Provider>
      </PlayerEntitiesProvider>
    </Provider>
  );
  const view = render(content(2));
  const checkNavigation = () => {
    expect(sources.size).toBe(2);
    for (let frame = 0; frame < 60; frame++) {
      for (const source of sources.values()) {
        expect(source.comparison()).toBe(false);
        source.label();
      }
    }
  };
  const checkTooltips = (count: number) => {
    for (const source of sources.values()) {
      expect(source.content()).toEqual(
        expect.objectContaining({
          props: expect.objectContaining({
            entity: { name: 'combat' },
            craftingEntity: { name: 'crafting' },
            player: store.getState().player.player,
            item: expect.objectContaining({
              stacks: source.element.textContent === 'Ready herb' ? count : 3,
            }),
          }),
        }),
      );
    }
  };
  checkNavigation();
  view.rerender(content(7));
  checkNavigation();
  expect(createPlayerCombatTooltipEntity).not.toHaveBeenCalled();
  expect(createPlayerCraftingEntity).not.toHaveBeenCalled();
  view.rerender(content(2));
  checkTooltips(2);
  view.rerender(content(7));
  checkTooltips(7);
  expect(createPlayerCombatTooltipEntity).toHaveBeenCalledTimes(1);
  expect(createPlayerCraftingEntity).toHaveBeenCalledTimes(1);

  for (const [index, type] of ['player', 'breakthrough'].entries()) {
    act(() => {
      store.dispatch({ type });
    });
    checkNavigation();
    expect(createPlayerCombatTooltipEntity).toHaveBeenCalledTimes(index + 1);
    expect(createPlayerCraftingEntity).toHaveBeenCalledTimes(index + 1);
    checkTooltips(7);
    expect(createPlayerCombatTooltipEntity).toHaveBeenCalledTimes(index + 2);
    expect(createPlayerCraftingEntity).toHaveBeenCalledTimes(index + 2);
    expect(createPlayerCombatTooltipEntity).toHaveBeenLastCalledWith(
      store.getState().player.player,
      store.getState().breakthrough,
    );
    expect(createPlayerCraftingEntity).toHaveBeenLastCalledWith(
      store.getState().player.player,
      store.getState().breakthrough,
    );
  }
});
