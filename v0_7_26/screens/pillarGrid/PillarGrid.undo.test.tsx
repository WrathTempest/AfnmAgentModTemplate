// @vitest-environment jsdom
import { getPillarTilePool, getMaxAffordablePillarExpansion } from './pillarUtils';
import type { ReactNode } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { afterEach, expect, it, vi } from 'vitest';
import { rootReducer } from '../../store';
import { updateBreakthrough } from '../../store/slices/breakthroughSlice';
import { initialGrid } from './initialGrid';
import type { ShardGridProps } from './ShardGrid';
import { yichanFormationCore } from '../../data/items/pillarShards/pc/sources/yichanFormationCore';
import { torrentSchema } from '../../data/items/pillarPatterns/torrentSchema';
import type { StoredPillarLayout } from '../../types/entity';
import { addItem, removeItem } from '../../store/slices/inventorySlice';
import { PillarGrid } from './PillarGrid';

afterEach(cleanup);
let gridActions: ShardGridProps;
let switchLayout: (layout: StoredPillarLayout) => void;

vi.mock('../../components/audio/usePlaySfx', () => ({ usePlaySfx: () => vi.fn() }));
vi.mock('./ShardGrid', () => ({
  ShardGrid: (props: ShardGridProps) => {
    gridActions = props;
    return <>{props.controlPanel}</>;
  },
}));
vi.mock('./StabilityDisplay', () => ({ StabilityDisplay: () => null }));
vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock('./PillarControlPanel', () => ({
  PillarControlPanel: (props: {
    onUndo: () => void;
    canUndo: boolean;
    onShatterPillar: () => void;
    onSwitchLayout: typeof switchLayout;
  }) => {
    switchLayout = props.onSwitchLayout;
    return (
      <>
        <button onClick={props.onShatterPillar}>Shatter Pillar</button>
        <button onClick={props.onUndo} disabled={!props.canUndo}>
          Undo
        </button>
      </>
    );
  },
}));

it('undoes a confirmed shatter and reclaims the refunded shard and tile', () => {
  const store = configureStore({ reducer: rootReducer });
  const shard = 'Yichan Formation Core';
  const board = {
    grid: [...initialGrid, '3-0'],
    shards: [{ shard, pos: { x: 3, y: 0, rotation: 90 }, variantIndex: 0 }],
    activatedShards: [],
    expansionQiSpent: getMaxAffordablePillarExpansion(initialGrid.length, 0, {}, Infinity, 3).cost,
  };
  store.dispatch(updateBreakthrough({ ...store.getState().breakthrough, pillarCreation: board }));
  const count = () =>
    store.getState().inventory.items.find((item) => item.name === shard)?.stacks ?? 0;
  const before = count();
  render(
    <Provider store={store}>
      <PillarGrid />
    </Provider>,
  );
  fireEvent.click(screen.getByText('Shatter Pillar'));
  fireEvent.click(screen.getByText('Shatter'));
  expect(getPillarTilePool(store.getState().breakthrough.pillarCreation, {})).toBe(3);
  expect(count()).toBe(before + 1);
  fireEvent.click(screen.getByText('Undo'));
  expect(store.getState().breakthrough.pillarCreation).toEqual(board);
  expect(count()).toBe(before);
  expect(screen.getByText('Undo').hasAttribute('disabled')).toBe(true);
});

it('conserves shards across repeated lifts, undo, stale placement, and inventory spending', () => {
  const store = configureStore({ reducer: rootReducer });
  const shard = yichanFormationCore.name;
  store.dispatch(
    updateBreakthrough({
      ...store.getState().breakthrough,
      pillarCreation: {
        grid: initialGrid,
        expansionQiSpent: 0,
        activatedShards: [],
        shards: [{ shard, pos: { x: 0, y: 0, rotation: 0 } }],
      },
    }),
  );
  render(
    <Provider store={store}>
      <PillarGrid />
    </Provider>,
  );
  const total = () => {
    const { inventory, breakthrough } = store.getState();
    return (
      inventory.items.filter((item) => item.name === shard).reduce((sum, i) => sum + i.stacks, 0) +
      (breakthrough.pillarCreation?.shards.filter((s) => s.shard === shard).length ?? 0)
    );
  };
  const observed: number[] = [];
  const unsubscribe = store.subscribe(() => observed.push(total()));
  const held = gridActions;
  const place = () => held.onPlaceShard(yichanFormationCore, 1, 0, 0, 0, false, true);
  act(() => {
    expect(held.onPickUpShard(0, 0)).toBeTruthy();
    expect(held.onPickUpShard(0, 0)).toBeNull();
  });
  fireEvent.click(screen.getByText('Undo'));
  act(() => {
    place();
  });
  expect(store.getState().breakthrough.pillarCreation?.shards[0].pos.x).toBe(0);
  act(() => {
    held.onPickUpShard(0, 0);
  });
  act(() => {
    place();
    place();
  });
  expect(store.getState().breakthrough.pillarCreation?.shards[0].pos.x).toBe(1);
  fireEvent.click(screen.getByText('Undo'));
  expect(store.getState().breakthrough.pillarCreation?.shards).toHaveLength(0);
  unsubscribe();
  expect(new Set(observed)).toEqual(new Set([1]));
  act(() => {
    store.dispatch(removeItem({ name: shard, stacks: 1 }));
  });
  fireEvent.click(screen.getByText('Undo'));
  act(() => {
    place();
  });
  expect(total()).toBe(0);
});

it('charges a variant on placement and conserves each shard through patterns and layout switches', () => {
  const store = configureStore({ reducer: rootReducer });
  const first = yichanFormationCore.name;
  const second = torrentSchema.shards[0].name;
  const initial = { grid: initialGrid, shards: [], activatedShards: [], expansionQiSpent: 0 };
  store.dispatch(updateBreakthrough({ ...store.getState().breakthrough, pillarCreation: initial }));
  for (const name of [first, second]) store.dispatch(addItem({ name, stacks: 1 }));
  render(
    <Provider store={store}>
      <PillarGrid />
    </Provider>,
  );
  const edits = gridActions;
  expect(edits.onPreVariantSelection).toBeUndefined();
  expect(edits.onCancelVariant).toBeUndefined();
  expect(edits.onCommitVariant).toBeUndefined();
  // ShardGrid's variant picker falls back to onPlaceShard when committed.
  const board = () => store.getState().breakthrough.pillarCreation?.shards;
  const place = () => edits.onPlaceShard(yichanFormationCore, 0, 0, 0, 1, false, false);
  const observations: number[][] = [];
  const unsubscribe = store.subscribe(() => {
    observations.push(
      [first, second].map(
        (name) =>
          (board()?.filter((s) => s.shard === name).length ?? 0) +
          store
            .getState()
            .inventory.items.filter((i) => i.name === name)
            .reduce((sum, i) => sum + i.stacks, 0),
      ),
    );
  });
  act(() => {
    place();
  });
  expect(board()?.[0].variantIndex).toBe(1);
  const pattern = {
    ...torrentSchema,
    shards: [{ name: second, pos: { x: 0, y: 0, rotation: 0 } }],
  };
  act(() => {
    gridActions.onPlacePattern?.(pattern, 0, 0, 0);
    gridActions.onPlacePattern?.(pattern, 0, 1, 0);
  });
  expect(board()?.map((s) => s.shard)).toEqual([second]);
  fireEvent.click(screen.getByText('Undo'));
  expect(board()?.[0].shard).toBe(first);
  const placements = [0, 1, 2].map((x) => ({ shard: second, pos: { x, y: 0, rotation: 0 } }));
  const layout = { id: 'test', name: 'Test', layout: { grid: initialGrid, shards: placements } };
  act(() => {
    switchLayout(layout);
    switchLayout(layout);
  });
  expect(board()?.map((s) => s.shard)).toEqual([second]);
  expect(screen.getByText('Undo').hasAttribute('disabled')).toBe(true);
  unsubscribe();
  for (const totals of observations) expect(totals).toEqual([1, 1]);
});
