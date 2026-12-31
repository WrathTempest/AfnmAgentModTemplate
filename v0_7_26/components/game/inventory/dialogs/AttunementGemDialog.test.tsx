// @vitest-environment jsdom

import type { PropsWithChildren, ReactNode } from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { rootReducer } from '../../../../store';
import { addItem } from '../../../../store/slices/inventorySlice';
import { updatePlayer } from '../../../../store/slices/playerSlice';
import type { Item, ItemDesc } from '../../../../types/item';
import { itemMap } from '../../../../data/items/items';
import { attunementGem } from '../../../../data/items/attunementGems';
import { getFullItem } from '../../../../util/getFullItem';
import { AttunementGemDialog } from './AttunementGemDialog';

vi.mock('../../GameDialog', () => ({
  GameDialog: ({ children }: PropsWithChildren) => <div>{children}</div>,
}));
vi.mock('../../../tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: PropsWithChildren) => <>{children}</>,
}));
vi.mock('../../../audio/usePlaySfx', () => ({ usePlaySfx: () => vi.fn() }));
vi.mock('../../../hooks/usePlayerCombatEntities', () => ({
  usePlayerCombatEntities: () => ({ getPlayerCombatEntity: () => undefined }),
}));
vi.mock('../../../hooks/usePlayerCraftingEntities', () => ({
  usePlayerCraftingEntities: () => ({ getPlayerCraftingEntity: () => undefined }),
}));
vi.mock('../../ItemComponent', () => ({
  default: ({ item, onClick }: { item: Item; onClick?: () => void }) => (
    <button onClick={onClick}>{`${item.name}:${item.hiddenPotential ?? 0}`}</button>
  ),
}));
vi.mock('../../../mui/GestureGroupedVirtuoso', () => ({
  default: ({
    groupCounts,
    itemContent,
  }: {
    groupCounts: number[];
    itemContent: (index: number, groupIndex: number) => ReactNode;
  }) => (
    <>
      {groupCounts.map((count, groupIndex) => (
        <div key={groupIndex}>
          {Array.from({ length: count }, (_, rowIndex) =>
            itemContent(
              groupCounts.slice(0, groupIndex).reduce((total, value) => total + value, 0) +
                rowIndex,
              groupIndex,
            ),
          )}
        </div>
      ))}
    </>
  ),
}));

afterEach(cleanup);

const makeStore = (talismans: ItemDesc[], inTournament = false) => {
  const initialState = rootReducer(undefined, { type: 'test/init' });
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initialState,
      tournament: inTournament ? { currentRound: { matches: [] } } : initialState.tournament,
    },
    middleware: (defaults) => defaults({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(
    updatePlayer({ ...store.getState().player.player, realm: 'mundane', talismans }),
  );
  return store;
};
const talisman = Object.values(itemMap).find(
  (item) => item.kind === 'talisman' && item.realm === 'coreFormation',
);
if (!talisman) throw new Error('Expected a Core Formation talisman fixture');
const gem = {
  name: attunementGem.name,
  stacks: 1,
  attunements: [{ technique: 'Advancing Fist', mastery: 'basePower' }],
};

describe('attunement gem equipment selection', () => {
  it('combines school and text filters before applying a gem', () => {
    const store = makeStore([]);
    const gear = { name: talisman.name, stacks: 1 };
    const bloodGem = {
      ...gem,
      attunements: [{ technique: 'Heartblood Blast', mastery: 'basePower' }],
    };
    store.dispatch(addItem(gear));
    store.dispatch(addItem(gem));
    store.dispatch(addItem(bloodGem));
    render(
      <Provider store={store}>
        <AttunementGemDialog equipment={getFullItem(gear)} onClose={vi.fn()} />
      </Provider>,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Fist' }));
    expect(screen.getAllByRole('button', { name: `${gem.name}:0` })).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Filter' }));
    const search = screen.getByRole('searchbox', { name: 'Search' });
    fireEvent.change(search, { target: { value: 'BLOOD' } });
    expect(screen.getByText('No matching items')).toBeTruthy();
    fireEvent.keyDown(search, { key: 'Escape' });
    fireEvent.click(screen.getByRole('tab', { name: 'All', hidden: true }));
    fireEvent.click(screen.getByRole('button', { name: `${gem.name}:0`, hidden: true }));
    expect(store.getState().inventory.items.find((item) => item.name === gear.name)?.attunements)
      .toEqual(bloodGem.attunements);
  });

  it('allows a mundane player in a tournament to select and apply a gem from equipment', () => {
    const store = makeStore([], true);
    const gear = { name: talisman.name, stacks: 1 };
    store.dispatch(addItem(gem));
    store.dispatch(addItem(gear));
    const onClose = vi.fn();
    render(
      <Provider store={store}>
        <AttunementGemDialog equipment={getFullItem(gear)} onClose={onClose} />
      </Provider>,
    );
    fireEvent.click(screen.getByRole('button', { name: `${gem.name}:0` }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(store.getState().inventory.items.find((item) => item.name === gear.name)?.attunements)
      .toEqual(gem.attunements);
  });

  it('sockets the selected equipped copy when two talismans share a name', () => {
    const first = { name: talisman.name, hiddenPotential: 1 };
    const second = { name: talisman.name, hiddenPotential: 2 };
    const store = makeStore([first, second]);
    store.dispatch(addItem(gem));
    const onClose = vi.fn();
    render(
      <Provider store={store}>
        <AttunementGemDialog gem={getFullItem(gem)} onClose={onClose} />
      </Provider>,
    );
    fireEvent.click(screen.getByRole('button', { name: `${talisman.name}:2` }));
    expect(store.getState().player.player.talismans[0]?.attunements).toBeUndefined();
    expect(store.getState().player.player.talismans[1]?.attunements).toEqual(gem.attunements);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('selects inventory equipment when the equipped group is empty', () => {
    const store = makeStore([]);
    const gear = { name: talisman.name, stacks: 1, hiddenPotential: 3 };
    store.dispatch(addItem(gem));
    store.dispatch(addItem(gear));
    render(
      <Provider store={store}>
        <AttunementGemDialog gem={getFullItem(gem)} onClose={vi.fn()} />
      </Provider>,
    );
    fireEvent.click(screen.getByRole('button', { name: `${talisman.name}:3` }));
    expect(
      store.getState().inventory.items.find((item) => item.name === gear.name)?.attunements,
    ).toEqual(gem.attunements);
  });
});
