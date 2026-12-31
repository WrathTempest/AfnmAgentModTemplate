import { attunementGemChanged } from './attunementGemAction';
import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { activityMetricsMiddleware } from './activityMetrics';
import { enhancedReducer } from './index';
import { batch } from './batch';
import {
  gainManifestationAspect,
  manifestFigment,
  setWorldAspect,
} from './slices/breakthroughSlice';
import { markCharacterCreated } from './slices/newGameSlice';
import { updateCalendar } from './slices/calendarSlice';
import { addItemBatch, addMoney, removeMoney } from './slices/inventorySlice';
import { beginExitMysticalRegion, initMysticalRegion } from './slices/mysticalRegionSlice';
import { startEvent } from './slices/event/eventSlice';
import { setFlags } from './slices/gameDataSlice';
import { addMetric, minMetric } from '../util/playerMetrics';
import { realmCalendarDay, formatRealmMetricCharacter } from '../util/realmMetrics';
import { recordPlayerSectRealmAdvancement } from './slices/sectSlice';
import { updatePlayer } from './slices/playerSlice';
import type { Realm } from '../types/realm';

vi.mock('../util/playerMetrics', () => ({
  addMetric: vi.fn(),
  maxMetric: vi.fn(),
  minMetric: vi.fn(),
}));

function buildStore() {
  const store = configureStore({
    reducer: enhancedReducer,
    middleware: (defaults) => defaults().concat(activityMetricsMiddleware),
  });
  store.dispatch(markCharacterCreated());
  return store;
}

describe('committed activity metrics', () => {
  beforeEach(() => vi.clearAllMocks());

  it('records committed attunement socketing and extraction by gem type', () => {
    const store = buildStore();
    const original = { name: 'Equipment', stacks: 1 };
    const gem = { name: 'Attunement Gem', stacks: 1 };
    const socketed = {
      ...original,
      attunements: [{ technique: 'Advancing Fist', mastery: 'basePower' }],
    };
    store.dispatch(addItemBatch([original, gem]));
    store.dispatch(attunementGemChanged({ previous: original, next: socketed, consumed: gem }));
    store.dispatch(attunementGemChanged({ previous: socketed, next: original, extracted: gem }));
    expect(addMetric).toHaveBeenCalledWith('attunementGemsSocketed/Attunement Gem');
    expect(addMetric).toHaveBeenCalledWith('attunementsExtracted/Attunement Gem');
  });

  it('records fully developed life when a batched aspect reward fills the last aspect', () => {
    const store = buildStore();
    const { year, month } = store.getState().calendar;
    store.dispatch(setWorldAspect('world'));
    store.dispatch(
      manifestFigment({
        figmentId: 'figment',
        name: 'Figment',
        year: year - 1,
        month,
        locationName: 'home',
      }),
    );
    store.dispatch(gainManifestationAspect({ aspect: 'creativity', delta: 100 }));
    store.dispatch(gainManifestationAspect({ aspect: 'empathy', delta: 100 }));
    store.dispatch(
      batch((dispatch) => {
        dispatch(gainManifestationAspect({ aspect: 'agency', delta: 100 }));
      }),
    );
    store.dispatch(gainManifestationAspect({ aspect: 'agency', delta: 1 }));
    expect(
      vi.mocked(addMetric).mock.calls.filter(([key]) => key === 'lifeformsFullyDeveloped'),
    ).toHaveLength(1);
    expect(addMetric).toHaveBeenCalledWith('monthsDevelopingLife', 12);
    expect(minMetric).toHaveBeenCalledWith('fastestLifeDevelopmentMonths', 12);
  });

  it('tracks elapsed days across a year end and leaves restoration and failed batches out', () => {
    const store = buildStore();
    const state = store.getState();
    store.dispatch({
      type: 'RESTORE_STATE',
      payload: { ...state, calendar: { ...state.calendar, month: 12, day: 28 } },
    });
    expect(addMetric).not.toHaveBeenCalled();
    store.dispatch(
      batch((dispatch) => {
        dispatch(
          updateCalendar({ ...state.calendar, year: state.calendar.year + 1, month: 1, day: 2 }),
        );
        dispatch(addMoney(10));
      }),
    );
    expect(addMetric).toHaveBeenCalledWith('realmDays/mundane', 4);
    expect(addMetric).toHaveBeenCalledWith('spiritStonesEarned', 10);
    store.dispatch(removeMoney(999));
    expect(addMetric).toHaveBeenCalledWith('spiritStonesSpent', 10);
    vi.clearAllMocks();
    expect(() =>
      store.dispatch(
        batch((dispatch) => {
          dispatch(addMoney(999));
          throw Error('rollback');
        }),
      ),
    ).toThrow('rollback');
    expect(addMetric).not.toHaveBeenCalled();
  });

  it('records both sides of a nested batch even when the balance is unchanged', () => {
    const store = buildStore();
    store.dispatch(
      batch((dispatch) => {
        dispatch(
          batch((inner) => {
            inner(addMoney(10));
            inner(removeMoney(10));
          }),
        );
        dispatch(addMoney(5));
        dispatch(removeMoney(5));
      }),
    );
    expect(vi.mocked(addMetric).mock.calls).toEqual([
      ['spiritStonesEarned', 15],
      ['spiritStonesSpent', 15],
    ]);
  });

  it('counts gross rewards and clamped spending inside a single committed event group', () => {
    const store = buildStore();
    store.dispatch(setFlags({}));
    store.dispatch(
      startEvent({
        player: store.getState().player.player,
        gameEvent: {
          location: 'Test Grounds',
          steps: [
            { kind: 'startGroup' },
            { kind: 'money', amount: '25' },
            { kind: 'money', amount: '-30' },
            { kind: 'endGroup' },
          ],
        },
      }),
    );
    expect(vi.mocked(addMetric).mock.calls).toContainEqual(['spiritStonesEarned', 25]);
    expect(vi.mocked(addMetric).mock.calls).toContainEqual(['spiritStonesSpent', 25]);
  });

  it('counts the key on entry and credits a successful exit only once', () => {
    const store = buildStore();
    store.dispatch(initMysticalRegion('Shui Key'));
    store.dispatch(beginExitMysticalRegion());
    store.dispatch(beginExitMysticalRegion());
    expect(vi.mocked(addMetric).mock.calls).toEqual([
      ['mysticalKeysUsed/Shui Key'],
      ['mysticalRegionsCleared/Shui Key'],
    ]);
  });
});
describe('character realm journeys', () => {
  beforeEach(() => vi.clearAllMocks());

  function advanceRealm(store: ReturnType<typeof buildStore>, toRealm: Realm) {
    const { player, calendar } = store.getState();
    store.dispatch(updatePlayer({ ...player.player, realm: toRealm, realmProgress: 'Early' }));
    store.dispatch(
      recordPlayerSectRealmAdvancement({
        playerName: player.player.forename,
        fromRealm: player.player.realm,
        toRealm,
        fromRealmProgress: 'Late',
        toRealmProgress: 'Early',
        at: calendar,
      }),
    );
  }

  it('keeps same-name characters separate and preserves a journey across slot changes and year-end', () => {
    const store = buildStore();
    const original = store.getState();
    const name = 'Lin/@%';
    const start = (createdAt: number, saveName: string) => {
      store.dispatch({
        type: 'RESTORE_STATE',
        saveName,
        payload: {
          ...original,
          newGame: { ...original.newGame, characterCreated: false, createdAt, forename: name },
          calendar: { ...original.calendar, month: 12, day: 30 },
        },
      });
      store.dispatch(
        markCharacterCreated({
          realm: 'mundane',
          playerName: name,
          enteredOn: realmCalendarDay(store.getState().calendar),
        }),
      );
      return store.getState().newGame.realmJourney!.characterKey;
    };

    const first = start(1700000000000, 'Alpha');
    const backup = store.getState();
    const second = start(1750000000000, 'Bravo');
    expect(second).not.toBe(first);
    expect(formatRealmMetricCharacter(first)).toContain(name);
    advanceRealm(store, 'bodyForging');
    expect(minMetric).toHaveBeenCalledWith(`shortestRealmDaysByCharacter/${second}/mundane`, 0);

    store.dispatch({ type: 'RESTORE_STATE', saveName: 'Renamed Backup', payload: backup });
    store.dispatch(
      updateCalendar({ ...backup.calendar, year: backup.calendar.year + 1, month: 1, day: 3 }),
    );
    expect(addMetric).toHaveBeenCalledWith(`realmDaysByCharacter/${first}/mundane`, 3);
    advanceRealm(store, 'bodyForging');
    expect(minMetric).toHaveBeenCalledWith(`shortestRealmDaysByCharacter/${first}/mundane`, 3);
    expect(minMetric).toHaveBeenCalledWith('shortestRealmDays/mundane', 3);
  });

  it('does not invent a start date for a legacy character and times the next realm after reload', () => {
    const store = buildStore();
    const original = store.getState();
    store.dispatch({
      type: 'RESTORE_STATE',
      saveName: 'Legacy III',
      payload: {
        ...original,
        newGame: { ...original.newGame, createdAt: 0, forename: 'Chen' },
        player: {
          ...original.player,
          player: { ...original.player.player, realm: 'meridianOpening' },
        },
      },
    });
    expect(store.getState().newGame.realmJourney).toEqual({
      characterKey: 'Chen@slot-Legacy III',
      realm: 'meridianOpening',
      enteredOn: undefined,
    });
    advanceRealm(store, 'qiCondensation');
    expect(minMetric).not.toHaveBeenCalled();
    const save = store.getState();
    store.dispatch({ type: 'RESTORE_STATE', saveName: 'New Slot', payload: save });
    store.dispatch(updateCalendar({ ...save.calendar, month: save.calendar.month + 1 }));
    advanceRealm(store, 'coreFormation');
    expect(minMetric).toHaveBeenCalledWith(
      'shortestRealmDaysByCharacter/Chen@slot-Legacy III/qiCondensation',
      30,
    );
  });

  it('recovers an exact historical advancement stamp while ignoring subrealm steps', () => {
    const store = buildStore();
    const original = store.getState();
    advanceRealm(store, 'bodyForging');
    store.dispatch(updateCalendar({ ...original.calendar, day: 9 }));
    store.dispatch(
      recordPlayerSectRealmAdvancement({
        playerName: 'Lin',
        fromRealm: 'bodyForging',
        toRealm: 'bodyForging',
        fromRealmProgress: 'Early',
        toRealmProgress: 'Middle',
        at: store.getState().calendar,
      }),
    );
    const legacy = store.getState();
    store.dispatch({
      type: 'RESTORE_STATE',
      payload: { ...legacy, newGame: { ...legacy.newGame, realmJourney: undefined } },
    });
    expect(store.getState().newGame.realmJourney?.enteredOn).toBe(
      realmCalendarDay(original.calendar),
    );
    advanceRealm(store, 'meridianOpening');
    expect(minMetric).toHaveBeenCalledWith('shortestRealmDays/bodyForging', 8);
  });
});
