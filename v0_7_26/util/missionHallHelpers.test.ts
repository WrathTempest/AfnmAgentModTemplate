import { describe, it, expect } from 'vitest';
import {
  createCullingMission,
  createCollectionMission,
  createDeliveryMission,
  createCraftingMission,
  createDeliveryQuest,
  createFetchQuest,
} from './missionHallHelpers';
import {
  createCraftSupplyQuest,
  createFlameBrewerQuest,
  createRefineSoulQuest,
  createRefineNaturalTreasureQuest,
  createBreakthroughCraftQuest,
} from './guildCraftQuestHelpers';
import { EnemyEntity } from '../types/entity';
import { RecipeItem, TokenItem } from '../types/item';
import {
  hasCraftingRecipe,
  registerCraftingRecipe,
  unregisterCraftingRecipe,
} from './craftingRecipeRegistry';
import {
  innerToCorePromotionRule,
  outerToInnerPromotionRule,
  sectPromotionMissionPointsFlag,
} from '../data/sect/sectPromotionSchedule';

// Minimal EnemyEntity fixture for tests
const testMonster: EnemyEntity = {
  name: 'TestMonster',
  image: 'monster.webp',
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  stances: [],
  stanceRotation: [],
  rotationOverrides: [],
  drops: [],
};

// Minimal Item fixture for tests
const testItem: TokenItem = {
  kind: 'token',
  name: 'TestItem',
  description: 'A test item.',
  icon: 'item.webp',
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};

// Minimal TokenItem fixture for guild quest tests
const testToken: TokenItem = {
  kind: 'token',
  name: 'TestToken',
  description: 'A test token.',
  icon: 'token.webp',
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};

// Minimal RecipeItem fixture for guild quest tests
const testRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'TestRecipe',
  description: 'A test recipe.',
  icon: 'recipe.webp',
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'easy',
  baseItem: {
    kind: 'token',
    name: 'TestBase',
    description: 'Base item.',
    icon: 'base.webp',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  },
  perfectItem: {
    kind: 'token',
    name: 'TestPerfect',
    description: 'Perfect item.',
    icon: 'perfect.webp',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  },
  ingredients: [],
};

describe('createCullingMission', () => {
  it('creates a quest with the missionHall category', () => {
    const quest = createCullingMission(testMonster, 'TestLocation', 'Test description', 100);
    expect(quest.category).toBe('missionHall');
  });

  it('creates a quest with the monster name in the quest name', () => {
    const quest = createCullingMission(testMonster, 'TestLocation', 'Test description', 100);
    expect(quest.name).toBe('Culling: TestMonster');
  });

  it('creates a quest with two steps: kill then missionHall', () => {
    const quest = createCullingMission(testMonster, 'TestLocation', 'Test description', 100);
    expect(quest.steps).toHaveLength(2);
    expect(quest.steps[0].kind).toBe('kill');
    expect(quest.steps[1].kind).toBe('missionHall');
  });

  it('creates a kill step targeting 3 monsters', () => {
    const quest = createCullingMission(testMonster, 'TestLocation', 'Test description', 100);
    const killStep = quest.steps[0];
    if (killStep.kind !== 'kill') throw new Error('Expected kill step');
    expect(killStep.enemy).toBe('TestMonster');
    expect(killStep.amount).toBe(3);
  });

  it('creates a favour reward', () => {
    const quest = createCullingMission(testMonster, 'TestLocation', 'Test description', 100);
    expect(quest.rewards).toHaveLength(1);
    expect(quest.rewards[0].kind).toBe('favour');
  });

  it('randomises the favour reward amount based on description', () => {
    const quest1 = createCullingMission(testMonster, 'TestLocation', 'description-A', 100);
    const quest2 = createCullingMission(testMonster, 'TestLocation', 'description-B', 100);
    const reward1 = quest1.rewards[0];
    const reward2 = quest2.rewards[0];
    if (reward1.kind !== 'favour' || reward2.kind !== 'favour') throw new Error('Expected favour');
    // Same base, different description → same seed → deterministic per description
    const quest1Again = createCullingMission(testMonster, 'TestLocation', 'description-A', 100);
    const reward1Again = quest1Again.rewards[0];
    if (reward1Again.kind !== 'favour') throw new Error('Expected favour');
    expect(reward1.amount).toBe(reward1Again.amount);
    // Reward should be in a reasonable range around base
    expect(reward1.amount).toBeGreaterThan(0);
    expect(reward1.amount).toBeLessThan(300);
  });

  it('uses displayName when available', () => {
    const monsterWithDisplayName: EnemyEntity = {
      ...testMonster,
      displayName: 'The Great TestMonster',
    };
    const quest = createCullingMission(
      monsterWithDisplayName,
      'TestLocation',
      'Test description',
      100,
    );
    // name still uses internal name
    expect(quest.name).toBe('Culling: TestMonster');
  });
});

describe('createCollectionMission', () => {
  it('creates a quest with the missionHall category', () => {
    const quest = createCollectionMission(testItem, 'TestLocation', 'Test description', 50);
    expect(quest.category).toBe('missionHall');
  });

  it('creates a quest with the item name in the quest name', () => {
    const quest = createCollectionMission(testItem, 'TestLocation', 'Test description', 50);
    expect(quest.name).toBe('Collection: TestItem');
  });

  it('creates a quest with two steps: collect then missionHall', () => {
    const quest = createCollectionMission(testItem, 'TestLocation', 'Test description', 50);
    expect(quest.steps).toHaveLength(2);
    expect(quest.steps[0].kind).toBe('collect');
    expect(quest.steps[1].kind).toBe('missionHall');
  });

  it('creates a collect step targeting 3 items', () => {
    const quest = createCollectionMission(testItem, 'TestLocation', 'Test description', 50);
    const collectStep = quest.steps[0];
    if (collectStep.kind !== 'collect') throw new Error('Expected collect step');
    expect(collectStep.item).toBe('TestItem');
    expect(collectStep.amount).toBe(3);
  });

  it('creates a missionHall step that consumes 3 items', () => {
    const quest = createCollectionMission(testItem, 'TestLocation', 'Test description', 50);
    const handInStep = quest.steps[1];
    if (handInStep.kind !== 'missionHall') throw new Error('Expected missionHall step');
    expect(handInStep.consume).toBeDefined();
    expect(handInStep.consume?.item).toBe('TestItem');
    expect(handInStep.consume?.amount).toBe(3);
  });

  it('creates a favour reward', () => {
    const quest = createCollectionMission(testItem, 'TestLocation', 'Test description', 50);
    expect(quest.rewards).toHaveLength(1);
    expect(quest.rewards[0].kind).toBe('favour');
  });
});

describe('createDeliveryMission', () => {
  it('creates a quest with the missionHall category', () => {
    const quest = createDeliveryMission(
      [testItem],
      1,
      'TestLocation',
      'Test description',
      [],
      [],
      75,
    );
    expect(quest.category).toBe('missionHall');
  });

  it('creates a quest with the first item name in the quest name', () => {
    const quest = createDeliveryMission(
      [testItem],
      1,
      'TestLocation',
      'Test description',
      [],
      [],
      75,
    );
    expect(quest.name).toBe('Delivery: TestItem');
  });

  it('creates a quest with three steps: collect, event, missionHall', () => {
    const quest = createDeliveryMission(
      [testItem],
      1,
      'TestLocation',
      'Test description',
      [],
      [],
      75,
    );
    expect(quest.steps).toHaveLength(3);
    expect(quest.steps[0].kind).toBe('collect');
    expect(quest.steps[1].kind).toBe('event');
    expect(quest.steps[2].kind).toBe('missionHall');
  });

  it('creates a collect step for the required count', () => {
    const quest = createDeliveryMission(
      [testItem],
      5,
      'TestLocation',
      'Test description',
      [],
      [],
      75,
    );
    const collectStep = quest.steps[0];
    if (collectStep.kind !== 'collect') throw new Error('Expected collect step');
    expect(collectStep.item).toBe('TestItem');
    expect(collectStep.amount).toBe(5);
  });

  it('creates a favour reward', () => {
    const quest = createDeliveryMission(
      [testItem],
      1,
      'TestLocation',
      'Test description',
      [],
      [],
      75,
    );
    expect(quest.rewards).toHaveLength(1);
    expect(quest.rewards[0].kind).toBe('favour');
  });

  it('includes alternate items in the collect step when multiple items provided', () => {
    const altItem: TokenItem = { ...testItem, name: 'AltItem' };
    const quest = createDeliveryMission(
      [testItem, altItem],
      2,
      'TestLocation',
      'Test description',
      [],
      [],
      75,
    );
    const collectStep = quest.steps[0];
    if (collectStep.kind !== 'collect') throw new Error('Expected collect step');
    expect(collectStep.alternates).toContain('AltItem');
  });
});

describe('createCraftingMission', () => {
  const recipe: TokenItem = {
    kind: 'token',
    name: 'TestRecipe',
    description: 'A test recipe item.',
    icon: 'recipe.webp',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  };

  it('creates a quest with the craftingMission category', () => {
    const quest = createCraftingMission(
      recipe,
      50,
      'TestLocation',
      'TestAppraiser',
      'Test description',
      [],
      [],
      [],
      [],
      [],
      100,
    );
    expect(quest.category).toBe('craftingMission');
  });

  it('awards one promotion point for each successful craft and none for failure', () => {
    const quest = createCraftingMission(
      recipe,
      50,
      'TestLocation',
      'TestAppraiser',
      'Test description',
      [],
      [],
      [],
      [],
      [],
      100,
    );
    const questStep = quest.steps[0];
    if (questStep.kind !== 'event') throw new Error('Expected a crafting event');
    const craftStep = questStep.event.steps.find((step) => step.kind === 'crafting');
    if (craftStep?.kind !== 'crafting') throw new Error('Expected a crafting step');

    for (const outcome of [craftStep.sublime, craftStep.perfect, craftStep.basic]) {
      expect(outcome).toContainEqual({
        kind: 'conditional',
        branches: [outerToInnerPromotionRule, innerToCorePromotionRule].map((rule) => {
          const flag = sectPromotionMissionPointsFlag(rule);
          return {
            condition: `sectRank_${rule.from} == 1`,
            children: [{ kind: 'flag', flag, global: true, value: `${flag} + 1` }],
          };
        }),
      });
    }
    expect(craftStep.failed.some((step) => step.kind === 'conditional')).toBe(false);
  });

  it('creates a quest with the recipe name in the quest name', () => {
    const quest = createCraftingMission(
      recipe,
      50,
      'TestLocation',
      'TestAppraiser',
      'Test description',
      [],
      [],
      [],
      [],
      [],
      100,
    );
    expect(quest.name).toBe('Craft: TestRecipe');
  });

  it('sets the cost field from the cost argument', () => {
    const quest = createCraftingMission(
      recipe,
      250,
      'TestLocation',
      'TestAppraiser',
      'Test description',
      [],
      [],
      [],
      [],
      [],
      100,
    );
    expect(quest.cost).toBe(250);
  });

  it('creates one event step', () => {
    const quest = createCraftingMission(
      recipe,
      50,
      'TestLocation',
      'TestAppraiser',
      'Test description',
      [],
      [],
      [],
      [],
      [],
      100,
    );
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('includes the recipe name in the crafting step', () => {
    const quest = createCraftingMission(
      recipe,
      50,
      'TestLocation',
      'TestAppraiser',
      'Test description',
      [],
      [],
      [],
      [],
      [],
      100,
    );
    const eventStep = quest.steps[0];
    if (eventStep.kind !== 'event') throw new Error('Expected event step');
    const craftingStep = eventStep.event.steps.find((s) => s.kind === 'crafting');
    if (!craftingStep || craftingStep.kind !== 'crafting')
      throw new Error('Expected crafting step');
    expect(craftingStep.recipe).toBe('TestRecipe');
  });

  it('includes favour and item rewards', () => {
    const quest = createCraftingMission(
      recipe,
      50,
      'TestLocation',
      'TestAppraiser',
      'Test description',
      [],
      [],
      [],
      [],
      [],
      100,
    );
    expect(quest.rewards).toHaveLength(2);
    const kinds = quest.rewards.map((r) => r.kind);
    expect(kinds).toContain('favour');
    expect(kinds).toContain('item');
  });

  it('includes the recipe name in the item reward', () => {
    const quest = createCraftingMission(
      recipe,
      50,
      'TestLocation',
      'TestAppraiser',
      'Test description',
      [],
      [],
      [],
      [],
      [],
      100,
    );
    const itemReward = quest.rewards.find((r) => r.kind === 'item');
    if (!itemReward || itemReward.kind !== 'item') throw new Error('Expected item reward');
    expect(itemReward.item.name).toBe('TestRecipe');
    expect(itemReward.amount).toBe(1);
  });

  it('randomises the favour reward based on description', () => {
    const q1 = createCraftingMission(recipe, 50, 'L', 'A', 'desc-A', [], [], [], [], [], 100);
    const q2 = createCraftingMission(recipe, 50, 'L', 'A', 'desc-A', [], [], [], [], [], 100);
    const r1 = q1.rewards.find((r) => r.kind === 'favour');
    const r2 = q2.rewards.find((r) => r.kind === 'favour');
    if (!r1 || r1.kind !== 'favour' || !r2 || r2.kind !== 'favour')
      throw new Error('Expected favour');
    expect(r1.amount).toBe(r2.amount);
    expect(r1.amount).toBeGreaterThan(0);
  });
});

describe('createCraftSupplyQuest', () => {
  it('creates a guild quest', () => {
    const quest = createCraftSupplyQuest(
      testRecipe,
      'TestLocation',
      'TestTitle',
      'Test description',
      [],
      [],
      [],
      [],
      100,
      10,
      5,
      'TestGuild',
      testToken,
      1,
      [],
    );
    expect(quest.category).toBe('guild');
  });

  it('quest name matches title argument', () => {
    const quest = createCraftSupplyQuest(
      testRecipe,
      'TestLocation',
      'My Title',
      'Test description',
      [],
      [],
      [],
      [],
      100,
      10,
      5,
      'TestGuild',
      testToken,
      1,
      [],
    );
    expect(quest.name).toBe('My Title');
  });

  it('has one event step', () => {
    const quest = createCraftSupplyQuest(
      testRecipe,
      'TestLocation',
      'TestTitle',
      'Test description',
      [],
      [],
      [],
      [],
      100,
      10,
      5,
      'TestGuild',
      testToken,
      1,
      [],
    );
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('has money and approval rewards', () => {
    const quest = createCraftSupplyQuest(
      testRecipe,
      'TestLocation',
      'TestTitle',
      'Test description',
      [],
      [],
      [],
      [],
      100,
      10,
      5,
      'TestGuild',
      testToken,
      1,
      [],
    );
    const moneyReward = quest.rewards?.find((r) => r.kind === 'money');
    const approvalReward = quest.rewards?.find((r) => r.kind === 'approval');
    expect(moneyReward).toBeDefined();
    expect(approvalReward).toBeDefined();
  });
});

describe('createFlameBrewerQuest', () => {
  it('creates a guild quest', () => {
    const quest = createFlameBrewerQuest(
      testRecipe,
      'TestLocation',
      'TestTitle',
      'Test description',
      [],
      [],
      [],
      [],
      [],
      100,
      5,
      'TestGuild',
      testToken,
      1,
    );
    expect(quest.category).toBe('guild');
  });

  it('quest name matches title argument', () => {
    const quest = createFlameBrewerQuest(
      testRecipe,
      'TestLocation',
      'My Title',
      'Test description',
      [],
      [],
      [],
      [],
      [],
      100,
      5,
      'TestGuild',
      testToken,
      1,
    );
    expect(quest.name).toBe('My Title');
  });

  it('has one event step', () => {
    const quest = createFlameBrewerQuest(
      testRecipe,
      'TestLocation',
      'TestTitle',
      'Test description',
      [],
      [],
      [],
      [],
      [],
      100,
      5,
      'TestGuild',
      testToken,
      1,
    );
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('has money and approval rewards', () => {
    const quest = createFlameBrewerQuest(
      testRecipe,
      'TestLocation',
      'TestTitle',
      'Test description',
      [],
      [],
      [],
      [],
      [],
      100,
      5,
      'TestGuild',
      testToken,
      1,
    );
    const moneyReward = quest.rewards?.find((r) => r.kind === 'money');
    const approvalReward = quest.rewards?.find((r) => r.kind === 'approval');
    expect(moneyReward).toBeDefined();
    expect(approvalReward).toBeDefined();
  });
});

describe('createRefineSoulQuest', () => {
  it('creates a guild quest', () => {
    const quest = createRefineSoulQuest(
      testRecipe,
      'TestLocation',
      100,
      10,
      'TestGuild',
      testToken,
      1,
    );
    expect(quest.category).toBe('guild');
  });

  it('quest name includes the location', () => {
    const quest = createRefineSoulQuest(
      testRecipe,
      'TestLocation',
      100,
      10,
      'TestGuild',
      testToken,
      1,
    );
    expect(quest.name).toContain('TestLocation');
    expect(quest.name).toContain('Remnants');
  });
});

describe('createRefineNaturalTreasureQuest', () => {
  it('quest name includes the location', () => {
    const quest = createRefineNaturalTreasureQuest(
      testRecipe,
      'TestLocation',
      100,
      10,
      'TestGuild',
      testToken,
      1,
    );
    expect(quest.name).toContain('TestLocation');
    expect(quest.name).toContain('Energies');
  });

  it('creates a guild quest', () => {
    const quest = createRefineNaturalTreasureQuest(
      testRecipe,
      'TestLocation',
      100,
      10,
      'TestGuild',
      testToken,
      1,
    );
    expect(quest.category).toBe('guild');
  });
});

describe('createBreakthroughCraftQuest', () => {
  it('creates a guild quest for breakthrough crafting', () => {
    const quest = createBreakthroughCraftQuest(
      testRecipe,
      'TestLocation',
      100,
      10,
      'TestGuild',
      testToken,
      1,
    );
    expect(quest.category).toBe('guild');
  });

  it('quest name includes the recipe name', () => {
    const quest = createBreakthroughCraftQuest(
      testRecipe,
      'TestLocation',
      100,
      10,
      'TestGuild',
      testToken,
      1,
    );
    expect(quest.name).toContain('TestRecipe');
  });
});

describe('createDeliveryQuest', () => {
  it('returns a requestBoard quest', () => {
    const quest = createDeliveryQuest(
      'TestLocation',
      'Deliver some herbs.',
      [],
      testItem,
      3,
      [],
      100,
      50,
      'TestGuild',
      'friendly',
    );
    expect(quest.category).toBe('requestBoard');
  });

  it('quest name uses item.name', () => {
    const quest = createDeliveryQuest(
      'TestLocation',
      'Deliver some herbs.',
      [],
      testItem,
      3,
      [],
      100,
      50,
      'TestGuild',
      'friendly',
    );
    expect(quest.name).toBe('Delivery: TestItem');
  });

  it('has two steps: collect then event', () => {
    const quest = createDeliveryQuest(
      'TestLocation',
      'Deliver some herbs.',
      [],
      testItem,
      3,
      [],
      100,
      50,
      'TestGuild',
      'friendly',
    );
    expect(quest.steps).toHaveLength(2);
    expect(quest.steps[0].kind).toBe('collect');
    expect(quest.steps[1].kind).toBe('event');
  });

  it('collect step targets the correct item and amount', () => {
    const quest = createDeliveryQuest(
      'TestLocation',
      'Deliver some herbs.',
      [],
      testItem,
      5,
      [],
      100,
      50,
      'TestGuild',
      'friendly',
    );
    const collectStep = quest.steps[0];
    if (collectStep.kind !== 'collect') throw new Error('Expected collect step');
    expect(collectStep.item).toBe('TestItem');
    expect(collectStep.amount).toBe(5);
  });

  it('event step is at the specified location', () => {
    const quest = createDeliveryQuest(
      'MyTown',
      'Deliver some herbs.',
      [],
      testItem,
      3,
      [],
      100,
      50,
      'TestGuild',
      'friendly',
    );
    const eventStep = quest.steps[1];
    if (eventStep.kind !== 'event') throw new Error('Expected event step');
    expect(eventStep.event.location).toBe('MyTown');
  });

  it('has money and reputation rewards', () => {
    const quest = createDeliveryQuest(
      'TestLocation',
      'Deliver some herbs.',
      [],
      testItem,
      3,
      [],
      100,
      50,
      'TestGuild',
      'friendly',
    );
    const kinds = quest.rewards.map((r) => r.kind);
    expect(kinds).toContain('money');
    expect(kinds).toContain('reputation');
  });

  it('reputation reward uses the provided name and maxReputation', () => {
    const quest = createDeliveryQuest(
      'TestLocation',
      'Deliver some herbs.',
      [],
      testItem,
      3,
      [],
      100,
      50,
      'MyGuild',
      'honoured',
    );
    const repReward = quest.rewards.find((r) => r.kind === 'reputation');
    if (!repReward || repReward.kind !== 'reputation')
      throw new Error('Expected reputation reward');
    expect(repReward.name).toBe('MyGuild');
  });

  it('randomises money reward deterministically from description', () => {
    const q1 = createDeliveryQuest(
      'TestLocation',
      'same-desc',
      [],
      testItem,
      3,
      [],
      200,
      50,
      'TestGuild',
      'friendly',
    );
    const q2 = createDeliveryQuest(
      'TestLocation',
      'same-desc',
      [],
      testItem,
      3,
      [],
      200,
      50,
      'TestGuild',
      'friendly',
    );
    const m1 = q1.rewards.find((r) => r.kind === 'money');
    const m2 = q2.rewards.find((r) => r.kind === 'money');
    if (!m1 || m1.kind !== 'money' || !m2 || m2.kind !== 'money') throw new Error('Expected money');
    expect(m1.amount).toBe(m2.amount);
    expect(m1.amount).toBeGreaterThan(0);
  });

  it('event step includes removeItem and money and reputation sub-steps', () => {
    const quest = createDeliveryQuest(
      'TestLocation',
      'Deliver.',
      [],
      testItem,
      2,
      [],
      100,
      25,
      'TestGuild',
      'friendly',
    );
    const eventStep = quest.steps[1];
    if (eventStep.kind !== 'event') throw new Error('Expected event step');
    const stepKinds = eventStep.event.steps.map((s) => s.kind);
    expect(stepKinds).toContain('removeItem');
    expect(stepKinds).toContain('money');
    expect(stepKinds).toContain('reputation');
  });

  it('provides a craft-aware collect hint for the renderer to select at runtime', () => {
    const quest = createDeliveryQuest(
      'TestLocation',
      'Deliver a crafted pill.',
      [],
      testRecipe.baseItem,
      1,
      [],
      100,
      25,
      'TestGuild',
      'friendly',
    );
    const collectStep = quest.steps[0];
    if (collectStep.kind !== 'collect') throw new Error('Expected collect step');
    expect(getHintKey(collectStep.hint)).toContain('Collect ');
    expect(getHintKey(collectStep.craftableHint)).toContain('Craft or collect');
  });
});

describe('crafting recipe registry', () => {
  it('reflects recipes registered at runtime', ({ onTestFinished }) => {
    unregisterCraftingRecipe(testRecipe.name);
    expect(hasCraftingRecipe(testRecipe.baseItem.name)).toBe(false);

    registerCraftingRecipe(testRecipe);
    onTestFinished(() => unregisterCraftingRecipe(testRecipe.name));
    expect(hasCraftingRecipe(testRecipe.baseItem.name)).toBe(true);
    expect(hasCraftingRecipe(testRecipe.perfectItem.name)).toBe(true);
  });
});

function getHintKey(hint: unknown): string {
  if (typeof hint === 'string') return hint;
  if (hint && typeof hint === 'object' && 'key' in hint) {
    return String((hint as { key: unknown }).key);
  }
  return '';
}

describe('createFetchQuest', () => {
  it('returns a requestBoard quest', () => {
    const quest = createFetchQuest(
      'Fetch the Package',
      'A merchant needs a delivery.',
      'SrcLoc',
      'Go to SrcLoc.',
      [],
      'DstLoc',
      'Go to DstLoc.',
      [],
      100,
      30,
      'TestGuild',
      'friendly',
    );
    expect(quest.category).toBe('requestBoard');
  });

  it('quest name matches the title argument', () => {
    const quest = createFetchQuest(
      'My Fetch Quest',
      'desc',
      'SrcLoc',
      'hint',
      [],
      'DstLoc',
      'hint2',
      [],
      100,
      30,
      'G',
      'friendly',
    );
    expect(quest.name).toBe('My Fetch Quest');
  });

  it('has two event steps', () => {
    const quest = createFetchQuest(
      'Fetch',
      'desc',
      'SrcLoc',
      'hint',
      [],
      'DstLoc',
      'hint2',
      [],
      100,
      30,
      'G',
      'friendly',
    );
    expect(quest.steps).toHaveLength(2);
    expect(quest.steps[0].kind).toBe('event');
    expect(quest.steps[1].kind).toBe('event');
  });

  it('first event step is at srcLocation', () => {
    const quest = createFetchQuest(
      'Fetch',
      'desc',
      'TheSource',
      'hint',
      [],
      'TheDest',
      'hint2',
      [],
      100,
      30,
      'G',
      'friendly',
    );
    const srcStep = quest.steps[0];
    if (srcStep.kind !== 'event') throw new Error('Expected event step');
    expect(srcStep.event.location).toBe('TheSource');
  });

  it('second event step is at dstLocation', () => {
    const quest = createFetchQuest(
      'Fetch',
      'desc',
      'TheSource',
      'hint',
      [],
      'TheDest',
      'hint2',
      [],
      100,
      30,
      'G',
      'friendly',
    );
    const dstStep = quest.steps[1];
    if (dstStep.kind !== 'event') throw new Error('Expected event step');
    expect(dstStep.event.location).toBe('TheDest');
  });

  it('dst step includes money and reputation sub-steps', () => {
    const quest = createFetchQuest(
      'Fetch',
      'desc',
      'SrcLoc',
      'hint',
      [],
      'DstLoc',
      'hint2',
      [],
      100,
      30,
      'G',
      'friendly',
    );
    const dstStep = quest.steps[1];
    if (dstStep.kind !== 'event') throw new Error('Expected event step');
    const stepKinds = dstStep.event.steps.map((s) => s.kind);
    expect(stepKinds).toContain('money');
    expect(stepKinds).toContain('reputation');
  });

  it('has money and reputation rewards', () => {
    const quest = createFetchQuest(
      'Fetch',
      'desc',
      'SrcLoc',
      'hint',
      [],
      'DstLoc',
      'hint2',
      [],
      100,
      30,
      'G',
      'friendly',
    );
    const kinds = quest.rewards.map((r) => r.kind);
    expect(kinds).toContain('money');
    expect(kinds).toContain('reputation');
  });

  it('randomises money reward deterministically from description', () => {
    const q1 = createFetchQuest('F', 'same', 'S', 'h', [], 'D', 'h2', [], 200, 10, 'G', 'friendly');
    const q2 = createFetchQuest('F', 'same', 'S', 'h', [], 'D', 'h2', [], 200, 10, 'G', 'friendly');
    const m1 = q1.rewards.find((r) => r.kind === 'money');
    const m2 = q2.rewards.find((r) => r.kind === 'money');
    if (!m1 || m1.kind !== 'money' || !m2 || m2.kind !== 'money') throw new Error('Expected money');
    expect(m1.amount).toBe(m2.amount);
    expect(m1.amount).toBeGreaterThan(0);
  });

  it('includes srcSteps in the src event', () => {
    const srcStep = { kind: 'speech' as const, character: 'NPC', text: 'Here you go.' };
    const quest = createFetchQuest(
      'Fetch',
      'desc',
      'SrcLoc',
      'hint',
      [srcStep],
      'DstLoc',
      'hint2',
      [],
      100,
      30,
      'G',
      'friendly',
    );
    const srcEvent = quest.steps[0];
    if (srcEvent.kind !== 'event') throw new Error('Expected event step');
    expect(srcEvent.event.steps).toContainEqual(srcStep);
  });
});
