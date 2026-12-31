// @vitest-environment jsdom
import React from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { QuestBoardGrid, QuestBoardLayout } from './QuestBoard';

vi.mock('../mui/BackgroundImage', () => ({ default: () => null }));
vi.mock('../mui/GameButton', () => ({ GameButton: () => null }));
vi.mock('./GameDialog', () => ({ GameDialog: () => null }));
vi.mock('./MonthEndDialog', () => ({ MonthEndDialog: () => <div role="dialog" /> }));
vi.mock('./PlayerComponent', () => ({ default: () => null }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it.each([
  [1200, 1, 1, 25],
  [1200, 2, 2, 25],
  [1200, 3, 3, 25],
  [1200, 4, 4, 25],
  [1200, 6, 4, 25],
  [600, 2, 2, 50],
  [260, 2, 1, 100],
])('keeps normal column widths on a %ipx board with %i cards', (width, count, columns, percent) => {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(width);
  const { container } = render(
    <QuestBoardGrid>
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>Card {index}</div>
      ))}
    </QuestBoardGrid>,
  );
  const rows = container.querySelectorAll(':scope > div > div');
  expect(rows).toHaveLength(Math.ceil(count / columns));
  for (const row of rows) {
    const style = getComputedStyle(row);
    expect(style.justifyContent).toBe('center');
    expect(style.gridTemplateColumns).toBe(`repeat(${columns}, ${percent}%)`);
  }
});

it.each([
  { monthEnd: false, inEvent: false, visible: false },
  { monthEnd: true, inEvent: true, visible: false },
  { monthEnd: true, inEvent: false, visible: true },
])(
  'shows a pending month end on quest boards only outside events ($monthEnd, $inEvent)',
  ({ monthEnd, inEvent, visible }) => {
    const store = configureStore({
      reducer: () => ({
        month: { monthEnd },
        gameEvent: { gameEvent: inEvent ? { steps: [] } : undefined },
      }),
    });
    render(
      <Provider store={store}>
        <QuestBoardLayout
          background=""
          screenEffect="dust"
          dialogId="mission"
          title="Mission Hall"
          onClose={vi.fn()}
          footer={null}
        >
          {null}
        </QuestBoardLayout>
      </Provider>,
    );
    expect(screen.queryByRole('dialog') !== null).toBe(visible);
  },
);
