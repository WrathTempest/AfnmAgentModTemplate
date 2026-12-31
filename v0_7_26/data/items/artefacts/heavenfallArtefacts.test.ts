import { beforeAll, describe, expect, it } from 'vitest';
import type { ArtefactItem, CombatArtefact, Technique } from '../../../types';
import type { CurrentCombatState } from '../../../types/combat';
import type { RecipeHarmonyType } from '../../../types/crafting';
import { createDefaultEntity } from '../../../util/buffTooltipHelpers';
import { executeTechnique, executeArtefactTechnique } from '../../../combat/executeTechnique';
import { executeBuff } from '../../../combat/effects/executeBuff';
import { registerExecuteBuffFunc } from '../../../combat/effects/executeBuffRef';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { mutateCombatEntity } from '../../../util/mutateCombatEntity';
import { artefactPowerMult } from '../../../util/getExpectedPlayerPower';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import {
  describeTechniqueEffects,
  evaluateTechniqueEffectValues,
} from '../../../components/tooltip/describeTechniqueEffects';
import { suspendedBell, suspendedBells, suspendedResonance } from './suspendedBell';
import { counterweightVessels } from './counterweightVessel';
beforeAll(() => {
  registerExecuteBuffFunc(executeBuff);
  registerTriggerEffectFunc(triggerEffectsImpl);
});
const setup = (item: ArtefactItem = suspendedBell) => {
  const source = createDefaultEntity();
  const target = createDefaultEntity();
  if (item.realm === 'any') throw new Error('Expected realm-specific artefact');
  source.realm = item.realm;
  source.stats.hp = 10000;
  source.stats.maxhp = 10000;
  source.stats.maxbarrier = 10000;
  source.stats.power = 100;
  // Avoid a realm multiplication rounding 100 down to 99.99999999999999.
  source.stats.artefactpower = (100 + 1e-8) / artefactPowerMult[item.realm];
  target.stats.hp = 100000;
  target.stats.maxhp = 100000;
  source.buffs = (item.buffs ?? []).map(({ buff }) => structuredClone(buff));
  const artefact: CombatArtefact = { ...structuredClone(item), animations: [] };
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

  const run = (effects: Technique['effects'] = [], extra: Partial<Technique> = {}) =>
    executeTechnique(
      { name: 'Test', icon: '', type: 'none', effects, ...extra },
      source,
      target,
      { techniques: [], used: [], doneUltimate: false },
      state,
      'test',
    );
  const activate = (index = 0) =>
    executeArtefactTechnique(artefact.techniques[index], artefact, source, target, state, 'test');
  const stacks = () => source.buffs.find((b) => b.name === suspendedResonance.name)?.stacks ?? 0;
  return { source, target, state, artefact, run, activate, stacks };
};

const damage: Technique['effects'] = [
  { kind: 'damage', amount: { value: 1, stat: 'power' }, hits: { value: 3, stat: undefined } },
];
describe('Suspended Bell', () => {
  it.each(suspendedBells.map((item, i) => ({ item, bonus: 20 + i * 3 })))(
    'scales Resonance in $item.realm without consuming it',
    ({ item, bonus }) => {
      const combat = setup(item);
      combat.activate();
      expect(combat.target.stats.hp).toBe(99960);
      for (let i = 0; i < 12; i++) combat.run();
      expect(combat.stacks()).toBe(9);
      const before = combat.target.stats.hp;
      combat.activate();
      expect(before - combat.target.stats.hp).toBeCloseTo(40 + 9 * bonus, 0);
      expect(combat.stacks()).toBe(9);
      combat.run(damage);
      expect(combat.stacks()).toBe(8);
      for (const buff of [...combat.source.buffs])
        executeBuff(
          buff.onRoundEffects ?? [],
          buff,
          combat.source,
          combat.target,
          combat.state,
          [],
        );
      expect(combat.stacks()).toBe(8);
    },
  );
  it('ignores failed techniques, counts hybrids once, and cannot fall below zero', () => {
    const combat = setup();
    combat.run(damage);
    expect(combat.stacks()).toBe(0);
    combat.run([], { type: ['fist', 'cloud'] });
    expect(combat.stacks()).toBe(1);
    combat.run(damage, { dropletCost: 100 });
    expect(combat.stacks()).toBe(1);
    combat.run([], { dropletCost: 100 });
    expect(combat.stacks()).toBe(1);
    combat.run(damage);
    expect(combat.stacks()).toBe(0);
  });
  it('upgrades damage through harmony without changing the stack rules', () => {
    const item = structuredClone(suspendedBell);
    item.harmonyAugment = { type: 'forge', quality: 4 };
    applyHarmonyAugment(item);
    const combat = setup(item);
    combat.run();
    combat.activate();
    expect(100000 - combat.target.stats.hp).toBe(72);
    expect(combat.stacks()).toBe(1);
  });
});

describe('Counterweight Vessel', () => {
  it.each(counterweightVessels.map((item, i) => ({ item, percent: 20 + i * 3 })))(
    'converts both directions with attack spacers in $item.realm',
    ({ item, percent }) => {
      const combat = setup(item);
      combat.source.stats.barrier = 100;
      combat.activate(0);
      expect(combat.source.stats.barrier).toBe(100 - percent);
      expect(combat.source.stats.temphp).toBe(percent + 30);
      combat.activate(1);
      expect(combat.target.stats.hp).toBe(99960);
      mutateCombatEntity(combat.source, (entity) => {
        entity.stats.temphp = 100;
        entity.stats.barrier = 0;
      });
      combat.activate(2);
      expect(combat.source.stats.temphp).toBe(100 - percent);
      expect(combat.source.stats.barrier).toBe(percent + 30);
      combat.activate(3);
      expect(combat.target.stats.hp).toBe(99920);
    },
  );
  it('caps transfers, grants defenses from empty, and never amplifies the transferred amount', () => {
    const combat = setup(counterweightVessels[0]);
    combat.activate();
    expect(combat.source.stats.temphp).toBe(30);
    mutateCombatEntity(combat.source, (entity) => {
      entity.stats.barrier = 10000;
      entity.stats.temphp = 0;
      entity.stats.temphpBoost = 100;
    });
    combat.activate();
    expect(combat.source.stats.barrier).toBe(9920);
    expect(combat.source.stats.temphp).toBe(140);
  });
  it('upgrades transfer caps and grants independently', () => {
    for (const harmony of [
      'inscription',
      'alchemical',
      'resonance',
    ] satisfies RecipeHarmonyType[]) {
      const item = structuredClone(counterweightVessels[0]);
      item.harmonyAugment = { type: harmony, quality: 4 };
      applyHarmonyAugment(item);
      const combat = setup(item);
      combat.source.stats.barrier = 10000;
      combat.activate();
      const transfer = harmony === 'inscription' ? 96 : 80;
      expect(combat.source.stats.barrier).toBe(10000 - transfer);
      expect(combat.source.stats.temphp).toBe(transfer + (harmony === 'alchemical' ? 36 : 30));
    }
  });
});

it('renders conversion percentages and harmony caps without unresolved placeholders', () => {
  for (const item of counterweightVessels) {
    const { source } = setup(item);
    const variables = { artefactpower: 100, vitalityMultiplier: 1 };
    for (const index of [0, 2]) {
      const effects = item.techniques[index].effects;
      const tooltip = describeTechniqueEffects(
        undefined,
        effects,
        [],
        source,
        () => {},
        variables,
        [],
        new Set(),
      );
      expect(tooltip).not.toMatch(/\{[^}]+\}/);
      const values = evaluateTechniqueEffectValues(effects, variables, source);
      expect(values['[0].max']).toBe(80);
      expect(values['[0].percent']).toBeCloseTo(
        item === counterweightVessels[0] ? 20 : item === counterweightVessels[1] ? 23 : 26,
      );
    }
  }
});
