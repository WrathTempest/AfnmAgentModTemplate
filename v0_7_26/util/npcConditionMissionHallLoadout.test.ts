import { describe, it, expect } from 'vitest';
import { parseNpcCondition } from './parseNpcCondition';
import {
  randomiseReward,
  createCullingMission,
  createCollectionMission,
  createDeliveryMission,
  createDeliveryQuest,
  createFetchQuest,
} from './missionHallHelpers';
import { isItemInEquipmentLoadout, getItemMinStacks } from './isItemInEquipmentLoadout';
import { EnemyEntity, StoredEquipmentLoadout } from '../types/entity';
import { Item } from '../types/item';

// ─── parseNpcCondition ─────────────────────────────────────────────────────

describe('parseNpcCondition', () => {
  it('returns undefined for empty string', () => {
    expect(parseNpcCondition('')).toBeUndefined();
  });

  it('returns undefined for string with no valid operator', () => {
    expect(parseNpcCondition('SomeFlag')).toBeUndefined();
  });

  it('returns undefined for malformed expression', () => {
    expect(parseNpcCondition('< 5')).toBeUndefined();
  });

  describe('hp/maxhp (Health)', () => {
    it('parses < operator and scales value to percentage', () => {
      const result = parseNpcCondition('hp/maxhp < 0.5');
      expect(result).toEqual({ condition: 'Health', check: '<', value: 50 });
    });

    it('parses > operator', () => {
      const result = parseNpcCondition('hp/maxhp > 0.25');
      expect(result).toEqual({ condition: 'Health', check: '>', value: 25 });
    });

    it('parses == operator', () => {
      const result = parseNpcCondition('hp/maxhp == 1.0');
      expect(result).toEqual({ condition: 'Health', check: '==', value: 100 });
    });

    it('parses != operator', () => {
      const result = parseNpcCondition('hp/maxhp != 0.75');
      expect(result).toEqual({ condition: 'Health', check: '!=', value: 75 });
    });
  });

  describe('toxicity/maxtoxicity (Toxicity)', () => {
    it('parses and scales to percentage', () => {
      const result = parseNpcCondition('toxicity/maxtoxicity < 0.3');
      expect(result).toEqual({ condition: 'Toxicity', check: '<', value: 30 });
    });
  });

  describe('barrier/maxbarrier (Barrier)', () => {
    it('parses and scales to percentage', () => {
      const result = parseNpcCondition('barrier/maxbarrier > 0.8');
      expect(result).toEqual({ condition: 'Barrier', check: '>', value: 80 });
    });
  });

  describe('qiDroplets', () => {
    it('parses raw numeric value without scaling', () => {
      const result = parseNpcCondition('qiDroplets < 50');
      expect(result).toEqual({ condition: 'Qi Droplets', check: '<', value: 50 });
    });
  });

  describe('target. prefix', () => {
    it('strips target. and unflags the condition name', () => {
      const result = parseNpcCondition('target.Some_Flag < 2');
      expect(result).toEqual({ condition: 'Target: Some Flag', check: '<', value: 2 });
    });

    it('handles single-word target flag', () => {
      const result = parseNpcCondition('target.Stunned == 1');
      expect(result).toEqual({ condition: 'Target: Stunned', check: '==', value: 1 });
    });
  });

  describe('default flag condition', () => {
    it('unflags underscored buff name', () => {
      const result = parseNpcCondition('Empowered_Blood < 2');
      expect(result).toEqual({ condition: 'Empowered Blood', check: '<', value: 2 });
    });

    it('preserves plain single-word flag', () => {
      const result = parseNpcCondition('Stunned == 1');
      expect(result).toEqual({ condition: 'Stunned', check: '==', value: 1 });
    });

    it('handles multi-underscore flag', () => {
      const result = parseNpcCondition('Some_Long_Flag_Name > 3');
      expect(result).toEqual({ condition: 'Some Long Flag Name', check: '>', value: 3 });
    });

    it('handles float value', () => {
      const result = parseNpcCondition('SomeBuff > 1.5');
      expect(result).toEqual({ condition: 'SomeBuff', check: '>', value: 1.5 });
    });
  });

  it('handles extra whitespace', () => {
    const result = parseNpcCondition('  hp/maxhp   <   0.5  ');
    expect(result).toEqual({ condition: 'Health', check: '<', value: 50 });
  });
});

// ─── randomiseReward ───────────────────────────────────────────────────────

describe('randomiseReward', () => {
  it('is deterministic for the same seed', () => {
    const a = randomiseReward(1000, 'SomeRecipeName');
    const b = randomiseReward(1000, 'SomeRecipeName');
    expect(a).toBe(b);
  });

  it('produces different results for different seeds', () => {
    const a = randomiseReward(1000, 'RecipeA');
    const b = randomiseReward(1000, 'RecipeB');
    expect(a).not.toBe(b);
  });

  it('result is within expected range around base', () => {
    const base = 500;
    const range = Math.ceil(base * 0.2); // 100
    // result = ceil(base + amount - range/2) where amount in [0, base]
    // min ≈ ceil(base + 0 - range/2) = 450+, max ≈ ceil(base + base - range/2) = 950+
    const result = randomiseReward(base, 'TestSeed');
    expect(result).toBeGreaterThanOrEqual(base - range);
    expect(result).toBeLessThanOrEqual(base * 2);
  });

  it('result is always a positive integer', () => {
    const result = randomiseReward(100, 'PositiveTest');
    expect(result).toBeGreaterThan(0);
    expect(Number.isInteger(result)).toBe(true);
  });
});

// ─── createCullingMission ──────────────────────────────────────────────────

const baseMonster: EnemyEntity = {
  name: 'TestBeast',
  image: 'beast.webp',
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

const baseItem = {
  kind: 'material',
  name: 'TestHerb',
  description: 'A test herb.',
  icon: 'herb.webp',
  stacks: 10,
  rarity: 'common',
  realm: 'bodyForging',
  realmProgress: 'Early',
} as unknown as Item;

describe('createCullingMission', () => {
  it('creates a missionHall quest', () => {
    const q = createCullingMission(baseMonster, 'Forest', 'Hunt the beast.', 200);
    expect(q.category).toBe('missionHall');
    expect(q.name).toContain('TestBeast');
  });

  it('has a kill step and missionHall step', () => {
    const q = createCullingMission(baseMonster, 'Forest', 'Hunt.', 200);
    expect(q.steps).toHaveLength(2);
    expect(q.steps[0].kind).toBe('kill');
    expect(q.steps[1].kind).toBe('missionHall');
  });

  it('has a single favour reward', () => {
    const q = createCullingMission(baseMonster, 'Forest', 'Hunt.', 200);
    expect(q.rewards).toHaveLength(1);
    expect(q.rewards[0].kind).toBe('favour');
  });

  it('reward amount is deterministic from description seed', () => {
    const q1 = createCullingMission(baseMonster, 'Forest', 'Hunt.', 200);
    const q2 = createCullingMission(baseMonster, 'Forest', 'Hunt.', 200);
    expect(q1.rewards[0].amount).toBe(q2.rewards[0].amount);
  });
});

// ─── createCollectionMission ───────────────────────────────────────────────

describe('createCollectionMission', () => {
  it('creates a missionHall quest with collect and missionHall steps', () => {
    const q = createCollectionMission(baseItem, 'Meadow', 'Collect herbs.', 150);
    expect(q.category).toBe('missionHall');
    expect(q.steps).toHaveLength(2);
    expect(q.steps[0].kind).toBe('collect');
    expect(q.steps[1].kind).toBe('missionHall');
  });

  it('has a consume field in the missionHall step', () => {
    const q = createCollectionMission(baseItem, 'Meadow', 'Collect.', 150);
    const hallStep = q.steps[1];
    expect(hallStep.kind).toBe('missionHall');
    if (hallStep.kind === 'missionHall') {
      expect(hallStep.consume).toBeDefined();
      expect(hallStep.consume?.item).toBe('TestHerb');
      expect(hallStep.consume?.amount).toBe(3);
    }
  });

  it('rewards favour only', () => {
    const q = createCollectionMission(baseItem, 'Meadow', 'Collect.', 150);
    expect(q.rewards).toHaveLength(1);
    expect(q.rewards[0].kind).toBe('favour');
  });
});

// ─── createDeliveryMission ─────────────────────────────────────────────────

describe('createDeliveryMission', () => {
  it('creates a missionHall quest with collect, event, and missionHall steps', () => {
    const q = createDeliveryMission([baseItem], 2, 'Village', 'Deliver herbs.', [], [], 300);
    expect(q.category).toBe('missionHall');
    expect(q.steps).toHaveLength(3);
    expect(q.steps[0].kind).toBe('collect');
    expect(q.steps[1].kind).toBe('event');
    expect(q.steps[2].kind).toBe('missionHall');
  });

  it('sets correct amount in collect step', () => {
    const q = createDeliveryMission([baseItem], 5, 'Village', 'Deliver.', [], [], 100);
    const step = q.steps[0];
    expect(step.kind).toBe('collect');
    if (step.kind === 'collect') {
      expect(step.amount).toBe(5);
    }
  });

  it('includes removeItem step in event', () => {
    const q = createDeliveryMission([baseItem], 2, 'Village', 'Deliver.', [], [], 200);
    const event = q.steps[1];
    expect(event.kind).toBe('event');
    if (event.kind === 'event') {
      const removeStep = event.event?.steps.find((s) => s.kind === 'removeItem');
      expect(removeStep).toBeDefined();
      if (removeStep?.kind === 'removeItem') {
        expect(removeStep.amount).toBe('2');
      }
    }
  });

  it('has a favour reward', () => {
    const q = createDeliveryMission([baseItem], 1, 'Village', 'Deliver.', [], [], 200);
    expect(q.rewards).toHaveLength(1);
    expect(q.rewards[0].kind).toBe('favour');
  });
});

// ─── createDeliveryQuest ───────────────────────────────────────────────────

describe('createDeliveryQuest', () => {
  it('creates a requestBoard quest', () => {
    const q = createDeliveryQuest(
      'Market',
      'Delivery.',
      [],
      baseItem,
      3,
      [],
      500,
      10,
      'Guild',
      'respected',
    );
    expect(q.category).toBe('requestBoard');
  });

  it('has two steps: collect and event', () => {
    const q = createDeliveryQuest(
      'Market',
      'Delivery.',
      [],
      baseItem,
      3,
      [],
      500,
      10,
      'Guild',
      'respected',
    );
    expect(q.steps).toHaveLength(2);
    expect(q.steps[0].kind).toBe('collect');
    expect(q.steps[1].kind).toBe('event');
  });

  it('includes money and reputation steps in event', () => {
    const q = createDeliveryQuest(
      'Market',
      'Delivery.',
      [],
      baseItem,
      3,
      [],
      500,
      10,
      'Guild',
      'respected',
    );
    const step = q.steps[1];
    if (step.kind === 'event') {
      expect(step.event.steps.some((s) => s.kind === 'money')).toBe(true);
      expect(step.event.steps.some((s) => s.kind === 'reputation')).toBe(true);
    }
  });

  it('has money and reputation rewards', () => {
    const q = createDeliveryQuest(
      'Market',
      'Delivery.',
      [],
      baseItem,
      3,
      [],
      500,
      10,
      'Guild',
      'respected',
    );
    const kinds = q.rewards.map((r) => r.kind);
    expect(kinds).toContain('money');
    expect(kinds).toContain('reputation');
  });

  it('includes removeItem step with correct amount', () => {
    const q = createDeliveryQuest(
      'Market',
      'Delivery.',
      [],
      baseItem,
      4,
      [],
      300,
      5,
      'Guild',
      'friendly',
    );
    const step = q.steps[1];
    if (step.kind === 'event') {
      const removeStep = step.event.steps.find((s) => s.kind === 'removeItem');
      expect(removeStep).toBeDefined();
      if (removeStep?.kind === 'removeItem') {
        expect(removeStep.amount).toBe('4');
      }
    }
  });
});

// ─── createFetchQuest ─────────────────────────────────────────────────────

describe('createFetchQuest', () => {
  it('creates a requestBoard quest', () => {
    const q = createFetchQuest(
      'Fetch Task',
      'Description',
      'SrcLoc',
      'Go to source.',
      [],
      'DstLoc',
      'Go to dest.',
      [],
      800,
      15,
      'Council',
      'revered',
    );
    expect(q.category).toBe('requestBoard');
  });

  it('has exactly two event steps', () => {
    const q = createFetchQuest(
      'Fetch Task',
      'Description',
      'SrcLoc',
      'Go to source.',
      [],
      'DstLoc',
      'Go to dest.',
      [],
      800,
      15,
      'Council',
      'revered',
    );
    expect(q.steps).toHaveLength(2);
    expect(q.steps[0].kind).toBe('event');
    expect(q.steps[1].kind).toBe('event');
  });

  it('appends money and reputation steps to destination event', () => {
    const q = createFetchQuest(
      'Fetch',
      'Desc',
      'Src',
      'Hint1',
      [],
      'Dst',
      'Hint2',
      [],
      600,
      8,
      'Guild',
      'friendly',
    );
    const step = q.steps[1];
    if (step.kind === 'event') {
      expect(step.event.steps.some((s) => s.kind === 'money')).toBe(true);
      expect(step.event.steps.some((s) => s.kind === 'reputation')).toBe(true);
    }
  });

  it('has money and reputation rewards', () => {
    const q = createFetchQuest(
      'Fetch',
      'Desc',
      'Src',
      'Hint1',
      [],
      'Dst',
      'Hint2',
      [],
      400,
      5,
      'Guild',
      'neutral',
    );
    const kinds = q.rewards.map((r) => r.kind);
    expect(kinds).toContain('money');
    expect(kinds).toContain('reputation');
  });
});

// ─── isItemInEquipmentLoadout / getItemMinStacks ───────────────────────────

const makeLoadout = (
  overrides: Partial<StoredEquipmentLoadout['equipment']> = {},
): StoredEquipmentLoadout => ({
  name: 'Test Loadout',
  id: 'loadout1',
  equipment: {
    talismans: [],
    artefacts: [],
    ...overrides,
  },
});

describe('isItemInEquipmentLoadout', () => {
  it('returns false when loadouts is undefined', () => {
    expect(isItemInEquipmentLoadout({ name: 'Herb' }, undefined)).toBe(false);
  });

  it('returns false for empty loadouts array', () => {
    expect(isItemInEquipmentLoadout({ name: 'Herb' }, [])).toBe(false);
  });

  it('finds a clothing match', () => {
    const loadout = makeLoadout({ clothing: { name: 'Robe' } });
    expect(isItemInEquipmentLoadout({ name: 'Robe' }, [loadout])).toBe(true);
  });

  it('does not match on different clothing name', () => {
    const loadout = makeLoadout({ clothing: { name: 'Robe' } });
    expect(isItemInEquipmentLoadout({ name: 'Cloak' }, [loadout])).toBe(false);
  });

  it('finds a talisman match', () => {
    const loadout = makeLoadout({ talismans: [{ name: 'Jade Talisman' }] });
    expect(isItemInEquipmentLoadout({ name: 'Jade Talisman' }, [loadout])).toBe(true);
  });

  it('finds an artefact match', () => {
    const loadout = makeLoadout({ artefacts: [undefined, { name: 'Spirit Orb' }] });
    expect(isItemInEquipmentLoadout({ name: 'Spirit Orb' }, [loadout])).toBe(true);
  });

  it('finds a mount match', () => {
    const loadout = makeLoadout({ mount: { name: 'Cloud Crane' } });
    expect(isItemInEquipmentLoadout({ name: 'Cloud Crane' }, [loadout])).toBe(true);
  });

  it('finds a cauldron match', () => {
    const loadout = makeLoadout({ cauldron: { name: 'Iron Cauldron' } });
    expect(isItemInEquipmentLoadout({ name: 'Iron Cauldron' }, [loadout])).toBe(true);
  });

  it('finds a flame match', () => {
    const loadout = makeLoadout({ flame: { name: 'Spirit Flame' } });
    expect(isItemInEquipmentLoadout({ name: 'Spirit Flame' }, [loadout])).toBe(true);
  });

  it('searches across multiple loadouts', () => {
    const loadout1 = makeLoadout({ clothing: { name: 'Robe' } });
    const loadout2 = makeLoadout({ clothing: { name: 'Cloak' } });
    expect(isItemInEquipmentLoadout({ name: 'Cloak' }, [loadout1, loadout2])).toBe(true);
  });
});

describe('getItemMinStacks', () => {
  it('returns 0 when item is not in any loadout', () => {
    const loadout = makeLoadout({ clothing: { name: 'Robe' } });
    expect(getItemMinStacks({ name: 'Cloak' }, [loadout])).toBe(0);
  });

  it('returns 1 when item is in a loadout', () => {
    const loadout = makeLoadout({ clothing: { name: 'Robe' } });
    expect(getItemMinStacks({ name: 'Robe' }, [loadout])).toBe(1);
  });

  it('returns 0 for undefined loadouts', () => {
    expect(getItemMinStacks({ name: 'Robe' }, undefined)).toBe(0);
  });
});
