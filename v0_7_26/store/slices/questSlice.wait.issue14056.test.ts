import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '..';
import { restoringRavineStronghold } from '../../data/quests/restoringRavineStronghold';
import { updateCalendar } from './calendarSlice';
import { advanceQuestsMonth, getQuestCurrentStepIndex, updateQuests } from './questSlice';

describe('ravine construction waiting period (issue 14056)', () => {
  it('waits twelve monthly advances when construction starts in the last month of the year', () => {
    const store = configureStore({ reducer: rootReducer });
    store.dispatch(updateCalendar({ year: 1140, month: 12, day: 1, events: [], resetFlags: [] }));
    store.dispatch(
      updateQuests({
        quests: [
          {
            name: restoringRavineStronghold.name,
            completed: [0, 1, 5],
            seenUpTo: 5,
            killTally: {},
            raidsComplete: 0,
          },
        ],
      }),
    );

    for (let elapsed = 1; elapsed <= 12; elapsed++) {
      store.dispatch(
        updateCalendar({ year: 1141, month: elapsed, day: 1, events: [], resetFlags: [] }),
      );
      store.dispatch(advanceQuestsMonth());
      const progress = store.getState().quests.quests[0];
      expect(progress.waitMonths?.[6]).toBe(elapsed);
      expect(getQuestCurrentStepIndex(progress, {})).toBe(elapsed < 12 ? 6 : 7);
      expect(progress.completed.includes(6)).toBe(elapsed === 12);
      expect(store.getState().calendar).toMatchObject({
        year: 1141,
        month: elapsed,
        day: 1,
      });
    }
  });
});
