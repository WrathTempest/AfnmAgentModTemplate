import '../mod/registerModComponents';
// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { z } from 'zod';
import { rootReducer } from '../store';
import { InventoryComponent } from '../components/game/inventory/InventoryComponent';
import { InventoryActionHost } from '../components/game/inventory/InventoryActionHost';
import { PlayerEntitiesProvider } from '../components/contexts/playerEntities/PlayerEntitiesContext';
import { addItem } from '../store/slices/inventorySlice';
import { guidingLightFragment, guidingLightOrb } from '../data/items/guidanceComprehension';
import { VirtualInventoryGrid } from '../components/game/inventory/VirtualInventoryGrid';
import { itemMap } from '../data/items/items';
import { gameFlowActionSchema, gameFlowQuerySchema } from '../../shared/gameMcp';
import { listGameFlows, runGameFlow } from './gameFlows';
import { listGameActions, performGameAction } from './gameActions';
import { getItemKey } from '../util/itemMatching';

// Deliberately mount no virtual rows. Selection must work independently of scrolling.
vi.mock('../components/game/inventory/VirtualInventoryGrid', () => ({
  VirtualInventoryGrid: vi.fn(() => null),
}));
vi.mock('../components/game/EquipmentComponent', () => ({ EquipmentComponent: () => null }));
vi.mock('../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../components/hooks/keybinding/useKeybinding', () => ({ useKeybinding: () => {} }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it('searches an unrendered inventory recipe, opens its real actions, learns it and updates the save state', async () => {
  Object.defineProperty(HTMLElement.prototype, 'checkVisibility', {
    configurable: true,
    value: () => true,
  });
  vi.spyOn(Date, 'now').mockReturnValue(100000);
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault({ serializableCheck: false, immutableCheck: false }),
  });
  const recipe = Object.values(itemMap).find(
    (item) =>
      item.kind === 'recipe' &&
      !store.getState().inventory.recipes.some((known) => known.name === item.name),
  );
  if (!recipe) throw new Error('Missing recipe fixture');
  store.dispatch(addItem({ name: recipe.name, stacks: 1 }));
  render(
    <Provider store={store}>
      <PlayerEntitiesProvider>
        <InventoryActionHost><InventoryComponent /></InventoryActionHost>
      </PlayerEntitiesProvider>
    </Provider>,
  );
  const list = JSON.parse(listGameFlows(gameFlowQuerySchema.parse({ query: 'select_item' })).text);
  const id = z.string().parse(list.data['0'].id);
  const inspected = JSON.parse(
    listGameFlows(gameFlowQuerySchema.parse({ id, detail: true, query: recipe.name })).text,
  );
  expect(inspected.options.total).toBeGreaterThan(0);
  await act(async () => {
    expect(
      runGameFlow(
        gameFlowActionSchema.parse({
          id,
          revision: inspected.revision,
          input: { item: getItemKey({ name: recipe.name, stacks: 1 }) },
        }),
      ).isError,
    ).not.toBe(true);
  });
  const actions = z
    .array(z.object({ id: z.string(), label: z.string() }))
    .parse(JSON.parse(listGameActions().text).actions);
  const learn = actions.find((action) => action.label === 'Learn 1');
  expect(learn).toBeDefined();
  vi.mocked(Date.now).mockReturnValue(101000);
  await act(async () => {
    expect(performGameAction(learn!.id).isError).not.toBe(true);
  });
  expect(store.getState().inventory.recipes.some((known) => known.name === recipe.name)).toBe(true);
  expect(store.getState().inventory.items.some((item) => item.name === recipe.name)).toBe(false);
});

it('shows partial fragments and stat-choice orbs in Usable and filters out combat-only pills', () => {
  const store = configureStore({ reducer: rootReducer });
  const pill = Object.values(itemMap).find(
    (item) => item.kind === 'pill' && item.pillKind === 'combat',
  );
  if (!pill) throw new Error('Missing combat pill fixture');
  for (const item of [guidingLightFragment, guidingLightOrb, pill]) {
    store.dispatch(addItem({ name: item.name, stacks: 1 }));
  }
  const view = render(
    <Provider store={store}>
      <PlayerEntitiesProvider>
        <InventoryActionHost><InventoryComponent /></InventoryActionHost>
      </PlayerEntitiesProvider>
    </Provider>,
  );
  const gridNames = () =>
    vi
      .mocked(VirtualInventoryGrid)
      .mock.lastCall?.[0].groupedItems.rows.flat()
      .map((item) => item.name);
  expect(gridNames()).toContain(pill.name);
  fireEvent.click(view.getByRole('tab', { name: 'Usable' }));
  expect(gridNames()).toContain(guidingLightFragment.name);
  expect(gridNames()).toContain(guidingLightOrb.name);
  expect(gridNames()).not.toContain(pill.name);
});
