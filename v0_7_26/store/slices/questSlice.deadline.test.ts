import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '..';
import { updateCalendar } from './calendarSlice';
import { addQuest, advanceQuestsMonth, updateQuests } from './questSlice';

describe('questSlice dispatch deadlines', () => {
  it('stores the acceptance deadline and removes the quest after three monthly advances', () => {
    const store = configureStore({ reducer: rootReducer });
    const calendar = { year: 1068, month: 11, day: 1, events: [], resetFlags: [] };
    store.dispatch(updateCalendar(calendar));
    store.dispatch(addQuest('Dispatch Test', { deadlineMonths: 3 }));

    expect(store.getState().quests.quests[0]?.deadlineMonth).toBe(1069 * 12 + 1);

    store.dispatch(updateCalendar({ ...calendar, year: 1069, month: 1 }));
    store.dispatch(advanceQuestsMonth());
    expect(store.getState().quests.quests).toHaveLength(1);

    store.dispatch(updateCalendar({ ...calendar, year: 1069, month: 2 }));
    store.dispatch(advanceQuestsMonth());
    expect(store.getState().quests.quests).toEqual([]);
  });

  it('preserves a Treasury mission ready for hand-in after its saved deadline', () => {
    const store = configureStore({ reducer: rootReducer });
    store.dispatch(
      updateQuests({
        quests: [
          {
            name: 'The Lower Gap',
            completed: [0],
            seenUpTo: -1,
            killTally: {},
            raidsComplete: 0,
            deadlineMonth: 1069 * 12,
          },
        ],
      }),
    );
    store.dispatch(updateCalendar({ year: 1069, month: 2, day: 1, events: [], resetFlags: [] }));
    store.dispatch(advanceQuestsMonth());

    expect(store.getState().quests.quests.map((quest) => quest.name)).toEqual(['The Lower Gap']);
  });
});
