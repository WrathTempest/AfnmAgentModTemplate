import { describe, expect, test, beforeAll } from 'vitest';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { executeTechnique } from '../../../combat/executeTechnique';
import { executeBuff } from '../../../combat/effects/executeBuff';
import { doEndOfRoundBuffs } from '../../../combat/roundHandling';
import { getActualStat } from '../../../util/getActualStat';
import { celestialRotation } from '../../techniques/celestial/celestial';
import { bloodCorruption, bloodReservoir } from '../../techniques/blood/blood';
import { rot } from '../../techniques/blossom/blossom';
import { metalShard } from '../../techniques/weapon/weapon';
import { mistAspect } from '../../techniques/cloud/cloud';
import { deadlyFocus } from '../../techniques/fist/deadlyFocus';
import { luBuLinInsigniasMap } from './luBuLinInsignia';
import { teJinshuInsigniasMap } from './teJinshuInsignia';
import { ruGongInsigniasMap } from './ruGongInsignia';
import { dongTiangInsigniasMap } from './dongTiangInsignia';
import { diaoGianInsigniasMap } from './diaoGianInsignia';
import { yingMeihuaInsigniasMap } from './yingMeihuaInsignia';
import { combatStatistics } from '../../../types/stat';
import type { CombatStatsMap } from '../../../types/stat';
import type { Buff } from '../../../types/buff';
import type { Realm, TalismanItem } from '../../../types';
import type { CombatEntity } from '../../../types/entity';
import type { CurrentCombatState } from '../../../types/combat';
import type { Technique } from '../../../types/technique';

// ---------------------------------------------------------------------------
// Harness (mirrors stoneGardenSigil.test.ts)
//
// Covers the six progenitor-festival insignias, one per technique school. Every
// assertion is a relationship (grows with stacks, stops at the cap, higher realm
// caps higher) rather than a tuning constant, so rebalancing the per-stack
// numbers does not break the suite while a broken trigger or a dropped cap does.
// ---------------------------------------------------------------------------

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const testRealm: Realm = 'pillarCreation';
const basePower = 100;

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = []): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: testRealm,
    realmProgress: 'Early',
    // maxbarrier is set well above anything these tests gain so barrier lands
    // without the over-max diminishing-returns curve muddying the assertions.
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: basePower, maxbarrier: 100000 },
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

const makeRoundState = () => ({ techniques: [], used: [], doneUltimate: false });

const actualMaxOf = (entity: CombatEntity) => ({
  maxhp: entity.stats.maxhp,
  maxtoxicity: entity.stats.maxtoxicity,
  maxbarrier: entity.stats.maxbarrier,
});

const insigniaBuff = (item: TalismanItem): Buff => item.buffs![0].buff;

/** A no-effect technique that consumes the given resource buffs when executed. */
const consumeTechnique = (consumes: { buff: Buff; amount: number }[]): Technique => ({
  name: 'Test Consume',
  icon: '',
  type: 'weapon',
  realm: testRealm,
  effects: consumes.map((c) => ({
    kind: 'consumeSelf',
    buff: c.buff,
    amount: { value: c.amount, stat: undefined },
  })),
});

/** A no-effect technique that fires the given trigger key `times` times. */
const triggerTechnique = (triggerKey: string, times: number): Technique => ({
  name: 'Test Trigger',
  icon: '',
  type: 'celestial',
  realm: testRealm,
  effects: [
    {
      kind: 'trigger',
      triggerKey: triggerKey,
      amount: { value: times, stat: undefined },
    },
  ],
});

const stacksOf = (entity: CombatEntity, name: string) =>
  entity.buffs.find((b) => b.name === name)?.stacks ?? 0;

/** Build a scenario with an insignia's equip buff plus a set of resource buffs. */
const buildScenario = (item: TalismanItem, resources: { buff: Buff; stacks: number }[] = []) => {
  const player = makeEntity([
    { ...insigniaBuff(item) },
    ...resources.map((r) => ({ ...r.buff, stacks: r.stacks })),
  ]);
  const enemy = makeEntity();
  const combatState = makeCombatState(player, enemy);
  const run = (tech: Technique) =>
    executeTechnique(tech, player, enemy, makeRoundState(), combatState, 'combat.round.1.player');
  return { player, enemy, combatState, run };
};

/**
 * The power an insignia adds on top of the resource buff it scales off, isolated
 * by measuring the same entity with and without the insignia equipped. The
 * resource buffs carry power of their own (Deadly Focus especially), so the
 * delta is the only honest read of the insignia's contribution.
 */
const insigniaPowerDelta = (item: TalismanItem, resource: Buff, stacks: number): number => {
  const resourceBuff = (): Buff => ({ ...resource, stacks });
  const withInsignia = makeEntity([{ ...insigniaBuff(item) }, resourceBuff()]);
  const without = makeEntity([resourceBuff()]);
  return (
    getActualStat('power', withInsignia, actualMaxOf(withInsignia)) -
    getActualStat('power', without, actualMaxOf(without))
  );
};

/**
 * The power a single buff contributes at a given stack count. Lu Bu Lin parks its
 * power on the Ascending Cycle buff it grants rather than on the equip buff, so
 * that granted buff is what has to be measured.
 */
const buffPowerDelta = (buff: Buff, stacks: number): number => {
  const withBuff = makeEntity([{ ...buff, stacks }]);
  const without = makeEntity([]);
  return (
    getActualStat('power', withBuff, actualMaxOf(withBuff)) -
    getActualStat('power', without, actualMaxOf(without))
  );
};

// ---------------------------------------------------------------------------
// Lu Bu Lin, celestial: rotation grants stacking power
// ---------------------------------------------------------------------------

describe('Lu Bu Lin Insignia (celestial)', () => {
  const item = luBuLinInsigniasMap[testRealm];
  const cycleEffect = insigniaBuff(item).triggeredBuffEffects![0].effects[0];
  if (cycleEffect.kind !== 'buffSelf') {
    throw new Error('Expected buffSelf on the Lu Bu Lin Insignia rotation trigger');
  }
  if (!('name' in cycleEffect.buff)) throw new Error('Expected a concrete cycle buff');
  const cycleBuff = cycleEffect.buff;

  test('gains a stack of the cycle buff on each sun/moon conversion', () => {
    const { player, run } = buildScenario(item);

    run(triggerTechnique(celestialRotation, 3));

    expect(stacksOf(player, cycleBuff.name)).toBe(3);
  });

  test('accumulates across separate conversions', () => {
    const { player, run } = buildScenario(item);

    run(triggerTechnique(celestialRotation, 2));
    run(triggerTechnique(celestialRotation, 2));

    expect(stacksOf(player, cycleBuff.name)).toBe(4);
  });

  test('grants nothing without a conversion', () => {
    const { player, run } = buildScenario(item);

    run(triggerTechnique('someOtherTrigger', 3));

    expect(stacksOf(player, cycleBuff.name)).toBe(0);
  });

  test('the accumulated stacks actually raise power, linearly', () => {
    const oneStack = buffPowerDelta(cycleBuff, 1);
    const threeStacks = buffPowerDelta(cycleBuff, 3);

    expect(oneStack).toBeGreaterThan(0);
    expect(threeStacks).toBeCloseTo(oneStack * 3, 5);
  });

  test('power from stacks stops at the realm cap', () => {
    // Far past any reachable stack count: both must land on the same capped value.
    const atCap = buffPowerDelta(cycleBuff, 500);
    const wellPastCap = buffPowerDelta(cycleBuff, 5000);

    expect(atCap).toBeGreaterThan(0);
    expect(wellPastCap).toBeCloseTo(atCap, 5);
  });

  test('a higher realm insignia caps higher', () => {
    const lowRealm = luBuLinInsigniasMap.bodyForging;
    const lowEffect = insigniaBuff(lowRealm).triggeredBuffEffects![0].effects[0];
    if (lowEffect.kind !== 'buffSelf') {
      throw new Error('Expected buffSelf on the Lu Bu Lin Insignia rotation trigger');
    }
    if (!('name' in lowEffect.buff)) throw new Error('Expected a concrete low-realm buff');

    expect(buffPowerDelta(cycleBuff, 5000)).toBeGreaterThan(
      buffPowerDelta(lowEffect.buff, 5000),
    );
  });

  test('the cycle buff granted at each realm is a distinct, realm-tagged buff', () => {
    // A shared name across realms would let a low-realm insignia inherit the
    // high-realm cap (and vice versa) through a single merged stack pile.
    const names = Object.values(luBuLinInsigniasMap).map((entry) => {
      const effect = insigniaBuff(entry).triggeredBuffEffects![0].effects[0];
      if (effect.kind !== 'buffSelf') {
        throw new Error('Expected buffSelf on the Lu Bu Lin Insignia rotation trigger');
      }
      if (!('name' in effect.buff)) throw new Error('Expected a concrete realm-tagged buff');
      return effect.buff.name;
    });

    expect(new Set(names).size).toBe(names.length);
  });
});

// ---------------------------------------------------------------------------
// Te Jinshu, weapon: barrier per Metal Shard consumed
// ---------------------------------------------------------------------------

describe('Te Jinshu Insignia (weapon)', () => {
  const item = teJinshuInsigniasMap[testRealm];

  test('gains barrier for each Metal Shard consumed', () => {
    const { player, run } = buildScenario(item, [{ buff: metalShard, stacks: 10 }]);

    run(consumeTechnique([{ buff: metalShard, amount: 4 }]));

    expect(stacksOf(player, metalShard.name)).toBe(6);
    expect(player.stats.barrier).toBeGreaterThan(0);
  });

  test('barrier scales with the number of shards consumed', () => {
    const one = buildScenario(item, [{ buff: metalShard, stacks: 10 }]);
    one.run(consumeTechnique([{ buff: metalShard, amount: 1 }]));

    const four = buildScenario(item, [{ buff: metalShard, stacks: 10 }]);
    four.run(consumeTechnique([{ buff: metalShard, amount: 4 }]));

    // Guard the ratio: without this a dead trigger satisfies 0 === 0 * 4.
    expect(one.player.stats.barrier).toBeGreaterThan(0);
    // The trigger fires once per consumed stack, so four shards pay out four times.
    expect(four.player.stats.barrier).toBeCloseTo(one.player.stats.barrier * 4, 5);
  });

  test('the barrier scales off power', () => {
    const { player, run } = buildScenario(item, [{ buff: metalShard, stacks: 10 }]);
    run(consumeTechnique([{ buff: metalShard, amount: 1 }]));

    const strong = buildScenario(item, [{ buff: metalShard, stacks: 10 }]);
    strong.player.stats.power = basePower * 2;
    strong.run(consumeTechnique([{ buff: metalShard, amount: 1 }]));

    // Guard the ratio: without this a dead trigger satisfies 0 === 0 * 2.
    expect(player.stats.barrier).toBeGreaterThan(0);
    expect(strong.player.stats.barrier).toBeCloseTo(player.stats.barrier * 2, 5);
  });

  test('grants no barrier when no shards are consumed', () => {
    const { player, run } = buildScenario(item, [{ buff: metalShard, stacks: 10 }]);

    run(consumeTechnique([{ buff: metalShard, amount: 0 }]));

    expect(player.stats.barrier).toBe(0);
  });

  test('grants no barrier when a different buff is consumed', () => {
    const { player, run } = buildScenario(item, [{ buff: rot, stacks: 5 }]);

    run(consumeTechnique([{ buff: rot, amount: 3 }]));

    expect(player.stats.barrier).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Ru Gong, blood: Blood Reservoir per point of Blood Corruption damage
// ---------------------------------------------------------------------------

describe('Ru Gong Insignia (blood)', () => {
  const item = ruGongInsigniasMap[testRealm];

  test('gains Blood Reservoir per stack of Blood Corruption when it ticks', () => {
    const { player, run } = buildScenario(item, [{ buff: bloodCorruption, stacks: 6 }]);

    run(triggerTechnique('bloodCorruptionTick', 1));

    expect(stacksOf(player, bloodReservoir.name)).toBe(6);
  });

  test('also gains realm-scaled Sanguine Momentum when corruption remains unblocked', () => {
    const bodyForging = buildScenario(ruGongInsigniasMap.bodyForging, [
      { buff: bloodCorruption, stacks: 1 },
    ]);
    const coreFormation = buildScenario(ruGongInsigniasMap.coreFormation, [
      { buff: bloodCorruption, stacks: 1 },
    ]);

    bodyForging.run(triggerTechnique('bloodCorruptionTick', 1));
    coreFormation.run(triggerTechnique('bloodCorruptionTick', 1));

    expect(getActualStat('bloodBoost', bodyForging.player, actualMaxOf(bodyForging.player))).toBe(
      4,
    );
    expect(getActualStat('bloodBoost', coreFormation.player, actualMaxOf(coreFormation.player))).toBe(
      10,
    );
  });

  test('fully blocked corruption retains the Reservoir grant without Sanguine Momentum', () => {
    const { player, run } = buildScenario(ruGongInsigniasMap.coreFormation, [
      { buff: bloodCorruption, stacks: 1 },
      { buff: bloodReservoir, stacks: 5 },
    ]);

    run(triggerTechnique('bloodCorruptionTick', 1));

    expect(stacksOf(player, bloodReservoir.name)).toBe(6);
    expect(getActualStat('bloodBoost', player, actualMaxOf(player))).toBe(0);
  });

  test('Sanguine Momentum remains active after consecutive corruption ticks', () => {
    const { player, combatState } = buildScenario(ruGongInsigniasMap.bodyForging, [
      { buff: bloodCorruption, stacks: 1 },
    ]);

    doEndOfRoundBuffs(combatState);
    doEndOfRoundBuffs(combatState);

    const momentum = player.buffs.find((buff) => buff.name.includes('Sanguine Momentum'));
    expect(momentum?.stacks).toBe(1);
    expect(getActualStat('bloodBoost', player, actualMaxOf(player))).toBe(4);
  });

  test('the reservoir gained scales with the corruption carried', () => {
    const light = buildScenario(item, [{ buff: bloodCorruption, stacks: 3 }]);
    light.run(triggerTechnique('bloodCorruptionTick', 1));

    const heavy = buildScenario(item, [{ buff: bloodCorruption, stacks: 12 }]);
    heavy.run(triggerTechnique('bloodCorruptionTick', 1));

    expect(stacksOf(heavy.player, bloodReservoir.name)).toBe(
      stacksOf(light.player, bloodReservoir.name) * 4,
    );
  });

  test('grants nothing while there is no Blood Corruption', () => {
    const { player, run } = buildScenario(item);

    run(triggerTechnique('bloodCorruptionTick', 1));

    expect(stacksOf(player, bloodReservoir.name)).toBe(0);
  });

  test('grants nothing until the corruption ticks', () => {
    const { player, run } = buildScenario(item, [{ buff: bloodCorruption, stacks: 6 }]);

    run(triggerTechnique('someOtherTrigger', 1));

    expect(stacksOf(player, bloodReservoir.name)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Dong Tiang, blossom: Rot per realm, each round
// ---------------------------------------------------------------------------

describe('Dong Tiang Insignia (blossom)', () => {
  const runRoundStart = (item: TalismanItem) => {
    const { player, enemy, combatState } = buildScenario(item);
    const buff = player.buffs[0];
    executeBuff(buff.onRoundStartEffects!, buff, player, enemy, combatState, []);
    return player;
  };

  test('gains Rot at the start of each round', () => {
    const player = runRoundStart(dongTiangInsigniasMap[testRealm]);

    // pillarCreation is index 5, so 6 Rot per round.
    expect(stacksOf(player, rot.name)).toBe(6);
  });

  test('accumulates Rot across rounds', () => {
    const item = dongTiangInsigniasMap[testRealm];
    const { player, enemy, combatState } = buildScenario(item);
    const buff = player.buffs[0];

    executeBuff(buff.onRoundStartEffects!, buff, player, enemy, combatState, []);
    executeBuff(buff.onRoundStartEffects!, buff, player, enemy, combatState, []);

    expect(stacksOf(player, rot.name)).toBe(12);
  });

  test('scales the Rot grant with the item realm', () => {
    // bodyForging is index 1, so 2 Rot per round.
    expect(stacksOf(runRoundStart(dongTiangInsigniasMap.bodyForging), rot.name)).toBe(2);
    expect(stacksOf(runRoundStart(dongTiangInsigniasMap.soulAscension), rot.name)).toBe(10);
  });

  test('every realm grants at least one Rot', () => {
    for (const item of Object.values(dongTiangInsigniasMap)) {
      expect(stacksOf(runRoundStart(item), rot.name)).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// The two shipped insignias: power per school resource, capped by realm
// ---------------------------------------------------------------------------

describe.each([
  { label: 'Diao Gian Insignia (cloud)', map: diaoGianInsigniasMap, resource: mistAspect },
  { label: 'Ying Meihua Insignia (fist)', map: yingMeihuaInsigniasMap, resource: deadlyFocus },
])('$label', ({ map, resource }) => {
  const item = map[testRealm];

  test('adds power scaled off the school resource', () => {
    expect(insigniaPowerDelta(item, resource, 10)).toBeGreaterThan(0);
  });

  test('adds no power while the resource is absent', () => {
    const withInsignia = makeEntity([{ ...insigniaBuff(item) }]);
    const without = makeEntity([]);

    expect(getActualStat('power', withInsignia, actualMaxOf(withInsignia))).toBe(
      getActualStat('power', without, actualMaxOf(without)),
    );
  });

  test('the power added grows linearly with resource stacks', () => {
    const ten = insigniaPowerDelta(item, resource, 10);
    const thirty = insigniaPowerDelta(item, resource, 30);

    expect(thirty).toBeCloseTo(ten * 3, 5);
  });

  test('power from the resource stops at the realm cap', () => {
    const atCap = insigniaPowerDelta(item, resource, 5000);
    const wellPastCap = insigniaPowerDelta(item, resource, 50000);

    expect(atCap).toBeGreaterThan(0);
    expect(wellPastCap).toBeCloseTo(atCap, 5);
  });

  test('a higher realm insignia caps higher', () => {
    expect(insigniaPowerDelta(item, resource, 50000)).toBeGreaterThan(
      insigniaPowerDelta(map.bodyForging, resource, 50000),
    );
  });
});
