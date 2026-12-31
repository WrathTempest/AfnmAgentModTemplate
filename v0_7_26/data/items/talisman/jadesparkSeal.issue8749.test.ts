import { beforeAll, describe, expect, it } from 'vitest';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { registerExecuteBuffFunc } from '../../../combat/effects/executeBuffRef';
import { executeBuff } from '../../../combat/effects/executeBuff';
import { heal } from '../../../combat/effects/heal';
import { jadesparkSealVI } from './jadesparkSeal';
import { combatStatistics } from '../../../types/stat';
import type { CombatStatsMap } from '../../../types/stat';
import type { Buff } from '../../../types/buff';
import type { CombatEntity } from '../../../types/entity';
import type { CurrentCombatState } from '../../../types/combat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

// Test harness: minimal Player + enemy state to drive a single heal through the
// `healthHealed` listener path the Jadespark Seal subscribes to.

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
    stats: { ...zeroStats(), hp: 700, maxhp: 1000, power: 100, ...overrideStats },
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

const stacksOf = (entity: CombatEntity, name: string): number =>
  entity.buffs.find((b) => b.name === name)?.stacks ?? 0;

// Bug context:
//   At 12 stars the Jadespark Seal grants an overwhelming damage multiplier
//   (reported as ~124% per stack on the unique bucket). The fix has two parts:
//     1. The forge harmony's percent bonus on damageAmp is halved (20% -> 10%).
//     2. The heal trigger that fills the charge stacks uses per 3% of max HP
//        instead of per 1%, so a single heal no longer over-fills the bar.

describe('Jadespark Seal (issue #8749) harmony and heal-trigger tuning', () => {
  it('heals of exactly 3% maxhp grant exactly 1 charge stack (per-3% trigger)', () => {
    const sealBuff = jadesparkSealVI.buffs[0].buff;
    const player = makeEntity([{ ...sealBuff, stacks: 1 }], { hp: 700, maxhp: 1000 });
    const enemy = makeEntity([], { hp: 10000, maxhp: 10000 });
    const combatState = makeCombatState(player, enemy);

    heal(
      30,
      player,
      player,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Heal',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    const chargeName = `${jadesparkSealVI.name} Charge`;
    expect(stacksOf(player, chargeName)).toBe(1);
  });

  it('heals of less than 3% maxhp grant zero charge stacks', () => {
    const sealBuff = jadesparkSealVI.buffs[0].buff;
    const player = makeEntity([{ ...sealBuff, stacks: 1 }], { hp: 700, maxhp: 1000 });
    const enemy = makeEntity([], { hp: 10000, maxhp: 10000 });
    const combatState = makeCombatState(player, enemy);

    heal(
      20,
      player,
      player,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Heal',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    const chargeName = `${jadesparkSealVI.name} Charge`;
    expect(stacksOf(player, chargeName)).toBe(0);
  });

  it('heals of 9% maxhp grant three charge stacks (three full 3% buckets)', () => {
    const sealBuff = jadesparkSealVI.buffs[0].buff;
    const player = makeEntity([{ ...sealBuff, stacks: 1 }], { hp: 700, maxhp: 1000 });
    const enemy = makeEntity([], { hp: 10000, maxhp: 10000 });
    const combatState = makeCombatState(player, enemy);

    heal(
      90,
      player,
      player,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Heal',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    const chargeName = `${jadesparkSealVI.name} Charge`;
    expect(stacksOf(player, chargeName)).toBe(3);
  });

  // Follow-up to the per-heal floor above: truncating each heal at 3% lost
  // every sub-bucket tail, so three 1.4% heals gave 0 charge stacks while a
  // single 4.2% heal gave 1. The seal now banks raw HP into `charge` between
  // trigger firings, so the tail from a small heal carries into the next.
  // Against the per-heal-floor implementation each heal under 3% maxhp
  // produces 0 stacks (3 x 0 = 0), so this test FAILS there.
  it('three 1.4% heals (4.2% total) accumulate to one charge stack', () => {
    const sealBuff = jadesparkSealVI.buffs[0].buff;
    const player = makeEntity([{ ...sealBuff, stacks: 1 }], { hp: 700, maxhp: 1000 });
    const enemy = makeEntity([], { hp: 10000, maxhp: 10000 });
    const combatState = makeCombatState(player, enemy);

    for (let i = 0; i < 3; i++) {
      heal(
        14,
        player,
        player,
        { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
        'Heal',
        undefined,
        undefined,
        combatState,
        [],
        undefined,
        'combat.test',
        false,
      );
    }

    const chargeName = `${jadesparkSealVI.name} Charge`;
    expect(stacksOf(player, chargeName)).toBe(1);
  });

  // 2 x 1.4% leaves 2.8% in `charge`, under one bucket. No stack yet.
  // Same result against both implementations, so this guards the partial-fill
  // case alongside the rollover one (and documents that a tail below 3%
  // does NOT over-grant on the very next heal).
  it('two 1.4% heals (2.8% total) grant zero charge stacks until the next heal tips the bucket', () => {
    const sealBuff = jadesparkSealVI.buffs[0].buff;
    const player = makeEntity([{ ...sealBuff, stacks: 1 }], { hp: 700, maxhp: 1000 });
    const enemy = makeEntity([], { hp: 10000, maxhp: 10000 });
    const combatState = makeCombatState(player, enemy);

    for (let i = 0; i < 2; i++) {
      heal(
        14,
        player,
        player,
        { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
        'Heal',
        undefined,
        undefined,
        combatState,
        [],
        undefined,
        'combat.test',
        false,
      );
    }

    const chargeName = `${jadesparkSealVI.name} Charge`;
    expect(stacksOf(player, chargeName)).toBe(0);
  });

  // After 2 x 1.4% + one 0.6% heal = 3.4%, a single bucket tips, 1 stack.
  // Against the per-heal-floor implementation every individual heal produces
  // 0 stacks, so the total is 0 and this test FAILS there.
  it('a fractional heal that tips the bucket grants exactly one stack', () => {
    const sealBuff = jadesparkSealVI.buffs[0].buff;
    const player = makeEntity([{ ...sealBuff, stacks: 1 }], { hp: 700, maxhp: 1000 });
    const enemy = makeEntity([], { hp: 10000, maxhp: 10000 });
    const combatState = makeCombatState(player, enemy);

    for (const amount of [14, 14, 6]) {
      heal(
        amount,
        player,
        player,
        { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
        'Heal',
        undefined,
        undefined,
        combatState,
        [],
        undefined,
        'combat.test',
        false,
      );
    }

    const chargeName = `${jadesparkSealVI.name} Charge`;
    expect(stacksOf(player, chargeName)).toBe(1);
  });
});
