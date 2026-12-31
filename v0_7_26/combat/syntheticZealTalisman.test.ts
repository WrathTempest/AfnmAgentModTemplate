import { expect, it } from 'vitest';
import {
  syntheticZealTalisman,
  syntheticZealTalismans,
} from '../data/items/talisman/syntheticZealTalisman';
import { lastSparringPuppet } from '../data/monsters/coreFormation/lastSparringPuppet';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { getTechniqueSlots } from '../util/getTechniqueSlots';
import { getFullItem } from '../util/getFullItem';
import { bloodBolt } from '../data/techniques/blood/1/bloodBolt';
import { corruptExcess } from '../data/techniques/blood/3/corruptExcess';
import { buildUpgradeResultItem } from '../screens/reforge/equipmentUpgradeUtils';
import playerReducer from '../store/slices/playerSlice';
import { createDefaultEntity } from '../util/buffTooltipHelpers';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';
import { mutateCombatEntity } from '../util/mutateCombatEntity';
import { applyEquipmentHealthReservation } from '../util/applyEquipmentHealthReservation';
import { initCombat } from './combatActions';
import { barrier } from './effects/barrier';
import { dealDamage } from './effects/dealDamage';
import { heal } from './effects/heal';
import { executeTechnique } from './executeTechnique';
import { updateEnemyStance } from './enemyBehaviour';

it('raises barrier using its six-slot stance and takes normal Disruption damage', () => {
  const state = initCombat(
    {
      player: playerReducer(undefined, { type: '@@init' }).player,
      playerState: createDefaultEntity(),
      enemyState: createEnemyCombatEntity(lastSparringPuppet, {}),
      enemies: [lastSparringPuppet],
      background: '',
      screenEffect: 'rain',
      breakthrough: undefined,
    },
    {},
    [],
  );
  const player = state.playerState!;
  const puppet = state.enemyState!;
  const maximum = puppet.stats.maxbarrier;
  for (const stance of lastSparringPuppet.stances) {
    expect(stance.techniques).toHaveLength(getTechniqueSlots(lastSparringPuppet.realm));
  }
  const ward = lastSparringPuppet.stances[0].techniques[0];
  executeTechnique(
    ward,
    puppet,
    player,
    { techniques: [], used: [], doneUltimate: false },
    state,
    'test',
  );
  const barrier = puppet.stats.barrier;
  expect(barrier).toBe(Math.floor(maximum * 0.25));
  const hit = (amount: number) =>
    dealDamage(
      amount,
      {},
      player,
      puppet,
      [],
      undefined,
      undefined,
      undefined,
      state,
      'disruption',
      [],
      [],
      undefined,
      'test',
      false,
    );
  hit(100);
  expect(puppet.stats.barrier).toBe(barrier - 100);
  const raiseWard = () =>
    executeTechnique(
      ward,
      puppet,
      player,
      { techniques: [], used: [], doneUltimate: false },
      state,
      'test',
    );
  raiseWard();
  raiseWard();
  updateEnemyStance(lastSparringPuppet, puppet, player, state);
  expect(puppet.stance.name).toBe('Heartwood Riposte');
  hit(puppet.stats.barrier);
  const hp = player.stats.hp;
  executeTechnique(
    puppet.stance.techniques[2],
    puppet,
    player,
    { techniques: [], used: [], doneUltimate: false },
    state,
    'test',
  );
  expect(player.stats.hp).toBe(hp);
  updateEnemyStance(lastSparringPuppet, puppet, player, state);
  expect(puppet.stance.name).not.toBe('Heartwood Riposte');
  expect(puppet.stats.barrier).toBe(0);
  expect(puppet.stats.hp).toBe(puppet.stats.maxhp);
});

it('applies the equipment stat once and reserves only health above one', () => {
  const entity = createDefaultEntity();
  entity.stats.maxhp = 11;
  entity.stats.lifeToBarrier = 3;
  entity.stats.barrierBleed = 40;
  applyEquipmentHealthReservation(entity);
  applyEquipmentHealthReservation(entity);
  const variables = getVariablesFromEntity(entity);
  expect(variables.get('maxhp')).toBe(1);
  expect(variables.get('maxbarrier')).toBe(entity.stats.maxbarrier + 30);
  expect(variables.get('barrierBleed')).toBe(40);
  expect(entity.stats.barrier).toBe(0);
});

it('increases barrier decay and reduces gains as Corrupt Excess pushes max barrier below zero', () => {
  const player = playerReducer(undefined, { type: '@@init' }).player;
  const state = initCombat(
    {
      player: { ...player, talismans: [{ name: syntheticZealTalisman.name }] },
      playerState: createDefaultEntity(),
      enemyState: createDefaultEntity(),
      enemies: [],
      background: '',
      screenEffect: 'rain',
      breakthrough: undefined,
    },
    {},
    [],
  );
  const wearer = state.playerState!;
  const enemy = state.enemyState!;
  const read = () => getVariablesFromEntity(wearer, enemy);
  const use = (technique: typeof corruptExcess) =>
    executeTechnique(
      technique,
      wearer,
      enemy,
      { techniques: [], used: [], doneUltimate: false },
      state,
      'test',
    );
  const wait = () => use({ ...corruptExcess, effects: [] });
  const setBarrier = (amount: number) =>
    mutateCombatEntity(wearer, (entity) => {
      entity.stats.barrier = amount;
    });
  const gainFromEmpty = (amount = 500) => {
    setBarrier(0);
    barrier(
      amount,
      wearer,
      enemy,
      read(),
      undefined,
      undefined,
      undefined,
      state,
      [],
      undefined,
      'test',
      false,
    );
    return wearer.stats.barrier;
  };
  expect(read().get('maxbarrier')).toBe(1099);
  use(corruptExcess);
  expect(read().get('maxbarrier')).toBe(989);
  for (let stack = 1; stack < 10; stack++) use(corruptExcess);
  expect(read().get('maxbarrier')).toBe(-1);
  setBarrier(100);
  wait();
  expect(wearer.stats.barrier).toBe(69);
  expect(gainFromEmpty()).toBeGreaterThan(0);
  use(corruptExcess);
  expect(read().get('maxbarrier')).toBe(-111);
  // At this deficit the exponential overmax penalty rounds a 500-point gain down to zero.
  expect(gainFromEmpty()).toBe(0);
  for (let stack = 11; stack < 15; stack++) use(corruptExcess);
  expect(read().get('maxbarrier')).toBe(-551);
  expect(gainFromEmpty()).toBe(0);
  setBarrier(100);
  wait();
  expect(wearer.stats.barrier).toBe(0);
  for (let stack = 15; stack < 20; stack++) use(corruptExcess);
  expect(read().get('maxbarrier')).toBe(-1101);
  expect(gainFromEmpty(100_000)).toBe(0);
  for (let stack = 20; stack < 58; stack++) use(corruptExcess);
  expect(read().get('maxbarrier')).toBe(1099 - 58 * 110);
  expect(read().get('maxhp')).toBe(1);
});

it('upgrades through Pillar Creation and Life Flourishing at the reforge screen', () => {
  const pillar = buildUpgradeResultItem(syntheticZealTalisman);
  expect(pillar?.name).toBe('Synthetic Zeal Talisman (V)');
  expect(pillar?.hiddenPotential).toBe(6);
  const flourishing = pillar && buildUpgradeResultItem(pillar);
  expect(flourishing?.name).toBe('Synthetic Zeal Talisman (VI)');
  expect(flourishing?.hiddenPotential).toBe(7);
  expect(flourishing && buildUpgradeResultItem(flourishing)).toBeNull();
});

it('applies each harmony to its stat at four stars', () => {
  const forged = getFullItem({
    name: syntheticZealTalisman.name,
    harmonyAugment: { type: 'forge', quality: 4 },
  });
  expect(forged.kind === 'talisman' && forged.buffs[0].buff.stats?.barrierDR?.value).toBe(11);
  for (const tier of syntheticZealTalismans) {
    expect(tier.dropHarmonies).toEqual(['forge', 'enhancingEcho']);
    const item = getFullItem({
      name: tier.name,
      harmonyAugment: { type: 'enhancingEcho', quality: 4 },
    });
    expect(item.kind).toBe('talisman');
    if (item.kind !== 'talisman') throw new Error('Expected a talisman');
    expect(item.combatStats?.overheal).toBeGreaterThan(0);
    expect(item.buffs[0].buff.stats?.overheal?.value).toBe(
      tier === syntheticZealTalisman ? undefined : 24,
    );
  }
});

it.each([
  { item: syntheticZealTalisman.name, conversion: 1, overheal: 0 },
  { item: 'Synthetic Zeal Talisman (V)', conversion: 1, overheal: 20 },
  { item: 'Synthetic Zeal Talisman (VI)', conversion: 2, overheal: 20 },
])(
  '$item applies its conversion and overheal, allows Blood, and takes True Damage',
  ({ item, conversion, overheal }) => {
    const player = playerReducer(undefined, { type: '@@init' }).player;
    const before = createDefaultEntity();
    before.stats.barrierBleed = 100;
    before.startingBarrierPercent = 100;
    const state = initCombat(
      {
        player: { ...player, talismans: [{ name: item }] },
        playerState: before,
        enemyState: createDefaultEntity(),
        enemies: [],
        background: '',
        screenEffect: 'rain',
        breakthrough: undefined,
      },
      {},
      [],
    );
    const wearer = state.playerState!;
    const enemy = state.enemyState!;
    const read = () => getVariablesFromEntity(wearer, enemy);
    const startingBarrier = 100 + 999 * conversion;
    expect([wearer.stats.hp, read().get('maxhp'), read().get('maxbarrier')]).toEqual([
      1,
      1,
      startingBarrier,
    ]);
    expect(wearer.stats.barrier).toBe(startingBarrier);
    expect(before.stats.maxhp).toBe(1000);
    expect(read().get('bloodDisabled') ?? 0).toBe(0);
    mutateCombatEntity(wearer, (e) =>
      e.buffs.push({
        name: 'Health bonus',
        icon: '',
        canStack: false,
        stacks: 1,
        stats: {
          maxhp: { value: 0.5, stat: 'maxhp' },
          barrierBleed: { value: 100, stat: undefined },
        },
      }),
    );
    expect([read().get('maxhp'), read().get('maxbarrier'), read().get('barrierBleed')]).toEqual([
      1,
      startingBarrier + 500 * conversion,
      0,
    ]);
    const hit = (damage: number, type?: 'true') =>
      dealDamage(
        damage,
        {},
        enemy,
        wearer,
        [],
        undefined,
        undefined,
        undefined,
        state,
        type,
        [],
        [],
        undefined,
        'test',
        false,
      );
    hit(10);
    expect([wearer.stats.hp, wearer.stats.barrier]).toEqual([1, startingBarrier - 9]);
    heal(
      100,
      wearer,
      wearer,
      read(),
      undefined,
      undefined,
      undefined,
      state,
      [],
      undefined,
      'test',
      false,
    );
    expect(wearer.stats.barrier).toBe(startingBarrier - 9 + overheal);
    executeTechnique(
      bloodBolt,
      wearer,
      enemy,
      { techniques: [], used: [], doneUltimate: false },
      state,
      'test',
    );
    expect(
      state.combatLog.filter((entry) => entry.meta?.failedResource === 'element:Blood'),
    ).toHaveLength(0);
    expect([wearer.stats.hp, wearer.stats.barrier]).toEqual([0, startingBarrier - 9 + overheal]);
  },
);
