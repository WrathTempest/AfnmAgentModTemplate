import { beforeAll, describe, expect, it } from 'vitest';
import type { TalismanItem, Technique } from '../../../types';
import type { CurrentCombatState } from '../../../types/combat';
import { createDefaultEntity } from '../../../util/buffTooltipHelpers';
import { executeTechnique } from '../../../combat/executeTechnique';
import { executeBuff } from '../../../combat/effects/executeBuff';
import { registerExecuteBuffFunc } from '../../../combat/effects/executeBuffRef';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { returningSeal, returningSeals } from './returningSeal';
import { reserveJade, reserveJades } from './reserveJade';
import { damageTypes } from '../../../types/DamageType';
import type { RecipeHarmonyType } from '../../../types/crafting';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
beforeAll(() => {
  registerExecuteBuffFunc(executeBuff);
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const setup = (item: TalismanItem = returningSeal) => {
  const source = createDefaultEntity();
  const target = createDefaultEntity();
  if (item.realm === 'any') throw new Error('Expected realm-specific clothing');
  source.realm = item.realm;
  source.stats.hp = 1000;
  source.stats.maxhp = 1000;
  source.stats.maxbarrier = 100000;
  source.stats.power = 100;
  target.stats.hp = 100000;
  target.stats.maxhp = 100000;
  source.buffs = (item.buffs ?? []).map(({ buff }) => ({
    ...structuredClone(buff),
    internalState: Object.fromEntries(
      Object.entries(buff.initialState ?? {}).map(([key, value]) => [key, Number(value)]),
    ),
  }));
  const state: CurrentCombatState = {
    player: undefined,
    playerState: source,
    breakthrough: undefined,
    playerStanceData: undefined,
    enemies: [],
    foughtEnemies: [],
    enemyState: target,
    lastEnemyStance: undefined,
    currentPhase: 0,
    allPhases: [],
    phaseTransitioning: false,
    roundNum: 1,
    roundState: undefined,
    consumedPills: 0,
    playerEffectTracking: {},
    enemyEffectTracking: {},
    stanceTracking: {},
    partyStanceTracking: {},
    pillTracking: {},
    autoUseRowTracking: {},
    loot: [],
    kills: [],
    qi: 0,
    combatState: undefined,
    combatLog: [],
    gameFlags: {},
    precalculatedLoot: [],
    lootBurstTriggered: false,
    lootBurstQueue: [],
  };
  const run = (
    type: Technique['type'],
    effects: Technique['effects'] = [],
    extra: Partial<Technique> = {},
  ) =>
    executeTechnique(
      { name: 'Test Relic Technique', icon: '', type, effects, ...extra },
      source,
      target,
      { techniques: [], used: [], doneUltimate: false },
      state,
      'test',
    );
  return { source, target, state, run };
};

const round = (c: ReturnType<typeof setup>) => {
  c.state.roundNum++;
  for (const b of [...c.source.buffs])
    executeBuff(b.onRoundStartEffects ?? [], b, c.source, c.target, c.state, []);
};
const heal: Technique['effects'] = [{ kind: 'heal', amount: { value: 1000, stat: undefined } }];
const hit: Technique['effects'] = [
  { kind: 'damageSelf', amount: { value: 1, stat: 'power' }, damageType: 'true' },
];
const reserve = (c: ReturnType<typeof setup>) =>
  c.source.buffs.find((b) => b.name === 'Reserve Jade')?.internalState?.reserve;
describe('Returning Seal', () => {
  it.each(returningSeals)('boosts all outputs in $realm and stops on returning', (item) => {
    const c = setup(item);
    c.source.stats.hp = 100;
    c.run('fist');
    c.run('cloud', [
      { kind: 'damage', amount: { value: 1, stat: 'power' } },
      { kind: 'heal', amount: { value: 1, stat: 'power' } },
      { kind: 'barrier', amount: { value: 1, stat: 'power' } },
      { kind: 'temporaryHealth', amount: { value: 1, stat: 'power' } },
    ]);
    const amount = 120 + returningSeals.indexOf(item) * 3;
    expect(c.target.stats.hp).toBe(100000 - amount);
    expect(c.source.stats.hp).toBe(100 + amount);
    expect(c.source.stats.barrier).toBe(amount);
    expect(c.source.stats.temphp).toBe(amount);
    expect(c.source.buffs.some((b) => b.name === 'Open Passage')).toBe(false);
    c.run('fist', [{ kind: 'damage', amount: { value: 1, stat: 'power' } }]);
    c.run('cloud', [{ kind: 'damage', amount: { value: 1, stat: 'power' } }]);
    expect(c.target.stats.hp).toBe(100000 - amount - 200);
    round(c);
    c.run('cloud');
    c.run('fist', [{ kind: 'damage', amount: { value: 1, stat: 'power' } }]);
    expect(c.target.stats.hp).toBe(100000 - amount * 2 - 200);
  });
  it('records all hybrid schools and ignores failed techniques', () => {
    const c = setup();
    c.run('blood', [], { dropletCost: 100 });
    c.run(['fist', 'cloud']);
    c.run('none', [{ kind: 'damage', amount: { value: 1, stat: 'power' } }]);
    c.run(['blossom', 'cloud'], [{ kind: 'damage', amount: { value: 1, stat: 'power' } }]);
    c.run('blood', [{ kind: 'damage', amount: { value: 1, stat: 'power' } }]);
    expect(c.target.stats.hp).toBe(99680);
  });
});
describe('Reserve Jade', () => {
  it.each(reserveJades)('stores only excess healing and caps storage in $realm', (item) => {
    const c = setup(item);
    c.source.stats.hp = 500;
    c.run('blossom', heal);
    expect(c.source.stats.hp).toBe(1000);
    expect(reserve(c)).toBe(150 + reserveJades.indexOf(item) * 15);
    for (let i = 0; i < 10; i++) c.run('blossom', heal);
    expect(reserve(c)).toBe(900);
  });
  it('restores self-damage once per round, retaining the remainder', () => {
    const c = setup(reserveJade);
    c.run('blood', hit);
    c.run('blossom', heal);
    expect(reserve(c)).toBe(270);
    c.run('blood', hit);
    expect(c.source.stats.hp).toBe(1000);
    expect(reserve(c)).toBe(170);
    c.run('blood', hit);
    expect(c.source.stats.hp).toBe(900);
    round(c);
    c.run('blood', hit);
    expect(c.source.stats.hp).toBe(900);
    expect(reserve(c)).toBe(70);
  });
  it.each([1000, 1100])('does not resurrect after %s damage', (amount) => {
    const c = setup(reserveJade);
    c.run('blossom', heal);
    c.run('blood', [
      { kind: 'damageSelf', amount: { value: amount, stat: undefined }, damageType: 'true' },
    ]);
    expect(c.source.stats.hp).toBeLessThanOrEqual(0);
    expect(reserve(c)).toBe(300);
  });
  it('does not apply healing boost twice or replenish itself', () => {
    const c = setup(reserveJade);
    c.source.stats.healingBoost = 100;
    c.run('blossom', heal);
    expect(reserve(c)).toBe(600);
    c.source.stats.hp = 700;
    c.run('blood', hit);
    expect(c.source.stats.hp).toBe(700);
    expect(reserve(c)).toBe(500);
  });
  it('responds to enemy damage', () => {
    const c = setup(reserveJade);
    c.run('blossom', heal);
    executeTechnique(
      {
        name: 'Enemy hit',
        icon: '',
        type: 'fist',
        effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' }, damageType: 'true' }],
      },
      c.target,
      c.source,
      { techniques: [], used: [], doneUltimate: false },
      c.state,
      'test',
    );
    expect(c.source.stats.hp).toBe(1000);
    expect(reserve(c)).toBe(200);
  });
});

it.each([undefined, ...damageTypes])('handles self-damage of type %s', (damageType) => {
  const c = setup(reserveJade);
  c.run('blossom', heal);
  c.run('blood', [{ kind: 'damageSelf', amount: { value: 100, stat: undefined }, damageType }]);
  expect(c.source.stats.hp).toBe(1000);
  // Disruption damages defenses only, so it must not spend stored healing.
  expect(reserve(c)).toBe(damageType === 'disruption' ? 300 : 200);
});
it('applies the talisman harmony upgrades', () => {
  for (const harmony of [
    'forge',
    'alchemical',
    'inscription',
    'resonance',
  ] satisfies RecipeHarmonyType[]) {
    const item = structuredClone(returningSeal);
    item.harmonyAugment = { type: harmony, quality: 4 };
    applyHarmonyAugment(item);
    const c = setup(item);
    c.source.stats.hp = 100;
    c.run('fist');
    c.run('cloud', [
      { kind: 'damage', amount: { value: 1, stat: 'power' } },
      { kind: 'heal', amount: { value: 1, stat: 'power' } },
      { kind: 'barrier', amount: { value: 1, stat: 'power' } },
      { kind: 'temporaryHealth', amount: { value: 1, stat: 'power' } },
    ]);
    expect(100000 - c.target.stats.hp).toBe(harmony === 'forge' ? 124 : 120);
    expect(c.source.stats.hp - 100).toBe(harmony === 'alchemical' ? 124 : 120);
    expect(c.source.stats.barrier).toBe(harmony === 'inscription' ? 124 : 120);
    expect(c.source.stats.temphp).toBe(harmony === 'resonance' ? 124 : 120);
  }
  for (const harmony of ['alchemical', 'inscription'] satisfies RecipeHarmonyType[]) {
    const item = structuredClone(reserveJade);
    item.harmonyAugment = { type: harmony, quality: 4 };
    applyHarmonyAugment(item);
    const c = setup(item);
    c.run('blossom', heal);
    expect(reserve(c)).toBe(harmony === 'alchemical' ? 360 : 300);
    for (let i = 0; i < 6; i++) c.run('blossom', heal);
    expect(reserve(c)).toBe(harmony === 'inscription' ? 1080 : 900);
    expect(getBuffTooltipString(item.buffs![0].buff).tooltip).toContain(
      harmony === 'alchemical' ? '36%' : '108%',
    );
  }
});
