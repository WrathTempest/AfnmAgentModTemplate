/**
 * Behavioural tests for the Captivating Cadence harmony.
 *
 * Three contracts the new harmony has to honour:
 *   1. Its statTable grants charisma on clothing, talismans, artefacts and
 *      mounts, and nothing on cauldrons (the only kind it skips by design).
 *   2. Its processEffect builds a scaling chain and crafting buff from changing
 *      action types, then removes both and loses harmony and max stability on a
 *      repeat.
 *   3. The charisma plumbing the harmony depends on actually surfaces to the
 *      player: clothing/artefact/mount root charisma has always worked through
 *      getCharisma, but talisman needed a new root field plus the attachStat
 *      route, and that wiring has to be exercised end to end (a real talisman
 *      with a Captivating Cadence harmonyAugment has to add to the player's charisma).
 */

import { describe, expect, it } from 'vitest';
import { captivatingCadenceHarmony, processCaptivatingCadenceEffect } from './captivatingCadence';
import { realms } from '../types/realm';
import { CraftingTechniqueType } from '../types/craftingTechnique';
import { CraftingTechnique } from '../types';
import { HarmonyData, ProgressState, CraftingState } from '../types/craftingState';
import { getCharisma } from '../util/getCharisma';
import { getFullItem } from '../util/getFullItem';
import { BreakthroughState } from '../types/breakthrough';
import { CraftingEntity, PlayerEntity } from '../types/entity';
import { CraftingStatsMap } from '../types/stat';
import { TalismanItem } from '../types/item';
import { itemMap } from '../data/items/items';
import { getExpectedCharisma } from '../util/getExpectedCharisma';
import { HARMONY_STAT_K } from '../util/harmonyStat';
import { neutralCondition } from '../data/crafting/conditions';

describe('Captivating Cadence harmony statTable', () => {
  const quality = 10;
  const realm = 'lifeFlourishing' as const;
  const expectedCharisma = Math.round(getExpectedCharisma(realm) * HARMONY_STAT_K * quality);

  it('uses the highest harmony complexity tier', () => {
    expect(captivatingCadenceHarmony.complexityMultiplier).toBe(1.5);
  });

  it('grants charisma on clothing', () => {
    const fn = captivatingCadenceHarmony.statTable.clothing;
    expect(fn).toBeDefined();
    const result = fn!(quality, realm);
    expect(result.charisma).toBe(expectedCharisma);
  });

  it('grants charisma on talismans (issue 9192: plumbing previously skipped talismans)', () => {
    const fn = captivatingCadenceHarmony.statTable.talisman;
    expect(fn).toBeDefined();
    const result = fn!(quality, realm);
    expect(result.charisma).toBe(expectedCharisma);
  });

  it('grants charisma on artefacts', () => {
    const fn = captivatingCadenceHarmony.statTable.artefact;
    expect(fn).toBeDefined();
    const result = fn!(quality, realm);
    expect(result.charisma).toBe(expectedCharisma);
  });

  it('grants charisma on mounts', () => {
    const fn = captivatingCadenceHarmony.statTable.mount;
    expect(fn).toBeDefined();
    const result = fn!(quality, realm);
    expect(result.charisma).toBe(expectedCharisma);
  });

  it('grants no charisma to realm-agnostic items', () => {
    const fn = captivatingCadenceHarmony.statTable.clothing;
    expect(fn!(quality, 'any').charisma).toBe(0);
  });

  it('does not define a cauldron stat (the one kind the harmony skips by design)', () => {
    expect(captivatingCadenceHarmony.statTable.cauldron).toBeUndefined();
  });

  it('does not grant combat stats on any kind, only charisma', () => {
    // Lock the harmony's grants down to charisma so a future change adding combat
    // stats would visibly alter the per-kind totals and trip the regression
    // guards above. Keeps the harmony's identity as the pure-charisma pick.
    const kinds = ['clothing', 'talisman', 'artefact', 'mount'] as const;
    for (const kind of kinds) {
      const block = captivatingCadenceHarmony.statTable[kind]!(10, 'lifeFlourishing');
      const statKeys = Object.keys(block);
      expect(statKeys).toEqual(['charisma']);
    }
  });
});

describe('Captivating Cadence chain mechanic', () => {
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

  const makeState = (): CraftingState => ({
    consumedPills: 0,
    craftingLog: [],
    recipeStats: {
      completion: 0,
      perfection: 0,
      stability: 100,
      conditionType: neutralCondition,
      harmonyType: 'captivatingCadence',
    },
  });

  it('starts at chain one without granting harmony', () => {
    const data = makeData();
    const progress = makeProgress(0);
    const entity = makeCraftingEntity();
    const state = makeState();

    processCaptivatingCadenceEffect(data, makeTechnique('fusion'), progress, entity, state);

    expect(progress.harmony).toBe(0);
    expect(data.captivatingCadence?.lastAction).toBe('fusion');
    expect(data.captivatingCadence?.chain).toBe(1);
  });

  it('scales harmony with the chain and loses the entire chain on a repeat', () => {
    const data = makeData();
    const progress = makeProgress(0);
    const entity = makeCraftingEntity();
    const state = makeState();

    processCaptivatingCadenceEffect(data, makeTechnique('fusion'), progress, entity, state);
    processCaptivatingCadenceEffect(data, makeTechnique('refine'), progress, entity, state);
    expect(progress.harmony).toBe(6);
    processCaptivatingCadenceEffect(data, makeTechnique('support'), progress, entity, state);
    expect(progress.harmony).toBe(15);
    expect(data.captivatingCadence?.chain).toBe(3);

    processCaptivatingCadenceEffect(data, makeTechnique('support'), progress, entity, state);
    expect(progress.harmony).toBe(-35);
    expect(data.captivatingCadence?.chain).toBe(0);
    expect(progress.stabilityPenalty).toBe(1);
    expect(entity.stats.pool).toBe(200);
    expect(state.craftingLog.at(-1)).toContain('-50');
  });

  it('grants Qi Intensity and Qi Control per chain point, then removes the buff on a repeat', () => {
    const data = makeData();
    const progress = makeProgress(0);
    const entity = makeCraftingEntity();
    const state = makeState();

    processCaptivatingCadenceEffect(data, makeTechnique('fusion'), progress, entity, state);
    processCaptivatingCadenceEffect(data, makeTechnique('refine'), progress, entity, state);
    processCaptivatingCadenceEffect(data, makeTechnique('support'), progress, entity, state);

    const cadenceBuff = entity.buffs.find((buff) => buff.name === 'Captivating Cadence Chain');
    if (!cadenceBuff?.stats) {
      throw new Error('Captivating Cadence must create its chain buff');
    }

    expect(cadenceBuff.stacks).toBe(3);
    expect(cadenceBuff.stats.intensity).toEqual({
      value: 0.02,
      stat: 'intensity',
      scaling: 'stacks',
    });
    expect(cadenceBuff.stats.control).toEqual({
      value: 0.02,
      stat: 'control',
      scaling: 'stacks',
    });
    expect(entity.buffs.filter((buff) => buff.name === 'Captivating Cadence Chain')).toHaveLength(
      1,
    );

    processCaptivatingCadenceEffect(data, makeTechnique('support'), progress, entity, state);

    expect(entity.buffs.some((buff) => buff.name === 'Captivating Cadence Chain')).toBe(false);
  });

  it('updates recommendedTechniqueTypes to exclude the last used type', () => {
    const data = makeData();
    const progress = makeProgress();
    const entity = makeCraftingEntity();
    const state = makeState();

    processCaptivatingCadenceEffect(data, makeTechnique('fusion'), progress, entity, state);
    expect(data.recommendedTechniqueTypes).toEqual(
      expect.arrayContaining(['refine', 'stabilize', 'support']),
    );
    expect(data.recommendedTechniqueTypes).not.toContain('fusion');

    processCaptivatingCadenceEffect(data, makeTechnique('support'), progress, entity, state);
    expect(data.recommendedTechniqueTypes).not.toContain('support');
    expect(data.recommendedTechniqueTypes).toEqual(
      expect.arrayContaining(['fusion', 'refine', 'stabilize']),
    );
  });

  it('initEffect primes captivatingCadence with lastAction undefined and an empty recommended list', () => {
    const data = makeData();
    captivatingCadenceHarmony.initEffect!(data, makeCraftingEntity());
    expect(data.captivatingCadence?.lastAction).toBeUndefined();
    expect(data.captivatingCadence?.chain).toBe(0);
    expect(data.recommendedTechniqueTypes).toEqual([]);
  });
});

/**
 * End to end plumbing test: a real talisman item (one that already exists in the
 * data files) stamped with a Captivating Cadence harmonyAugment at quality 10 has to
 * land the charisma grant on the talisman's root-level `charisma` field, and
 * getCharisma has to count it.
 *
 * Before the fix, attachStat did not route charisma to root for talismans, so
 * the grant ended up in combatStats.charisma and was silently dropped. This
 * test exercises the full pipeline (template, getFullItem, getCharisma) to catch
 * that regression.
 */
describe('Captivating Cadence charisma plumbing end to end', () => {
  const makePlayer = (charisma: number): PlayerEntity => ({
    imageIndex: 0,
    realm: 'qiCondensation',
    realmProgress: 'Early',
    qi: 0,
    hp: 100,
    sex: 'male',
    forename: 'Test',
    surname: 'Crafter',
    physicalStats: {
      eyes: 0,
      meridians: 0,
      dantian: 0,
      muscles: 0,
      digestion: 0,
      flesh: 0,
    },
    socialStats: {
      age: 18,
      lifespan: 100,
      charisma,
      battlesense: 0,
      craftskill: 0,
      artefactslots: 0,
      talismanslots: 1,
      condenseEfficiency: 0,
      pillsPerRound: 0,
      pillReplication: 0,
    },
    affinities: {
      fist: 0,
      blossom: 0,
      weapon: 0,
      cloud: 0,
      blood: 0,
      celestial: 0,
      none: 0,
    },
    reputation: {},
    stances: [],
    knownTechniques: [],
    clothing: undefined,
    talismans: [],
    artefacts: [],
    cauldron: undefined,
    flame: undefined,
    mount: undefined,
    craftingLoadout: [],
    craftingTechniques: [],
    destiny: [],
    background: [],
    monthBuffs: [],
  });

  const emptyBreakthrough: BreakthroughState = { previous: {} };

  it('attaches charisma to a talisman root field so getCharisma reads it', () => {
    // The per-quality charisma grant is realm-index-scaled, so a mundane
    // (index 0) talisman reads as 0 grant and would hide the plumbing bug.
    // Restrict to non-mundane realms so the augment's grant is observable.
    const candidates = Object.values(itemMap).filter(
      (item): item is TalismanItem =>
        item.kind === 'talisman' &&
        item.realm !== 'mundane' &&
        item.realm !== 'any' &&
        realms.includes(item.realm),
    );
    expect(candidates.length).toBeGreaterThan(0);

    const template = candidates[0];
    const startingCharisma = template.charisma ?? 0;

    const player = makePlayer(10);
    player.talismans = [
      {
        name: template.name,
        harmonyAugment: { type: 'captivatingCadence', quality: 10 },
      },
    ];

    // getFullItem calls applyHarmonyAugment internally, so the resolved talisman
    // already has the grant applied. Read it back and assert the delta.
    const resolved = getFullItem(player.talismans[0]);
    if (resolved.kind !== 'talisman') {
      throw new Error('Expected a talisman after resolving the equipped item');
    }
    const after = resolved.charisma ?? 0;

    // The augment must have increased the talisman's root charisma beyond
    // whatever the template started at. With the bug in place, attachStat
    // would land the grant in combatStats.charisma instead and `after` would
    // equal `startingCharisma` (typically 0).
    expect(after).toBeGreaterThan(startingCharisma);

    // And the player's reported charisma must rise by the same delta once
    // getCharisma resolves the equipped talisman via getFullItem.
    const baseCharisma = getCharisma(
      { ...player, talismans: [{ name: template.name }] },
      emptyBreakthrough,
    );
    const augmentedCharisma = getCharisma(player, emptyBreakthrough);
    expect(augmentedCharisma - baseCharisma).toBe(after - startingCharisma);
  });
});
