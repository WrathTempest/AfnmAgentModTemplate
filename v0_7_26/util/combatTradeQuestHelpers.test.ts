/**
 * Tests for combatQuestHelpers.ts (createHuntQuest, createPackQuest,
 * createRealmbreakerQuest, createRaidMission) and getTradeInteraction.ts.
 *
 * 🤖 Test Improver — automated AI assistant.
 */

import { describe, it, expect } from 'vitest';
import {
  createHuntQuest,
  createPackQuest,
  createRealmbreakerQuest,
  createRaidMission,
} from './combatQuestHelpers';
import { getTradeInteraction } from './getTradeInteraction';
import type { EnemyEntity } from '../types/entity';
import type { QuestReward } from '../types/quest';
import type { NeutralCharacterDefinition, TradeCharacterInteraction } from '../types/character';
import type { CharacterRequestEncounter } from '../types/CharacterRequestEncounter';
import { reputationTierToReputation } from '../types/stat';

// ---------------------------------------------------------------------------
// Shared test fixture
// ---------------------------------------------------------------------------

const makeMonster = (overrides: Partial<EnemyEntity> = {}): EnemyEntity =>
  ({
    name: 'Stone Crawler',
    image: 'crawler.webp',
    imageScale: 1,
    realm: 'bodyForging',
    realmProgress: 'Early',
    difficulty: 'medium',
    battleLength: 'medium',
    stances: [],
    stanceRotation: [],
    rotationOverrides: [],
    drops: [],
    ...overrides,
  }) as unknown as EnemyEntity;

const baseMonster = makeMonster();

// ---------------------------------------------------------------------------
// createHuntQuest
// ---------------------------------------------------------------------------

describe('createHuntQuest', () => {
  const quest = createHuntQuest(
    baseMonster,
    'Dusty Ravine',
    'A stone crawler has been spotted.',
    'You spot the creature crouched among the rocks.',
    200,
    10,
    'Ironvale',
    'exalted',
  );

  it('creates a requestBoard quest', () => {
    expect(quest.category).toBe('requestBoard');
  });

  it('quest name contains the monster name', () => {
    expect(quest.name).toContain('Stone Crawler');
  });

  it('has exactly one event step', () => {
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('has money and reputation rewards', () => {
    const moneyReward = quest.rewards.find((r) => r.kind === 'money');
    const repReward = quest.rewards.find((r) => r.kind === 'reputation');
    expect(moneyReward).toBeDefined();
    expect(repReward).toBeDefined();
  });

  it('reputation reward name matches argument', () => {
    const repReward = quest.rewards.find((r) => r.kind === 'reputation') as QuestReward & {
      name: string;
    };
    expect(repReward.name).toBe('Ironvale');
  });

  it('reputation reward max is reputationTierToReputation[exalted]', () => {
    const repReward = quest.rewards.find((r) => r.kind === 'reputation') as QuestReward & {
      max: number;
    };
    expect(repReward.max).toBe(reputationTierToReputation['exalted']);
  });

  it('event step targets the correct location', () => {
    const eventStep = quest.steps[0] as Extract<(typeof quest.steps)[0], { kind: 'event' }>;
    expect(eventStep.event.location).toBe('Dusty Ravine');
  });

  it('event step contains a combat step with an enemy', () => {
    const eventStep = quest.steps[0] as Extract<(typeof quest.steps)[0], { kind: 'event' }>;
    const combatStep = eventStep.event.steps.find((s) => s.kind === 'combat');
    expect(combatStep).toBeDefined();
  });

  it('uses alpha variant of the monster in combat', () => {
    const eventStep = quest.steps[0] as Extract<(typeof quest.steps)[0], { kind: 'event' }>;
    const combatStep = eventStep.event.steps.find((s) => s.kind === 'combat') as {
      enemies: EnemyEntity[];
    };
    // alpha prepends 'Alpha ' to the name
    expect(combatStep.enemies[0].name).toMatch(/Alpha/i);
  });

  describe('with characterEncounter', () => {
    const encounter: CharacterRequestEncounter = {
      condition: 'rel_flag == 1',
      introSteps: [],
      character: 'Companion Hero',
      preRewardSteps: [],
      postRewardSteps: [],
      failureSteps: [],
    };
    const questWithEncounter = createHuntQuest(
      baseMonster,
      'Dusty Ravine',
      'A stone crawler has been spotted.',
      'You spot the creature crouched among the rocks.',
      200,
      10,
      'Ironvale',
      'exalted',
      encounter,
    );

    it('includes a conditional step when characterEncounter is provided', () => {
      const eventStep = questWithEncounter.steps[0] as Extract<
        (typeof questWithEncounter.steps)[0],
        { kind: 'event' }
      >;
      const conditionalStep = eventStep.event.steps.find((s) => s.kind === 'conditional');
      expect(conditionalStep).toBeDefined();
    });
  });

  it('no conditional step when characterEncounter is absent', () => {
    const eventStep = quest.steps[0] as Extract<(typeof quest.steps)[0], { kind: 'event' }>;
    const conditionalStep = eventStep.event.steps.find((s) => s.kind === 'conditional');
    expect(conditionalStep).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// createPackQuest
// ---------------------------------------------------------------------------

describe('createPackQuest', () => {
  const quest = createPackQuest(
    baseMonster,
    'Hollow Ridge',
    'A pack of crawlers has gathered.',
    'A cluster of stone crawlers surges toward you.',
    300,
    15,
    'Ironvale',
    'revered',
  );

  it('creates a requestBoard quest', () => {
    expect(quest.category).toBe('requestBoard');
  });

  it('quest name contains Pack', () => {
    expect(quest.name).toContain('Pack');
  });

  it('quest name contains the monster name', () => {
    expect(quest.name).toContain('Stone Crawler');
  });

  it('has exactly one event step', () => {
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('event step contains a combat step with 4 enemies', () => {
    const eventStep = quest.steps[0] as Extract<(typeof quest.steps)[0], { kind: 'event' }>;
    const combatStep = eventStep.event.steps.find((s) => s.kind === 'combat') as {
      enemies: EnemyEntity[];
    };
    expect(combatStep).toBeDefined();
    expect(combatStep.enemies).toHaveLength(4);
  });

  it('enemies are all the same base monster', () => {
    const eventStep = quest.steps[0] as Extract<(typeof quest.steps)[0], { kind: 'event' }>;
    const combatStep = eventStep.event.steps.find((s) => s.kind === 'combat') as {
      enemies: EnemyEntity[];
    };
    const allSame = combatStep.enemies.every((e) => e.name === 'Stone Crawler');
    expect(allSame).toBe(true);
  });

  it('has money and reputation rewards', () => {
    const moneyReward = quest.rewards.find((r) => r.kind === 'money');
    const repReward = quest.rewards.find((r) => r.kind === 'reputation');
    expect(moneyReward).toBeDefined();
    expect(repReward).toBeDefined();
  });

  it('reputation reward max matches revered tier', () => {
    const repReward = quest.rewards.find((r) => r.kind === 'reputation') as QuestReward & {
      max: number;
    };
    expect(repReward.max).toBe(reputationTierToReputation['revered']);
  });
});

// ---------------------------------------------------------------------------
// createRealmbreakerQuest
// ---------------------------------------------------------------------------

describe('createRealmbreakerQuest', () => {
  const quest = createRealmbreakerQuest(
    baseMonster,
    'Shattered Plains',
    'A corrupted beast stalks the plains.',
    500,
    20,
    'FangSociety',
  );

  it('creates a guild quest', () => {
    expect(quest.category).toBe('guild');
  });

  it('guild field matches argument', () => {
    expect(quest.guild).toBe('FangSociety');
  });

  it('quest name starts with hunt_realmbreaker_', () => {
    expect(quest.name).toMatch(/^hunt_realmbreaker_/);
  });

  it('has exactly one event step', () => {
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('event step targets the correct location', () => {
    const eventStep = quest.steps[0] as Extract<(typeof quest.steps)[0], { kind: 'event' }>;
    expect(eventStep.event.location).toBe('Shattered Plains');
  });

  it('event step contains a combat step with multiple realmbreaker phases', () => {
    const eventStep = quest.steps[0] as Extract<(typeof quest.steps)[0], { kind: 'event' }>;
    const combatStep = eventStep.event.steps.find((s) => s.kind === 'combat') as {
      enemies: EnemyEntity[];
      numEnemies?: number;
    };
    expect(combatStep).toBeDefined();
    // realmbreaker creates 6 variants; numEnemies is set to 1
    expect(combatStep.enemies.length).toBeGreaterThan(1);
    expect(combatStep.numEnemies).toBe(1);
  });

  it('has money and approval rewards', () => {
    const moneyReward = quest.rewards.find((r) => r.kind === 'money');
    const approvalReward = quest.rewards.find((r) => r.kind === 'approval');
    expect(moneyReward).toBeDefined();
    expect(approvalReward).toBeDefined();
  });

  it('approval reward guild matches argument', () => {
    const approvalReward = quest.rewards.find((r) => r.kind === 'approval') as QuestReward & {
      guild: string;
    };
    expect(approvalReward.guild).toBe('FangSociety');
  });

  it('approval reward amount matches argument', () => {
    const approvalReward = quest.rewards.find((r) => r.kind === 'approval') as QuestReward & {
      amount: number;
    };
    expect(approvalReward.amount).toBe(20);
  });
});

// ---------------------------------------------------------------------------
// createRaidMission
// ---------------------------------------------------------------------------

describe('createRaidMission', () => {
  const quest = createRaidMission(
    5,
    'Star shards are needed.',
    'Moderate',
    100,
    400,
    10,
    'StarObs',
  );

  it('creates a guild quest', () => {
    expect(quest.category).toBe('guild');
  });

  it('guild field matches argument', () => {
    expect(quest.guild).toBe('StarObs');
  });

  it('quest name contains the intensity', () => {
    expect(quest.name).toContain('Moderate');
  });

  it('has two steps: raid then event', () => {
    expect(quest.steps).toHaveLength(2);
    expect(quest.steps[0].kind).toBe('raid');
    expect(quest.steps[1].kind).toBe('event');
  });

  it('raid step quantity matches argument', () => {
    const raidStep = quest.steps[0] as Extract<(typeof quest.steps)[0], { kind: 'raid' }>;
    expect(raidStep.amount).toBe(5);
  });

  it('has money, favour, and approval rewards', () => {
    const moneyReward = quest.rewards.find((r) => r.kind === 'money');
    const favourReward = quest.rewards.find((r) => r.kind === 'favour');
    const approvalReward = quest.rewards.find((r) => r.kind === 'approval');
    expect(moneyReward).toBeDefined();
    expect(favourReward).toBeDefined();
    expect(approvalReward).toBeDefined();
  });

  it('approval guild matches argument', () => {
    const approvalReward = quest.rewards.find((r) => r.kind === 'approval') as QuestReward & {
      guild: string;
    };
    expect(approvalReward.guild).toBe('StarObs');
  });

  it('approval amount matches argument', () => {
    const approvalReward = quest.rewards.find((r) => r.kind === 'approval') as QuestReward & {
      amount: number;
    };
    expect(approvalReward.amount).toBe(10);
  });

  it('reward money amount is deterministic for same description', () => {
    const q1 = createRaidMission(5, 'Star shards are needed.', 'Moderate', 100, 400, 10, 'G');
    const q2 = createRaidMission(5, 'Star shards are needed.', 'Moderate', 100, 400, 10, 'G');
    const m1 = q1.rewards.find((r) => r.kind === 'money') as QuestReward & { amount: number };
    const m2 = q2.rewards.find((r) => r.kind === 'money') as QuestReward & { amount: number };
    expect(m1.amount).toBe(m2.amount);
  });
});

// ---------------------------------------------------------------------------
// getTradeInteraction
// ---------------------------------------------------------------------------

const makeTradeInteraction = (
  condition: string,
  locations?: string[],
): TradeCharacterInteraction => ({
  condition,
  locations,
  introSteps: [],
  requestItems: [],
  availableItems: [],
  acceptSteps: [],
  declineSteps: [],
  cooldown: 0,
});

const makeDef = (tradeInteraction?: TradeCharacterInteraction[]): NeutralCharacterDefinition =>
  ({
    tradeInteraction,
  }) as unknown as NeutralCharacterDefinition;

describe('getTradeInteraction', () => {
  it('returns undefined when tradeInteraction is not defined', () => {
    const def = makeDef(undefined);
    expect(getTradeInteraction(def, 'Market', {})).toBeUndefined();
  });

  it('returns undefined when tradeInteraction array is empty', () => {
    const def = makeDef([]);
    expect(getTradeInteraction(def, 'Market', {})).toBeUndefined();
  });

  it('returns undefined when no conditions match', () => {
    const def = makeDef([makeTradeInteraction('flag_a == 1')]);
    expect(getTradeInteraction(def, 'Market', { flag_a: 0 })).toBeUndefined();
  });

  it('returns the first matching interaction', () => {
    const first = makeTradeInteraction('1');
    const second = makeTradeInteraction('1');
    const def = makeDef([first, second]);
    expect(getTradeInteraction(def, 'Market', {})).toBe(first);
  });

  it('skips non-matching conditions and returns the next match', () => {
    const nonMatch = makeTradeInteraction('0');
    const match = makeTradeInteraction('1');
    const def = makeDef([nonMatch, match]);
    expect(getTradeInteraction(def, 'Market', {})).toBe(match);
  });

  it('respects flag values in conditions', () => {
    const lowReq = makeTradeInteraction('quest_done == 1');
    const def = makeDef([lowReq]);
    expect(getTradeInteraction(def, 'Market', { quest_done: 1 })).toBe(lowReq);
    expect(getTradeInteraction(def, 'Market', { quest_done: 0 })).toBeUndefined();
  });

  it('returns undefined when location does not match the interaction locations', () => {
    const trade = makeTradeInteraction('1', ['Jade City']);
    const def = makeDef([trade]);
    expect(getTradeInteraction(def, 'Market', {})).toBeUndefined();
  });

  it('returns the interaction when location matches', () => {
    const trade = makeTradeInteraction('1', ['Jade City', 'Market']);
    const def = makeDef([trade]);
    expect(getTradeInteraction(def, 'Market', {})).toBe(trade);
  });

  it('returns the interaction when no locations restriction is set', () => {
    const trade = makeTradeInteraction('1', undefined);
    const def = makeDef([trade]);
    expect(getTradeInteraction(def, 'AnyPlace', {})).toBe(trade);
  });

  it('skips a location-locked interaction and returns the next unlocked one', () => {
    const cityOnly = makeTradeInteraction('1', ['Jade City']);
    const anywhere = makeTradeInteraction('1', undefined);
    const def = makeDef([cityOnly, anywhere]);
    expect(getTradeInteraction(def, 'Market', {})).toBe(anywhere);
  });

  it('requires both condition and location to pass', () => {
    const trade = makeTradeInteraction('flag_x == 1', ['Jade City']);
    const def = makeDef([trade]);
    // Condition false, location wrong
    expect(getTradeInteraction(def, 'Market', { flag_x: 0 })).toBeUndefined();
    // Condition true, location wrong
    expect(getTradeInteraction(def, 'Market', { flag_x: 1 })).toBeUndefined();
    // Condition false, location right
    expect(getTradeInteraction(def, 'Jade City', { flag_x: 0 })).toBeUndefined();
    // Both pass
    expect(getTradeInteraction(def, 'Jade City', { flag_x: 1 })).toBe(trade);
  });
});
