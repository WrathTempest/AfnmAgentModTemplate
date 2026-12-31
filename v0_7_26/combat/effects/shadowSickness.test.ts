import { describe, expect, test, beforeAll } from 'vitest';
import { executeBuff } from './executeBuff';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { damageSelf } from './damageSelf';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import { shadowSickness as productionShadowSickness } from '../../data/mine/shadowSickness';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  buffs: Buff[] = [],
  overrideStats: Partial<CombatStatsMap> = {},
): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'pillarCreation',
    realmProgress: 'Late',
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

const makeShadowSicknessBuff = (): Buff =>
  ({
    ...productionShadowSickness,
    stacks: 5,
  });

// Mirror Isolated Space's setupPercent contract: setupPercent 0 zeroes all
// taken damage / inflicted effects per the buff tooltip.
const makeIsolatedSpaceBuff = (): Buff =>
  ({
    name: 'Isolated Space',
    icon: '',
    canStack: false,
    stats: {},
    setupPercent: 0,
    stacks: 1,
  }) as unknown as Buff;

describe('damageSelf() - setupPercent applies to self-buff self-damage (issue #6159)', () => {
  // Bug report: Shadow Sickness's afterTechniqueEffects deal 5% max-HP per
  // stack as corrupt damage each turn, but the self-damage flow skipped the
  // setupPercent reduction that the Isolated Space buff expects. With several
  // stacks of Shadow Sickness, the damage ignores Isolated Space and kills
  // the player in a single round.
  //
  // Isolated Space's tooltip reads: "Reduce taken damage and inflicted effects
  // (Damage, Barrier, Healing) to 0." That contract is meant to cover every
  // damage source, including self-buff self-damage. Before the fix, the
  // setupPercent block in damageSelf was guarded on trackingEntity being
  // defined, which is false for self-buff self-damage (Shadow Sickness,
  // Eternal Immolation's HP cost, etc.) and so bypassed Isolated Space
  // entirely.

  test('FIX: Shadow Sickness self-damage is zeroed by Isolated Space', () => {
    const shadowSickness = makeShadowSicknessBuff();
    const isolatedSpace = makeIsolatedSpaceBuff();
    const player = makeEntity([shadowSickness, isolatedSpace], { hp: 1000, maxhp: 1000 });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000 });
    const combatState = makeCombatState(player, enemy);

    const hpBefore = player.stats.hp;

    executeBuff(
      shadowSickness.afterTechniqueEffects!,
      shadowSickness,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    // 5 stacks times 5% of 1000 equals 250 damage without the fix.
    // Isolated Space zeroes all taken damage, so the player should be
    // untouched.
    expect(player.stats.hp).toBe(hpBefore);
  });

  test('FIX: Shadow Sickness self-damage is zeroed by Isolated Space when called directly via damageSelf', () => {
    // Companion to the executeBuff test that exercises the same code path
    // without going through executeBuff's buff-state plumbing. Some callers
    // (e.g. Eternal Immolation's droplet-shortfall path) invoke damageSelf
    // directly with trackingEntity undefined, which is the exact path that
    // was broken.
    const shadowSickness = makeShadowSicknessBuff();
    const isolatedSpace = makeIsolatedSpaceBuff();
    const player = makeEntity([shadowSickness, isolatedSpace], { hp: 1000, maxhp: 1000 });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000 });
    const combatState = makeCombatState(player, enemy);

    const hpBefore = player.stats.hp;

    damageSelf(
      250, // 5% times 5 stacks times 1000 maxhp
      { stacks: 5, maxhp: 1000 },
      player,
      enemy,
      'corrupt',
      combatState,
      'Shadow Sickness',
      undefined,
      undefined,
      [],
      undefined,
      undefined, // trackingEntity undefined: self-buff self-damage
      'combat.test',
    );

    expect(player.stats.hp).toBe(hpBefore);
  });

  test('REGRESSION: Shadow Sickness self-damage still lands when Isolated Space is absent', () => {
    // Sanity check: the fix must not zero self-damage unconditionally. With no
    // setupPercent buff on the player, Shadow Sickness should still hurt.
    const shadowSickness = makeShadowSicknessBuff();
    const player = makeEntity([shadowSickness], { hp: 1000, maxhp: 1000 });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000 });
    const combatState = makeCombatState(player, enemy);

    executeBuff(
      shadowSickness.afterTechniqueEffects!,
      shadowSickness,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    // 5% times 5 stacks times 1000 maxhp equals 250 damage taken.
    expect(player.stats.hp).toBe(750);
  });

  test('REGRESSION: opponent-applied Shadow Sickness scales from the holder max HP', () => {
    const shadowSickness = makeShadowSicknessBuff();
    const player = makeEntity([shadowSickness], { hp: 1000, maxhp: 1000 });
    const enemy = makeEntity([], { hp: 5000, maxhp: 5000 });
    shadowSickness.applicationEntity = enemy;
    const combatState = makeCombatState(player, enemy);

    executeBuff(
      shadowSickness.afterTechniqueEffects!,
      shadowSickness,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    // 5% times 5 stacks times the player's 1000 max HP, not the applier's 5000.
    expect(player.stats.hp).toBe(750);
  });

  test('REGRESSION: true damage self-cost bypasses Isolated Space', () => {
    // Reviewer note: setupPercent should not apply to true damage. Eternal
    // Immolation's HP cost (e.g. droplet shortfall) is true damage paid by
    // the player to themselves; Isolated Space zeroes "Damage, Barrier,
    // Healing" but its statsTooltip carves out "except True Damage". This
    // test exercises the direct damageSelf path with damageType 'true' and
    // asserts the player still takes the full cost despite Isolated Space
    // being active.
    const isolatedSpace = makeIsolatedSpaceBuff();
    const player = makeEntity([isolatedSpace], { hp: 1000, maxhp: 1000 });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000 });
    const combatState = makeCombatState(player, enemy);

    const hpBefore = player.stats.hp;

    damageSelf(
      250,
      { maxhp: 1000 },
      player,
      enemy,
      'true',
      combatState,
      'Excess Qi Droplet Cost',
      undefined,
      undefined,
      [],
      undefined,
      undefined, // trackingEntity undefined: self-buff self-damage
      'combat.test',
    );

    // True damage is the documented carve-out; the full 250 lands.
    expect(player.stats.hp).toBe(hpBefore - 250);
  });
});
