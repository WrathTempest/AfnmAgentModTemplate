// @vitest-environment jsdom
import React from 'react';
import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { act, cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, expect, it, vi } from 'vitest';
import { sectPromotionQuest } from '../../data/quests/sectPromotionQuest';
import { QuestStepItem } from './QuestStepList';
import { GameFlagsContext } from '../contexts/gameFlags/createGameFlagsContext';

vi.mock('../../screens/crafting/TitledBar', () => ({
  MemoTitledBar: ({ contents, percentage }: { contents: string; percentage: number }) => (
    <div data-testid="quest-progress-fill" data-percentage={percentage}>
      {contents}
    </div>
  ),
}));
vi.mock('../tooltip/tooltipUtils', () => ({ parseTooltipLine: (value: string) => value }));
vi.mock('../../util/craftingRecipeRegistry', () => ({ hasCraftingRecipe: () => false }));

afterEach(cleanup);

it('resolves only referenced flags and preserves unknown and repeated placeholders', () => {
  const flags = new Proxy<Record<string, number>>(
    { count: 7, zero: 0 },
    {
      ownKeys: () => {
        throw new Error('Quest hints must not enumerate all game flags');
      },
    },
  );
  const store = configureStore({
    reducer: {
      gameData: gameData.reducer,
      inventory: () => ({ items: [] }),
      calendar: () => ({ year: 1067, month: 12, day: 1, events: [], resetFlags: [] }),
    },
  });
  render(
    <Provider store={store}>
      <GameFlagsContext value={{ get: () => ({ flags, flagsJSON: '' }) }}>
        <QuestStepItem
          step={{
            kind: 'condition',
            completionCondition: '1',
            hint: '{count} {zero} {unknown} {count}',
          }}
          index={0}
        />
      </GameFlagsContext>
    </Provider>,
  );
  expect(screen.getByText('7 0 {unknown} {count}')).toBeTruthy();
});

const initialState: { flags: Record<string, number> } = { flags: {} };
const gameData = createSlice({
  name: 'progressTest',
  initialState,
  reducers: {
    setPoints: (state, action: PayloadAction<{ flag: string; points: number }>) => {
      state.flags[action.payload.flag] = action.payload.points;
    },
  },
});

it.each([0, 2])('shows live mission progress below promotion objective %i', (index) => {
  const step = sectPromotionQuest.steps[index];
  if (step.kind !== 'condition' || !step.progressBar) throw new Error('Missing promotion progress');
  const { flag, target } = step.progressBar;
  const store = configureStore({
    reducer: {
      gameData: gameData.reducer,
      inventory: () => ({ items: [] }),
      calendar: () => ({ year: 1067, month: 12, day: 1, events: [], resetFlags: [] }),
    },
  });
  render(
    <Provider store={store}>
      <QuestStepItem step={step} index={index} currentStepIndex={index} />
    </Provider>,
  );
  const bar = screen.getByRole('progressbar', { name: 'Quest progress' });
  expect(bar.getAttribute('aria-valuenow')).toBe('0');
  expect(screen.getByText(`0/${target}`)).toBeTruthy();
  const hint = screen.getByText(String(step.hint));
  expect(hint.nextElementSibling).toBe(bar);
  act(() => {
    store.dispatch(gameData.actions.setPoints({ flag, points: target / 2 }));
  });
  expect(bar.getAttribute('aria-valuenow')).toBe(String(target / 2));
  expect(screen.getByTestId('quest-progress-fill').getAttribute('data-percentage')).toBe('50');
  act(() => {
    store.dispatch(gameData.actions.setPoints({ flag, points: target + 10 }));
  });
  expect(bar.getAttribute('aria-valuenow')).toBe(String(target));
  expect(screen.getByTestId('quest-progress-fill').getAttribute('data-percentage')).toBe('100');
});

it('hides progress for completed objectives and quest previews', () => {
  const step = sectPromotionQuest.steps[0];
  const store = configureStore({
    reducer: {
      gameData: gameData.reducer,
      inventory: () => ({ items: [] }),
      calendar: () => ({ year: 1067, month: 12, day: 1, events: [], resetFlags: [] }),
    },
  });
  const { rerender } = render(
    <Provider store={store}>
      <QuestStepItem step={step} index={0} currentStepIndex={1} />
    </Provider>,
  );
  expect(screen.queryByRole('progressbar')).toBeNull();
  rerender(
    <Provider store={store}>
      <QuestStepItem step={step} index={0} currentStepIndex={0} previewMode />
    </Provider>,
  );
  expect(screen.queryByRole('progressbar')).toBeNull();
});

it.each([
  { index: 1, months: 23 },
  { index: 3, months: 47 },
])('shows the next tournament countdown for promotion objective $index', ({ index, months }) => {
  const step = sectPromotionQuest.steps[index];
  const store = configureStore({
    reducer: {
      gameData: gameData.reducer,
      inventory: () => ({ items: [] }),
      calendar: () => ({ year: 1068, month: 6, day: 1, events: [], resetFlags: [] }),
    },
  });
  render(
    <Provider store={store}>
      <QuestStepItem step={step} index={index} currentStepIndex={index} />
    </Provider>,
  );
  expect(screen.getByText(`${months} months remaining`)).toBeTruthy();
});

it('hides the tournament countdown after the promotion objective is complete', () => {
  const step = sectPromotionQuest.steps[1];
  if (step.kind !== 'condition') throw new Error('Expected a promotion condition');
  const store = configureStore({
    reducer: {
      gameData: gameData.reducer,
      inventory: () => ({ items: [] }),
      calendar: () => ({ year: 1068, month: 6, day: 1, events: [], resetFlags: [] }),
    },
  });
  render(
    <Provider store={store}>
      <QuestStepItem step={step} index={1} currentStepIndex={2} />
    </Provider>,
  );
  expect(screen.queryByText(/months remaining/)).toBeNull();
});
