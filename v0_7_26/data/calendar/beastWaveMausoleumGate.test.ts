import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { isEventAtEnd } from '../../screens/event/isEventAtEnd';
import { rootReducer, type RootState } from '../../store';
import { updateCalendar } from '../../store/slices/calendarSlice';
import {
  advanceEvent,
  completeCombat,
  endEvent,
  initEvent,
  pickChoice,
} from '../../store/slices/event/eventSlice';
import { setFlags } from '../../store/slices/gameDataSlice';
import { updatePlayer } from '../../store/slices/playerSlice';
import type { EventStep } from '../../types/event';
import type { Realm } from '../../types/realm';
import { t } from '../../util/translation';
import { mausoleumGateBeastWaveWipes } from '../flags/monthFlags';
import { shenHendaCityName } from '../locations/locationNames';
import { beastWaveMausoleumGate } from './beastWaveMausoleumGate';

const createStore = (preloadedState?: RootState) =>
  configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

type Store = ReturnType<typeof createStore>;

const makeStore = (wipes?: number, reputation = 10, realm: Realm = 'lifeFlourishing') => {
  const store = createStore();
  store.dispatch(
    updatePlayer({
      ...store.getState().player.player,
      realm,
      reputation: { [shenHendaCityName]: reputation },
    }),
  );
  if (wipes !== undefined) {
    store.dispatch(setFlags({ [mausoleumGateBeastWaveWipes]: wipes }));
  }
  return store;
};

const currentStep = (store: Store): EventStep | undefined => {
  const { eventStepStack, indexStack } = store.getState().gameEvent;
  return eventStepStack.at(-1)?.[indexStack.at(-1) ?? -1];
};

const atEnd = (store: Store) => {
  const { eventStepStack, indexStack } = store.getState().gameEvent;
  return isEventAtEnd(eventStepStack, indexStack);
};

const advanceUntil = (store: Store, stop: () => boolean) => {
  for (let i = 0; i < 100; i++) {
    if (stop()) return;
    store.dispatch(advanceEvent());
  }
  throw new Error('Beast wave did not reach the expected step');
};

const startWave = (store: Store) => {
  const gameEvent = beastWaveMausoleumGate.event;
  if (!gameEvent) throw new Error('Mausoleum Gate beast wave has no event');
  store.dispatch(initEvent({ player: store.getState().player.player, gameEvent }));
  advanceUntil(store, () => currentStep(store)?.kind === 'choice');
};

const wipeWave = (store: Store) => {
  startWave(store);
  store.dispatch(pickChoice(0));
  advanceUntil(store, () => atEnd(store));
};

const historyText = (store: Store) =>
  store
    .getState()
    .gameEvent.textHistory.map((entry) => t(entry.text))
    .join('\n');

describe('Mausoleum Gate repeat beast wave wipes (issue #12382)', () => {
  it('treats an existing save without the new flag as the first wipe', () => {
    const store = makeStore();
    wipeWave(store);

    expect(store.getState().gameData.flags[mausoleumGateBeastWaveWipes]).toBe(1);
    expect(store.getState().player.player.reputation[shenHendaCityName]).toBe(12);
    expect(historyText(store)).toContain('could you leave us one?');
  });

  it.each([
    { wipes: 1, reputation: 10, arrival: 'Your last strike', ending: 'repeat my request' },
    { wipes: 2, reputation: 9, arrival: 'spent months preparing', ending: 'Three waves' },
    { wipes: 3, reputation: 9, arrival: 'pen snaps', ending: 'advance notice' },
    { wipes: 20, reputation: 9, arrival: 'pen snaps', ending: 'advance notice' },
  ])('remembers $wipes prior wipes and applies the right consequence', (expected) => {
    const store = makeStore(expected.wipes);
    startWave(store);

    expect(historyText(store)).toContain(expected.arrival);
    expect(store.getState().gameData.flags[mausoleumGateBeastWaveWipes]).toBe(expected.wipes);

    store.dispatch(pickChoice(0));
    advanceUntil(store, () => atEnd(store));

    expect(historyText(store)).toContain(expected.ending);
    expect(store.getState().gameData.flags[mausoleumGateBeastWaveWipes]).toBe(expected.wipes + 1);
    expect(store.getState().player.player.reputation[shenHendaCityName]).toBe(expected.reputation);
  });

  it('preserves the wipe count across years and a restored store', () => {
    let store = makeStore();
    for (let year = 1066; year < 1070; year++) {
      store.dispatch(updateCalendar({ ...store.getState().calendar, year, month: 11, day: 1 }));
      wipeWave(store);
      store.dispatch(endEvent());
      store = createStore(store.getState());
    }

    expect(store.getState().gameData.flags[mausoleumGateBeastWaveWipes]).toBe(4);
    expect(store.getState().player.player.reputation[shenHendaCityName]).toBe(10);
  });

  it('uses the existing reputation floor for repeated wipes', () => {
    const store = makeStore(2, 0);
    wipeWave(store);

    expect(store.getState().player.player.reputation[shenHendaCityName]).toBe(0);
    expect(store.getState().gameData.flags[mausoleumGateBeastWaveWipes]).toBe(3);
  });

  it.each([1, 2])(
    'does not count choosing the ordinary activity at index %i as a wipe',
    (index) => {
      const store = makeStore(2);
      startWave(store);
      store.dispatch(pickChoice(index));
      advanceUntil(
        store,
        () => currentStep(store)?.kind === 'choice' || currentStep(store)?.kind === 'crafting',
      );

      expect(store.getState().gameData.flags[mausoleumGateBeastWaveWipes]).toBe(2);
      expect(store.getState().player.player.reputation[shenHendaCityName]).toBe(10);
    },
  );

  it('does not count winning the full ordinary combat lane as an instant wipe', () => {
    const store = makeStore(2);
    startWave(store);
    store.dispatch(pickChoice(1));
    advanceUntil(store, () => currentStep(store)?.kind === 'choice');
    store.dispatch(pickChoice(0));
    advanceUntil(store, () => currentStep(store)?.kind === 'combat');
    const playerCombatState = store.getState().combat.playerState;
    if (!playerCombatState) throw new Error('Expected the combat player state');

    store.dispatch(completeCombat(true, playerCombatState, [], []));
    advanceUntil(store, () => atEnd(store));

    expect(store.getState().gameData.flags[mausoleumGateBeastWaveWipes]).toBe(2);
    expect(store.getState().player.player.reputation[shenHendaCityName]).toBe(16);
  });

  it('keeps the instant wipe choice restricted to Life Flourishing and higher', () => {
    const store = makeStore(2, 10, 'pillarCreation');
    startWave(store);
    const step = currentStep(store);
    if (step?.kind !== 'choice') throw new Error('Expected the wave activity choice');

    expect(step.choices[0].showCondition).toBe('realm >= lifeFlourishing');
    expect(step.choices[0].condition).toEqual({ kind: 'realm', realm: 'lifeFlourishing' });
    expect(historyText(store)).not.toContain('spent months preparing');
  });
});
