import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { returningCycleHarmony } from './returningCycle';
import { getUnlockedHarmonies } from './index';
import { getHarmonyQiCostMultiplier } from './effectConfigs';
import { returningCycleScroll } from '../data/items/misc/returningCycleScroll';
import {
  returningCycleQuestStarted,
  returningCycleUnlocked,
} from '../data/flags/coreFormationVaultFlags';
import { pathOfSublimeCraftingComplete } from '../data/quests/pathOfSublimeCrafting';
import { returningCycleQuest } from '../data/quests/harmonies/returningCycleQuest';
import { returningCycleReconstructionRecipe } from '../data/items/recipes/misc/sublimeTutorialRecipes';
import { evalExp } from '../util/evalExpNoFloor';
import { CraftingTechniqueType, CraftingTechnique } from '../types/craftingTechnique';
import {
  CraftingActionResolution,
  CraftingState,
  HarmonyData,
  ProgressState,
} from '../types/craftingState';
import { CraftingEntity } from '../types/entity';
import { CraftingStatsMap } from '../types/stat';

describe('Returning Cycle', () => {
  const makeTechnique = (type: CraftingTechniqueType): CraftingTechnique => ({
    name: `t_${type}`,
    icon: '',
    poolCost: 0,
    stabilityCost: 0,
    successChance: 1,
    cooldown: 0,
    effects: [],
    currentCooldown: 0,
    type,
    realm: 'qiCondensation',
  });

  const makeResolution = (poolCost: number, succeeded = true): CraftingActionResolution => ({
    poolCost,
    stabilityCost: 0,
    succeeded,
  });

  const makeProgress = (initial = 0): ProgressState => ({
    completion: 0,
    perfection: 0,
    stability: 100,
    stabilityPenalty: 0,
    condition: 'neutral',
    nextConditions: ['neutral', 'neutral', 'neutral'],
    harmony: initial,
    step: 0,
    effectTracking: {},
    actionTracking: {},
    pillTracking: {},
  });

  const makeData = (): HarmonyData => ({ recommendedTechniqueTypes: [] });

  const makeStats = (): CraftingStatsMap => ({
    maxpool: 200,
    pool: 200,
    maxtoxicity: 100,
    toxicity: 0,
    resistance: 0,
    itemEffectiveness: 0,
    control: 0,
    intensity: 0,
    critchance: 0,
    critmultiplier: 100,
    overcrit: 0,
    overcritCapBonus: 0,
    pillsPerRound: 1,
    pillReplication: 0,
    production: 0,
    refinementCritChance: 0,
    cauldronBoost: 0,
    flameBoost: 0,
    extraFlameSlots: 0,
    qiCostReduction: 0,
    qiCostPenalty: 0,
    stabilityCostReduction: 0,
    stabilityCostPenalty: 0,
    successChanceBonus: 0,
    poolCostFlat: 0,
    completionBoost: 0,
    perfectionBoost: 0,
    stabilityBoost: 0,
    qiBoost: 0,
  });

  const makeCraftingEntity = (): CraftingEntity => ({
    realm: 'qiCondensation' as const,
    image: '',
    stats: makeStats(),
    skillBonus: 0,
    craftSkill: 0,
    equipment: [],
    techniques: [],
    buffs: [],
    messages: [],
    animations: [],
  });

  const makeState = (): CraftingState => ({ consumedPills: 0, craftingLog: [] });

  const harness = () => {
    const data = makeData();
    const progress = makeProgress();
    const entity = makeCraftingEntity();
    const state = makeState();
    returningCycleHarmony.initEffect(data, entity);
    const use = (type: CraftingTechniqueType, poolCost = 0, succeeded = true) =>
      returningCycleHarmony.processEffect(
        data,
        makeTechnique(type),
        progress,
        entity,
        state,
        makeResolution(poolCost, succeeded),
      );
    return { data, progress, entity, state, use };
  };

  it('converts cumulative Qi spending into Charges and applies upkeep after the action', () => {
    const { data, progress, entity, use } = harness();
    expect(data.returningCycle?.chargeSize).toBe(20);

    use('fusion', 9);
    expect(data.returningCycle).toMatchObject({ charges: 0, storedQi: 9 });
    expect(progress.harmony).toBe(0);

    use('refine', 11);
    expect(data.returningCycle).toMatchObject({ charges: 1, storedQi: 0 });
    expect(progress.harmony).toBe(-3);
    expect(entity.stats.pool).toBe(194);

    use('support', 20);
    expect(data.returningCycle).toMatchObject({ charges: 2, storedQi: 0 });
    expect(progress.harmony).toBe(-9);
    expect(entity.stats.pool).toBe(182);
  });

  it('does not cap the number of Charges', () => {
    const { data, use } = harness();
    for (let index = 0; index < 11; index++) use('fusion', 20);
    expect(data.returningCycle?.charges).toBe(11);
  });

  it('does not turn the per-Charge upkeep loss into more Charges', () => {
    const { data, use } = harness();
    use('fusion', 20);
    use('refine', 0);
    expect(data.returningCycle).toMatchObject({ charges: 1, storedQi: 0 });
  });

  it('counts Qi spent even when the action fails', () => {
    const { data, use } = harness();
    use('fusion', 20, false);
    expect(data.returningCycle?.charges).toBe(1);
  });

  it('cashes every Charge out through Stabilize and keeps partial Qi progress', () => {
    const { data, progress, entity, use } = harness();
    use('fusion', 80);
    if (!data.returningCycle) throw new Error('Returning Cycle was not initialized');
    data.returningCycle.storedQi = 7;

    use('stabilize');

    expect(data.returningCycle).toMatchObject({ charges: 0, storedQi: 7 });
    expect(progress.harmony).toBe(16);
    const precision = entity.buffs.find((buff) => buff.name === 'Returned Precision');
    expect(precision?.stacks).toBe(20);
    expect(precision?.stats?.critchance).toEqual({
      value: 1,
      stat: undefined,
      scaling: 'stacks',
    });
    expect(precision?.effects).toContainEqual({
      kind: 'addStack',
      stacks: { value: -1, stat: undefined },
    });
  });

  it('adds new Returned Precision stacks to an existing cash-out', () => {
    const { data, entity, use } = harness();
    use('fusion', 40);
    use('stabilize');
    if (!data.returningCycle) throw new Error('Returning Cycle was not initialized');
    data.returningCycle.charges = 2;
    use('stabilize');
    expect(entity.buffs.find((buff) => buff.name === 'Returned Precision')?.stacks).toBe(20);
  });

  it('reactivates Returned Precision after its stacks expire', () => {
    const { data, entity, use } = harness();
    use('fusion', 20);
    use('stabilize');

    const precision = entity.buffs.find((buff) => buff.name === 'Returned Precision');
    if (!precision) throw new Error('Returned Precision was not granted');
    entity.inactiveBuffs = [{ ...precision, stacks: 0 }];
    entity.buffs = entity.buffs.filter((buff) => buff.name !== 'Returned Precision');
    if (!data.returningCycle) throw new Error('Returning Cycle was not initialized');
    data.returningCycle.charges = 1;

    use('stabilize');

    expect(entity.buffs.find((buff) => buff.name === 'Returned Precision')?.stacks).toBe(5);
    expect(entity.inactiveBuffs?.some((buff) => buff.name === 'Returned Precision')).toBe(false);
  });

  it('does not reduce Qi costs while Charges are available', () => {
    const { data } = harness();
    const stabilize = makeTechnique('stabilize');
    const fusion = makeTechnique('fusion');
    expect(getHarmonyQiCostMultiplier(stabilize, 'returningCycle', data)).toBe(1);
    if (!data.returningCycle) throw new Error('Returning Cycle was not initialized');
    data.returningCycle.charges = 3;
    expect(getHarmonyQiCostMultiplier(stabilize, 'returningCycle', data)).toBe(1);
    expect(getHarmonyQiCostMultiplier(fusion, 'returningCycle', data)).toBe(1);
  });

  it('stores Qi spent by Stabilize before releasing newly created Charges', () => {
    const { data, progress, entity, use } = harness();

    use('stabilize', 20);

    expect(data.returningCycle).toMatchObject({ charges: 0, storedQi: 0 });
    expect(progress.harmony).toBe(7);
    expect(entity.stats.pool).toBe(194);
    expect(entity.buffs.find((buff) => buff.name === 'Returned Precision')?.stacks).toBe(5);
  });

  it('preserves Charge state through a saved craft and resets it for a new craft', () => {
    const { data, progress, entity, state, use } = harness();
    use('fusion', 25);
    const restored = structuredClone(data);
    returningCycleHarmony.processEffect(
      restored,
      makeTechnique('support'),
      progress,
      entity,
      state,
      makeResolution(15),
    );
    expect(restored.returningCycle).toMatchObject({ charges: 2, storedQi: 0 });
    returningCycleHarmony.initEffect(restored, entity);
    expect(restored.returningCycle).toMatchObject({ charges: 0, storedQi: 0, chargeSize: 20 });
  });

  it('turns the treatise into a sublime Returning Cycle unlock quest', () => {
    const action = returningCycleScroll.actions?.[0];
    if (!action?.condition) throw new Error('Missing study action');
    expect(evalExp(action.condition, {})).toBe(1);
    expect(evalExp(action.condition, { [pathOfSublimeCraftingComplete]: 1 })).toBe(1);
    expect(
      action.event.some((step) => step.kind === 'quest' && step.quest === returningCycleQuest.name),
    ).toBe(true);
    const started = action.event.find((step) => step.kind === 'flag');
    expect(started?.flag).toBe(returningCycleQuestStarted);

    const prerequisite = returningCycleQuest.steps.find((step) => step.kind === 'condition');
    expect(prerequisite?.completionCondition).toBe(pathOfSublimeCraftingComplete);
    const craftStep = returningCycleQuest.steps.find(
      (step) => step.kind === 'event' && step.completionCondition === returningCycleUnlocked,
    );
    if (!craftStep || craftStep.kind !== 'event')
      throw new Error('Missing Returning Cycle crafting step');
    const craft = craftStep.event.steps.find((step) => step.kind === 'crafting');
    if (!craft || craft.kind !== 'crafting') throw new Error('Missing Returning Cycle craft');
    expect(craft.recipe).toBe(returningCycleReconstructionRecipe.name);
    expect(craft.forceSublimeCrafting).toBe(true);
    expect(craft.noCompanionBuff).toBe(true);
    expect(returningCycleReconstructionRecipe.harmonyTypeOverride).toBe('returningCycle');
    expect(
      craft.sublime?.some((step) => step.kind === 'flag' && step.flag === returningCycleUnlocked),
    ).toBe(true);
    expect(craft.sublime?.some((step) => step.kind === 'removeItem')).toBe(true);
    for (const branch of [craft.perfect, craft.basic, craft.failed]) {
      expect(
        branch.some((step) => step.kind === 'flag' && step.flag === returningCycleUnlocked),
      ).toBe(false);
      expect(branch.some((step) => step.kind === 'removeItem')).toBe(false);
    }

    expect(getUnlockedHarmonies({})).not.toContain('returningCycle');
    const learned = { [pathOfSublimeCraftingComplete]: 1, [returningCycleUnlocked]: 1 };
    expect(getUnlockedHarmonies(learned)).toContain('returningCycle');
    expect(evalExp(action.condition, learned)).toBe(0);
    expect(
      evalExp(action.condition, {
        [pathOfSublimeCraftingComplete]: 1,
        [returningCycleQuestStarted]: 1,
      }),
    ).toBe(0);
  });

  it('renders one uncapped Charge total and no sequence slots', () => {
    const { data } = harness();
    if (!data.returningCycle) throw new Error('Returning Cycle was not initialized');
    data.returningCycle.charges = 123;
    data.returningCycle.storedQi = 10;
    const markup = renderToStaticMarkup(returningCycleHarmony.renderComponent(data));
    expect(markup).toContain('Returning Cycle Charges: 123');
    expect(markup).toContain('>123<');
    expect(markup).not.toContain('Choose action');
    expect(markup).not.toContain('undefined');
  });
});
