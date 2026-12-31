import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  createAlphaTwistedQuest,
  createCaravanQuest,
  createTwistedCullingQuest,
} from './twistedQuestHelpers';
import type { EnemyEntity } from '../types/entity';
import type { Quest } from '../types/quest';
import type { TranslatableString } from '../types/translatable';
import type { GameLocation } from '../types/location';

// ---------------------------------------------------------------------------
// Mock randomInt for deterministic caravan quest tests
// ---------------------------------------------------------------------------

var mockRandomIntValue = 1;
vi.mock('./randomInt', () => ({
  randomInt: () => mockRandomIntValue,
}));

// ---------------------------------------------------------------------------
// Minimal EnemyEntity fixture
// ---------------------------------------------------------------------------

const makeMonster = (overrides: Partial<EnemyEntity> = {}): EnemyEntity => ({
  name: 'Forest Boar',
  image: 'boar.webp',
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
});

// ---------------------------------------------------------------------------
// createAlphaTwistedQuest — deterministic (randomiseReward uses Prando seed)
// ---------------------------------------------------------------------------

describe('createAlphaTwistedQuest', () => {
  const location = 'TestLoc';
  const monster = makeMonster();
  const title = 'Hunt the Alpha';
  const description = 'A powerful beast lurks in the area.';
  const encounter = 'You spot the beast at the edge of the clearing.';
  const spiritStones = 100;
  const sectFavour = 50;
  const approval = 5;
  const guild = 'HuntersGuild';

  let result: Quest;

  it('returns a Quest object', () => {
    result = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    expect(result).toBeDefined();
  });

  it('sets quest name to the provided title', () => {
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    expect(quest.name).toBe(title);
  });

  it('sets quest description to the provided description', () => {
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    expect(quest.description).toBe(description);
  });

  it('sets category to guild', () => {
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    expect(quest.category).toBe('guild');
  });

  it('has exactly one step', () => {
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('places the quest event at the given location', () => {
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const step = quest.steps[0];
    expect(step.kind).toBe('event');
    if (step.kind === 'event') {
      expect(step.event.location).toBe(location);
    }
  });

  it('applies alpha modifier to the monster (name has Alpha suffix)', () => {
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const combatStep = step.event.steps.find((s) => s.kind === 'combat');
      expect(combatStep).toBeDefined();
      if (combatStep?.kind === 'combat') {
        expect(combatStep.enemies[0].name).toBe('Forest Boar Alpha');
      }
    }
  });

  it('scales imageScale of monster by 1.2 via alpha()', () => {
    const quest = createAlphaTwistedQuest(
      title,
      makeMonster({ imageScale: 2 }),
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const combatStep = step.event.steps.find((s) => s.kind === 'combat');
      if (combatStep?.kind === 'combat') {
        expect(combatStep.enemies[0].imageScale).toBeCloseTo(2.4);
      }
    }
  });

  it('does not mutate the original monster', () => {
    const original = makeMonster({ name: 'Forest Boar', imageScale: 1 });
    createAlphaTwistedQuest(
      title,
      original,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    expect(original.name).toBe('Forest Boar');
    expect(original.imageScale).toBe(1);
  });

  it('includes encounter text as the first event step', () => {
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const textStep = step.event.steps[0];
      expect(textStep.kind).toBe('text');
      if (textStep.kind === 'text') {
        expect(textStep.text).toBe(encounter);
      }
    }
  });

  it('has money, favour, and approval rewards', () => {
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const kinds = quest.rewards.map((r) => r.kind);
    expect(kinds).toContain('money');
    expect(kinds).toContain('favour');
    expect(kinds).toContain('approval');
  });

  it('computes money reward deterministically from randomiseReward(spiritStones, location)', () => {
    // randomiseReward(100, 'TestLoc') = 162 (verified empirically with Prando)
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      100,
      sectFavour,
      approval,
      guild,
    );
    const moneyReward = quest.rewards.find((r) => r.kind === 'money') as {
      kind: 'money';
      amount: number;
    };
    expect(moneyReward.amount).toBe(162);
  });

  it('computes favour reward deterministically from randomiseReward(sectFavour, location)', () => {
    // randomiseReward(50, 'TestLoc') = 81
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      50,
      approval,
      guild,
    );
    const favourReward = quest.rewards.find((r) => r.kind === 'favour') as {
      kind: 'favour';
      amount: number;
    };
    expect(favourReward.amount).toBe(81);
  });

  it('sets approval reward to the provided approval value', () => {
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      7,
      guild,
    );
    const approvalReward = quest.rewards.find((r) => r.kind === 'approval') as {
      kind: 'approval';
      amount: number;
      guild: string;
    };
    expect(approvalReward.amount).toBe(7);
  });

  it('sets approval reward guild to the provided guild', () => {
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      'AnotherGuild',
    );
    const approvalReward = quest.rewards.find((r) => r.kind === 'approval') as {
      kind: 'approval';
      amount: number;
      guild: string;
    };
    expect(approvalReward.guild).toBe('AnotherGuild');
  });

  it('includes money reward in the victory steps of the combat event', () => {
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      100,
      sectFavour,
      approval,
      guild,
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const combatStep = step.event.steps.find((s) => s.kind === 'combat');
      if (combatStep?.kind === 'combat') {
        const moneyStep = combatStep.victory.find((s) => s.kind === 'money');
        expect(moneyStep).toBeDefined();
        if (moneyStep?.kind === 'money') {
          // money = randomiseReward(100, 'TestLoc') = 162
          expect(moneyStep.amount).toBe('162');
        }
      }
    }
  });

  it('uses monster displayName in the step hint when displayName is set', () => {
    const displayName: TranslatableString = { _translatable: true, key: 'Ancient Forest Boar' };
    const monsterWithDisplay = makeMonster({ displayName });
    const quest = createAlphaTwistedQuest(
      title,
      monsterWithDisplay,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const step = quest.steps[0];
    const hint = step.hint as TranslatableString;
    expect(hint._translatable).toBe(true);
    expect(hint.variables?.monster_name).toStrictEqual(displayName);
  });

  it('uses monster name when displayName is not set', () => {
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const step = quest.steps[0];
    const hint = step.hint as TranslatableString;
    expect(hint._translatable).toBe(true);
    expect(hint.variables?.monster_name).toBe('Forest Boar');
  });

  it('includes defeat steps in the combat event', () => {
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const combatStep = step.event.steps.find((s) => s.kind === 'combat');
      if (combatStep?.kind === 'combat') {
        expect(combatStep.defeat.length).toBeGreaterThan(0);
      }
    }
  });

  it('produces identical results when called twice with the same inputs', () => {
    const a = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const b = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    expect(a.rewards).toEqual(b.rewards);
    expect(a.name).toBe(b.name);
  });

  it('produces different money when a different location is used', () => {
    const questA = createAlphaTwistedQuest(
      title,
      monster,
      'TestLoc',
      description,
      encounter,
      100,
      sectFavour,
      approval,
      guild,
    );
    const questB = createAlphaTwistedQuest(
      title,
      monster,
      'OtherLoc',
      description,
      encounter,
      100,
      sectFavour,
      approval,
      guild,
    );
    // randomiseReward(100, 'TestLoc') = 162, randomiseReward(100, 'OtherLoc') = 141
    const moneyA = (
      questA.rewards.find((r) => r.kind === 'money') as { kind: 'money'; amount: number }
    ).amount;
    const moneyB = (
      questB.rewards.find((r) => r.kind === 'money') as { kind: 'money'; amount: number }
    ).amount;
    expect(moneyA).toBe(162);
    expect(moneyB).toBe(141);
    expect(moneyA).not.toBe(moneyB);
  });

  it('handles zero spiritStones (randomiseReward returns 0)', () => {
    const quest = createAlphaTwistedQuest(
      title,
      monster,
      location,
      description,
      encounter,
      0,
      sectFavour,
      approval,
      guild,
    );
    const moneyReward = quest.rewards.find((r) => r.kind === 'money') as {
      kind: 'money';
      amount: number;
    };
    expect(moneyReward.amount).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Minimal GameLocation fixture
// ---------------------------------------------------------------------------

const makeLocation = (overrides: Partial<GameLocation> = {}): GameLocation => ({
  name: 'Forest Path',
  description: 'A quiet path through the forest.',
  image: 'forest.webp',
  icon: 'forest-icon.webp',
  screenEffect: 'rain',
  music: 'Ascending',
  ambience: 'HerbField',
  position: { x: 0, y: 0 },
  size: 'normal',
  unlocks: [],
  ...overrides,
});

// ---------------------------------------------------------------------------
// createCaravanQuest
// ---------------------------------------------------------------------------

describe('createCaravanQuest', () => {
  beforeEach(() => {
    mockRandomIntValue = 1; // deterministic: randomEnemyCount = 1
  });

  const location = 'CaravanLoc';
  const title = 'Escort the Caravan';
  const description = {
    _translatable: true,
    key: 'Escort the trade caravan.',
  } as TranslatableString;
  const introSteps = [{ kind: 'text' as const, text: 'The caravan driver waves you over.' }];
  const questCompleteSteps = [{ kind: 'text' as const, text: 'The caravan reaches safety.' }];
  const spiritStones = 200;
  const sectFavour = 100;
  const approval = 10;
  const guild = 'MerchantGuild';
  const realm = 'bodyForging' as const; // realmIndex = 1

  it('returns a Quest object with category guild', () => {
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      spiritStones,
      sectFavour,
      approval,
      guild,
      realm,
    );
    expect(quest).toBeDefined();
    expect(quest.category).toBe('guild');
    expect(quest.guild).toBe(guild);
  });

  it('sets quest name to the provided title', () => {
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      spiritStones,
      sectFavour,
      approval,
      guild,
      realm,
    );
    expect(quest.name).toBe(title);
  });

  it('sets quest description to the provided description', () => {
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      spiritStones,
      sectFavour,
      approval,
      guild,
      realm,
    );
    expect(quest.description).toEqual(description);
  });

  it('has exactly one step of kind event', () => {
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      spiritStones,
      sectFavour,
      approval,
      guild,
      realm,
    );
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('places the event at the given location', () => {
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      spiritStones,
      sectFavour,
      approval,
      guild,
      realm,
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      expect(step.event.location).toBe(location);
    }
  });

  it('numEnemies = 1 + randomInt(0,2) + realmIndex (bodyForging, mock=1 → 3)', () => {
    mockRandomIntValue = 1;
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      spiritStones,
      sectFavour,
      approval,
      guild,
      'bodyForging',
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const combatStep = step.event.steps.find((s) => s.kind === 'combat');
      if (combatStep?.kind === 'combat') {
        // 1 + 1(mock) + 1(bodyForging index) = 3
        expect(combatStep.numEnemies).toBe(3);
      }
    }
  });

  it('numEnemies scales with realm (soulAscension, mock=0 → 10)', () => {
    mockRandomIntValue = 0;
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      spiritStones,
      sectFavour,
      approval,
      guild,
      'soulAscension',
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const combatStep = step.event.steps.find((s) => s.kind === 'combat');
      if (combatStep?.kind === 'combat') {
        // 1 + 0(mock) + 9(soulAscension index) = 10
        expect(combatStep.numEnemies).toBe(10);
      }
    }
  });

  it('numEnemies minimum is 1 for mundane realm with randomInt=0', () => {
    mockRandomIntValue = 0;
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      spiritStones,
      sectFavour,
      approval,
      guild,
      'mundane',
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const combatStep = step.event.steps.find((s) => s.kind === 'combat');
      if (combatStep?.kind === 'combat') {
        // 1 + 0(mock) + 0(mundane index) = 1
        expect(combatStep.numEnemies).toBe(1);
      }
    }
  });

  it('includes intro steps before the combat step', () => {
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      spiritStones,
      sectFavour,
      approval,
      guild,
      realm,
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      expect(step.event.steps[0]).toEqual(introSteps[0]);
    }
  });

  it('includes questCompleteSteps in the victory branch', () => {
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      spiritStones,
      sectFavour,
      approval,
      guild,
      realm,
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const combatStep = step.event.steps.find((s) => s.kind === 'combat');
      if (combatStep?.kind === 'combat') {
        const completeText = combatStep.victory.find(
          (s) => s.kind === 'text' && s.text === questCompleteSteps[0].text,
        );
        expect(completeText).toBeDefined();
      }
    }
  });

  it('victory branch moves player to Scenic Tavern', () => {
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      spiritStones,
      sectFavour,
      approval,
      guild,
      realm,
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const combatStep = step.event.steps.find((s) => s.kind === 'combat');
      if (combatStep?.kind === 'combat') {
        const locationStep = combatStep.victory.find((s) => s.kind === 'location');
        expect(locationStep).toBeDefined();
        if (locationStep?.kind === 'location') {
          expect(locationStep.location).toBe('Scenic Tavern');
        }
      }
    }
  });

  it('defeat branch includes an exit step', () => {
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      spiritStones,
      sectFavour,
      approval,
      guild,
      realm,
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const combatStep = step.event.steps.find((s) => s.kind === 'combat');
      if (combatStep?.kind === 'combat') {
        const exitStep = combatStep.defeat.find((s) => s.kind === 'exit');
        expect(exitStep).toBeDefined();
      }
    }
  });

  it('computes money reward deterministically (randomiseReward(200, CaravanLoc) = 371)', () => {
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      200,
      sectFavour,
      approval,
      guild,
      realm,
    );
    const moneyReward = quest.rewards.find((r) => r.kind === 'money') as {
      kind: 'money';
      amount: number;
    };
    expect(moneyReward.amount).toBe(371);
  });

  it('computes favour reward deterministically (randomiseReward(100, CaravanLoc) = 186)', () => {
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      spiritStones,
      100,
      approval,
      guild,
      realm,
    );
    const favourReward = quest.rewards.find((r) => r.kind === 'favour') as {
      kind: 'favour';
      amount: number;
    };
    expect(favourReward.amount).toBe(186);
  });

  it('has money, favour, and approval rewards', () => {
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      spiritStones,
      sectFavour,
      approval,
      guild,
      realm,
    );
    const kinds = quest.rewards.map((r) => r.kind);
    expect(kinds).toContain('money');
    expect(kinds).toContain('favour');
    expect(kinds).toContain('approval');
  });

  it('sets approval reward guild to the provided guild', () => {
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      spiritStones,
      sectFavour,
      approval,
      'SpecialGuild',
      realm,
    );
    const approvalReward = quest.rewards.find((r) => r.kind === 'approval') as {
      kind: 'approval';
      amount: number;
      guild: string;
    };
    expect(approvalReward.guild).toBe('SpecialGuild');
  });

  it('reward amounts match the victory-step strings', () => {
    const quest = createCaravanQuest(
      location,
      title,
      description,
      introSteps,
      [makeMonster()],
      questCompleteSteps,
      200,
      100,
      approval,
      guild,
      realm,
    );
    const moneyReward = quest.rewards.find((r) => r.kind === 'money') as {
      kind: 'money';
      amount: number;
    };
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const combatStep = step.event.steps.find((s) => s.kind === 'combat');
      if (combatStep?.kind === 'combat') {
        const moneyStep = combatStep.victory.find((s) => s.kind === 'money');
        if (moneyStep?.kind === 'money') {
          expect(moneyStep.amount).toBe('' + moneyReward.amount);
        }
      }
    }
  });
});

// ---------------------------------------------------------------------------
// createTwistedCullingQuest
// ---------------------------------------------------------------------------

describe('createTwistedCullingQuest', () => {
  const location = makeLocation({ name: 'Forest Path', displayName: undefined });
  const intro = 'A faint corruption mars the treeline ahead.';
  const spiritStones = 100;
  const sectFavour = 50;
  const approval = 5;
  const guild = 'CullingOrder';

  it('returns a Quest object with category guild', () => {
    const quest = createTwistedCullingQuest(
      location,
      intro,
      makeMonster(),
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    expect(quest).toBeDefined();
    expect(quest.category).toBe('guild');
    expect(quest.guild).toBe(guild);
  });

  it('quest name is hunt_twisted_<twistedName>', () => {
    const quest = createTwistedCullingQuest(
      location,
      intro,
      makeMonster(),
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    expect(quest.name).toBe('hunt_twisted_Twisted Forest Boar');
  });

  it('displayName is a translatable wrapping the twisted monster name', () => {
    const quest = createTwistedCullingQuest(
      location,
      intro,
      makeMonster(),
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const displayName = quest.displayName as TranslatableString;
    expect(displayName._translatable).toBe(true);
    // displayName = tr('Hunt: {monster_name}', {monster_name: tr('Twisted {name}', {name: 'Forest Boar'})})
    const monsterNameVar = displayName.variables?.monster_name as TranslatableString;
    expect(monsterNameVar._translatable).toBe(true);
    expect(monsterNameVar.key).toBe('Twisted {name}');
    expect(monsterNameVar.variables?.name).toBe('Forest Boar');
  });

  it('uses monster displayName in displayName when available', () => {
    const monsterDisplayName: TranslatableString = { _translatable: true, key: 'Striped Boar' };
    const monster = makeMonster({ displayName: monsterDisplayName });
    const quest = createTwistedCullingQuest(
      location,
      intro,
      monster,
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const questDisplayName = quest.displayName as TranslatableString;
    const monsterNameVar = questDisplayName.variables?.monster_name as TranslatableString;
    // monster_name = tr('Twisted {name}', {name: {_translatable:true, key:'Striped Boar'}})
    expect(monsterNameVar._translatable).toBe(true);
    expect(monsterNameVar.key).toBe('Twisted {name}');
    const nameVar = monsterNameVar.variables?.name as TranslatableString;
    expect(nameVar._translatable).toBe(true);
    expect(nameVar.key).toBe('Striped Boar');
  });

  it('has exactly one step of kind event', () => {
    const quest = createTwistedCullingQuest(
      location,
      intro,
      makeMonster(),
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    expect(quest.steps).toHaveLength(1);
    expect(quest.steps[0].kind).toBe('event');
  });

  it('event is placed at the given location name', () => {
    const quest = createTwistedCullingQuest(
      location,
      intro,
      makeMonster(),
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      expect(step.event.location).toBe('Forest Path');
    }
  });

  it('combat step has numEnemies = 1', () => {
    const quest = createTwistedCullingQuest(
      location,
      intro,
      makeMonster(),
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const combatStep = step.event.steps.find((s) => s.kind === 'combat');
      if (combatStep?.kind === 'combat') {
        expect(combatStep.numEnemies).toBe(1);
      }
    }
  });

  it('combat step uses the twisted monster', () => {
    const quest = createTwistedCullingQuest(
      location,
      intro,
      makeMonster(),
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const combatStep = step.event.steps.find((s) => s.kind === 'combat');
      if (combatStep?.kind === 'combat') {
        expect(combatStep.enemies[0].name).toBe('Twisted Forest Boar');
      }
    }
  });

  it('intro text appears as the first event step', () => {
    const quest = createTwistedCullingQuest(
      location,
      intro,
      makeMonster(),
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const firstStep = step.event.steps[0];
      expect(firstStep.kind).toBe('text');
      if (firstStep.kind === 'text') {
        expect(firstStep.text).toBe(intro);
      }
    }
  });

  it('defeat branch has an exit step', () => {
    const quest = createTwistedCullingQuest(
      location,
      intro,
      makeMonster(),
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const combatStep = step.event.steps.find((s) => s.kind === 'combat');
      if (combatStep?.kind === 'combat') {
        const exitStep = combatStep.defeat.find((s) => s.kind === 'exit');
        expect(exitStep).toBeDefined();
      }
    }
  });

  it('computes money reward deterministically (randomiseReward(100, "Twisted Forest Boar") = 158)', () => {
    const quest = createTwistedCullingQuest(
      location,
      intro,
      makeMonster(),
      100,
      sectFavour,
      approval,
      guild,
    );
    const moneyReward = quest.rewards.find((r) => r.kind === 'money') as {
      kind: 'money';
      amount: number;
    };
    expect(moneyReward.amount).toBe(158);
  });

  it('computes favour reward deterministically (randomiseReward(50, "Twisted Forest Boar") = 79)', () => {
    const quest = createTwistedCullingQuest(
      location,
      intro,
      makeMonster(),
      spiritStones,
      50,
      approval,
      guild,
    );
    const favourReward = quest.rewards.find((r) => r.kind === 'favour') as {
      kind: 'favour';
      amount: number;
    };
    expect(favourReward.amount).toBe(79);
  });

  it('has money, favour, and approval rewards', () => {
    const quest = createTwistedCullingQuest(
      location,
      intro,
      makeMonster(),
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const kinds = quest.rewards.map((r) => r.kind);
    expect(kinds).toContain('money');
    expect(kinds).toContain('favour');
    expect(kinds).toContain('approval');
  });

  it('approval reward uses provided guild', () => {
    const quest = createTwistedCullingQuest(
      location,
      intro,
      makeMonster(),
      spiritStones,
      sectFavour,
      approval,
      'SilentOrder',
    );
    const approvalReward = quest.rewards.find((r) => r.kind === 'approval') as {
      kind: 'approval';
      amount: number;
      guild: string;
    };
    expect(approvalReward.guild).toBe('SilentOrder');
  });

  it('approval reward amount matches the provided approval', () => {
    const quest = createTwistedCullingQuest(
      location,
      intro,
      makeMonster(),
      spiritStones,
      sectFavour,
      8,
      guild,
    );
    const approvalReward = quest.rewards.find((r) => r.kind === 'approval') as {
      kind: 'approval';
      amount: number;
      guild: string;
    };
    expect(approvalReward.amount).toBe(8);
  });

  it('reward amount matches the victory-step money string', () => {
    const quest = createTwistedCullingQuest(
      location,
      intro,
      makeMonster(),
      100,
      sectFavour,
      approval,
      guild,
    );
    const moneyReward = quest.rewards.find((r) => r.kind === 'money') as {
      kind: 'money';
      amount: number;
    };
    const step = quest.steps[0];
    if (step.kind === 'event') {
      const combatStep = step.event.steps.find((s) => s.kind === 'combat');
      if (combatStep?.kind === 'combat') {
        const moneyStep = combatStep.victory.find((s) => s.kind === 'money');
        if (moneyStep?.kind === 'money') {
          expect(moneyStep.amount).toBe('' + moneyReward.amount);
        }
      }
    }
  });

  it('does not mutate the original monster', () => {
    const original = makeMonster({ name: 'Forest Boar', imageScale: 1 });
    createTwistedCullingQuest(location, intro, original, spiritStones, sectFavour, approval, guild);
    expect(original.name).toBe('Forest Boar');
    expect(original.imageScale).toBe(1);
  });

  it('uses location displayName in description when available', () => {
    const locWithDisplay = makeLocation({
      name: 'Forest Path',
      displayName: { _translatable: true, key: 'The Ancient Forest' } as TranslatableString,
    });
    const quest = createTwistedCullingQuest(
      locWithDisplay,
      intro,
      makeMonster(),
      spiritStones,
      sectFavour,
      approval,
      guild,
    );
    const desc = quest.description as TranslatableString;
    expect(desc._translatable).toBe(true);
    const locationVar = desc.variables?.location as TranslatableString;
    expect(locationVar._translatable).toBe(true);
    expect(locationVar.key).toBe('The Ancient Forest');
  });
});
