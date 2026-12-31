// @vitest-environment jsdom
import React from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, expect, it, vi } from 'vitest';
import { questMap } from '../../data/quests/quests';
import questReducer, {
  markKill,
  removeQuest,
  setFocusedQuest,
} from '../../store/slices/questSlice';
import type { QuestProgressState } from '../../types/quest';
import { QuestFocusSync, QuestTracker } from './QuestTracker';

vi.mock('../../data/quests/quests', () => ({ questMap: {} }));
// Unused quest reward actions otherwise initialise the entire item and technique catalogues.
vi.mock('../../store/slices/locationSlice', () => ({ updateBuildingState: vi.fn() }));
vi.mock('../../store/slices/gameDataSlice', () => ({ setFlag: vi.fn() }));
vi.mock('../../data/guilds/guilds', () => ({ guilds: [] }));
vi.mock('../../data/locations/sect/missionHall', () => ({ missionHall: {} }));
vi.mock('../../util/getFlags', () => ({ getFlags: vi.fn() }));
vi.mock('../../util/globalModFlags', () => ({ getGlobalModFlags: vi.fn() }));
vi.mock('../../util/translation', () => ({
  t: (value: string) => value,
  tr: (value: string) => value,
}));
vi.mock('../../util/craftingRecipeRegistry', () => ({ hasCraftingRecipe: () => false }));
vi.mock('../tooltip/tooltipUtils', () => ({ parseTooltipLine: (value: string) => value }));
vi.mock('../hooks/useGameFlags', () => ({ useGameFlags: () => ({ flags: {}, flagsJSON: '' }) }));
vi.mock('../mui/GameButton', () => ({
  GameButton: ({
    children,
    onClick,
    'aria-label': label,
  }: ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button onClick={onClick} aria-label={label}>
      {children}
    </button>
  ),
}));

afterEach(() => {
  cleanup();
  for (const name of Object.keys(questMap)) delete questMap[name];
});

const progress = (name: string): QuestProgressState => ({
  name,
  seenUpTo: -1,
  completed: [],
  killTally: {},
  raidsComplete: 0,
});

it('shows live objectives, opens the journal, and follows focus changes and removal', () => {
  questMap.hunt = {
    name: 'hunt',
    displayName: 'Village hunt',
    category: 'side',
    description: '',
    rewards: [],
    steps: [
      { kind: 'kill', enemy: 'Beast', amount: 2, hint: 'Defeat beasts: {killed}/2' },
      { kind: 'missionHall', hint: 'Return to the mission hall' },
    ],
  };
  questMap.next = {
    name: 'next',
    displayName: 'Next quest',
    category: 'side',
    description: '',
    rewards: [],
    steps: [{ kind: 'condition', completionCondition: 'next', hint: 'Find the elder' }],
  };
  const store = configureStore({
    reducer: {
      quests: questReducer,
      calendar: () => ({ year: 1065, month: 12 }),
      inventory: () => ({ items: [] }),
      gameData: () => ({ flags: {} }),
    },
    preloadedState: { quests: { quests: [progress('hunt'), progress('next')] } },
  });
  const openJournal = vi.fn();
  render(
    <Provider store={store}>
      <QuestFocusSync />
      <QuestTracker onOpenJournal={openJournal} />
    </Provider>,
  );
  expect(store.getState().quests.focusedQuest).toBe('hunt');
  expect(screen.getByText('Defeat beasts: 0/2')).toBeTruthy();
  act(() => {
    store.dispatch(markKill('Beast'));
  });
  expect(screen.getByText('Defeat beasts: 1/2')).toBeTruthy();
  act(() => {
    store.dispatch(markKill('Beast'));
  });
  expect(screen.getByText('Return to the mission hall')).toBeTruthy();
  expect(screen.queryByText('Defeat beasts: 2/2')).toBeNull();
  fireEvent.click(screen.getByRole('link', { name: 'Open quest in journal' }));
  expect(openJournal).toHaveBeenCalledOnce();
  act(() => {
    store.dispatch(setFocusedQuest('next'));
  });
  expect(screen.getByText('Find the elder')).toBeTruthy();
  act(() => {
    store.dispatch(removeQuest('next'));
  });
  expect(store.getState().quests.focusedQuest).toBe('hunt');
  expect(screen.getByText('Return to the mission hall')).toBeTruthy();
  act(() => {
    store.dispatch(removeQuest('hunt'));
  });
  expect(screen.queryByRole('complementary')).toBeNull();
});
