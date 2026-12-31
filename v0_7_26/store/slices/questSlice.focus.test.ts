import { afterEach, describe, expect, it, vi } from 'vitest';
import { questMap } from '../../data/quests/quests';
import type { Quest, QuestProgressState, QuestStep } from '../../types/quest';
import type { QuestState } from '../../types/reduxState';
import questReducer, {
  canAbandonQuest,
  getFocusedQuest,
  getQuestsInJournalOrder,
  isQuestTrackable,
  removeCompletedQuests,
  removeQuest,
  storeQuestsSeenTo,
  setFocusedQuest,
  updateQuests,
} from './questSlice';

vi.mock('./locationSlice', () => ({ updateBuildingState: vi.fn() }));
vi.mock('./guildSlice', () => ({ removeGuildAcceptedQuest: vi.fn() }));
vi.mock('./gameDataSlice', () => ({ setFlag: vi.fn() }));
vi.mock('../../util/getQuestRewards', () => ({ getQuestRewards: vi.fn() }));
vi.mock('../../data/quests/quests', () => ({ questMap: {} }));
vi.mock('../../data/guilds/guilds', () => ({
  guilds: [
    { name: 'Slayers' },
    { name: 'Alchemists', rankQuests: { 1: [{ quest: 'commission' }] } },
  ],
}));
vi.mock('../../data/locations/sect/missionHall', () => ({ missionHall: {} }));
vi.mock('../../util/getFlags', () => ({ getFlags: vi.fn() }));
vi.mock('../../util/globalModFlags', () => ({ getGlobalModFlags: vi.fn() }));
vi.mock('../../util/translation', () => ({
  t: (value: string) => value,
  tr: (value: string) => value,
}));

const calendar = { year: 1065, month: 12 };
const registerQuest = (
  name: string,
  category: Quest['category'] = 'side',
  steps: QuestStep[] = [
    { kind: 'condition', hint: 'Reach the objective', completionCondition: name },
  ],
  guild?: string,
): QuestProgressState => {
  questMap[name] = { name, category, steps, guild, description: '', rewards: [] };
  return { name, completed: [], seenUpTo: -1, killTally: {}, raidsComplete: 0 };
};

afterEach(() => {
  for (const name of Object.keys(questMap)) delete questMap[name];
});

it('allows active guild commissions after monthly reset but protects promotion quests', () => {
  const task = registerQuest('commission', 'guild', undefined, 'Alchemists');
  const promotion = registerQuest('promotion', 'guild', undefined, 'Alchemists');
  expect(canAbandonQuest(task, {})).toBe(true);
  expect(canAbandonQuest(promotion, {})).toBe(false);
});

describe('quest focus', () => {
  it('uses journal category and guild order, preserving acceptance order within each group', () => {
    const quests = [
      registerQuest('request', 'requestBoard'),
      registerQuest('alchemy', 'guild', undefined, 'Alchemists'),
      registerQuest('crafting', 'craftingMission'),
      registerQuest('side one'),
      registerQuest('main', 'main'),
      registerQuest('side two'),
      registerQuest('slaying', 'guild', undefined, 'Slayers'),
      registerQuest('mission', 'missionHall'),
      registerQuest('vault mission', 'vaultMission'),
    ];
    expect(getQuestsInJournalOrder(quests).map((quest) => quest.name)).toEqual([
      'main',
      'side one',
      'side two',
      'slaying',
      'alchemy',
      'mission',
      'crafting',
      'vault mission',
      'request',
    ]);
  });

  it('marks the supplied quest steps seen without changing other quests', () => {
    const main = registerQuest('main', 'main');
    const guildQuest = registerQuest('guild', 'guild');
    const side = registerQuest('side');
    const state = questReducer(
      { quests: [main, guildQuest, side] },
      storeQuestsSeenTo([{ name: 'guild', stepIndex: 2 }]),
    );

    expect(state.quests.map(({ name, seenUpTo }) => [name, seenUpTo])).toEqual([
      ['main', -1],
      ['guild', 2],
      ['side', -1],
    ]);
  });

  it('initializes legacy saves without focus and preserves a manually selected quest', () => {
    const quests = [registerQuest('side'), registerQuest('main', 'main')];
    expect(getFocusedQuest({ quests }, {}, calendar)).toBe('main');
    const state = questReducer({ quests }, setFocusedQuest('side'));
    expect(getFocusedQuest(state, {}, calendar)).toBe('side');
    expect(questReducer(state, setFocusedQuest('missing')).focusedQuest).toBe('side');
    const restored: QuestState = JSON.parse(JSON.stringify(state));
    expect(getFocusedQuest(restored, {}, calendar)).toBe('side');
  });

  it('keeps the same quest when its objective changes, then advances when it completes', () => {
    const quests = [
      registerQuest('first', 'side', [
        { kind: 'condition', hint: 'First objective', completionCondition: 'firstStep' },
        { kind: 'condition', hint: 'Second objective', completionCondition: 'secondStep' },
      ]),
      registerQuest('next'),
    ];
    const state = { quests, focusedQuest: 'first' };
    expect(getFocusedQuest(state, { firstStep: 1 }, calendar)).toBe('first');
    expect(getFocusedQuest(state, { firstStep: 1, secondStep: 1 }, calendar)).toBe('next');
  });

  it('skips unfinished content but retains ordinary unmet conditions and hand-in steps', () => {
    const blocked = registerQuest('blocked', 'side', [
      { kind: 'condition', hint: 'Future content', completionCondition: ' 0 ' },
    ]);
    const available = registerQuest('available');
    const handIn = registerQuest('hand in', 'missionHall', [
      { kind: 'missionHall', hint: 'Return' },
    ]);
    expect(
      getFocusedQuest({ quests: [blocked, available], focusedQuest: 'blocked' }, {}, calendar),
    ).toBe('available');
    expect(isQuestTrackable(available, {}, calendar)).toBe(true);
    expect(isQuestTrackable(handIn, {}, calendar)).toBe(true);
    expect(getFocusedQuest({ quests: [blocked] }, {}, calendar)).toBeUndefined();
  });

  it('advances down the journal when a quest is removed, wrapping after the last quest', () => {
    const quests = [
      registerQuest('last', 'requestBoard'),
      registerQuest('first', 'main'),
      registerQuest('middle'),
    ];
    const state = { quests, focusedQuest: 'middle' };
    const removed = questReducer(state, removeQuest('middle'));
    expect(removed.focusedQuest).toBe('last');
    const wrapped = questReducer(removed, removeQuest('last'));
    expect(wrapped.focusedQuest).toBe('first');
    expect(questReducer(wrapped, removeQuest('first')).focusedQuest).toBeUndefined();
  });

  it('retains focus when another quest is added or removed', () => {
    const first = registerQuest('first');
    const added = registerQuest('new main', 'main');
    const state = { quests: [first], focusedQuest: first.name };
    const updated = questReducer(state, updateQuests({ quests: [first, added] }));
    expect(updated.focusedQuest).toBe(first.name);
    expect(questReducer(updated, removeQuest(added.name)).focusedQuest).toBe(first.name);
  });

  it('preserves the next position when several completed quests are removed together', () => {
    const quests = ['before', 'focused', 'completed', 'after'].map((name) => registerQuest(name));
    const state = questReducer(
      { quests, focusedQuest: 'focused' },
      removeCompletedQuests({ focused: 1, completed: 1 }),
    );
    expect(state.focusedQuest).toBe('after');
  });

  it('skips failed, expired, missing, and completed quests', () => {
    const failed = registerQuest('failed');
    questMap.failed.failureCondition = 'failure';
    const expired = { ...registerQuest('expired'), deadlineMonth: 1065 * 12 + 11 };
    const completed = registerQuest('completed');
    const missing = { ...completed, name: 'missing' };
    const next = registerQuest('next');
    const state = { quests: [failed, expired, completed, missing, next], focusedQuest: 'failed' };
    expect(getFocusedQuest(state, { failure: 1, completed: 1 }, calendar)).toBe('next');
    const removed = questReducer(state, updateQuests({ quests: [failed, completed, next] }));
    expect(getFocusedQuest(removed, { failure: 1, completed: 1 }, calendar)).toBe('next');
  });
});
