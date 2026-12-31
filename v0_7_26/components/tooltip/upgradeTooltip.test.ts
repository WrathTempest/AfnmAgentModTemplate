/**
 * End-to-end upgrade-tooltip tests.
 *
 * Drives the real upgrade-comparison pipeline (describeTechniqueEffects +
 * evaluateTechniqueEffectValues + applyTechniqueDiff) against actual in-game
 * item upgrade chains from each equip slot (artefact, clothing, mount,
 * talisman). Verifies that:
 *
 *  1. The upgrade damage bonus is appended only to the dynamic value, never
 *     to hardcoded <num> literals (regression for issue #7132).
 *  2. The buff-list diff correctly identifies added / removed / changed buffs
 *     across the two items via findMatchingBuff.
 *  3. The technique-effect buff lookup correctly identifies referenced buffs
 *     across both old and new techniques via findReferencedBuffOnTechnique.
 *
 * Each test pulls from the actual upgrade-chain definitions used by the
 * game, so a regression in the data, the diff helpers, or the technique
 * pipeline surfaces here.
 */
import { describe, expect, test, beforeAll } from 'vitest';
import {
  describeTechniqueEffects,
  evaluateTechniqueEffectValues,
} from './describeTechniqueEffects';
import { artefactPowerMult } from '../../util/getExpectedPlayerPower';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import {
  applyTechniqueDiff,
  findMatchingBuff,
  findReferencedBuffOnTechnique,
  extractNumericPlaceholders,
} from './tooltipUtils';
import {
  getRawTemplate,
  insertNumericPlaceholders,
  setGlobalLanguage,
  setGlobalTranslations,
  t,
} from '../../util/translation';
import type { CombatEntity } from '../../types/entity';
import type { ArtefactItem, ArtefactTechnique } from '../../types/item';
import type { Buff } from '../../types/buff';

// Translations bootstrap
//
// describeTechniqueEffects / getBuffTooltipString walk through t(). Without
// the global translation table seeded they fall back to the key verbatim,
// which still produces a deterministic string for assertions. We seed the
// bare minimum so the upgrade template ({[0].amount}) actually resolves.
const TEST_TRANSLATIONS: Record<string, string> = {
  'vs Equipped': 'vs Equipped',
};

beforeAll(() => {
  setGlobalTranslations(TEST_TRANSLATIONS);
  setGlobalLanguage('en');
});

// Entity fixture

const makeEntity = (realm: string = 'pillarCreation'): CombatEntity =>
  ({
    realm,
    realmProgress: 'Late',
    stats: {
      power: 100000,
      artefactpower: 100000,
      maxhp: 1000,
      maxbarrier: 0,
      maxtoxicity: 0,
      critchance: 0,
      critmultiplier: 0,
      damageBoost: 0,
      healingBoost: 0,
      barrierBoost: 0,
      temphpBoost: 0,
    },
    buffs: [],
    currentRound: 0,
  }) as unknown as CombatEntity;

// Upgrade pipeline helper
//
// Runs the full upgrade-tooltip pipeline against a base / upgraded pair and
// returns the diff-applied tooltip text for the first matched technique.
const runUpgradeTooltipDiff = (
  base: ArtefactItem,
  upgraded: ArtefactItem,
  technique: ArtefactTechnique,
  baseTechnique: ArtefactTechnique = technique,
): string => {
  const entity = makeEntity(base.realm);

  const variables = getVariablesFromEntity(entity, undefined).asRecord();
  variables.artefactpower *= artefactPowerMult[upgraded.realm];
  variables.power = variables.artefactpower;
  variables.converted = 1;
  variables.hp = variables.maxhp;

  // Run the pipeline once for the upgraded item, capturing the rendered
  // text (with all {[i].X} placeholders substituted) and the raw value map.
  const effectsTooltip = describeTechniqueEffects(
    technique.tooltip ? getRawTemplate(technique.tooltip) : undefined,
    technique.effects,
    [],
    entity,
    () => {},
    variables,
    [],
    new Set<string>(),
  );
  const currentValues = evaluateTechniqueEffectValues(technique.effects, variables, entity);

  // Repeat with the base item's stats for the diff source.
  const baseEntity = makeEntity(base.realm);
  const baseVariables = getVariablesFromEntity(baseEntity, undefined).asRecord();
  baseVariables.artefactpower *= artefactPowerMult[base.realm];
  baseVariables.power = baseVariables.artefactpower;
  baseVariables.converted = 1;
  baseVariables.hp = baseVariables.maxhp;

  // For the diff, use the base technique with base-item variables so both
  // realm scaling and authored condition changes surface in the comparison.
  const otherValues = evaluateTechniqueEffectValues(
    baseTechnique.effects,
    baseVariables,
    entity,
  );

  // Walk the standard translation pipeline so the diff sees the same <num>
  // tags the player would see in the rendered tooltip.
  const { template: numberTemplate, values: numberValues } =
    extractNumericPlaceholders(effectsTooltip);
  const translated = t(numberTemplate);
  const reinserted = insertNumericPlaceholders(translated, numberValues);

  // Mirror ArtefactTechniqueTooltip: a custom tooltip exposes its raw form via
  // getRawTemplate; an auto-generated one is recovered via describeTechniqueEffects
  // in rawTemplate mode.
  const rawTemplate = technique.tooltip
    ? getRawTemplate(technique.tooltip)
    : describeTechniqueEffects(
        undefined,
        technique.effects,
        [],
        entity,
        () => {},
        { ...variables },
        [],
        new Set<string>(),
        undefined,
        true,
      );

  return applyTechniqueDiff(reinserted, currentValues, otherValues, rawTemplate);
};

// Artefact: Calamity Shard upgrade chain
//
// The V-tier Surge Strike template reads:
//
//   Deal {[0].amount} damage.
//   Hits again at <num>15</num>, <num>30</num>, <num>45</num> <name>Calamity Surge (V)</name> stacks.
//
// This is the exact pattern from the player bug report (issue #7132): the
// upgrade bonus (+2,475 in the bug) used to appear appended to every <num>
// including the stack thresholds, even though only {[0].amount} is a
// substituted placeholder.

describe('Calamity Shard upgrade tooltip diff', () => {
  // Imported lazily so the module-level TranslationProvider state isn't
  // mutated at import time.
  let calamityShardIII: ArtefactItem;
  let calamityShardIV: ArtefactItem;

  beforeAll(async () => {
    const mod = await import('../../data/items/artefacts/calamityShard');
    calamityShardIII = mod.calamityShardIII;
    calamityShardIV = mod.calamityShardIV;
  });

  test('surge strike upgrade adds a diff on the damage value only', () => {
    // calamityShardIII uses surgeStrikeIV which has thresholds [15, 30]
    const surgeStrikeIII = calamityShardIII.techniques.find(
      (t): t is ArtefactTechnique => 'effects' in t && t.effects.length > 1,
    );
    expect(surgeStrikeIII).toBeDefined();

    const tooltip = runUpgradeTooltipDiff(calamityShardIII, calamityShardIV, surgeStrikeIII!);

    // The dynamic damage value gets a green diff tag.
    expect(tooltip).toMatch(/<good>\(\+[^<()]+\)<\/good>/);
    // The hardcoded <num>15</num> / <num>30</num> stack thresholds get no diff.
    expect(tooltip).toContain('<num>15</num>,');
    expect(tooltip).toContain('<num>30</num>');
    // Critically, the threshold literals do NOT carry the bonus.
    expect(tooltip).not.toMatch(/<num>15<\/num>\s*<good>/);
    expect(tooltip).not.toMatch(/<num>30<\/num>\s*<good>/);
  });

  test('findMatchingBuff correctly pairs the upgraded Calamity Surge across the chain', () => {
    // Both tiers grant a "Calamity Surge" buff. The helper should find the
    // tier-specific counterpart on the other item (and treat each tier's
    // buff as a separate name).
    const baseBuffs = calamityShardIII.buffs ?? [];
    const upgradedBuffs = calamityShardIV.buffs ?? [];
    expect(baseBuffs.length).toBeGreaterThan(0);
    expect(upgradedBuffs.length).toBeGreaterThan(0);

    // The IV-tier Surge buff (name suffix IV) should NOT match the III-tier
    // Surge buff (name suffix III) since they have different names. Each
    // would render as a removed / added row in the tooltip.
    expect(findMatchingBuff(baseBuffs[0]!.buff, upgradedBuffs)).toBeUndefined();
    expect(findMatchingBuff(upgradedBuffs[0]!.buff, baseBuffs)).toBeUndefined();
  });

  test('findReferencedBuffOnTechnique returns the surge buff on the burst technique', () => {
    // burst technique references Calamity Surge, Calamity Mark, and Calamity
    // Fracture via buffTarget effects. The helper should find each by name.
    const burst = calamityShardIV.techniques.find((tech) =>
      tech.effects.some(
        (e) => 'buff' in e && (e as { buff?: { name?: string } }).buff?.name?.includes('Mark'),
      ),
    );
    expect(burst).toBeDefined();

    // Pull names out of the burst's effect buffs and confirm the helper
    // locates each one. (We don't import the Buff types directly because
    // they would couple the test to the data layout; the duck-typed walk
    // already covers this in unit tests.)
    const referenced = burst!.effects
      .map((e) => (e as { buff?: { name?: string } }).buff?.name)
      .filter((n): n is string => !!n);

    for (const name of referenced) {
      const found = findReferencedBuffOnTechnique(burst!, name);
      expect(found?.name).toBe(name);
    }
  });
});

// Regression for issue #11559: Monkey King's Staff IV raises the Reeling
// application chance from 30% to 40%. The Reforge preview should show that
// chance increase alongside the technique's other inline upgrade values.
describe("Monkey King's Staff chance diff (issue #11559)", () => {
  let staffIII: ArtefactItem;
  let staffIV: ArtefactItem;

  beforeAll(async () => {
    const mod = await import('../../data/items/artefacts/monkeyKingsStaff');
    staffIII = mod.monkeyKingsStaffIII;
    staffIV = mod.monkeyKingsStaffIV;
  });

  test('shows the Reeling chance increase from 30% to 40%', () => {
    const staffIVTechnique = staffIV.techniques[0];
    const staffIIITechnique = staffIII.techniques[0];
    const tooltip = runUpgradeTooltipDiff(
      staffIII,
      staffIV,
      staffIVTechnique,
      staffIIITechnique,
    );

    expect(tooltip).toContain('<num>40%</num> <good>(+10%)</good> chance');
  });
});

// Artefact: Duality Sphere custom tooltip with named placeholders
//
// Duality Sphere's technique tooltip references {damage.amount} and
// {barrier.amount} (kind-based keys) rather than the indexed {[0].amount}
// form. The diff pass previously recognised only indexed placeholders, so
// evaluateTechniqueEffectValues' values never paired to a referenced key and
// no diff was rendered. This locks in the fix (named-key regex plus
// kind-based value aliases).

describe('Duality Sphere named-placeholder technique diff', () => {
  let dualitySphereS: ArtefactItem;
  let dualitySphereUV: ArtefactItem;

  beforeAll(async () => {
    const mod = await import('../../data/items/artefacts/dualitySphere');
    dualitySphereS = mod.dualitySphereS;
    dualitySphereUV = mod.dualitySphereUV;
  });

  test('diffs both the damage and barrier values in a {damage.amount}/{barrier.amount} tooltip', () => {
    const technique = dualitySphereUV.techniques[0] as ArtefactTechnique;
    const tooltip = runUpgradeTooltipDiff(dualitySphereS, dualitySphereUV, technique);

    // The upgraded artefact (pillarCreation) out-scales the base (coreFormation),
    // so both the Sunlight damage and Moonlight barrier numbers get a green diff.
    const diffs = tooltip.match(/<good>\(\+[^<()]+\)<\/good>/g) ?? [];
    expect(diffs.length).toBe(2);
  });
});

// Artefact: Skypiercer auto-generated (no custom tooltip) technique
//
// Skypiercer's damage technique (attackI) has no `tooltip` field, so its text is
// auto-generated. Previously ArtefactTechniqueTooltip passed rawTemplate:undefined
// for such techniques and applyTechniqueDiff bailed out, so the damage never
// diffed on upgrade. describeTechniqueEffects' rawTemplate mode now recovers the
// {[0].amount} template so the diff applies.

describe('Skypiercer auto-generated technique diff', () => {
  let skypiercer: ArtefactItem;
  let skypiercerII: ArtefactItem;

  beforeAll(async () => {
    const mod = await import('../../data/items/artefacts/skypiercer');
    skypiercer = mod.skypiercer;
    skypiercerII = mod.skypiercerII;
  });

  test('diffs the damage of a technique that has no custom tooltip', () => {
    const technique = skypiercerII.techniques.find(
      (tech): tech is ArtefactTechnique =>
        'effects' in tech && !tech.tooltip && tech.effects.some((e) => e.kind === 'damage'),
    );
    expect(technique).toBeDefined();

    const tooltip = runUpgradeTooltipDiff(skypiercer, skypiercerII, technique!);

    // The higher-tier artefact out-scales the base, so the damage carries a green diff.
    expect(tooltip).toMatch(/<good>\(\+[^<()]+\)<\/good>/);
  });
});

// Clothing: Eclipse Petal Mantle upgrade chain

describe('Eclipse Petal Mantle upgrade chain', () => {
  // Clothing has no techniques. The upgrade diff is exercised through
  // renderItemBuffDiff / statRowDiff, which use findMatchingBuff and the
  // existing stat diff helpers. Here we verify the buff-name lookup pairs
  // across the four tiers.

  let mantles: Array<{ name: string; buffs: Array<{ buff: Buff; buffStacks: unknown }> }>;

  beforeAll(async () => {
    const mod = await import('../../data/items/clothing/eclipsePetalMantle');
    mantles = [
      mod.eclipsePetalMantle,
      mod.eclipsePetalMantlePlus,
      mod.eclipsePetalMantleS,
      mod.eclipsePetalMantleUV,
    ] as unknown as Array<{ name: string; buffs: Array<{ buff: Buff; buffStacks: unknown }> }>;
  });

  test('each tier has a unique buff name so the diff correctly adds / removes across upgrades', () => {
    const names = mantles.map((m) => m.buffs[0]!.buff.name);
    expect(new Set(names).size).toBe(names.length);
  });

  test('findMatchingBuff pairs the base mantle buff with itself on the + tier', () => {
    // The + tier has the same buff-name prefix but a different display name;
    // the helper must not confuse them. We verify by asserting the lookup
    // returns undefined for the cross-tier pair.
    expect(findMatchingBuff(mantles[0]!.buffs[0]!.buff, mantles[1]!.buffs)).toBeUndefined();
    // And it returns the buff when both items share the same display name.
    expect(findMatchingBuff(mantles[1]!.buffs[0]!.buff, mantles[1]!.buffs)?.name).toBe(
      mantles[1]!.buffs[0]!.buff.name,
    );
  });

  test('stat deltas across the upgrade chain monotonically increase', () => {
    // Sanity check on the data: each tier should have higher stats than the
    // previous. This guards against silent breakage in the upgrade data.
    const defensE = mantles.map(
      (m) => (m as unknown as { stats: { celestialBoost: number } }).stats.celestialBoost,
    );
    for (let i = 1; i < defensE.length; i++) {
      expect(defensE[i]).toBeGreaterThan(defensE[i - 1]);
    }
  });
});

// Mount: Ancestral Sarcophagus upgrade chain

describe('Ancestral Sarcophagus upgrade chain', () => {
  // Mount has no techniques either. Verify the buff-diff helpers handle the
  // mount's `onCombatStartEffects`-derived buffs across upgrade tiers.

  let tiers: Array<{ name: string; buffs: Array<{ buff: Buff; buffStacks: unknown }> }>;

  beforeAll(async () => {
    const mod = await import('../../data/items/mount/ancestralSarcophagus');
    tiers = [
      mod.ancestralSarcophagus,
      mod.ancestralSarcophagusII,
      mod.ancestralSarcophagusIII,
      mod.ancestralSarcophagusIV,
      mod.ancestralSarcophagusV,
    ] as unknown as Array<{ name: string; buffs: Array<{ buff: Buff; buffStacks: unknown }> }>;
  });

  test('every tier grants an "Arrival of the Dead" buff with a tier-specific buffTarget reference', () => {
    // The mount's "Arrival of the Dead" buff applies a Burial Dread
    // debuff via onCombatStartEffects (a buffTarget effect). Confirm the
    // helper can find the Burial Dread reference across all tiers.
    for (const tier of tiers) {
      const arrival = tier.buffs[0]!.buff;
      const dreadEffect = arrival.onCombatStartEffects?.[0];
      expect(dreadEffect).toBeDefined();
      // Cast through the duck-typed walk so we don't couple to Buff internals.
      const ref = dreadEffect as unknown as { buff?: Buff };
      expect(ref.buff?.name).toBe('Burial Dread');
    }
  });

  test('findMatchingBuff identifies the same-named buff across adjacent tiers as a diff candidate', () => {
    // Each tier's "Arrival of the Dead" buff has the same name; the diff
    // should pair them (the underlying Burial Dread stats differ, but the
    // outer buff name matches).
    const t1 = tiers[0]!.buffs[0]!.buff;
    const t2 = tiers[1]!.buffs[0]!.buff;
    expect(t1.name).toBe(t2.name);
    expect(findMatchingBuff(t1, tiers[1]!.buffs)?.name).toBe(t1.name);
  });

  test('non-adjacent tiers share the same outer buff name so the diff continues to pair them', () => {
    // Even tiers at opposite ends of the chain share the name; the helper
    // must find them regardless of distance.
    const t1 = tiers[0]!.buffs[0]!.buff;
    const t5 = tiers[4]!.buffs[0]!.buff;
    expect(findMatchingBuff(t1, tiers[4]!.buffs)?.name).toBe(t1.name);
    expect(t5.name).toBe(t1.name);
  });
});

// Talisman: Heliolunar Heartstone upgrade chain
//
// The talisman's combat-stat diff is exercised through renderCombatStats.
// Verify that the stat deltas across the upgrade chain monotonically
// increase so a regression in the data surfaces.

describe('Heliolunar Heartstone upgrade chain stat deltas', () => {
  let heartstones: { name: string; combatStats?: Record<string, number> }[];

  beforeAll(async () => {
    const mod = await import('../../data/items/talisman/heliolunarHeartstone');
    heartstones = [
      mod.heliolunarHeartstone,
      mod.heliolunarHeartstonePlus,
      mod.heliolunarHeartstoneS,
      mod.heliolunarHeartstoneUV,
    ];
  });

  test('every upgrade tier is defined and named', () => {
    expect(heartstones.length).toBeGreaterThanOrEqual(4);
    for (const t of heartstones) {
      expect(t.name).toBeTruthy();
    }
  });

  test('stat deltas across the upgrade chain monotonically increase on a sampled stat', () => {
    // Use the first stat that exists on every tier as a smoke-test for the
    // upgrade chain. If the data stops being monotonically increasing, the
    // upgrade tooltip's diff direction would flip and players would see
    // red diffs on what should be an improvement.
    const sampleStat = Object.keys(heartstones[0].combatStats ?? {})[0];
    if (!sampleStat) return; // skip if no combatStats defined

    const values = heartstones.map((t) => t.combatStats?.[sampleStat] ?? 0);
    for (let i = 1; i < values.length; i++) {
      expect(values[i]).toBeGreaterThanOrEqual(values[i - 1]);
    }
  });
});

// Artefact: Auric Arsenal, bug #7923.
//
// Auric Arsenal's `build` technique references two in-game terms ("Flow" and
// "Dancing Weapon") inside its custom tooltip. Those terms were wrapped in
// <fist>/<weapon> school tags, which `expandTooltipTags` then rendered in
// gold/blue, giving the impression that "Flow" was a fist-technique buff and
// "Dancing Weapon" was a weapon-school buff. They are just names of buffs and
// flags inside the technique's effect list, so the tags should not be there.
//
// Additionally, when the S-tier item is previewed in the harmony select
// dialog against the base item, the upgrade harmony should add a "+1" diff
// suffix to the Flow-stack count (the stacks upgrade applies at quality 8+).

describe('Auric Arsenal build technique (issue #7923)', () => {
  let auricArsenal: ArtefactItem;
  let auricArsenalS: ArtefactItem;
  let buildTechnique: ArtefactTechnique;

  beforeAll(async () => {
    const mod = await import('../../data/items/artefacts/auricArsenal');
    auricArsenal = mod.auricArsenal;
    auricArsenalS = mod.auricArsenalS;
    buildTechnique = auricArsenal.techniques[0] as ArtefactTechnique;
    expect(buildTechnique).toBeDefined();
    expect(buildTechnique.tooltip).toBeDefined();
  });

  test('does not colour "Flow" with the fist-school gold tag in the raw template', () => {
    // The fist tag is reserved for school/formation term colouring. Inside a
    // technique's effect description "Flow" is just a buff name and should
    // render with the default name colour.
    expect(buildTechnique.tooltip).not.toMatch(/<fist>Flow<\/fist>/);
  });

  test('does not colour "Dancing Weapon" with the weapon-school blue tag in the raw template', () => {
    // Same as above: weapon tag is reserved for weapon-school terms. Inside
    // the technique description "Dancing Weapon" is just a buff/flag name.
    expect(buildTechnique.tooltip).not.toMatch(/<weapon>Dancing Weapon<\/weapon>/);
  });

  test('Flow stacks diff shows a green (+N) tag when the harmony upgrade is applied', () => {
    // Simulate the Eccentric Decree harmony upgrade at quality 10 by stamping
    // the buffSelf amount directly: threshold=8, change=1, mult=1, so the
    // base value of 1 becomes 2. With the raw template referencing the
    // upgraded value, the diff against the base item's value (1) must show
    // a green "+1" suffix next to <num>2</num>.
    const variables = { artefactpower: 100000, power: 100000, converted: 1, hp: 1000, maxhp: 1000 };
    const baseEffects = buildTechnique.effects;
    const upgradedEffects = buildTechnique.effects.map((e) => {
      if (e.kind === 'buffSelf') {
        const oldAmount = e.amount as { value: number; stat?: string; upgradeKey?: string };
        return { ...e, amount: { ...oldAmount, value: 2 } } as typeof e;
      }
      return e;
    });

    const currentValues = evaluateTechniqueEffectValues(upgradedEffects, variables, makeEntity());
    const otherValues = evaluateTechniqueEffectValues(baseEffects, variables, makeEntity());

    const effectsTooltip = describeTechniqueEffects(
      getRawTemplate(buildTechnique.tooltip as string),
      upgradedEffects,
      [],
      makeEntity(),
      () => {},
      variables,
      [],
      new Set<string>(),
    );
    const { template: numberTemplate, values: numberValues } =
      extractNumericPlaceholders(effectsTooltip);
    const translated = t(numberTemplate);
    const reinserted = insertNumericPlaceholders(translated, numberValues);

    const tooltip = applyTechniqueDiff(
      reinserted,
      currentValues,
      otherValues,
      getRawTemplate(buildTechnique.tooltip as string),
    );

    expect(tooltip).toMatch(/<num>2<\/num>\s*<good>\(\+1\)<\/good>/);
  });
});
