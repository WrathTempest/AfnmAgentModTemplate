/**
 * Tests for issue #6664: Bloom Touched Spore's "double the next damage you deal"
 * amplifier should apply to bomb damage (damageSelf from an opponent-applied
 * debuff) just as it applies to formation part damage (damage from a self-buff).
 *
 * Before the fix, damageSelf() skipped applyTechniqueAmplifiers entirely, so
 * any buff on the player with techniqueAmplifierEffects on the 'damage' effect
 * (e.g. Bloom Touched Spore, the Mirrored buff) was bypassed whenever the player
 * triggered damageSelf damage (bombs, bleeds, poisons, etc).
 *
 * The fix routes damageSelf() through applyTechniqueAmplifiers only when the
 * damage is from a debuff applied by an opponent (trackingEntity defined).
 * Self-damage from the source's own buffs/techniques (trackingEntity
 * undefined, e.g. Shadow Sickness, blood health sacrifice) must NOT amplify,
 * per review feedback: those are self-inflicted costs, not outgoing damage.
 */

import { describe, expect, test, beforeAll } from 'vitest';
import { damageSelf } from './damageSelf';
import { executeBuff } from './executeBuff';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';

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
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 100, ...overrideStats },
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

// Mirror the live Bloom Touched Spore contract: a buff on the source whose
// techniqueAmplifierEffects doubles the next outgoing damage and then negates
// itself.
const makeBloomTouchedSpore = (): Buff =>
  ({
    name: 'Bloom Touched Spore',
    icon: '',
    canStack: false,
    stats: undefined,
    stacks: 1,
    techniqueAmplifierEffects: [
      {
        amplifier: { stat: undefined, value: 2 },
        effects: [{ kind: 'negate' }],
        appliesTo: ['damage'],
      },
    ],
  }) as unknown as Buff;

// Mirror the live Shrapnel Bomb debuff contract: a buff on the target that
// fires damageSelf every round. The applicationEntity is set by executeBuff's
// buffTarget branch so damageSelf() receives trackingEntity = the bomb's owner.
const makeBombDebuff = (): Buff =>
  ({
    name: 'Shrapnel Bomb',
    icon: '',
    canStack: true,
    allowMultipleInstances: true,
    stats: {},
    applicationEntity: undefined, // set per-test below
    onRoundEffects: [
      {
        kind: 'damageSelf',
        amount: { value: 1000, stat: undefined, isItem: true },
      },
    ],
    stacks: 1,
  }) as unknown as Buff;

describe('damageSelf() - techniqueAmplifierEffects apply to bomb damage (issue #6664)', () => {
  test('FIX: damageSelf from opponent debuff doubles damage via player amplifier', () => {
    // Setup: player has Bloom Touched Spore (the amplifier). Enemy has the
    // Shrapnel Bomb debuff, whose applicationEntity is the player.
    const spore = makeBloomTouchedSpore();
    const bomb = makeBombDebuff();
    bomb.applicationEntity = undefined; // assigned via direct path below

    const player = makeEntity([spore], { hp: 100000, maxhp: 100000 });
    const enemy = makeEntity([bomb], { hp: 100000, maxhp: 100000 });
    const combatState = makeCombatState(player, enemy);

    const hpBefore = enemy.stats.hp;

    // Call damageSelf directly with trackingEntity = player, exactly as
    // executeBuff does when the bomb was applied via buffTarget.
    damageSelf(
      1000,
      { power: 100 },
      enemy, // source = bomb-bearer
      player, // target = player (the bomb's owner is elsewhere)
      undefined,
      combatState,
      'Shrapnel Bomb',
      undefined,
      undefined,
      [],
      undefined,
      player, // trackingEntity = player (the entity that applied the debuff)
      'combat.test',
    );

    // Without the fix: enemy takes 1000 raw. With the fix: Bloom Touched
    // Spore doubles 1000 -> 2000.
    expect(enemy.stats.hp).toBe(hpBefore - 2000);
  });

  test('FIX: Bloom Touched Spore is consumed (negated) after amplifying bomb damage', () => {
    const spore = makeBloomTouchedSpore();
    const bomb = makeBombDebuff();
    const player = makeEntity([spore], { hp: 100000, maxhp: 100000 });
    const enemy = makeEntity([bomb], { hp: 100000, maxhp: 100000 });
    const combatState = makeCombatState(player, enemy);

    expect(player.buffs.length).toBe(1);

    damageSelf(
      1000,
      { power: 100 },
      enemy,
      player,
      undefined,
      combatState,
      'Shrapnel Bomb',
      undefined,
      undefined,
      [],
      undefined,
      player,
      'combat.test',
    );

    // The amplifier's `negate` effect should have consumed the Bloom Touched
    // Spore buff from the player (trackingEntity).
    expect(player.buffs.length).toBe(0);
  });

  test('REGRESSION: damageSelf with no trackingEntity does NOT apply the source amplifier', () => {
    // Per review feedback (issue #6664), self-damage from own buffs (e.g.
    // Shadow Sickness, blood health sacrifice, Eternal Immolation HP cost)
    // must not amplify. Only debuff-driven damage (trackingEntity defined,
    // e.g. bombs, bleeds, poisons) benefits from amplifiers.
    const spore = makeBloomTouchedSpore();
    const player = makeEntity([spore], { hp: 100000, maxhp: 100000 });
    const enemy = makeEntity([], { hp: 100000, maxhp: 100000 });
    const combatState = makeCombatState(player, enemy);

    const hpBefore = player.stats.hp;

    damageSelf(
      1000,
      { power: 100 },
      player,
      enemy,
      undefined,
      combatState,
      'Self Buff Damage',
      undefined,
      undefined,
      [],
      undefined,
      undefined, // no trackingEntity: self-buff self-damage
      'combat.test',
    );

    // No amplifier should fire on self-damage: base 1000 lands unchanged.
    expect(player.stats.hp).toBe(hpBefore - 1000);
    // The amplifier buff itself must also remain intact (no consumption).
    expect(player.buffs.length).toBe(1);
  });

  test('REGRESSION: damageSelf with no amplifier present produces base damage', () => {
    // No amplifier on either side; the new applyTechniqueAmplifiers call
    // must be a no-op for entities that lack techniqueAmplifier buffs.
    const player = makeEntity([], { hp: 100000, maxhp: 100000 });
    const enemy = makeEntity([makeBombDebuff()], { hp: 100000, maxhp: 100000 });
    const combatState = makeCombatState(player, enemy);

    const hpBefore = enemy.stats.hp;

    damageSelf(
      1000,
      { power: 100 },
      enemy,
      player,
      undefined,
      combatState,
      'Shrapnel Bomb',
      undefined,
      undefined,
      [],
      undefined,
      player,
      'combat.test',
    );

    // No amplifier anywhere -> base 1000 lands unchanged.
    expect(enemy.stats.hp).toBe(hpBefore - 1000);
  });

  test('REGRESSION: full bomb pipeline via executeBuff doubles damage', () => {
    // Integration test: drive the bomb's onRoundEffects through executeBuff
    // with the buff owned by the enemy and applicationEntity set to the
    // player (the same way buffTarget assigns it).
    const spore = makeBloomTouchedSpore();
    const bomb = makeBombDebuff();
    bomb.applicationEntity = undefined; // not used here; we call executeBuff
                                         // with source/target roles instead.

    const player = makeEntity([spore], { hp: 100000, maxhp: 100000 });
    const enemy = makeEntity([bomb], { hp: 100000, maxhp: 100000 });
    const combatState = makeCombatState(player, enemy);

    const hpBefore = enemy.stats.hp;

    // executeBuff reads applicationEntity off the executing buff, so we set
    // it directly to the player before driving the bomb's effects.
    const enemyBomb = enemy.buffs[0] as Buff;
    enemyBomb.applicationEntity = player;

    executeBuff(
      enemyBomb.onRoundEffects!,
      enemyBomb,
      enemy, // source = bomb-bearer
      player, // target = player (the debuff's caster)
      combatState,
      [],
      undefined,
      'combat.test',
    );

    // Bloom Touched Spore on the player (trackingEntity) should double 1000.
    expect(enemy.stats.hp).toBe(hpBefore - 2000);
  });
});