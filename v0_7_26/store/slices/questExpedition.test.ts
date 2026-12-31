import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { questMap } from '../../data/quests/quests';
import type { Quest, QuestProgressState } from '../../types/quest';
import {
  getQuestCurrentStepIndex,
  getQuestPrimaryStepProgress,
  recordQuestExpeditionCompletion,
} from './questSlice';
import { handleEndExpedition } from './event/stepHandlers/handleEndExpedition';

// Isolate the quest engine from unrelated content registries.
vi.mock('./locationSlice', () => ({ updateBuildingState: vi.fn() }));
vi.mock('./gameDataSlice', () => ({ setFlag: vi.fn() }));
vi.mock('../../data/guilds/guilds', () => ({ guilds: [] }));
vi.mock('../../data/quests/quests', () => ({ questMap: {} }));
vi.mock('../../data/locations/sect/missionHall', () => ({ missionHall: {} }));
vi.mock('../../util/getFlags', () => ({ getFlags: vi.fn() }));
vi.mock('../../util/globalModFlags', () => ({ getGlobalModFlags: vi.fn() }));
vi.mock('../../util/translation', () => ({
  t: vi.fn((value: string) => value),
  tr: vi.fn((value: string) => value),
  getGlobalLanguage: vi.fn(() => 'en'),
}));
vi.mock('../../data/characters/characters', () => ({ characterMap: {} }));
vi.mock('../../util/getFullItem', () => ({ getFullItem: vi.fn() }));
vi.mock('../../screens/expedition/expeditionUtils', () => ({ getItemPointValue: vi.fn() }));

const quest: Quest = {
  name: 'Test expedition objectives',
  category: 'side',
  description: '',
  rewards: [],
  steps: [
    { kind: 'event', hint: '', event: { location: '', steps: [] } },
    {
      kind: 'expedition',
      hint: '',
      amount: 2,
      expedition: 'Test World',
      requiredCompanions: ['Scout', 'Healer'],
    },
    { kind: 'expedition', hint: '', amount: 1 },
    { kind: 'condition', hint: '', completionCondition: 'finished' },
  ],
};
const progress = (): QuestProgressState => ({
  name: quest.name,
  seenUpTo: 0,
  completed: [0],
  killTally: {},
  raidsComplete: 0,
});
const run = (names = ['Scout', 'Healer'], name = 'Test World', failedExpedition = false) => ({
  name,
  failedExpedition,
  team: names.map(
    (name) =>
      ({
        name,
        displayName: name,
        role: { role: 'healer', rarity: 'resplendent' },
      }) satisfies Parameters<typeof recordQuestExpeditionCompletion>[1]['team'][number],
  ),
});

beforeEach(() => {
  questMap[quest.name] = quest;
});
afterEach(() => {
  delete questMap[quest.name];
});

describe('first-class expedition objectives', () => {
  it('tracks each step independently and displays journal progress', () => {
    const state = { quests: [progress()] };
    recordQuestExpeditionCompletion(state, run(), {});
    expect(getQuestCurrentStepIndex(state.quests[0], {})).toBe(1);
    expect(getQuestPrimaryStepProgress(state.quests[0], {})).toEqual({ current: 1, total: 2 });
    recordQuestExpeditionCompletion(state, run(), {});
    expect(getQuestCurrentStepIndex(state.quests[0], {})).toBe(2);
    expect(state.quests[0].expeditionsComplete).toEqual({ 1: 2 });
    recordQuestExpeditionCompletion(state, run([], 'Another World'), {});
    expect(getQuestCurrentStepIndex(state.quests[0], {})).toBe(3);
    expect(state.quests[0].expeditionsComplete).toEqual({ 1: 2, 2: 1 });
  });

  it('rejects failure, the wrong expedition, and missing required companions', () => {
    for (const expedition of [
      run(undefined, undefined, true),
      run(['Scout']),
      run(undefined, 'Wrong World'),
    ]) {
      const state = { quests: [progress()] };
      recordQuestExpeditionCompletion(state, expedition, {});
      expect(state.quests[0].expeditionsComplete).toBeUndefined();
    }
  });

  it('does not bank runs before the objective is active or for failed quests', () => {
    const state = { quests: [{ ...progress(), completed: [] }] };
    recordQuestExpeditionCompletion(state, run(), {});
    expect(state.quests[0].expeditionsComplete).toBeUndefined();
    questMap[quest.name] = { ...quest, failureCondition: 'abandoned' };
    const failed = { quests: [progress()] };
    recordQuestExpeditionCompletion(failed, run(), { abandoned: 1 });
    expect(failed.quests[0].expeditionsComplete).toBeUndefined();
  });

  it('retains progress across saves and defaults older saves to zero', () => {
    const old = progress();
    expect(getQuestPrimaryStepProgress(old, {})).toEqual({ current: 0, total: 2 });
    const state = { quests: [old] };
    recordQuestExpeditionCompletion(state, run(), {});
    const reloaded = structuredClone(state);
    recordQuestExpeditionCompletion(reloaded, run(), {});
    expect(getQuestCurrentStepIndex(reloaded.quests[0], {})).toBe(2);
  });

  it('records success once through the expedition end handler', () => {
    const state: Parameters<typeof handleEndExpedition>[0] = {
      quests: { quests: [progress()] },
      characters: { characterData: {}, characterNotifications: [], globalEncounterCooldown: 0 },
      gameEvent: { eventStepStack: [[]], indexStack: [0] },
      expedition: {
        ...run(),
        startDate: undefined,
        foundItems: [],
        extractedItems: [],
        finishExpedition: false,
        playerShare: 1,
        current: { name: 'Exit', key: '1,1' },
        explored: [],
        instability: 0,
        pointPool: 0,
      },
    };
    handleEndExpedition(state, { kind: 'endExpedition', failed: false }, {});
    handleEndExpedition(state, { kind: 'endExpedition', failed: false }, {});
    expect(state.quests.quests[0].expeditionsComplete).toEqual({ 1: 1 });
  });
});
