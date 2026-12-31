// @vitest-environment jsdom
import React, { type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { rootReducer } from '../../store';
import { CalendarComponent } from './CalendarComponent';
import { CalendarEventsContext } from '../contexts/calendarEvents/createCalendarEventsContext';
import { nineMountainDisciplePromotion } from '../../data/calendar/nineMountainDisciplePromotion';
import { nineMountainCoreDisciplePromotion } from '../../data/calendar/nineMountainCoreDisciplePromotion';

vi.mock('../audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../mui/GameIconButton', () => ({
  GameIconButton: ({
    children,
    onClick,
    disabled,
  }: {
    children: ReactNode;
    onClick?: () => void;
    disabled?: boolean;
  }) => (
    <button onClick={onClick} disabled={disabled}>
      {children}
    </button>
  ),
}));
vi.mock('../tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
vi.mock('../tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

afterEach(cleanup);

describe('promotion calendar display', () => {
  it.each([nineMountainDisciplePromotion, nineMountainCoreDisciplePromotion])(
    'renders $name when the provider has approved its computed-rank condition',
    (event) => {
      const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
      state.calendar.year = 1072;
      // Derived sect-rank flags are deliberately absent from saved raw flags.
      state.gameData.flags = { tutorialComplete: 1 };
      const store = configureStore({
        reducer: rootReducer,
        preloadedState: state,
        middleware: (getDefault) => getDefault({ serializableCheck: false, immutableCheck: false }),
      });
      render(
        <Provider store={store}>
          <CalendarEventsContext.Provider value={{ getEventsForYear: () => [event] }}>
            <CalendarComponent />
          </CalendarEventsContext.Provider>
        </Provider>,
      );
      expect(screen.getByText(event.name)).toBeDefined();
    },
  );
});
