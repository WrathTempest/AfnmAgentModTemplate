import { beforeAll, describe, expect, it } from 'vitest';
import type { ClothingItem, Technique } from '../../../types';
import type { RecipeHarmonyType } from '../../../types/crafting';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import type { CurrentCombatState } from '../../../types/combat';
import { createDefaultEntity } from '../../../util/buffTooltipHelpers';
import { getVariablesFromEntity } from '../../../util/getVariablesFromEntity';
import { executeTechnique } from '../../../combat/executeTechnique';
import { executeBuff } from '../../../combat/effects/executeBuff';
import { registerExecuteBuffFunc } from '../../../combat/effects/executeBuffRef';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { mutateCombatEntity } from '../../../util/mutateCombatEntity';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { crossedChambersRobe, crossedChambersRobes } from './crossedChambersRobe';
import { reversalPlates } from './reversalPlate';

beforeAll(() => {
  registerExecuteBuffFunc(executeBuff);
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const setup = (item: ClothingItem = crossedChambersRobe) => {
  const source = createDefaultEntity();
  const target = createDefaultEntity();
  if (item.realm === 'any') throw new Error('Expected realm-specific clothing');
  source.realm = item.realm;
  source.stats.hp = 1000;
  source.stats.maxhp = 100000;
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
  const sigils = () =>
    source.buffs.find((buff) => buff.name === 'Crossed Chambers')?.internalState?.sigils;
  const endRound = () => {
    for (const buff of [...source.buffs])
      executeBuff(buff.onRoundEffects ?? [], buff, source, target, state, []);
  };
  return { source, target, run, sigils, endRound };
};

const allEffects: Technique['effects'] = [
  { kind: 'damage', amount: { value: 1, stat: 'power' } },
  { kind: 'damage', amount: { value: 1, stat: 'power' } },
  { kind: 'heal', amount: { value: 1, stat: 'power' } },
  { kind: 'barrier', amount: { value: 1, stat: 'power' } },
  { kind: 'temporaryHealth', amount: { value: 1, stat: 'power' } },
];

describe('Crossed Chambers Robe', () => {
  it.each(crossedChambersRobes.map((item, index) => ({ item, boost: 10 + index * 3 })))(
    'scales all four boosts in $item.realm',
    ({ item, boost }) => {
      const { source, target, run } = setup(item);
      run('fist');
      run('cloud');
      run('blossom');
      run('fist', allEffects);
      const amount = Math.floor(100 * (1 + (boost * 3) / 100));
      expect(target.stats.hp).toBe(100000 - amount * 2);
      expect(source.stats.hp).toBe(1000 + amount);
      expect(source.stats.barrier).toBe(amount);
      expect(source.stats.temphp).toBe(amount);
    },
  );
  it('boosts every effect of the returning technique and removes the boost afterwards', () => {
    const { source, target, run, sigils } = setup();
    run('fist');
    run('cloud');
    expect(sigils()).toBe(2);
    run('fist', allEffects);
    expect(target.stats.hp).toBe(100000 - 240);
    expect(source.stats.hp).toBe(1120);
    expect(source.stats.barrier).toBe(120);
    expect(source.stats.temphp).toBe(120);
    expect(sigils()).toBe(0);
    expect(getVariablesFromEntity(source).get('damageBoost')).toBe(0);
    run('fist', allEffects);
    expect(target.stats.hp).toBe(100000 - 440);
    expect(sigils()).toBe(1);
  });

  it('caps at three Sigils and clears its record on round end', () => {
    const { run, sigils, endRound, target } = setup();
    run('weapon');
    run('blossom');
    run('none');
    run('cloud');
    expect(sigils()).toBe(3);
    run('weapon', [allEffects[0]]);
    expect(target.stats.hp).toBe(100000 - 130);
    run('fist');
    endRound();
    expect(sigils()).toBe(0);
    run('fist');
    expect(sigils()).toBe(1);
  });

  it('handles hybrid schools together regardless of their order', () => {
    for (const type of [
      ['cloud', 'fist'],
      ['fist', 'cloud'],
    ] satisfies Technique['type'][]) {
      const { run, sigils, target } = setup();
      run('fist');
      run(type, [allEffects[0]]);
      expect(target.stats.hp).toBe(100000 - 110);
      expect(sigils()).toBe(0);
      run(type);
      expect(sigils()).toBe(1);
      run('cloud', [allEffects[0]]);
      expect(target.stats.hp).toBe(100000 - 220);
    }
  });

  it('does not record failed techniques or spend their Sigils', () => {
    const { run, sigils, target } = setup();
    run('fist');
    run('cloud', [], { dropletCost: 100 });
    expect(sigils()).toBe(1);
    run('fist', allEffects, { dropletCost: 100 });
    expect(sigils()).toBe(1);
    expect(target.stats.hp).toBe(100000);
  });

  it('treats Neutral and Origin as separate schools', () => {
    const { run, sigils, target } = setup();
    run('none');
    run('origin');
    expect(sigils()).toBe(2);
    run('none', [allEffects[0]]);
    expect(target.stats.hp).toBe(100000 - 120);
    expect(sigils()).toBe(0);
  });
});

describe('Reversal Plate', () => {
  it.each(reversalPlates.map((item, index) => ({ item, boost: 10 + index * 3 })))(
    'grants both bonuses only while temporary health remains in $item.realm',
    ({ item, boost }) => {
      const { source } = setup(item);
      for (const temphp of [0, 1, 1000, 0]) {
        mutateCombatEntity(source, (entity) => {
          entity.stats.temphp = temphp;
        });
        const variables = getVariablesFromEntity(source);
        expect(variables.get('barrierMitigation')).toBe(temphp > 0 ? boost : 0);
        expect(variables.get('dr')).toBeCloseTo(temphp > 0 ? boost : 0);
      }
    },
  );
});

describe('Heavenfall clothing tooltips', () => {
  it('renders the new buff tooltips without unresolved placeholders', () => {
    for (const item of [...crossedChambersRobes, ...reversalPlates]) {
      for (const { buff } of item.buffs ?? []) {
        const rendered = getBuffTooltipString(buff);
        expect(rendered.tooltip).not.toMatch(/\{[^}]+\}/);
      }
    }
  });
});

describe('Heavenfall clothing harmonies', () => {
  const augment = (item: ClothingItem, type: RecipeHarmonyType) => {
    const result = structuredClone(item);
    result.harmonyAugment = { type, quality: 4 };
    applyHarmonyAugment(result);
    return result;
  };

  it.each(crossedChambersRobes)('upgrades each Sigil bonus independently on $name', (item) => {
    const upgrades = [
      ['inscription', 'damageBoost'],
      ['alchemical', 'healingBoost'],
      ['resonance', 'barrierBoost'],
      ['eccentricDecree', 'temphpBoost'],
    ] satisfies [RecipeHarmonyType, string][];
    for (const [harmony, stat] of upgrades) {
      const base = setup(item);
      const upgraded = setup(augment(item, harmony));
      for (const combat of [base, upgraded]) {
        combat.run('fist');
        combat.run('fist', allEffects);
      }
      if (stat === 'damageBoost')
        expect(100000 - upgraded.target.stats.hp).toBeGreaterThan(100000 - base.target.stats.hp);
      if (stat === 'healingBoost')
        expect(upgraded.source.stats.hp).toBeGreaterThan(base.source.stats.hp);
      if (stat === 'barrierBoost')
        expect(upgraded.source.stats.barrier).toBeGreaterThan(base.source.stats.barrier);
      if (stat === 'temphpBoost')
        expect(upgraded.source.stats.temphp).toBeGreaterThan(base.source.stats.temphp);
    }
    expect(augment(item, 'forge').stats.defense).toBeGreaterThan(item.stats.defense ?? 0);
    expect(augment(item, 'enhancingEcho').stats.maxbarrier).toBeGreaterThan(
      item.stats.maxbarrier ?? 0,
    );
  });

  it.each(reversalPlates)('upgrades conditional defenses on $name', (item) => {
    for (const harmony of ['alchemical', 'inscription'] satisfies RecipeHarmonyType[]) {
      const upgraded = augment(item, harmony);
      const { source } = setup(upgraded);
      expect(getVariablesFromEntity(source).get('dr')).toBe(0);
      expect(getVariablesFromEntity(source).get('barrierMitigation')).toBe(0);
      mutateCombatEntity(source, (entity) => {
        entity.stats.temphp = 1;
      });
      const baseBoost = item.buffs?.[0].buff.stats?.dr?.value ?? 0;
      expect(upgraded.buffs?.[0].buff.stats?.dr?.value).toBeCloseTo(
        baseBoost * (harmony === 'inscription' ? 1.2 : 1),
      );
      if (harmony === 'inscription')
        expect(getVariablesFromEntity(source).get('dr')).toBeGreaterThan(baseBoost);
      else expect(getVariablesFromEntity(source).get('dr')).toBeCloseTo(baseBoost);
      expect(getVariablesFromEntity(source).get('barrierMitigation')).toBeCloseTo(
        Math.floor(baseBoost * (harmony === 'alchemical' ? 1.2 : 1)),
      );
    }
    expect(augment(item, 'forge').stats.defense).toBeGreaterThan(item.stats.defense ?? 0);
  });
});
