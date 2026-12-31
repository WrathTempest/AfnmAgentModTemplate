import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { analyzeDefeat, selectSuggestionToDisplay, DefeatSuggestion } from './defeatAnalysis';
import type { CurrentCombatState, CombatLogEntry } from '../types/combat';
import type { CombatEntity, PlayerEntity, EnemyEntity } from '../types/entity';
import type { Buff } from '../types/buff';
import type { CombatStatsMap } from '../types/stat';
import { combatStatistics } from '../types/stat';
import type { CombatPillItem } from '../types/item';
import { itemMap } from '../data/items/items';
import { getFullItem } from '../util/getFullItem';
import { isBuffAlreadyActive } from './itemBuffUtils';

// Keep item expansion and active-buff eligibility controllable in these tests.
vi.mock('../util/getFullItem', () => ({ getFullItem: vi.fn() }));
vi.mock('./itemBuffUtils', () => ({
  getBuffsFromEffects: vi.fn().mockReturnValue([]),
  isBuffAlreadyActive: vi.fn().mockReturnValue(false),
}));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeStats(overrides: Partial<CombatStatsMap> = {}): CombatStatsMap {
  const base = combatStatistics.reduce<Record<string, number>>((acc, stat) => {
    acc[stat] = 0;
    return acc;
  }, {});
  return { ...base, ...overrides } as CombatStatsMap;
}

function makePlayerState(overrides: Partial<CombatEntity> = {}): CombatEntity {
  return {
    entityType: 'Player',
    image: 'player.png',
    realm: 'bodyForging',
    realmProgress: 'Early',
    stats: makeStats(),
    stance: { name: 'Default Stance', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
    ...overrides,
  };
}

function makePlayer(overrides: Partial<PlayerEntity> = {}): PlayerEntity {
  return {
    imageIndex: 0,
    realm: 'bodyForging',
    realmProgress: 'Early',
    qi: 0,
    hp: 100,
    sex: 'male',
    forename: 'Test',
    surname: 'Player',
    physicalStats: {
      eyes: 10,
      meridians: 10,
      dantian: 10,
      muscles: 10,
      digestion: 10,
      flesh: 10,
    },
    socialStats: {
      age: 18,
      lifespan: 100,
      charisma: 10,
      battlesense: 10,
      craftskill: 10,
      artefactslots: 2,
      talismanslots: 2,
      condenseEfficiency: 0,
      pillsPerRound: 0,
      pillReplication: 0,
    },
    affinities: {
      fist: 0,
      blossom: 0,
      weapon: 0,
      cloud: 0,
      blood: 0,
      celestial: 0,
      none: 0,
    },
    reputation: {},
    stances: [],
    knownTechniques: [],
    clothing: undefined,
    talismans: [undefined, undefined],
    artefacts: [undefined, undefined],
    cauldron: undefined,
    flame: undefined,
    mount: undefined,
    craftingLoadout: [],
    craftingTechniques: [],
    destiny: [],
    background: [],
    ...overrides,
  };
}

function makeEnemy(overrides: Partial<EnemyEntity> = {}): EnemyEntity {
  return {
    name: 'Test Beast',
    image: 'beast.png',
    imageScale: 1,
    realm: 'bodyForging',
    realmProgress: 'Early',
    difficulty: 'medium',
    battleLength: 'short',
    stances: [],
    stanceRotation: [],
    rotationOverrides: [],
    drops: [],
    ...overrides,
  };
}

function makeState(overrides: Partial<CurrentCombatState> = {}): CurrentCombatState {
  return {
    player: makePlayer(),
    playerState: makePlayerState(),
    breakthrough: undefined,
    playerStanceData: undefined,
    enemies: [],
    foughtEnemies: [],
    enemyState: undefined,
    lastEnemyStance: undefined,
    currentPhase: 0,
    allPhases: [],
    phaseTransitioning: false,
    roundNum: 5,
    roundState: undefined,
    consumedPills: 0,
    playerEffectTracking: {},
    enemyEffectTracking: {},
    stanceTracking: {},
    partyStanceTracking: {},
    pillTracking: {},
    autoUseRowTracking: {},
    inventoryItems: [],
    loot: [],
    kills: [],
    qi: 0,
    combatState: 'defeat',
    combatLog: [],
    precalculatedLoot: [],
    lootBurstTriggered: false,
    lootBurstQueue: [],
    gameFlags: {},
    ...overrides,
  };
}

function makeLogEntry(overrides: Partial<CombatLogEntry> = {}): CombatLogEntry {
  return {
    path: 'test.path',
    entity: 'Player',
    message: '',
    ...overrides,
  };
}

function makeBuff(overrides: Partial<Buff> = {}): Buff {
  return {
    name: 'Test Buff',
    icon: '',
    canStack: true,
    stats: undefined,
    stacks: 1,
    ...overrides,
  };
}

describe('unused combat pill advice', () => {
  const pill: CombatPillItem = {
    name: 'Defeat analysis test pill',
    kind: 'pill',
    pillKind: 'combat',
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
    toxicity: 10,
    effects: [],
  };
  beforeEach(() => {
    itemMap[pill.name] = pill;
    vi.mocked(getFullItem).mockReset().mockReturnValue(pill);
    vi.mocked(isBuffAlreadyActive).mockReturnValue(false);
  });
  afterEach(() => {
    delete itemMap[pill.name];
    vi.mocked(getFullItem).mockReset();
    vi.mocked(isBuffAlreadyActive).mockReturnValue(false);
  });
  const hasPillAdvice = (state: CurrentCombatState) =>
    analyzeDefeat(state).some((suggestion) => suggestion.details.includes('unused combat pills'));

  it('never expands non-pill inventory entries, including generated manuals', () => {
    const state = makeState({
      inventoryItems: Array.from({ length: 12000 }, (_, index) => ({
        name: `Generated manual ${index}`,
        stacks: 1,
      })),
    });
    expect(hasPillAdvice(state)).toBe(false);
    expect(getFullItem).not.toHaveBeenCalled();
  });

  it('preserves aggregate stack and consumed counts across item variants', () => {
    const state = makeState({
      inventoryItems: [
        { name: pill.name, stacks: 2 },
        { name: pill.name, stacks: 3, hiddenPotential: 20 },
      ],
      pillTracking: {
        normal: { name: pill.name, stacks: 2 },
        variant: { name: pill.name, stacks: 2, hiddenPotential: 20 },
      },
      playerState: makePlayerState({ stats: makeStats({ maxtoxicity: 100 }) }),
    });
    const advice = analyzeDefeat(state).find((suggestion) =>
      suggestion.details.includes('unused combat pills'),
    );
    expect(advice?.details).toContain('2 unused combat pills');
    expect(getFullItem).toHaveBeenCalledWith(state.inventoryItems?.[1]);
    state.pillTracking.variant.stacks++;
    expect(hasPillAdvice(state)).toBe(false);
  });

  it('checks expanded variant toxicity, resistance and already-active buffs', () => {
    const state = makeState({
      inventoryItems: [{ name: pill.name, stacks: 1, hiddenPotential: 20 }],
      playerState: makePlayerState({
        stats: makeStats({ toxicity: 90, maxtoxicity: 100, resistance: 50 }),
      }),
    });
    vi.mocked(getFullItem).mockReturnValue({ ...pill, toxicity: 21 });
    expect(hasPillAdvice(state)).toBe(false);
    vi.mocked(getFullItem).mockReturnValue({ ...pill, toxicity: 20 });
    expect(hasPillAdvice(state)).toBe(true);
    vi.mocked(isBuffAlreadyActive).mockReturnValue(true);
    expect(hasPillAdvice(state)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// analyzeDefeat
// ---------------------------------------------------------------------------

describe('analyzeDefeat', () => {
  it('returns empty array when playerState is undefined', () => {
    const state = makeState({ playerState: undefined });
    expect(analyzeDefeat(state)).toEqual([]);
  });

  it('returns empty array when player is undefined', () => {
    const state = makeState({ player: undefined });
    expect(analyzeDefeat(state)).toEqual([]);
  });

  it('always includes general fallback suggestions', () => {
    // Use a player with all equipment filled so no 'fix' checks trigger
    const state = makeState({
      player: makePlayer({
        clothing: { name: 'Silk Robe' },
        talismans: [{ name: 'Jade Pendant' }],
        artefacts: [{ name: 'Spirit Sword' }],
      }),
    });
    const suggestions = analyzeDefeat(state);
    expect(suggestions.length).toBeGreaterThanOrEqual(3);
    // With no issues, all suggestions are fallback 'suggestion' category
    expect(suggestions.every((s) => s.category === 'suggestion')).toBe(true);
  });

  // --- checkResourceFailures ---

  it('detects resource failure when combatLog shows a technique failing due to insufficient resource', () => {
    const state = makeState({
      combatLog: [
        // First, a successful execution to set lastPlayerTechnique
        makeLogEntry({ entity: 'Player', meta: { techniqueName: 'Iron Fist', failed: false } }),
        // Then a failure referencing the resource
        makeLogEntry({
          entity: 'Player',
          meta: { techniqueName: 'Iron Fist', failed: true, failedResource: 'Qi' },
        }),
      ],
    });
    const suggestions = analyzeDefeat(state);
    const fix = suggestions.find((s) => s.category === 'fix' && s.headline.includes('Iron Fist'));
    expect(fix).toBeDefined();
  });

  it('does not flag resource failures when combatLog is empty', () => {
    const state = makeState({ combatLog: [] });
    const suggestions = analyzeDefeat(state);
    const resourceFix = suggestions.find(
      (s) => s.category === 'fix' && s.headline.includes('needed more'),
    );
    expect(resourceFix).toBeUndefined();
  });

  // --- checkSelfDamageKill ---

  it('detects self-damage killing blow', () => {
    const state = makeState({
      combatLog: [
        makeLogEntry({ entity: 'Player', meta: { techniqueName: 'Burning Palm', failed: false } }),
        makeLogEntry({
          path: 'damage',
          entity: 'Player',
          message: '',
          effects: { source: 'player', damage: 50 },
          meta: { selfDamage: true, remainingHp: 0 },
        }),
      ],
    });
    const suggestions = analyzeDefeat(state);
    const fix = suggestions.find((s) => s.category === 'fix' && s.headline.includes('self-damage'));
    expect(fix).toBeDefined();
    expect(fix?.details).toContain('Burning Palm');
  });

  it('does not flag self-damage when killing blow was from opponent', () => {
    const state = makeState({
      combatLog: [
        makeLogEntry({
          path: 'damage',
          entity: 'Player',
          message: '',
          effects: { source: 'enemy', damage: 100 },
          meta: { selfDamage: false, remainingHp: 0 },
        }),
      ],
    });
    const suggestions = analyzeDefeat(state);
    const selfDamageFix = suggestions.find((s) => s.headline.includes('self-damage'));
    expect(selfDamageFix).toBeUndefined();
  });

  // --- checkEmptyEquipmentSlots ---

  it('detects missing clothing slot', () => {
    const state = makeState({
      player: makePlayer({ clothing: undefined }),
    });
    const suggestions = analyzeDefeat(state);
    const fix = suggestions.find(
      (s) => s.category === 'fix' && s.headline.includes('empty equipment'),
    );
    expect(fix).toBeDefined();
  });

  it('detects multiple empty equipment slots and lists them', () => {
    const state = makeState({
      player: makePlayer({
        clothing: undefined,
        talismans: [undefined, undefined],
        artefacts: [undefined, undefined],
      }),
    });
    const suggestions = analyzeDefeat(state);
    const fix = suggestions.find((s) => s.headline.includes('empty equipment'));
    expect(fix).toBeDefined();
    expect(fix?.details).toContain('clothing');
    expect(fix?.details).toContain('talisman');
    expect(fix?.details).toContain('artefact');
  });

  it('does not flag empty equipment when all slots are filled', () => {
    const state = makeState({
      player: makePlayer({
        clothing: { name: 'Silk Robe' },
        talismans: [{ name: 'Jade Pendant' }],
        artefacts: [{ name: 'Spirit Sword' }],
      }),
    });
    const suggestions = analyzeDefeat(state);
    const emptyFix = suggestions.find((s) => s.headline.includes('empty equipment'));
    expect(emptyFix).toBeUndefined();
  });

  // --- checkStancePositionFailures ---

  it('detects opener placed in wrong position', () => {
    const state = makeState({
      combatLog: [
        makeLogEntry({
          entity: 'Player',
          meta: {
            techniqueName: 'Thunder Palm',
            failed: true,
            failedResource: 'stance:opener',
          },
        }),
      ],
    });
    const suggestions = analyzeDefeat(state);
    const fix = suggestions.find(
      (s) => s.category === 'fix' && s.headline.includes('Thunder Palm'),
    );
    expect(fix).toBeDefined();
    expect(fix?.details).toContain('opener');
  });

  it('detects finisher placed in wrong position', () => {
    const state = makeState({
      combatLog: [
        makeLogEntry({
          entity: 'Player',
          meta: {
            techniqueName: 'Final Strike',
            failed: true,
            failedResource: 'stance:finisher',
          },
        }),
      ],
    });
    const suggestions = analyzeDefeat(state);
    const fix = suggestions.find(
      (s) => s.category === 'fix' && s.headline.includes('Final Strike'),
    );
    expect(fix).toBeDefined();
    expect(fix?.details).toContain('finisher');
  });

  // --- checkElementDisabled ---

  it('detects element disabled when a technique fails due to element restriction', () => {
    const state = makeState({
      combatLog: [
        makeLogEntry({
          entity: 'Player',
          meta: {
            techniqueName: 'Cloud Strike',
            failed: true,
            failedResource: 'element:cloud',
          },
        }),
      ],
    });
    const suggestions = analyzeDefeat(state);
    const fix = suggestions.find((s) => s.category === 'fix' && s.headline.includes('cloud'));
    expect(fix).toBeDefined();
    expect(fix?.category).toBe('fix');
  });

  it('does not flag element disabled when no element failures occurred', () => {
    const state = makeState({ combatLog: [] });
    const suggestions = analyzeDefeat(state);
    const elementFix = suggestions.find((s) => s.headline.includes('techniques are disabled'));
    expect(elementFix).toBeUndefined();
  });

  // --- checkDropletShortage ---

  it('detects droplet shortage when stance uses droplets and player ran dry', () => {
    const state = makeState({
      playerState: makePlayerState({
        stats: makeStats({ qiDroplets: 0 }),
        stance: {
          name: 'Droplet Stance',
          techniques: [{ name: 'Droplet Strike', dropletCost: 1 } as never],
        },
      }),
      combatLog: [
        makeLogEntry({
          entity: 'Player',
          meta: { techniqueName: 'Droplet Strike', failed: true, failedResource: 'Qi Droplets' },
        }),
      ],
    });
    const suggestions = analyzeDefeat(state);
    const fix = suggestions.find((s) => s.category === 'fix' && s.headline.includes('Qi Droplets'));
    expect(fix).toBeDefined();
  });

  it('does not flag droplet shortage when player still has droplets remaining', () => {
    const state = makeState({
      playerState: makePlayerState({
        stats: makeStats({ qiDroplets: 5 }),
        stance: {
          name: 'Droplet Stance',
          techniques: [{ name: 'Droplet Strike', dropletCost: 1 } as never],
        },
      }),
      combatLog: [
        makeLogEntry({
          entity: 'Player',
          meta: { techniqueName: 'Droplet Strike', failed: true, failedResource: 'Qi Droplets' },
        }),
      ],
    });
    const suggestions = analyzeDefeat(state);
    const fix = suggestions.find((s) => s.headline.includes('Qi Droplets'));
    expect(fix).toBeUndefined();
  });

  it('does not flag droplet shortage when stance has no droplet techniques', () => {
    const state = makeState({
      playerState: makePlayerState({
        stats: makeStats({ qiDroplets: 0 }),
        stance: {
          name: 'Normal Stance',
          techniques: [{ name: 'Basic Strike', dropletCost: 0 } as never],
        },
      }),
      combatLog: [
        makeLogEntry({
          entity: 'Player',
          meta: { techniqueName: 'Basic Strike', failed: true, failedResource: 'Qi Droplets' },
        }),
      ],
    });
    const suggestions = analyzeDefeat(state);
    const fix = suggestions.find((s) => s.headline.includes('Qi Droplets'));
    expect(fix).toBeUndefined();
  });

  // --- checkRealmMismatch ---

  it('suggests realm advancement when enemy realm is higher than player', () => {
    const state = makeState({
      playerState: makePlayerState({ realm: 'bodyForging' }),
      enemies: [makeEnemy({ realm: 'pillarCreation', name: 'Stone Golem' })],
    });
    const suggestions = analyzeDefeat(state);
    const suggestion = suggestions.find(
      (s) => s.category === 'suggestion' && s.headline.includes('realm is too low'),
    );
    expect(suggestion).toBeDefined();
    expect(suggestion?.details).toContain('Stone Golem');
  });

  it('does not suggest realm advancement when enemy realm equals player realm', () => {
    const state = makeState({
      playerState: makePlayerState({ realm: 'bodyForging' }),
      enemies: [makeEnemy({ realm: 'bodyForging' })],
    });
    const suggestions = analyzeDefeat(state);
    const mismatch = suggestions.find((s) => s.headline.includes('realm is too low'));
    expect(mismatch).toBeUndefined();
  });

  it('does not suggest realm advancement when enemy realm is lower than player', () => {
    const state = makeState({
      playerState: makePlayerState({ realm: 'pillarCreation' }),
      enemies: [makeEnemy({ realm: 'bodyForging' })],
    });
    const suggestions = analyzeDefeat(state);
    const mismatch = suggestions.find((s) => s.headline.includes('realm is too low'));
    expect(mismatch).toBeUndefined();
  });

  it('does not suggest realm advancement when enemy list is empty', () => {
    const state = makeState({
      playerState: makePlayerState({ realm: 'bodyForging' }),
      enemies: [],
    });
    const suggestions = analyzeDefeat(state);
    const mismatch = suggestions.find((s) => s.headline.includes('realm is too low'));
    expect(mismatch).toBeUndefined();
  });

  // --- checkExcessiveResourceStacks ---

  it('suggests reducing resource generation when buff has over 15 stacks and effectHint', () => {
    const state = makeState({
      playerState: makePlayerState({
        buffs: [
          makeBuff({
            name: 'Flame Essence',
            flag: 'different_flag',
            stacks: 20,
            effectHint: 'Consumed to amplify the next strike',
            stats: undefined,
          }),
        ],
      }),
    });
    const suggestions = analyzeDefeat(state);
    const suggestion = suggestions.find(
      (s) => s.category === 'suggestion' && s.headline.includes('Flame Essence'),
    );
    expect(suggestion).toBeDefined();
    expect(suggestion?.headline).toContain('20');
  });

  it('does not flag buff with 14 stacks (threshold is 15)', () => {
    const state = makeState({
      playerState: makePlayerState({
        buffs: [
          makeBuff({
            name: 'Minor Essence',
            stacks: 14,
            effectHint: 'Consumed to boost',
            stats: undefined,
          }),
        ],
      }),
    });
    const suggestions = analyzeDefeat(state);
    const excess = suggestions.find((s) => s.headline.includes('Minor Essence'));
    expect(excess).toBeUndefined();
  });

  it('does not flag resource buffs that have passive stat bonuses', () => {
    const state = makeState({
      playerState: makePlayerState({
        buffs: [
          makeBuff({
            name: 'Empowered State',
            stacks: 20,
            effectHint: 'Grants power',
            stats: { power: { value: 100, stat: 'power' } },
          }),
        ],
      }),
    });
    const suggestions = analyzeDefeat(state);
    const excess = suggestions.find((s) => s.headline.includes('Empowered State'));
    expect(excess).toBeUndefined();
  });

  it('does not flag buff without effectHint', () => {
    const state = makeState({
      playerState: makePlayerState({
        buffs: [
          makeBuff({
            name: 'Unnamed Buff',
            stacks: 20,
            effectHint: undefined,
            stats: undefined,
          }),
        ],
      }),
    });
    const suggestions = analyzeDefeat(state);
    const excess = suggestions.find((s) => s.headline.includes('Unnamed Buff'));
    expect(excess).toBeUndefined();
  });

  // --- checkEnemyBigHitter ---

  it('flags enemy technique that dealt over 50% of total damage taken', () => {
    const state = makeState({
      playerState: makePlayerState({
        effectTracking: {
          'Death Strike': {
            icon: '',
            background: '',
            damage: 0,
            damageToHealth: 0,
            healing: 0,
            barrier: 0,
            temphp: 0,
            damageTaken: 800,
            intercepted: 0,
            selfDamageToHealth: 0,
          },
          'Minor Scratch': {
            icon: '',
            background: '',
            damage: 0,
            damageToHealth: 0,
            healing: 0,
            barrier: 0,
            temphp: 0,
            damageTaken: 200,
            intercepted: 0,
            selfDamageToHealth: 0,
          },
        },
      }),
      // Provide log with Death Strike in rounds 1 and 3 (not consecutive) so it's not filtered out
      combatLog: [
        makeLogEntry({
          entity: 'Enemy',
          meta: { techniqueName: 'Death Strike', failed: false },
        }),
        makeLogEntry({ meta: { roundEnd: true } }),
        makeLogEntry({
          entity: 'Enemy',
          meta: { techniqueName: 'Minor Scratch', failed: false },
        }),
        makeLogEntry({ meta: { roundEnd: true } }),
        makeLogEntry({
          entity: 'Enemy',
          meta: { techniqueName: 'Death Strike', failed: false },
        }),
      ],
    });
    const suggestions = analyzeDefeat(state);
    const suggestion = suggestions.find(
      (s) => s.category === 'suggestion' && s.headline.includes('Death Strike'),
    );
    expect(suggestion).toBeDefined();
    expect(suggestion?.headline).toContain('80%');
  });

  it('does not flag big hitter when damage is spread across multiple sources below 50%', () => {
    const state = makeState({
      playerState: makePlayerState({
        effectTracking: {
          'Strike A': {
            icon: '',
            background: '',
            damage: 0,
            damageToHealth: 0,
            healing: 0,
            barrier: 0,
            temphp: 0,
            damageTaken: 400,
            intercepted: 0,
            selfDamageToHealth: 0,
          },
          'Strike B': {
            icon: '',
            background: '',
            damage: 0,
            damageToHealth: 0,
            healing: 0,
            barrier: 0,
            temphp: 0,
            damageTaken: 400,
            intercepted: 0,
            selfDamageToHealth: 0,
          },
          'Strike C': {
            icon: '',
            background: '',
            damage: 0,
            damageToHealth: 0,
            healing: 0,
            barrier: 0,
            temphp: 0,
            damageTaken: 200,
            intercepted: 0,
            selfDamageToHealth: 0,
          },
        },
      }),
      combatLog: [],
    });
    const suggestions = analyzeDefeat(state);
    const bigHitter = suggestions.find(
      (s) => s.headline.includes('dealt') && s.headline.includes('of their damage'),
    );
    expect(bigHitter).toBeUndefined();
  });

  it('does not flag big hitter when effectTracking is empty', () => {
    const state = makeState({
      playerState: makePlayerState({ effectTracking: {} }),
    });
    const suggestions = analyzeDefeat(state);
    const bigHitter = suggestions.find(
      (s) => s.headline.includes('dealt') && s.headline.includes('of their damage'),
    );
    expect(bigHitter).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// selectSuggestionToDisplay
// ---------------------------------------------------------------------------

describe('selectSuggestionToDisplay', () => {
  it('returns undefined for an empty suggestions list', () => {
    expect(selectSuggestionToDisplay([])).toBeUndefined();
  });

  it('returns a fix category suggestion when fixes are present', () => {
    const suggestions: DefeatSuggestion[] = [
      { headline: 'Fix this', details: '', category: 'fix' },
      { headline: 'Try this', details: '', category: 'suggestion' },
    ];
    const result = selectSuggestionToDisplay(suggestions);
    expect(result?.category).toBe('fix');
  });

  it('returns a suggestion when no fixes are present', () => {
    const suggestions: DefeatSuggestion[] = [
      { headline: 'Try something new', details: '', category: 'suggestion' },
      { headline: 'Also worth trying', details: '', category: 'suggestion' },
    ];
    const result = selectSuggestionToDisplay(suggestions);
    expect(result?.category).toBe('suggestion');
  });

  it('always picks from fixes when both fixes and suggestions are present', () => {
    const suggestions: DefeatSuggestion[] = [
      { headline: 'Improvement tip', details: '', category: 'suggestion' },
      { headline: 'Critical fix', details: '', category: 'fix' },
      { headline: 'Another fix', details: '', category: 'fix' },
    ];
    const result = selectSuggestionToDisplay(suggestions);
    expect(result?.category).toBe('fix');
  });

  it('returns one of the suggestions at random (no crash on multiple calls)', () => {
    const suggestions: DefeatSuggestion[] = [
      { headline: 'Tip A', details: '', category: 'suggestion' },
      { headline: 'Tip B', details: '', category: 'suggestion' },
      { headline: 'Tip C', details: '', category: 'suggestion' },
    ];
    // Run 10 times; all should be defined and valid category
    for (let i = 0; i < 10; i++) {
      const result = selectSuggestionToDisplay(suggestions);
      expect(result).toBeDefined();
      expect(result?.category).toBe('suggestion');
    }
  });
});
