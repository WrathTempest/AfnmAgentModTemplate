// @vitest-environment jsdom
import React from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ControllerContext } from '../../components/controller/ControllerContext';
import type { ControllerContextValue } from '../../components/controller/controllerTypes';
import { createPlayerCombatTooltipEntity } from '../../util/createPlayerCombatEntity';
import playerReducer from '../../store/slices/playerSlice';
import breakthroughReducer from '../../store/slices/breakthroughSlice';
import { BuffDisplay } from './BuffDisplay';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';

vi.mock('../../util/createPlayerCombatEntity', () => ({
  createPlayerCombatTooltipEntity: vi.fn(() => ({ name: 'combat' })),
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

it('builds no combat entities when mounting buff icons or registering their controller labels', () => {
  const store = configureStore({
    reducer: { player: playerReducer, breakthrough: breakthroughReducer },
  });
  const {
    player: { player },
    breakthrough,
  } = store.getState();
  const registerTooltip = vi.fn<ControllerContextValue['registerTooltip']>(() => () => {});
  const controller: ControllerContextValue = {
    active: true,
    inspecting: false,
    family: 'xbox',
    inspections: [],
    setInspectionTarget: () => {},
    registerTooltip,
    focusTooltip: () => {},
    inspectTooltip: () => {},
    registerActions: () => () => {},
  };
  render(
    <Provider store={store}>
      <PlayerEntitiesProvider>
        <ControllerContext.Provider value={controller}>
          <BuffDisplay
            buffs={Array.from({ length: 10 }, (_, index) => ({
              name: `Raid buff ${index}`,
              icon: '',
              stats: undefined,
              canStack: true,
              stacks: 1,
            }))}
            showCountered={false}
            player={player}
            breakthrough={breakthrough}
          />
        </ControllerContext.Provider>
      </PlayerEntitiesProvider>
    </Provider>,
  );
  expect(registerTooltip).toHaveBeenCalledTimes(10);
  for (const [tooltip] of registerTooltip.mock.calls) tooltip.label();
  expect(createPlayerCombatTooltipEntity).not.toHaveBeenCalled();
  act(() => {
    for (const [tooltip] of registerTooltip.mock.calls) tooltip.content();
  });
  expect(createPlayerCombatTooltipEntity).toHaveBeenCalledExactlyOnceWith(player, breakthrough);
});
