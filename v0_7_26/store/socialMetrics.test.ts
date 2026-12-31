import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { activityMetricsMiddleware } from './activityMetrics';
import { enhancedReducer } from './index';
import { markCharacterCreated } from './slices/newGameSlice';
import { addCharacterApproval, setGifted, updateCharacters } from './slices/charactersSlice';
import { addSectServiceOrder, markSectServiceCollected } from './slices/sectSlice';
import { finishGuidanceTrial } from './slices/combatSlice';
import { addMetric, maxMetric } from '../util/playerMetrics';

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

describe('social and sect metrics', () => {
  beforeEach(() => vi.clearAllMocks());

  it('counts gifts, approval, and joining the party on commit and ignores repeated snapshots', () => {
    const store = buildStore();
    const character = 'Aei Ma';
    const characters = { ...store.getState().characters, followingCharacter: character };
    addCharacterApproval(characters, character, 4);
    setGifted(characters, character, 'gift');
    store.dispatch(updateCharacters(characters));
    store.dispatch(updateCharacters(characters));
    expect(addMetric).toHaveBeenCalledWith('approvalGained/Aei Ma', 4);
    expect(vi.mocked(addMetric).mock.calls.filter(([key]) => key === 'giftsGiven/Aei Ma')).toEqual([
      ['giftsGiven/Aei Ma', 1],
    ]);
    expect(addMetric).toHaveBeenCalledWith('partyJoins/Aei Ma');
    expect(maxMetric).toHaveBeenCalledWith('largestTravelParty', 1);
  });

  it('counts actual service orders, their prices and the quantity collected once', () => {
    const store = buildStore();
    const at = { year: 1, month: 4, day: 1 };
    store.dispatch(
      addSectServiceOrder({
        id: 'test',
        status: 'ready',
        kind: 'materialRequest',
        requestedQuantity: 10,
        deliveredQuantity: 6,
        outcome: 'partial',
        cost: 24,
        itemName: 'Tough Iron Ore',
        requestedAt: at,
      }),
    );
    const collect = markSectServiceCollected({ serviceId: 'test', collectedAt: at });
    store.dispatch(collect);
    store.dispatch(collect);
    expect(addMetric).toHaveBeenCalledWith('sectServiceRequests/materialRequest');
    expect(addMetric).toHaveBeenCalledWith('sectServiceFavour/materialRequest', 24);
    expect(addMetric).toHaveBeenCalledWith('sectServiceOutcomes/partial');
    expect(
      vi.mocked(addMetric).mock.calls.filter(([key]) => key.startsWith('sectMaterialsDelivered/')),
    ).toEqual([['sectMaterialsDelivered/Tough Iron Ore', 6]]);
  });

  it('counts each settled guidance trial once and ignores an absent trial', () => {
    const store = buildStore();
    const outcome = finishGuidanceTrial({
      won: false,
      performance: { rounds: 5, bossHp: 2, bossMaxHp: 3 },
    });
    store.dispatch(outcome);
    const base = store.getState();
    store.dispatch({
      type: 'RESTORE_STATE',
      payload: {
        ...base,
        combat: { ...base.combat, pendingGuidanceTrial: { questName: 'guidance' } },
      },
    });
    store.dispatch(outcome);
    store.dispatch(outcome);
    expect(
      vi.mocked(addMetric).mock.calls.filter(([key]) => key.startsWith('guidanceTrialResults/')),
    ).toEqual([['guidanceTrialResults/defeat']]);
  });
});
