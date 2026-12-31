// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { rootReducer } from '../store';
import { updateBreakthrough } from '../store/slices/breakthroughSlice';
import { AspectSlotArc } from '../screens/lifeFlourishing/AspectSlotArc';
import { minorAspects } from '../data/life/minorAspects';
import { gameFlowActionSchema, gameFlowQuerySchema } from '../../shared/gameMcp';
import { listGameFlows, runGameFlow } from './gameFlows';
vi.mock('../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it('replaces all minor aspect slots, allowing swaps and rejecting duplicate or locked choices before mutation', async () => {
  Object.defineProperty(HTMLElement.prototype, 'checkVisibility', {
    configurable: true,
    value: () => true,
  });
  vi.spyOn(Date, 'now').mockReturnValue(200000);
  const store = configureStore({ reducer: rootReducer });
  const ids = minorAspects.slice(0, 2).map((aspect) => aspect.id);
  store.dispatch(
    updateBreakthrough({
      ...store.getState().breakthrough,
      lifeFlourishing: {
        unlockedSpecies: [],
        storedFigments: [],
        unlockedMinorAspectIds: ids,
        slottedAspectIds: [...ids, undefined],
      },
    }),
  );
  render(
    <Provider store={store}>
      <AspectSlotArc />
    </Provider>,
  );
  const id = JSON.parse(listGameFlows(gameFlowQuerySchema.parse({})).text).data['0'].id;
  const revision = JSON.parse(
    listGameFlows(gameFlowQuerySchema.parse({ id, detail: true })).text,
  ).revision;
  const request = (slots: (string | null)[], dryRun = false) =>
    gameFlowActionSchema.parse({ id, revision, input: { slots }, dryRun });
  const before = store.getState();
  expect(runGameFlow(request([ids[0], ids[0], null])).isError).toBe(true);
  expect(runGameFlow(request(['locked', null, null])).isError).toBe(true);
  expect(runGameFlow(request([ids[1], ids[0], null], true)).isError).not.toBe(true);
  expect(store.getState()).toBe(before);
  await act(async () => {
    expect(runGameFlow(request([ids[1], ids[0], null])).isError).not.toBe(true);
  });
  expect(store.getState().breakthrough.lifeFlourishing?.slottedAspectIds).toEqual([
    ids[1],
    ids[0],
    undefined,
  ]);
});
