// @vitest-environment jsdom
import './registerModComponents';
import { configureStore } from '@reduxjs/toolkit';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, expect, it, vi } from 'vitest';
import { PlayerEntitiesProvider } from '../components/contexts/playerEntities/PlayerEntitiesContext';
import { InventoryActionHost } from '../components/game/inventory/InventoryActionHost';
import { InventoryDialogContent } from '../components/game/inventory/InventoryDialogContent';
import { itemMap } from '../data/items/items';
import { liangTiaoTransportSeal } from '../data/items/transportSeals/liangTiaoTransportSeal';
import { rootReducer } from '../store';
import { addItem } from '../store/slices/inventorySlice';
import { initEvent } from '../store/slices/event/eventSlice';
import { modHooksRegistry } from './modHooks';
import { modInventoryOverrideRegistry } from './modInventoryOverrideRegistry';
import { useModReduxAPI } from './useModReduxAPI';

const unregister: Array<() => void> = [];

afterEach(() => {
  cleanup();
  unregister.splice(0).forEach((remove) => remove());
  vi.restoreAllMocks();
});

it('uses a native item action from a replacement and keeps its result after the last item is spent', () => {
  const store = configureStore({ reducer: rootReducer });
  const recipe = Object.values(itemMap).find(
    (item) =>
      item.kind === 'recipe' &&
      !store.getState().inventory.recipes.some((r) => r.name === item.name),
  );
  if (!recipe) throw new Error('Missing unknown recipe fixture');
  store.dispatch(addItem({ name: recipe.name, stacks: 1 }));
  const onExtraAction = vi.fn();

  unregister.push(
    modInventoryOverrideRegistry.register('test', {
      component: function Inventory({ screenAPI }) {
        const { groups, hasUseAction } = screenAPI.useItemActions(recipe);
        return (
          <>
            {hasUseAction && <span>Usable recipe</span>}
            <screenAPI.components.InventoryActions groups={groups} />
          </>
        );
      },
    }),
  );
  render(
    <Provider store={store}>
      <PlayerEntitiesProvider>
        <InventoryActionHost>
          <InventoryDialogContent context="player" />
        </InventoryActionHost>
      </PlayerEntitiesProvider>
    </Provider>,
  );
  expect(screen.getByText('Usable recipe')).toBeTruthy();
  act(() => {
    unregister.push(
      modHooksRegistry.registerOnItemAction('recipe', (groups, item) => [
        ...groups,
        { id: 'mod', buttons: [{ label: item.name, onClick: onExtraAction }] },
      ]),
    );
  });
  const now = Date.now();
  vi.spyOn(Date, 'now').mockReturnValue(now);
  fireEvent.click(screen.getByRole('button', { name: recipe.name }));
  expect(onExtraAction).toHaveBeenCalledOnce();
  vi.mocked(Date.now).mockReturnValue(now + 500);
  fireEvent.click(screen.getByRole('button', { name: 'Learn 1' }));
  expect(store.getState().inventory.recipes.some((r) => r.name === recipe.name)).toBe(true);
  expect(screen.queryByText('Usable recipe')).toBeNull();
  expect(screen.getByRole('alert').textContent).toContain(recipe.name);
});

it('rejects disabled and previously enabled travel buttons when an event is active', () => {
  const store = configureStore({ reducer: rootReducer });
  const seal = { name: liangTiaoTransportSeal.name, stacks: 1 };
  store.dispatch(addItem(seal));
  const { result } = renderHook(() => useModReduxAPI('test').useItemActions(seal), {
    wrapper: ({ children }) => (
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <InventoryActionHost>{children}</InventoryActionHost>
        </PlayerEntitiesProvider>
      </Provider>
    ),
  });
  const travel = result.current.groups
    .flatMap((group) => group.buttons)
    .find((b) => b.key === 'transport');
  if (!travel) throw new Error('Missing travel action');
  expect(travel.disabled).toBe(false);
  act(() => {
    store.dispatch(
      initEvent({
        player: store.getState().player.player,
        gameEvent: { location: store.getState().location.current, steps: [] },
      }),
    );
    travel.onClick();
  });
  expect(result.current.usageRestricted).toBe(true);
  const disabledTravel = result.current.groups
    .flatMap((group) => group.buttons)
    .find((b) => b.key === 'transport');
  expect(disabledTravel?.disabled).toBe(true);
  act(() => disabledTravel?.onClick());
  expect(store.getState().inventory.items.find((item) => item.name === seal.name)?.stacks).toBe(1);
});
