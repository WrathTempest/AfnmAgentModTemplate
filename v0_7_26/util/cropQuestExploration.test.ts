/**
 * Tests for utility functions:
 *   createQuestionAnswerList, getCropByRef/createCropRef,
 *   getQuestDisplayName, getExplorationBonus/getExplorationAmount, getLifeSpan
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { PlayerEntity } from '../types/entity';
import type { MountItem, MountEnchantment } from '../types/item';
import type { QuestionAnswer } from '../types/QuestionAnswer';
import type { EventStep } from '../types/event';
import type { Destiny } from '../types/destiny';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock('../data/crops/crops', () => ({
  crops: {
    mundane: [],
    bodyForging: [
      { item: 'Iron Root', yield: 1, growthDays: 5, change: 'bodyForging' },
      { item: 'Blood Grass', yield: 2, growthDays: 3, change: 'bodyForging' },
    ],
    meridianOpening: [{ item: 'Jade Vine', yield: 3, growthDays: 7, change: 'meridianOpening' }],
    qiCondensation: [],
    coreFormation: [],
    pillarCreation: [],
    lifeFlourishing: [],
    worldShaping: [],
    innerGenesis: [],
    soulAscension: [],
  },
}));

vi.mock('../data/quests/quests', () => ({
  questMap: {
    hidden_quest: { name: 'hidden_quest', displayName: 'The Hidden Path' },
    no_display: { name: 'no_display' },
  },
}));

vi.mock('./getFullItem', () => ({ getFullItem: vi.fn() }));
vi.mock('./getDestinies', () => ({ getDestinies: vi.fn() }));

import { getFullItem } from './getFullItem';
import { getDestinies } from './getDestinies';

const mockGetFullItem = vi.mocked(getFullItem);
const mockGetDestinies = vi.mocked(getDestinies);

// Imports must come after mocks
import { createQuestionAnswerList } from './createQuestionAnswerList';
import { getCropByRef, createCropRef } from './getCropByRef';
import { getQuestDisplayName } from './getQuestDisplayName';
import { getExplorationBonus, getExplorationAmount } from './getExplorationBonus';
import { getLifeSpan } from './getLifespan';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const makePlayer = (overrides: Partial<PlayerEntity> = {}): PlayerEntity =>
  ({
    socialStats: {
      age: 0,
      lifespan: 100,
      charisma: 0,
      battlesense: 0,
      craftskill: 0,
      artefactslots: 0,
      talismanslots: 0,
      condenseEfficiency: 0,
      pillsPerRound: 0,
      pillReplication: 0,
    },
    destiny: [],
    mount: undefined,
    ...overrides,
  }) as unknown as PlayerEntity;

// ---------------------------------------------------------------------------
// createQuestionAnswerList
// ---------------------------------------------------------------------------

describe('createQuestionAnswerList', () => {
  const answerA: EventStep[] = [{ kind: 'text', text: 'Answer A' }];
  const answerB: EventStep[] = [{ kind: 'text', text: 'Answer B' }];
  const exitAnswer: EventStep[] = [{ kind: 'text', text: 'Goodbye' }];

  const questions: QuestionAnswer[] = [
    { question: 'Question A?', answer: answerA },
    { question: 'Question B?', answer: answerB },
  ];
  const exit: QuestionAnswer = { question: 'Farewell', answer: exitAnswer };

  it('starts with a label step using the provided key', () => {
    const steps = createQuestionAnswerList('myKey', questions, exit);
    expect(steps[0]).toEqual({ kind: 'label', label: 'myKey' });
  });

  it('second step is a choice step', () => {
    const steps = createQuestionAnswerList('myKey', questions, exit);
    expect(steps[1].kind).toBe('choice');
  });

  it('has one choice per question plus the exit choice', () => {
    const steps = createQuestionAnswerList('myKey', questions, exit);
    const choiceStep = steps[1] as { kind: 'choice'; choices: unknown[] };
    expect(choiceStep.choices).toHaveLength(3); // 2 questions + exit
  });

  it('each question choice has correct showCondition', () => {
    const steps = createQuestionAnswerList('myKey', questions, exit);
    const choiceStep = steps[1] as {
      kind: 'choice';
      choices: { showCondition?: string; text: string }[];
    };
    expect(choiceStep.choices[0].showCondition).toBe('myKeychoice0 == 0');
    expect(choiceStep.choices[1].showCondition).toBe('myKeychoice1 == 0');
  });

  it('question choice children set the flag and then go back to label', () => {
    const steps = createQuestionAnswerList('myKey', questions, exit);
    const choiceStep = steps[1] as { kind: 'choice'; choices: { children: EventStep[] }[] };
    const firstChildren = choiceStep.choices[0].children;

    expect(firstChildren[0]).toEqual({
      kind: 'flag',
      flag: 'myKeychoice0',
      value: '1',
      global: false,
    });
    expect(firstChildren[firstChildren.length - 1]).toEqual({
      kind: 'gotoLabel',
      label: 'myKey',
    });
  });

  it('answer steps are inserted between flag and gotoLabel', () => {
    const steps = createQuestionAnswerList('myKey', questions, exit);
    const choiceStep = steps[1] as { kind: 'choice'; choices: { children: EventStep[] }[] };
    const children = choiceStep.choices[0].children;
    expect(children[1]).toEqual(answerA[0]);
  });

  it('exit choice uses exit.question as text', () => {
    const steps = createQuestionAnswerList('myKey', questions, exit);
    const choiceStep = steps[1] as { kind: 'choice'; choices: { text: string }[] };
    expect(choiceStep.choices[2].text).toBe('Farewell');
  });

  it('exit choice has no showCondition by default', () => {
    const steps = createQuestionAnswerList('myKey', questions, exit);
    const choiceStep = steps[1] as { kind: 'choice'; choices: { showCondition?: string }[] };
    expect(choiceStep.choices[2].showCondition).toBeUndefined();
  });

  it('exit choice showCondition is set when showExitOnAllComplete=true', () => {
    // Implementation uses .join(' == 1 && '), so last flag lacks its own '== 1' suffix.
    // The result for 2 questions is "myKeychoice0 == 1 && myKeychoice1".
    const steps = createQuestionAnswerList('myKey', questions, exit, true);
    const choiceStep = steps[1] as { kind: 'choice'; choices: { showCondition?: string }[] };
    expect(choiceStep.choices[2].showCondition).toBe('myKeychoice0 == 1 && myKeychoice1');
  });

  it('works with a single question', () => {
    // Single-question join produces just the flag name with no '== 1'.
    const steps = createQuestionAnswerList('solo', [questions[0]], exit, true);
    const choiceStep = steps[1] as { kind: 'choice'; choices: { showCondition?: string }[] };
    expect(choiceStep.choices).toHaveLength(2);
    expect(choiceStep.choices[1].showCondition).toBe('solochoice0');
  });

  it('returns exactly two steps (label + choice)', () => {
    const steps = createQuestionAnswerList('k', questions, exit);
    expect(steps).toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------
// getCropByRef / createCropRef
// ---------------------------------------------------------------------------

describe('getCropByRef', () => {
  it('returns undefined for falsy cropRef', () => {
    // @ts-expect-error testing null/undefined guard
    expect(getCropByRef(null)).toBeUndefined();
  });

  it('returns undefined for a realm with no crops', () => {
    expect(getCropByRef({ itemName: 'Iron Root', realm: 'mundane' })).toBeUndefined();
  });

  it('returns undefined for a realm not in the crops map', () => {
    // @ts-expect-error testing unknown realm
    expect(getCropByRef({ itemName: 'Iron Root', realm: 'unknownRealm' })).toBeUndefined();
  });

  it('returns the matching crop by item name', () => {
    const crop = getCropByRef({ itemName: 'Iron Root', realm: 'bodyForging' });
    expect(crop).toBeDefined();
    expect(crop!.item).toBe('Iron Root');
    expect(crop!.yield).toBe(1);
  });

  it('returns the correct crop when multiple crops share a realm', () => {
    const crop = getCropByRef({ itemName: 'Blood Grass', realm: 'bodyForging' });
    expect(crop).toBeDefined();
    expect(crop!.item).toBe('Blood Grass');
  });

  it('returns undefined when item name is not in the realm', () => {
    const crop = getCropByRef({ itemName: 'Not A Crop', realm: 'bodyForging' });
    expect(crop).toBeUndefined();
  });

  it('looks up crops in another realm correctly', () => {
    const crop = getCropByRef({ itemName: 'Jade Vine', realm: 'meridianOpening' });
    expect(crop).toBeDefined();
    expect(crop!.growthDays).toBe(7);
  });
});

describe('createCropRef', () => {
  it('creates a CropReference with itemName and realm', () => {
    const crop = { item: 'Iron Root', yield: 1, growthDays: 5, change: 'bodyForging' };
    const ref = createCropRef(crop, 'bodyForging');
    expect(ref).toEqual({ itemName: 'Iron Root', realm: 'bodyForging' });
  });

  it('round-trips through getCropByRef', () => {
    const crop = { item: 'Blood Grass', yield: 2, growthDays: 3, change: 'bodyForging' };
    const ref = createCropRef(crop, 'bodyForging');
    const found = getCropByRef(ref);
    expect(found!.item).toBe('Blood Grass');
  });
});

// ---------------------------------------------------------------------------
// getQuestDisplayName
// ---------------------------------------------------------------------------

describe('getQuestDisplayName', () => {
  it('returns displayName when quest has one', () => {
    expect(getQuestDisplayName('hidden_quest')).toBe('The Hidden Path');
  });

  it('falls back to the quest name when displayName is absent', () => {
    expect(getQuestDisplayName('no_display')).toBe('no_display');
  });

  it('falls back to the input string for an unknown quest', () => {
    expect(getQuestDisplayName('completely_unknown_quest')).toBe('completely_unknown_quest');
  });

  it('accepts a QuestProgressState object and uses its name field', () => {
    const questState = { name: 'hidden_quest' } as { name: string };
    // @ts-expect-error QuestProgressState has more fields — minimal stub is enough
    expect(getQuestDisplayName(questState)).toBe('The Hidden Path');
  });
});

// ---------------------------------------------------------------------------
// getExplorationBonus / getExplorationAmount
// ---------------------------------------------------------------------------

describe('getExplorationBonus', () => {
  beforeEach(() => {
    mockGetFullItem.mockReset();
  });

  it('returns 0 when player has no mount', () => {
    const player = makePlayer({ mount: undefined });
    expect(getExplorationBonus(player)).toBe(0);
  });

  it('returns 0 when mount has no explorationBonus and no enchantment', () => {
    const mount: Partial<MountItem> = { kind: 'mount', speed: 100 };
    mockGetFullItem.mockReturnValue(mount as MountItem);
    const player = makePlayer({ mount: { name: 'basic mount' } as PlayerEntity['mount'] });
    expect(getExplorationBonus(player)).toBe(0);
  });

  it('returns mount explorationBonus', () => {
    const mount: Partial<MountItem> = { kind: 'mount', speed: 100, explorationBonus: 2 };
    mockGetFullItem.mockReturnValue(mount as MountItem);
    const player = makePlayer({ mount: { name: 'fast mount' } as PlayerEntity['mount'] });
    expect(getExplorationBonus(player)).toBe(2);
  });

  it('adds enchantment explorationBonus to mount bonus', () => {
    const mount: Partial<MountItem> = {
      kind: 'mount',
      speed: 100,
      explorationBonus: 1,
      enchantment: { explorationBonus: 3 } as MountEnchantment,
    };
    mockGetFullItem.mockReturnValue(mount as MountItem);
    const player = makePlayer({ mount: { name: 'enchanted mount' } as PlayerEntity['mount'] });
    expect(getExplorationBonus(player)).toBe(4);
  });

  it('reads only enchantment bonus when mount has no direct bonus', () => {
    const mount: Partial<MountItem> = {
      kind: 'mount',
      speed: 100,
      enchantment: { explorationBonus: 2 } as MountEnchantment,
    };
    mockGetFullItem.mockReturnValue(mount as MountItem);
    const player = makePlayer({ mount: { name: 'ench-only' } as PlayerEntity['mount'] });
    expect(getExplorationBonus(player)).toBe(2);
  });

  it('returns 0 when getFullItem returns non-mount item', () => {
    mockGetFullItem.mockReturnValue({ kind: 'clothing' } as unknown as MountItem);
    const player = makePlayer({ mount: { name: 'wrong' } as PlayerEntity['mount'] });
    expect(getExplorationBonus(player)).toBe(0);
  });
});

describe('getExplorationAmount', () => {
  beforeEach(() => {
    mockGetFullItem.mockReset();
  });

  it('returns 1 with no mount (base exploration amount)', () => {
    const player = makePlayer({ mount: undefined });
    expect(getExplorationAmount(player)).toBe(1);
  });

  it('returns 1 + explorationBonus', () => {
    const mount: Partial<MountItem> = { kind: 'mount', speed: 100, explorationBonus: 3 };
    mockGetFullItem.mockReturnValue(mount as MountItem);
    const player = makePlayer({ mount: { name: 'swift' } as PlayerEntity['mount'] });
    expect(getExplorationAmount(player)).toBe(4);
  });
});

// ---------------------------------------------------------------------------
// getLifeSpan
// ---------------------------------------------------------------------------

describe('getLifeSpan', () => {
  beforeEach(() => {
    mockGetDestinies.mockReset();
  });

  const baseSocialStats = {
    age: 0,
    lifespan: 100,
    charisma: 0,
    battlesense: 0,
    craftskill: 0,
    artefactslots: 0,
    talismanslots: 0,
    condenseEfficiency: 0,
    pillsPerRound: 0,
    pillReplication: 0,
  };

  it('returns base lifespan when no destinies', () => {
    mockGetDestinies.mockReturnValue([]);
    const player = makePlayer({ socialStats: { ...baseSocialStats, lifespan: 120 } });
    expect(getLifeSpan(player, {} as any)).toBe(120);
  });

  it('adds lifespan from a destiny', () => {
    const destiny: Partial<Destiny> = { name: 'longevity', description: '', lifespan: 30 };
    mockGetDestinies.mockReturnValue([destiny as Destiny]);
    const player = makePlayer();
    expect(getLifeSpan(player, {} as any)).toBe(130);
  });

  it('adds lifespan from multiple destinies', () => {
    const d1: Partial<Destiny> = { name: 'd1', description: '', lifespan: 20 };
    const d2: Partial<Destiny> = { name: 'd2', description: '', lifespan: 15 };
    mockGetDestinies.mockReturnValue([d1 as Destiny, d2 as Destiny]);
    const player = makePlayer();
    expect(getLifeSpan(player, {} as any)).toBe(135);
  });

  it('skips destinies without a lifespan property', () => {
    const destiny: Partial<Destiny> = { name: 'empty', description: '' };
    mockGetDestinies.mockReturnValue([destiny as Destiny]);
    const player = makePlayer();
    expect(getLifeSpan(player, {} as any)).toBe(100);
  });

  it('skips destinies with lifespan: 0', () => {
    const destiny: Partial<Destiny> = { name: 'zero', description: '', lifespan: 0 };
    mockGetDestinies.mockReturnValue([destiny as Destiny]);
    const player = makePlayer();
    // lifespan: 0 is falsy, so getLifeSpan skips it
    expect(getLifeSpan(player, {} as any)).toBe(100);
  });
});
