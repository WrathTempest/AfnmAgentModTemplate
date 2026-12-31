// @vitest-environment jsdom
import { configureStore } from '@reduxjs/toolkit';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { expect, it, vi } from 'vitest';
import { rootReducer } from '../../store';
import * as eventSlice from '../../store/slices/event/eventSlice';
import {
  addNewFormationLayout,
  updateFormationPuzzleState,
} from '../../store/slices/formationPuzzleSlice';
import type { SavedFormationLayout } from '../../types/formation';
import type { FormationPuzzleState } from '../../types/reduxState';
import { parseFormationLayout } from '../../util/parseFormationLayout';
import { FormationGrid } from './FormationGrid';

vi.mock('../../components/game/SettingsComponent', () => ({ SettingsComponent: () => null }));
vi.mock('../../components/game/PlayerComponent', () => ({ default: () => null }));
vi.mock('../../components/hooks/useDiscordPresence', () => ({ useDiscordPresence: () => {} }));
vi.mock('../../components/mui/ButtonShineGlow', () => ({ ButtonShineGlow: () => null }));
vi.mock('./FormationQiField', () => ({ FormationQiField: () => null }));
vi.mock('./FormationQiCanvas', () => ({ FormationQiCanvas: () => null }));

const flagPrefix = 'layoutRestore';
const { cells, prePlaced } = parseFormationLayout('s1:> .');
const freshPuzzle: FormationPuzzleState = {
  active: {
    flagPrefix,
    displayName: 'Formation',
    cells,
    pool: { nodes: [], glyphs: [{ nodeId: 'absorberAll1', count: 1 }] },
    winCondition: [{ glyph: 'a1', minActivated: 1 }],
  },
  placements: prePlaced,
};
const layout: SavedFormationLayout = {
  flagPrefix,
  name: 'First character layout',
  id: 'first-layout',
  placements: [{ nodeId: 'absorberAll1', x: 1, y: 0, rotation: 0 }],
};

const characterStore = (createdAt: number) => {
  const initial = rootReducer(undefined, { type: '@@INIT' });
  return configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initial,
      newGame: { ...initial.newGame, createdAt },
      formationPuzzle: freshPuzzle,
    },
    middleware: (defaults) => defaults({ serializableCheck: false, immutableCheck: false }),
  });
};

const openGrid = (store: ReturnType<typeof characterStore>) =>
  render(
    <Provider store={store}>
      <FormationGrid />
    </Provider>,
  );

it("shares layouts in the switcher and only restores a character's selected layout", () => {
  const first = characterStore(1);
  first.dispatch(addNewFormationLayout(layout));
  const firstGrid = openGrid(first);
  const filledBoard = [...prePlaced, ...layout.placements];
  expect(first.getState().formationPuzzle.placements).toEqual(filledBoard);
  firstGrid.unmount();

  const second = characterStore(2);
  const firstVisit = openGrid(second);
  expect(second.getState().formationPuzzle.placements).toEqual(prePlaced);
  firstVisit.unmount();

  second.dispatch(updateFormationPuzzleState(freshPuzzle));
  const secondVisit = openGrid(second);
  expect(second.getState().formationPuzzle.placements).toEqual(prePlaced);
  fireEvent.click(screen.getByTestId('AutorenewIcon'));
  fireEvent.click(screen.getByRole('button', { name: layout.name }));
  expect(second.getState().formationPuzzle.placements).toEqual(filledBoard);
  secondVisit.unmount();

  second.dispatch(updateFormationPuzzleState(freshPuzzle));
  openGrid(second);
  expect(second.getState().formationPuzzle.placements).toEqual(filledBoard);
  expect(screen.getByRole('button', { name: 'Inscribe' }).hasAttribute('disabled')).toBe(false);
});

it('holds the solved formation for the inscription animation and cancels it on unmount', () => {
  vi.useFakeTimers();
  const complete = vi.spyOn(eventSlice, 'completeFormationPuzzle').mockReturnValue(() => {});
  try {
    const store = characterStore(3);
    store.dispatch(addNewFormationLayout(layout));
    const grid = openGrid(store);
    const button = grid.getByRole('button', { name: 'Inscribe' });
    fireEvent.click(button);
    expect(button.closest('[inert]')).toBeTruthy();
    fireEvent.click(button);
    act(() => vi.advanceTimersByTime(800));
    expect(complete).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(200));
    expect(complete).toHaveBeenCalledTimes(1);
    expect(complete).toHaveBeenCalledWith('success', expect.anything(), { a1: 1 });

    fireEvent.click(button);
    grid.unmount();
    act(() => vi.advanceTimersByTime(1000));
    expect(complete).toHaveBeenCalledTimes(1);
  } finally {
    complete.mockRestore();
    vi.useRealTimers();
  }
});
