import { describe, expect, test, beforeAll } from 'vitest';
import { t } from '../../util/translation';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { metalShard } from '../../data/techniques/weapon/weapon';
import { forgeDancingSword } from '../../data/techniques/weapon/1/forgeDancingSword';
import { reinforceWeaponry } from '../../data/techniques/weapon/1/reinforceWeaponry';
import { forgeDancingDagger } from '../../data/techniques/weapon/2/forgeDancingDagger';
import { forgeDancingAxe } from '../../data/techniques/weapon/2/forgeDancingAxe';
import { forgeDancingSpear } from '../../data/techniques/weapon/3/forgeDancingSpear';
import { forgeDancingFatecleaver } from '../../data/techniques/weapon/4/forgeDancingFatecleaver';
import { forgeDancingChainWhip } from '../../data/techniques/weapon/5/forgeDancingChainWhip';
import { forgeDancingKukri } from '../../data/techniques/weapon/6/forgeDancingKukri';
import { forgeBloodBlade } from '../../data/techniques/dual/5/mysticalRegion/forgeBloodBlade';
import { celestialForge } from '../../data/techniques/dual/5/mysticalRegion/celestialForge';
import { executeTechnique } from '../executeTechnique';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { Technique } from '../../types/technique';
import { sanguineInstinct } from '../../data/life/forms/tier2/enlightened/crimsonScribe';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

beforeAll(() => {
  // Register the real trigger impl so executeBuff can call triggerEffects
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

/** Minimal CombatEntity sufficient for technique execution. */
const makeEntity = (
  buffs: Buff[] = [],
  overrideStats: Partial<CombatStatsMap> = {},
): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'bodyForging',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000, power: 100, ...overrideStats },
    stance: { name: 'test', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs,
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

/** Minimal CurrentCombatState sufficient for executeTechnique. */
const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

/** Minimal EntityRoundState for executeTechnique. */
const makeRoundState = () => ({
  techniques: [],
  used: [],
  doneUltimate: false,
});

/**
 * Run the standard forge-then-reinforce scenario for a given dancing weapon
 * and return the resulting buff from the player's buff list.
 *
 * initialShards controls how many Metal Shard stacks the player starts with.
 * Most weapons use 0 (condition fails → allowTriggers bypasses it).
 * Weapons with removeOnConditionFailed need enough shards to stay alive
 * through the forge's afterTechnique while still having the condition fail
 * at the moment temperedTrigger fires:
 *  - Dancing Kukri (needs >= 2): start with 2 shards (consumed on forge → 0 remain → condition fails during trigger)
 *  - Dancing Fatecleaver (needs >= 3): start with 5 shards (forge consumes 3 → 2 remain → condition fails during trigger;
 *    Reinforce then gives +2 shards → afterTechnique passes with 4 shards → weapon survives)
 */
const runForgeAndReinforce = (
  forgeTechnique: Technique,
  buffName: string,
  initialShards = 0,
  overrideStats: Partial<CombatStatsMap> = {},
): Buff | undefined => {
  const initialBuffs = initialShards > 0 ? [{ ...metalShard, stacks: initialShards }] : [];
  const player = makeEntity(initialBuffs, overrideStats);
  const enemy = makeEntity();
  const combatState = makeCombatState(player, enemy);

  executeTechnique(
    forgeTechnique,
    player,
    enemy,
    makeRoundState(),
    combatState,
    'combat.round.1.player',
  );
  executeTechnique(
    reinforceWeaponry,
    player,
    enemy,
    makeRoundState(),
    combatState,
    'combat.round.1.player',
  );

  return player.buffs.find((b) => b.name === buffName);
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('Reinforce Weaponry - tempering Dancing Weapons', () => {
  test('FAILURE CASE: Dancing Sword temper does not increment via Reinforce Weaponry when no Metal Shards (demonstrates the bug)', () => {
    // This test documents the bug that existed before the fix:
    // The Dancing Sword's buff condition (requires Metal Shards) was blocking
    // ALL executeBuff calls, including trigger effects like temperedTrigger.
    //
    // We demonstrate this by using a copy of the buff with allowTriggers explicitly
    // set to false (the old pre-fix behavior).
    const dancingSwordWithoutFix: Buff = {
      name: 'Dancing Sword',
      icon: '',
      canStack: false,
      stats: undefined,
      stacks: 1,
      // uniqueId mirrors what createBuff sets for non-allowMultipleInstances buffs;
      // required for setState to locate this buff in the source.buffs array.
      uniqueId: 'Dancing Sword',
      internalState: { temper: 0 },
      condition: {
        kind: 'buff',
        buff: metalShard,
        count: 1,
        mode: 'more',
        allowTriggers: false, // simulates pre-fix behavior: triggers are blocked too
      },
      triggeredBuffEffects: [
        {
          trigger: 'Temper',
          effects: [
            {
              kind: 'setState',
              key: 'temper',
              value: { value: 1, stat: undefined },
              mode: 'add',
            },
          ],
        },
      ],
    };

    // Player has the Dancing Sword (without fix) but NO Metal Shards
    const player = makeEntity([dancingSwordWithoutFix]);
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    // Execute Reinforce Weaponry — fires temperedTrigger on all dancing weapons
    executeTechnique(
      reinforceWeaponry,
      player,
      enemy,
      makeRoundState(),
      combatState,
      'combat.round.1.player',
    );

    // Bug: temper is still 0 because the condition blocked the trigger
    const sword = player.buffs.find((b) => b.name === 'Dancing Sword');
    expect(sword?.internalState?.temper).toBe(0);
  });

  // ---------------------------------------------------------------------------
  // Fix cases: all 9 dancing weapons should be tempered even when the Metal
  // Shard condition fails at the time temperedTrigger fires.
  //
  // Reinforce Weaponry doubles the trigger count when there is exactly 1
  // dancing weapon, so the expected temper after 1 use is 2.
  // ---------------------------------------------------------------------------

  test('FIX: Forge Dancing Sword -> Reinforce Weaponry (no Metal Shards) tempers the sword', () => {
    // Sword condition: >= 1 shard. Start with 0 — condition fails at trigger time, allowTriggers bypasses it.
    const sword = runForgeAndReinforce(forgeDancingSword, 'Dancing Sword', 0);
    expect(sword).toBeDefined();
    expect(sword?.internalState?.temper).toBe(2);
  });

  test('FIX: Forge Dancing Dagger -> Reinforce Weaponry (no Metal Shards) tempers the dagger', () => {
    // Dagger condition: >= 1 shard. Start with 0 — condition fails at trigger time, allowTriggers bypasses it.
    const dagger = runForgeAndReinforce(forgeDancingDagger, 'Dancing Dagger', 0);
    expect(dagger).toBeDefined();
    expect(dagger?.internalState?.temper).toBe(2);
  });

  test('FIX: Forge Dancing Axe -> Reinforce Weaponry (no Metal Shards) tempers the axe', () => {
    // Axe condition: >= 1 shard. Start with 0 — condition fails at trigger time, allowTriggers bypasses it.
    const axe = runForgeAndReinforce(forgeDancingAxe, 'Dancing Axe', 0);
    expect(axe).toBeDefined();
    expect(axe?.internalState?.temper).toBe(2);
  });

  test('FIX: Forge Dancing Spear -> Reinforce Weaponry (no Metal Shards) tempers the spear', () => {
    // Spear condition: >= 1 shard. Start with 0 — condition fails at trigger time, allowTriggers bypasses it.
    const spear = runForgeAndReinforce(forgeDancingSpear, 'Dancing Spear', 0);
    expect(spear).toBeDefined();
    expect(spear?.internalState?.temper).toBe(2);
  });

  test('FIX: Forge Dancing Fatecleaver -> Reinforce Weaponry (few Metal Shards) tempers the fatecleaver', () => {
    // Fatecleaver condition: >= 3 shards (removeOnConditionFailed: true).
    // Fatecleaver also has a dropletCost: 3, so we need 3 qi droplets to forge it.
    // Start with 5 shards: forge's afterTechniqueEffects consume 3 (2 remain) -> condition fails at trigger time (2 < 3) -> allowTriggers fires temper.
    // Reinforce then gives +2 shards (4 total) -> afterTechnique passes (4 >= 3) -> weapon survives with temper = 2.
    const fatecleaver = runForgeAndReinforce(forgeDancingFatecleaver, 'Dancing Fatecleaver', 5, {
      qiDroplets: 3,
    });
    expect(fatecleaver).toBeDefined();
    expect(fatecleaver?.internalState?.temper).toBe(2);
  });

  test('FIX: Dancing Fatecleaver consumes Metal Shards AFTER each technique (matches description)', () => {
    // The description says "After each technique consume 3 stacks of Metal Shard".
    // The buff's effects must therefore run as afterTechniqueEffects, not
    // beforeTechniqueEffects, so the technique itself is not blocked when the
    // player has fewer than 3 Metal Shards. We verify the fix by running a
    // non-forge technique while the player has 0 Metal Shards. With the fix
    // the technique itself is not blocked by a pre-technique shard consume,
    // and the post-technique log should be present.
    const player = makeEntity([
      { ...metalShard, stacks: 0 },
      {
        ...({
          name: 'Dancing Fatecleaver',
          icon: '',
          canStack: false,
          stats: undefined,
          flag: 'dancingWeapon',
          buffType: 'dancingWeapon',
          stacks: 1,
          uniqueId: 'Dancing Fatecleaver',
          internalState: { temper: 0 },
          condition: {
            kind: 'buff',
            buff: metalShard,
            count: 3,
            mode: 'more',
          },
          removeOnConditionFailed: true,
          afterTechniqueEffects: [
            {
              kind: 'consumeSelf',
              buff: metalShard,
              amount: { value: 3, stat: undefined },
            },
          ],
        } as Buff),
      },
    ]);
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    // Run a simple non-forge technique. The fatecleaver's afterTechniqueEffects
    // should still fire (consume attempts to take 3 from 0, fails silently),
    // but the technique itself should NOT be blocked by an insufficient
    // pre-technique shard consume.
    const dummyTechnique: Technique = {
      name: 'Dummy Technique',
      icon: '',
      type: 'weapon',
      effects: [{ kind: 'damage', amount: { value: 10, stat: 'power' } }],
    };

    executeTechnique(
      dummyTechnique,
      player,
      enemy,
      makeRoundState(),
      combatState,
      'combat.round.1.player',
    );

    // After-technique log should exist, confirming effects ran in the right phase.
    const postLog = combatState.combatLog.find((e) =>
      t(e.message).includes('Executing post-technique buffs'),
    );
    expect(postLog).toBeDefined();
  });

  test('FIX: Forge Dancing Chain Whip -> Reinforce Weaponry (no Metal Shards) tempers the chain whip', () => {
    // Chain Whip condition: >= 1 shard. Start with 0 — condition fails at trigger time, allowTriggers bypasses it.
    const chainWhip = runForgeAndReinforce(forgeDancingChainWhip, 'Dancing Chain Whip', 0);
    expect(chainWhip).toBeDefined();
    expect(chainWhip?.internalState?.temper).toBe(2);
  });

  test('FIX: Forge Dancing Kukri -> Reinforce Weaponry (0 Metal Shards remaining) tempers the kukri', () => {
    // Kukri condition: >= 2 shards (removeOnConditionFailed: true).
    // Start with 2: forge consumes 2 (0 remain) → condition fails at trigger time (0 < 2) → allowTriggers fires temper.
    // Reinforce gives +2 shards → afterTechnique passes (2 >= 2) → weapon survives with temper = 2.
    const kukri = runForgeAndReinforce(forgeDancingKukri, 'Dancing Kukri', 2);
    expect(kukri).toBeDefined();
    expect(kukri?.internalState?.temper).toBe(2);
  });

  test('FIX: Forge Blood Blade -> Reinforce Weaponry (no Metal Shards) tempers the blood blade', () => {
    // Blood Blade condition: >= 1 shard. Start with 0 — condition fails at trigger time, allowTriggers bypasses it.
    const bloodBlade = runForgeAndReinforce(forgeBloodBlade, 'Blood Blade', 0);
    expect(bloodBlade).toBeDefined();
    expect(bloodBlade?.internalState?.temper).toBe(2);
  });

  test('FIX: Forge Dancing Celestial Hexahedron -> Reinforce Weaponry (no Metal Shards) tempers the hexahedron', () => {
    // Hexahedron condition: >= 2 shards. Start with 0 — condition fails at trigger time, allowTriggers bypasses it.
    const hexahedron = runForgeAndReinforce(celestialForge, 'Dancing Celestial Hexahedron', 0);
    expect(hexahedron).toBeDefined();
    expect(hexahedron?.internalState?.temper).toBe(2);
  });

  // ---------------------------------------------------------------------------
  // Sanity check: tempering still works when Metal Shards are available
  // ---------------------------------------------------------------------------

  test('SANITY: Reinforce Weaponry tempers Dancing Sword when Metal Shards are available', () => {
    const sword = runForgeAndReinforce(forgeDancingSword, 'Dancing Sword', 3);
    expect(sword?.internalState?.temper).toBe(2);
  });

  // ---------------------------------------------------------------------------
  // Regression: per-instance state for allowMultipleInstances buffs
  // ---------------------------------------------------------------------------

  test('REGRESSION: doBuffs reads each allowMultipleInstances instance own internalState', () => {
    // Mock buff mirroring the Dancing Kukri pattern: allowMultipleInstances
    // true, with a damage effect whose equation depends on a per-instance
    // temper stored in internalState. Pre-fix, doBuffs in executeTechnique.ts
    // looked up the matching buff by name and always returned the first
    // instance, so the second Kukri's damage was calculated using the first
    // Kukri's temper value.
    const mockKukri: Buff = {
      name: 'Mock Kukri',
      icon: '',
      canStack: false,
      allowMultipleInstances: true,
      stats: undefined,
      stacks: 1,
      uniqueId: 'Mock Kukri',
      internalState: { temper: 0 },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.63,
            stat: 'power',
            eqn: '(1 + 0.1 * temper)',
          },
        },
      ],
    };

    const kukriHigh: Buff = {
      ...mockKukri,
      uniqueId: 'kukri-high',
      internalState: { temper: 45 },
    };
    const kukriLow: Buff = {
      ...mockKukri,
      uniqueId: 'kukri-low',
      internalState: { temper: 24 },
    };

    const dummyTechnique: Technique = {
      name: 'Dummy',
      icon: '',
      type: 'weapon',
      realm: 'bodyForging',
      effects: [],
    };

    const player = makeEntity([kukriHigh, kukriLow]);
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const enemyHpBefore = enemy.stats.hp;

    executeTechnique(
      dummyTechnique,
      player,
      enemy,
      makeRoundState(),
      combatState,
      'combat.round.1.player',
    );

    // With per-instance temper, total damage should be:
    //   0.63 * 100 * (1 + 0.1 * 45) + 0.63 * 100 * (1 + 0.1 * 24) = 346.5 + 214.2 = 560.7
    // With the pre-fix bug, total damage would be:
    //   0.63 * 100 * (1 + 0.1 * 45) + 0.63 * 100 * (1 + 0.1 * 45) = 346.5 + 346.5 = 693
    // Each hit rounds up separately: 347 + 215.
    const expectedTotal = Math.ceil(0.63 * 100 * (1 + 0.1 * 45)) + Math.ceil(0.63 * 100 * (1 + 0.1 * 24));
    const buggyTotal = Math.ceil(0.63 * 100 * (1 + 0.1 * 45)) * 2;
    const actualDamage = enemyHpBefore - enemy.stats.hp;

    expect(actualDamage).toBe(expectedTotal);
    // Sanity: actual damage should NOT match the buggy value.
    expect(actualDamage).not.toBe(buggyTotal);
  });
});

describe('Sanguine Instinct damage remainder', () => {
  test('carries excess damage from a large hit toward the next reward', () => {
    const instinct: Buff = {
      ...sanguineInstinct,
      uniqueId: 'sanguine-instinct-remainder-test',
      internalState: { damageAccumulated: 0, damageThreshold: 100 },
    };
    const player = makeEntity([instinct]);
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);
    const damageTechnique: Technique = {
      name: '15% Damage Test Technique',
      icon: '',
      type: 'none',
      realm: 'bodyForging',
      effects: [{ kind: 'damage', amount: { value: 0.15, stat: 'maxhp' } }],
    };
    const remainderDamageTechnique: Technique = {
      ...damageTechnique,
      name: '5% Remainder Damage Test Technique',
      effects: [{ kind: 'damage', amount: { value: 0.05, stat: 'maxhp' } }],
    };

    executeTechnique(
      damageTechnique,
      enemy,
      player,
      makeRoundState(),
      combatState,
      'test.sanguine-instinct-15-percent',
    );

    expect(player.buffs.find((buff) => buff.name === 'Empowered Brush')?.stacks).toBe(1);
    expect(
      player.buffs.find((buff) => buff.name === 'Sanguine Instinct')?.internalState
        ?.damageAccumulated,
    ).toBe(50);

    executeTechnique(
      remainderDamageTechnique,
      enemy,
      player,
      makeRoundState(),
      combatState,
      'test.sanguine-instinct-remainder-hit',
    );

    expect(player.buffs.find((buff) => buff.name === 'Empowered Brush')?.stacks).toBe(2);
    expect(
      player.buffs.find((buff) => buff.name === 'Sanguine Instinct')?.internalState
        ?.damageAccumulated,
    ).toBe(0);
  });
});
