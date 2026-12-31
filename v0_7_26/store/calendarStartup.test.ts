import { expect, it } from 'vitest';

it('loads the calendar before the store without a circular initialization failure', async () => {
  const calendar = await import('./slices/calendarSlice');
  const { rootReducer } = await import('./index');
  expect(calendar.default(undefined, { type: '@@INIT' })).toMatchObject({ month: 1 });
  expect(rootReducer(undefined, { type: '@@INIT' }).calendar).toMatchObject({ month: 1 });
}, 60000);
