// @vitest-environment jsdom
import { type ReactNode } from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, expect, it, vi } from 'vitest';
import { rootReducer } from '../../store';
import { recordAddQi, recordMonthEnd } from '../../store/slices/monthSlice';
import { CalendarComponent } from './CalendarComponent';
import { MonthEndDialog } from './MonthEndDialog';

vi.mock('../audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
vi.mock('./GameDialog', () => ({
  GameDialog: ({ children, onClose }: { children: ReactNode; onClose: () => void }) => (
    <div role="dialog">
      {children}
      <button onClick={onClose}>Close</button>
    </div>
  ),
}));

afterEach(cleanup);

it('reopens the original summary only for the month that just ended without clearing current gains', () => {
  const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
  const year = state.calendar.year;
  state.calendar.month = 3;
  const store = configureStore({ reducer: rootReducer, preloadedState: state });
  store.dispatch(recordAddQi(17));
  store.dispatch(recordMonthEnd({ startDate: { year, month: 1 }, endDate: { year, month: 3 } }));
  const live = render(
    <Provider store={store}>
      <MonthEndDialog />
    </Provider>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  live.unmount();

  store.dispatch(recordAddQi(31));
  render(
    <Provider store={store}>
      <CalendarComponent />
    </Provider>,
  );
  expect(screen.queryByRole('button', { name: 'View summary for month 3' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'View summary for month 1' })).toBeNull();
  const history = screen.getByRole('button', { name: 'View summary for month 2' });
  expect(getComputedStyle(history).position).toBe('absolute');
  fireEvent.click(history);
  expect(screen.getByText('+17')).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(store.getState().month.qi).toBe(31);
  fireEvent.click(screen.getByRole('button', { name: 'Next year' }));
  expect(screen.queryByRole('button', { name: /View summary/ })).toBeNull();
  cleanup();
  store.dispatch(
    recordMonthEnd({ startDate: { year, month: 12 }, endDate: { year: year + 1, month: 1 } }),
  );
  expect(store.getState().month.summaries).toEqual([]);
});
