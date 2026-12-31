import { describe, expect, it, vi } from 'vitest';
import {
  handleExpeditionCompanionEvents,
  type ExpeditionCompanionEventState,
} from './handleExpeditionCompanionEvents';

vi.mock('../../../../data/characters/characters', () => ({
  characterMap: {
    Scout: {
      name: 'Scout',
      followInteraction: {
        expeditionEvents: {
          arrival: [{ kind: 'flag', flag: 'scoutArrived', value: '1', global: true }],
          success: [{ kind: 'flag', flag: 'scoutSucceeded', value: '1', global: true }],
          failure: [{ kind: 'flag', flag: 'scoutFailed', value: '1', global: true }],
        },
      },
    },
    Healer: {
      name: 'Healer',
      followInteraction: {
        expeditionEvents: {
          success: [{ kind: 'flag', flag: 'healerSucceeded', value: '1', global: true }],
        },
      },
    },
  },
}));
vi.mock('../../../../util/getFullItem', () => ({ getFullItem: vi.fn() }));
vi.mock('../../../../screens/expedition/expeditionUtils', () => ({ getItemPointValue: vi.fn() }));

const makeState = (names: string[]): ExpeditionCompanionEventState => ({
  characters: { characterData: {}, characterNotifications: [], globalEncounterCooldown: 0 },
  gameEvent: { eventStepStack: [[{ kind: 'endExpedition', failed: false }]], indexStack: [0] },
  expedition: {
    startDate: undefined,
    foundItems: [],
    extractedItems: [],
    team: names.map((name) => ({
      name,
      displayName: name,
      role: { role: 'healer', rarity: 'resplendent' },
    })),
    finishExpedition: false,
    playerShare: 1,
    current: { name: 'Exit', key: '1,1' },
    explored: [],
    instability: 0,
    pointPool: 0,
  },
});

describe('expedition companion content hooks', () => {
  it('queues arrival content only for companions on the actual expedition team', () => {
    const state = makeState(['Scout', 'Unknown hireling']);
    handleExpeditionCompanionEvents(state, 'arrival');
    expect(state.gameEvent.eventStepStack[1]).toEqual([
      { kind: 'flag', flag: 'scoutArrived', value: '1', global: true },
    ]);
    expect(state.gameEvent.indexStack).toEqual([1, -1]);
  });

  it('queues each participant once, in team order, on success', () => {
    const state = makeState(['Healer', 'Scout', 'Scout']);
    handleExpeditionCompanionEvents(state, 'success');
    expect(state.gameEvent.eventStepStack[1]).toEqual([
      { kind: 'flag', flag: 'healerSucceeded', value: '1', global: true },
      { kind: 'flag', flag: 'scoutSucceeded', value: '1', global: true },
    ]);
  });

  it('runs failure content instead of success content on defeat', () => {
    const state = makeState(['Scout', 'Healer']);
    handleExpeditionCompanionEvents(state, 'failure');
    expect(state.gameEvent.eventStepStack[1]).toEqual([
      { kind: 'flag', flag: 'scoutFailed', value: '1', global: true },
    ]);
  });

  it('leaves the event stack alone when no team member has matching content', () => {
    const state = makeState(['Healer', 'Unknown hireling']);
    handleExpeditionCompanionEvents(state, 'arrival');
    expect(state.gameEvent.eventStepStack).toHaveLength(1);
    expect(state.gameEvent.indexStack).toEqual([0]);
  });
});
