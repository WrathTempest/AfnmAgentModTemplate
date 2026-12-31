/**
 * Tests for guildCraftQuestHelpers.ts:
 *   createCraftSupplyQuest, createFlameBrewerQuest,
 *   createRefineSoulQuest, createRefineNaturalTreasureQuest,
 *   createBreakthroughCraftQuest.
 *
 * 🤖 Test Improver — automated AI assistant.
 */

import { describe, it, expect } from 'vitest';
import {
  createCraftSupplyQuest,
  createFlameBrewerQuest,
  createRefineSoulQuest,
  createRefineNaturalTreasureQuest,
  createBreakthroughCraftQuest,
} from './guildCraftQuestHelpers';
import { randomiseReward } from './missionHallHelpers';
import type { RecipeItem } from '../types/item';
import type { TokenItem } from '../types/item';
import type { EventStep } from '../types/event';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const makeRecipe = (overrides: Partial<RecipeItem> = {}): RecipeItem =>
  ({
    kind: 'recipe',
    name: 'TestRecipe',
    description: 'A test recipe.',
    icon: 'test',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
    realmProgress: 'Early',
    difficulty: 'easy',
    baseItem: {
      kind: 'material',
      name: 'Base Item',
      description: '',
      icon: 'test',
      stacks: 1,
      rarity: 'mundane',
      realm: 'bodyForging',
    },
    perfectItem: {
      kind: 'material',
      name: 'Perfect Item',
      description: '',
      icon: 'test',
      stacks: 1,
      rarity: 'mundane',
      realm: 'bodyForging',
    },
    ingredients: [],
    ...overrides,
  }) as unknown as RecipeItem;

const makeToken = (name = 'Guild Token'): TokenItem =>
  ({
    kind: 'token',
    name,
    description: 'A guild token.',
    icon: 'token',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  }) as unknown as TokenItem;

const noSteps: EventStep[] = [];

// ---------------------------------------------------------------------------
// createCraftSupplyQuest
// ---------------------------------------------------------------------------

describe('createCraftSupplyQuest', () => {
  const recipe = makeRecipe({ name: 'Iron Salve' });
  const token = makeToken('Supply Token');
  const LOCATION = 'Ironvale Outpost';
  const GUILD = 'Ironvale Guild';
  const SPIRIT_STONES = 300;
  const FAVOUR = 50;
  const APPROVAL = 10;
  const TOKEN_COUNT = 2;

  const quest = createCraftSupplyQuest(
    recipe,
    LOCATION,
    'Supply Iron Salve',
    'The outpost needs iron salve.',
    noSteps,
    noSteps,
    noSteps,
    noSteps,
    SPIRIT_STONES,
    FAVOUR,
    APPROVAL,
    GUILD,
    token,
    TOKEN_COUNT,
    noSteps,
  );

  it('is a guild quest', () => {
    expect(quest.category).toBe('guild');
  });

  it('assigns the correct guild', () => {
    expect(quest.guild).toBe(GUILD);
  });

  it('has exactly one event step', () => {
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('event contains a crafting step for the correct recipe', () => {
    const step = quest.steps[0];
    if (step.kind !== 'event') throw new Error('expected event step');
    const craftStep = step.event.steps[step.event.steps.length - 1];
    expect(craftStep.kind).toBe('crafting');
    if (craftStep.kind !== 'crafting') throw new Error('expected crafting step');
    expect(craftStep.recipe).toBe(recipe.name);
  });

  it('crafting step has the correct craftSkill thresholds', () => {
    const step = quest.steps[0];
    if (step.kind !== 'event') throw new Error('expected event step');
    const craftStep = step.event.steps[step.event.steps.length - 1];
    if (craftStep.kind !== 'crafting') throw new Error('expected crafting step');
    expect(craftStep.basicCraftSkill).toBe(1);
    expect(craftStep.perfectCraftSkill).toBe(2);
    expect(craftStep.sublimeCraftSkill).toBe(4);
  });

  it('rewards include money and favour and approval', () => {
    const moneyReward = quest.rewards.find((r) => r.kind === 'money');
    const favourReward = quest.rewards.find((r) => r.kind === 'favour');
    const approvalReward = quest.rewards.find((r) => r.kind === 'approval');
    expect(moneyReward).toBeDefined();
    expect(favourReward).toBeDefined();
    expect(approvalReward).toBeDefined();
  });

  it('reward amounts match randomiseReward seeded values', () => {
    const expectedMoney = randomiseReward(SPIRIT_STONES, recipe.name);
    const expectedFavour = randomiseReward(FAVOUR, LOCATION);
    const moneyReward = quest.rewards.find((r) => r.kind === 'money');
    const favourReward = quest.rewards.find((r) => r.kind === 'favour');
    expect((moneyReward as { kind: 'money'; amount: number }).amount).toBe(expectedMoney);
    expect((favourReward as { kind: 'favour'; amount: number }).amount).toBe(expectedFavour);
  });

  it('basic outcome includes money and favour rewards but no token', () => {
    const step = quest.steps[0];
    if (step.kind !== 'event') throw new Error();
    const craftStep = step.event.steps[step.event.steps.length - 1];
    if (craftStep.kind !== 'crafting') throw new Error();
    const basic = craftStep.basic!;
    expect(basic.some((s) => s.kind === 'money')).toBe(true);
    expect(basic.some((s) => s.kind === 'favour')).toBe(true);
    expect(basic.some((s) => s.kind === 'addItem')).toBe(false);
  });

  it('perfect outcome includes money, favour, approval, and token', () => {
    const step = quest.steps[0];
    if (step.kind !== 'event') throw new Error();
    const craftStep = step.event.steps[step.event.steps.length - 1];
    if (craftStep.kind !== 'crafting') throw new Error();
    const perfect = craftStep.perfect!;
    expect(perfect.some((s) => s.kind === 'money')).toBe(true);
    expect(perfect.some((s) => s.kind === 'favour')).toBe(true);
    expect(perfect.some((s) => s.kind === 'addGuildApproval')).toBe(true);
    const tokenStep = perfect.find((s) => s.kind === 'addItem') as
      | { kind: 'addItem'; amount: string }
      | undefined;
    expect(tokenStep).toBeDefined();
    expect(tokenStep!.amount).toBe(String(TOKEN_COUNT));
  });

  it('sublime outcome gives double approval and double tokens versus perfect', () => {
    const step = quest.steps[0];
    if (step.kind !== 'event') throw new Error();
    const craftStep = step.event.steps[step.event.steps.length - 1];
    if (craftStep.kind !== 'crafting') throw new Error();
    const sublime = craftStep.sublime!;
    const perfect = craftStep.perfect!;

    const sublimeApproval = sublime.find((s) => s.kind === 'addGuildApproval') as
      | { amount: string }
      | undefined;
    const perfectApproval = perfect.find((s) => s.kind === 'addGuildApproval') as
      | { amount: string }
      | undefined;
    expect(Number(sublimeApproval!.amount)).toBe(APPROVAL * 2);
    expect(Number(perfectApproval!.amount)).toBe(APPROVAL);

    const sublimeToken = sublime.find((s) => s.kind === 'addItem') as
      | { amount: string }
      | undefined;
    expect(Number(sublimeToken!.amount)).toBe(TOKEN_COUNT * 2);
  });

  it('perfect money is floor(money * 1.1)', () => {
    const expectedMoney = randomiseReward(SPIRIT_STONES, recipe.name);
    const step = quest.steps[0];
    if (step.kind !== 'event') throw new Error();
    const craftStep = step.event.steps[step.event.steps.length - 1];
    if (craftStep.kind !== 'crafting') throw new Error();
    const perfectMoney = craftStep.perfect!.find((s) => s.kind === 'money') as { amount: string };
    expect(Number(perfectMoney.amount)).toBe(Math.floor(expectedMoney * 1.1));
  });

  it('sublime money is floor(money * 1.3)', () => {
    const expectedMoney = randomiseReward(SPIRIT_STONES, recipe.name);
    const step = quest.steps[0];
    if (step.kind !== 'event') throw new Error();
    const craftStep = step.event.steps[step.event.steps.length - 1];
    if (craftStep.kind !== 'crafting') throw new Error();
    const sublimeMoney = craftStep.sublime!.find((s) => s.kind === 'money') as { amount: string };
    expect(Number(sublimeMoney.amount)).toBe(Math.floor(expectedMoney * 1.3));
  });

  it('failed outcome contains no money or token steps', () => {
    const step = quest.steps[0];
    if (step.kind !== 'event') throw new Error();
    const craftStep = step.event.steps[step.event.steps.length - 1];
    if (craftStep.kind !== 'crafting') throw new Error();
    const failed = craftStep.failed!;
    expect(failed.some((s) => s.kind === 'money')).toBe(false);
    expect(failed.some((s) => s.kind === 'addItem')).toBe(false);
  });

  it('event is set to the correct location', () => {
    const step = quest.steps[0];
    if (step.kind !== 'event') throw new Error();
    expect(step.event.location).toBe(LOCATION);
  });

  it('introSteps are prepended to the event steps', () => {
    const introStep: EventStep = { kind: 'text', text: 'You arrive at the outpost.' };
    const questWithIntro = createCraftSupplyQuest(
      recipe,
      LOCATION,
      'Supply Iron Salve',
      'Desc',
      [introStep],
      noSteps,
      noSteps,
      noSteps,
      SPIRIT_STONES,
      FAVOUR,
      APPROVAL,
      GUILD,
      token,
      TOKEN_COUNT,
      noSteps,
    );
    const step = questWithIntro.steps[0];
    if (step.kind !== 'event') throw new Error();
    expect(step.event.steps[0]).toEqual(introStep);
  });
});

// ---------------------------------------------------------------------------
// createFlameBrewerQuest
// ---------------------------------------------------------------------------

describe('createFlameBrewerQuest', () => {
  const recipe = makeRecipe({ name: 'Cleansing Brew' });
  const token = makeToken('Flame Token');
  const LOCATION = 'Flame Hall';
  const GUILD = 'Celadon Flame Brewers';
  const SPIRIT_STONES = 400;
  const APPROVAL = 15;
  const TOKEN_COUNT = 1;

  const quest = createFlameBrewerQuest(
    recipe,
    LOCATION,
    'Brew Cleansing Draught',
    'The Flame Brewers need a cleansing brew.',
    noSteps,
    noSteps,
    noSteps,
    noSteps,
    noSteps,
    SPIRIT_STONES,
    APPROVAL,
    GUILD,
    token,
    TOKEN_COUNT,
  );

  it('is a guild quest', () => {
    expect(quest.category).toBe('guild');
  });

  it('assigns the correct guild', () => {
    expect(quest.guild).toBe(GUILD);
  });

  it('has exactly one event step', () => {
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('rewards include money and approval but NOT favour', () => {
    expect(quest.rewards.some((r) => r.kind === 'money')).toBe(true);
    expect(quest.rewards.some((r) => r.kind === 'approval')).toBe(true);
    expect(quest.rewards.some((r) => r.kind === 'favour')).toBe(false);
  });

  it('money reward matches randomiseReward seeded by recipe name', () => {
    const expected = randomiseReward(SPIRIT_STONES, recipe.name);
    const moneyReward = quest.rewards.find((r) => r.kind === 'money');
    expect((moneyReward as { amount: number }).amount).toBe(expected);
  });

  it('approval reward matches APPROVAL param', () => {
    const approvalReward = quest.rewards.find((r) => r.kind === 'approval');
    expect((approvalReward as { amount: number }).amount).toBe(APPROVAL);
  });

  it('crafting step has the correct craftSkill thresholds', () => {
    const step = quest.steps[0];
    if (step.kind !== 'event') throw new Error();
    const craftStep = step.event.steps[step.event.steps.length - 1];
    if (craftStep.kind !== 'crafting') throw new Error();
    expect(craftStep.basicCraftSkill).toBe(1);
    expect(craftStep.perfectCraftSkill).toBe(2);
    expect(craftStep.sublimeCraftSkill).toBe(4);
  });

  it('basic outcome includes reduced money (0.8x) but no token', () => {
    const expectedMoney = randomiseReward(SPIRIT_STONES, recipe.name);
    const step = quest.steps[0];
    if (step.kind !== 'event') throw new Error();
    const craftStep = step.event.steps[step.event.steps.length - 1];
    if (craftStep.kind !== 'crafting') throw new Error();
    const basicMoney = craftStep.basic!.find((s) => s.kind === 'money') as { amount: string };
    expect(Number(basicMoney.amount)).toBe(Math.floor(expectedMoney * 0.8));
    expect(craftStep.basic!.some((s) => s.kind === 'addItem')).toBe(false);
  });

  it('perfect outcome includes money, approval, and token', () => {
    const step = quest.steps[0];
    if (step.kind !== 'event') throw new Error();
    const craftStep = step.event.steps[step.event.steps.length - 1];
    if (craftStep.kind !== 'crafting') throw new Error();
    const perfect = craftStep.perfect!;
    expect(perfect.some((s) => s.kind === 'money')).toBe(true);
    expect(perfect.some((s) => s.kind === 'addGuildApproval')).toBe(true);
    const tokenStep = perfect.find((s) => s.kind === 'addItem') as
      | { kind: 'addItem'; amount: string }
      | undefined;
    expect(tokenStep).toBeDefined();
    expect(tokenStep!.amount).toBe(String(TOKEN_COUNT));
  });

  it('sublime money is 1.2x base money', () => {
    const expectedMoney = randomiseReward(SPIRIT_STONES, recipe.name);
    const step = quest.steps[0];
    if (step.kind !== 'event') throw new Error();
    const craftStep = step.event.steps[step.event.steps.length - 1];
    if (craftStep.kind !== 'crafting') throw new Error();
    const sublimeMoney = craftStep.sublime!.find((s) => s.kind === 'money') as { amount: string };
    expect(Number(sublimeMoney.amount)).toBe(Math.floor(expectedMoney * 1.2));
  });
});

// ---------------------------------------------------------------------------
// createRefineSoulQuest
// ---------------------------------------------------------------------------

describe('createRefineSoulQuest', () => {
  const recipe = makeRecipe({ name: 'Soul Refinement Pill', realm: 'coreFormation' });
  const token = makeToken('Soul Token');

  const quest = createRefineSoulQuest(
    recipe,
    'Ancient Battlefield',
    500,
    20,
    'Celadon Flame Brewers',
    token,
    1,
  );

  it('is a guild quest', () => {
    expect(quest.category).toBe('guild');
  });

  it('contains "Remnants" in the quest name (title derived from recipe realm)', () => {
    expect(quest.name).toContain('Remnants');
  });

  it('has a displayName with location substituted', () => {
    expect(quest.displayName).toBeDefined();
  });

  it('displayName contains the location', () => {
    // displayName is a Translatable — may be a string or object
    const dn = quest.displayName;
    if (typeof dn === 'string') {
      expect(dn).toContain('Ancient Battlefield');
    } else {
      // Translatable object — stringify and check
      expect(JSON.stringify(dn)).toContain('Ancient Battlefield');
    }
  });

  it('realm tier "IV" appears in the static quest name (coreFormation=IV)', () => {
    expect(quest.name).toContain('IV');
  });

  it('has exactly one event step', () => {
    expect(quest.steps).toHaveLength(1);
  });

  it('event contains a crafting step', () => {
    const step = quest.steps[0];
    if (step.kind !== 'event') throw new Error();
    const last = step.event.steps[step.event.steps.length - 1];
    expect(last.kind).toBe('crafting');
  });
});

// ---------------------------------------------------------------------------
// createRefineNaturalTreasureQuest
// ---------------------------------------------------------------------------

describe('createRefineNaturalTreasureQuest', () => {
  const recipe = makeRecipe({ name: 'Nature Elixir', realm: 'meridianOpening' });
  const token = makeToken('Nature Token');

  const quest = createRefineNaturalTreasureQuest(
    recipe,
    'Sacred Forest',
    300,
    12,
    'Celadon Flame Brewers',
    token,
    2,
  );

  it('is a guild quest', () => {
    expect(quest.category).toBe('guild');
  });

  it('contains "Energies" in the quest name', () => {
    expect(quest.name).toContain('Energies');
  });

  it('realm tier "II" appears in the quest name (meridianOpening=II)', () => {
    expect(quest.name).toContain('II');
  });

  it('has a displayName with location substituted', () => {
    expect(quest.displayName).toBeDefined();
  });

  it('displayName contains the location', () => {
    const dn = quest.displayName;
    if (typeof dn === 'string') {
      expect(dn).toContain('Sacred Forest');
    } else {
      expect(JSON.stringify(dn)).toContain('Sacred Forest');
    }
  });
});

// ---------------------------------------------------------------------------
// createBreakthroughCraftQuest
// ---------------------------------------------------------------------------

describe('createBreakthroughCraftQuest', () => {
  const recipe = makeRecipe({ name: 'Ascending Pill', realm: 'qiCondensation' });
  const recipeWithDisplayName = makeRecipe({
    name: 'Ascending Pill',
    realm: 'qiCondensation',
    displayName: 'Grand Ascending Pill',
  });
  const token = makeToken('Craft Token');

  const questBasic = createBreakthroughCraftQuest(
    recipe,
    'Upper Quarter',
    600,
    25,
    'Celadon Flame Brewers',
    token,
    3,
  );

  const questWithDisplayName = createBreakthroughCraftQuest(
    recipeWithDisplayName,
    'Upper Quarter',
    600,
    25,
    'Celadon Flame Brewers',
    token,
    3,
  );

  it('is a guild quest', () => {
    expect(questBasic.category).toBe('guild');
  });

  it('quest name uses recipe.name when displayName is absent', () => {
    expect(questBasic.name).toContain('Ascending Pill');
  });

  it('quest name always uses recipe.name (displayName does not affect name field)', () => {
    // createBreakthroughCraftQuest uses `Commission: Craft ${recipe.name}` for the static name
    expect(questWithDisplayName.name).toContain('Ascending Pill');
  });

  it('displayName uses recipe.displayName over recipe.name when present', () => {
    const dn = questWithDisplayName.displayName;
    if (typeof dn === 'string') {
      expect(dn).toContain('Grand Ascending Pill');
    } else {
      expect(JSON.stringify(dn)).toContain('Grand Ascending Pill');
    }
  });

  it('has exactly one event step', () => {
    expect(questBasic.steps).toHaveLength(1);
  });

  it('event contains a crafting step', () => {
    const step = questBasic.steps[0];
    if (step.kind !== 'event') throw new Error();
    const last = step.event.steps[step.event.steps.length - 1];
    expect(last.kind).toBe('crafting');
  });
});
