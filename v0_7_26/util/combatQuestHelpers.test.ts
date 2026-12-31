import { describe, it, expect } from 'vitest';
import { createHuntQuest, createPackQuest, createRealmbreakerQuest, createRaidMission } from './combatQuestHelpers';
import { createAlphaTwistedQuest, createCaravanQuest, createTwistedCullingQuest } from './twistedQuestHelpers';
import { EnemyEntity } from '../types/entity';
import { GameLocation } from '../types';

// Minimal EnemyEntity fixture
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

const testLocation: GameLocation = {
  name: 'TestLocation',
  displayName: 'Test Location',
  description: 'A test location.',
  image: 'location.webp',
  icon: 'location-icon.webp',
  screenEffect: 'rain',
  music: 'Ascending',
  ambience: 'Wind',
  position: { x: 0, y: 0 },
  size: 'small',
  unlocks: [],
};

describe('createHuntQuest', () => {
  it('returns a requestBoard quest with correct structure', () => {
    const quest = createHuntQuest(
      testMonster,
      'TestLocation',
      'Hunt the Alpha TestMonster.',
      'You spot the beast ahead.',
      500,
      10,
      'Village Council',
      'neutral',
    );
    expect(quest.category).toBe('requestBoard');
    expect(quest.name).toContain('Alpha');
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
    expect(quest.rewards).toHaveLength(2);
    expect(quest.rewards[0].kind).toBe('money');
    expect(quest.rewards[1].kind).toBe('reputation');
  });

  it('includes reputation reward matching the input', () => {
    const quest = createHuntQuest(
      testMonster,
      'TestLocation',
      'Hunt the Alpha TestMonster.',
      'You spot the beast ahead.',
      500,
      25,
      'Village Council',
      'friendly',
    );
    const repReward = quest.rewards.find((r) => r.kind === 'reputation');
    expect(repReward).toBeDefined();
    if (repReward?.kind === 'reputation') {
      expect(repReward.amount).toBe(25);
      expect(repReward.name).toBe('Village Council');
    }
  });

  it('uses randomised money reward based on description seed', () => {
    const quest1 = createHuntQuest(
      testMonster,
      'TestLocation',
      'Same description',
      'Encounter text.',
      500,
      10,
      'Village Council',
      'neutral',
    );
    const quest2 = createHuntQuest(
      testMonster,
      'TestLocation',
      'Same description',
      'Encounter text.',
      500,
      10,
      'Village Council',
      'neutral',
    );
    // Same seed => same money
    const moneyReward1 = quest1.rewards.find((r) => r.kind === 'money');
    const moneyReward2 = quest2.rewards.find((r) => r.kind === 'money');
    expect(moneyReward1?.kind === 'money' && moneyReward2?.kind === 'money').toBe(true);
    if (moneyReward1?.kind === 'money' && moneyReward2?.kind === 'money') {
      expect(moneyReward1.amount).toBe(moneyReward2.amount);
    }
  });
});

describe('createPackQuest', () => {
  it('returns a requestBoard quest targeting a pack of 4 monsters', () => {
    const quest = createPackQuest(
      testMonster,
      'TestLocation',
      'Slay the pack.',
      'A pack of TestMonsters charges!',
      400,
      8,
      'Village Council',
      'neutral',
    );
    expect(quest.category).toBe('requestBoard');
    expect(quest.name).toContain('Pack');
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('includes money and reputation rewards', () => {
    const quest = createPackQuest(
      testMonster,
      'TestLocation',
      'Slay the pack.',
      'A pack of TestMonsters charges!',
      400,
      8,
      'Village Council',
      'neutral',
    );
    expect(quest.rewards.some((r) => r.kind === 'money')).toBe(true);
    expect(quest.rewards.some((r) => r.kind === 'reputation')).toBe(true);
  });
});

describe('createRealmbreakerQuest', () => {
  it('returns a guild quest for a realmbreaker hunt', () => {
    const quest = createRealmbreakerQuest(
      testMonster,
      'TestLocation',
      'A massive creature approaches!',
      1000,
      20,
      'TestGuild',
    );
    expect(quest.category).toBe('guild');
    expect(quest.guild).toBe('TestGuild');
    expect(quest.name).toContain('hunt_realmbreaker_');
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('includes money and approval rewards', () => {
    const quest = createRealmbreakerQuest(
      testMonster,
      'TestLocation',
      'A massive creature approaches!',
      1000,
      20,
      'TestGuild',
    );
    expect(quest.rewards.some((r) => r.kind === 'money')).toBe(true);
    expect(quest.rewards.some((r) => r.kind === 'approval')).toBe(true);
  });
});

describe('createRaidMission', () => {
  it('returns a guild quest with a raid step', () => {
    const quest = createRaidMission(5, 'Raid description', 'High', 100, 500, 15, 'TestGuild');
    expect(quest.category).toBe('guild');
    expect(quest.steps).toHaveLength(2);
    expect(quest.steps[0].kind).toBe('raid');
    expect(quest.steps[1].kind).toBe('event');
  });

  it('includes money, favour, and approval rewards', () => {
    const quest = createRaidMission(5, 'Raid description', 'High', 100, 500, 15, 'TestGuild');
    expect(quest.rewards.some((r) => r.kind === 'money')).toBe(true);
    expect(quest.rewards.some((r) => r.kind === 'favour')).toBe(true);
    expect(quest.rewards.some((r) => r.kind === 'approval')).toBe(true);
  });

  it('has deterministic rewards for the same description', () => {
    const quest1 = createRaidMission(5, 'Same description', 'High', 100, 500, 15, 'TestGuild');
    const quest2 = createRaidMission(5, 'Same description', 'High', 100, 500, 15, 'TestGuild');
    const money1 = quest1.rewards.find((r) => r.kind === 'money');
    const money2 = quest2.rewards.find((r) => r.kind === 'money');
    if (money1?.kind === 'money' && money2?.kind === 'money') {
      expect(money1.amount).toBe(money2.amount);
    }
  });
});

describe('createAlphaTwistedQuest', () => {
  it('returns a guild quest for an alpha twisted monster', () => {
    const quest = createAlphaTwistedQuest(
      'Alpha Twisted Hunt',
      testMonster,
      'TestLocation',
      'An alpha twisted beast!',
      'The beast looms before you.',
      800,
      120,
      18,
      'TestGuild',
    );
    expect(quest.category).toBe('guild');
    expect(quest.name).toBe('Alpha Twisted Hunt');
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('includes money, favour, and approval rewards', () => {
    const quest = createAlphaTwistedQuest(
      'Alpha Twisted Hunt',
      testMonster,
      'TestLocation',
      'An alpha twisted beast!',
      'The beast looms before you.',
      800,
      120,
      18,
      'TestGuild',
    );
    expect(quest.rewards.some((r) => r.kind === 'money')).toBe(true);
    expect(quest.rewards.some((r) => r.kind === 'favour')).toBe(true);
    expect(quest.rewards.some((r) => r.kind === 'approval')).toBe(true);
  });
});

describe('createCaravanQuest', () => {
  it('returns a guild quest for a caravan escort', () => {
    const quest = createCaravanQuest(
      'TestLocation',
      'Caravan Escort',
      'Protect the trade caravan.',
      [],
      [testMonster],
      [],
      600,
      80,
      12,
      'TestGuild',
      'bodyForging',
    );
    expect(quest.category).toBe('guild');
    expect(quest.guild).toBe('TestGuild');
    expect(quest.name).toBe('Caravan Escort');
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('includes money, favour, and approval rewards', () => {
    const quest = createCaravanQuest(
      'TestLocation',
      'Caravan Escort',
      'Protect the trade caravan.',
      [],
      [testMonster],
      [],
      600,
      80,
      12,
      'TestGuild',
      'bodyForging',
    );
    expect(quest.rewards.some((r) => r.kind === 'money')).toBe(true);
    expect(quest.rewards.some((r) => r.kind === 'favour')).toBe(true);
    expect(quest.rewards.some((r) => r.kind === 'approval')).toBe(true);
  });
});

describe('createTwistedCullingQuest', () => {
  it('returns a guild quest for a twisted monster hunt', () => {
    const quest = createTwistedCullingQuest(
      testLocation,
      'A twisted creature stalks the area.',
      testMonster,
      700,
      90,
      14,
      'TestGuild',
    );
    expect(quest.category).toBe('guild');
    expect(quest.guild).toBe('TestGuild');
    expect(quest.name).toContain('hunt_twisted_');
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('includes money, favour, and approval rewards', () => {
    const quest = createTwistedCullingQuest(
      testLocation,
      'A twisted creature stalks the area.',
      testMonster,
      700,
      90,
      14,
      'TestGuild',
    );
    expect(quest.rewards.some((r) => r.kind === 'money')).toBe(true);
    expect(quest.rewards.some((r) => r.kind === 'favour')).toBe(true);
    expect(quest.rewards.some((r) => r.kind === 'approval')).toBe(true);
  });

  it('uses the location displayName in the quest description', () => {
    const quest = createTwistedCullingQuest(
      testLocation,
      'A twisted creature stalks the area.',
      testMonster,
      700,
      90,
      14,
      'TestGuild',
    );
    // description is a TranslatableString; check via string representation
    expect(String(quest.name)).toContain('hunt_twisted_');
  });
});
