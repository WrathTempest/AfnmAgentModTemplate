import { CauldronItem } from '../../../types';
import { CraftingBuff, CraftingBuffEffect } from '../../../types/craftingBuff';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/cauldron/sealedVesselCauldron.png';

const description =
  'A formation inscribed around the inner wall holds the craft in a sealed pocket of qi. Whilst within, they are bombarded with qi to keep them stable and to hurry their merging along. However this sealing can only last for so long before it is spent, blowing apart in a detonation that ruins anything left unfused.';

/**
 * The seal is the identity of the family and sits on every variant: the ceiling
 * drops one every action, `noMaxStabilityLoss` buys nothing, and no
 * reinforcement can put it back. Paid for by a stability cost cut to a quarter.
 *
 * The stabilize payoff is the part that is earned. The Qi Condensation pair
 * carry the seal alone, Core Formation turns a stabilize into completion, and
 * the Core Formation S adds perfection on top.
 *
 * A sealed craft has a fixed action budget, so the reinforcement shelf (Pure
 * Reinforcement, Boundless Reinforcement) and every condition-gated technique
 * that dodges the drop are dead weight alongside it.
 */
const makeSealedVesselBuff = (
  name: string,
  completion?: number,
  perfection?: number,
): CraftingBuff => {
  const onStabilize: CraftingBuffEffect[] = [];

  if (completion !== undefined) {
    onStabilize.push({
      kind: 'completion',
      amount: { value: completion, stat: 'intensity', upgradeKey: 'sealedCompletion' },
    });
  }

  if (perfection !== undefined) {
    onStabilize.push({
      kind: 'perfection',
      amount: { value: perfection, stat: 'control', upgradeKey: 'sealedPerfection' },
    });
  }

  // Authored rather than generated: the seal is a rule carried by
  // `sealedMaxStability`, which the auto-generated tooltip cannot see. Supplying
  // `tooltip` replaces the generated block outright, so the stabilize payoff is
  // restated here through its placeholders.
  const tooltip =
    perfection !== undefined
      ? 'Maximum Stability always falls by <num>1</num> every action and cannot be restored.<br>On stabilize actions increase completion by {stabilize.completion.amount} and perfection by {stabilize.perfection.amount}.'
      : completion !== undefined
        ? 'Maximum Stability always falls by <num>1</num> every action and cannot be restored.<br>On stabilize actions increase completion by {stabilize.completion.amount}.'
        : 'Maximum Stability always falls by <num>1</num> every action and cannot be restored.';

  return {
    name,
    icon,
    canStack: false,
    stats: undefined,
    sealedMaxStability: true,
    tooltip,
    effects: [],
    onStabilize,
    stacks: 1,
    displayLocation: 'avatar',
  };
};

/** Sublime crafts and harmonies start at Core Formation, so these only ever
 *  attach to the Core Formation S and the upgrades taken off it. */
const sealedVesselHarmonies: CauldronItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
  alchemical: harmonyStatUpgrade('stats_control', 'Qi Control'),
  resonance: harmonyStatUpgrade('stats_maxpool', 'Max Qi Pool'),
  inscription: harmonyStatUpgrade('sealedCompletion', 'Completion', {
      tooltip:
        'Increase the <name>Completion</name> gained on each stabilize by <num>{change}%</num>',
    }),
  eccentricDecree: harmonyStatUpgrade('sealedPerfection', 'Perfection', {
      tooltip:
        'Increase the <name>Perfection</name> gained on each stabilize by <num>{change}%</num>',
    }),
  enhancingEcho: harmonyStatStep('stats_stabilityCostReduction', 'Stability Cost Reduction', 3, {
      step: 1,
      tooltip: 'Increase <name>Stability Cost Reduction</name> by <num>1%</num>',
    }),
};

// ── Qi Condensation ───────────────────────────────────────────────────────────

export const sealedVesselCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: {
    ...getCraftingEquipmentStats(
      'qiCondensation',
      'Late',
      { pool: 0.15, control: 0.2, intensity: 0.3 },
      'cauldron',
    ),
    stabilityCostReduction: 75,
  },
  buffs: [
    {
      buff: makeSealedVesselBuff('Sealed Vessel'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Sealed Vessel Cauldron',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const sealedVesselCauldronPlus: CauldronItem = {
  kind: 'cauldron',
  stats: {
    ...getCraftingEquipmentStats(
      'qiCondensation',
      'Late',
      { pool: 0.18, control: 0.25, intensity: 0.35 },
      'cauldron',
    ),
    stabilityCostReduction: 75,
  },
  buffs: [
    {
      buff: makeSealedVesselBuff('Sealed Vessel+'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Sealed Vessel Cauldron+',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

// ── Core Formation ────────────────────────────────────────────────────────────

export const sealedVesselCauldronIV: CauldronItem = {
  kind: 'cauldron',
  stats: {
    ...getCraftingEquipmentStats(
      'coreFormation',
      'Late',
      { pool: 0.15, control: 0.25, intensity: 0.35 },
      'cauldron',
    ),
    stabilityCostReduction: 75,
  },
  buffs: [
    {
      buff: makeSealedVesselBuff('Sealed Vessel (IV)', 3),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Sealed Vessel Cauldron (IV)',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const sealedVesselCauldronPlusIV: CauldronItem = {
  kind: 'cauldron',
  stats: {
    ...getCraftingEquipmentStats(
      'coreFormation',
      'Late',
      { pool: 0.18, control: 0.3, intensity: 0.4 },
      'cauldron',
    ),
    stabilityCostReduction: 75,
  },
  buffs: [
    {
      buff: makeSealedVesselBuff('Sealed Vessel+ (IV)', 3),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Sealed Vessel Cauldron+ (IV)',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const sealedVesselCauldronSIV: CauldronItem = {
  kind: 'cauldron',
  stats: {
    ...getCraftingEquipmentStats(
      'coreFormation',
      'Late',
      { pool: 0.2, control: 0.35, intensity: 0.45 },
      'cauldron',
    ),
    stabilityCostReduction: 75,
  },
  buffs: [
    {
      buff: makeSealedVesselBuff('Sealed Vessel S (IV)', 3, 3),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Sealed Vessel Cauldron S (IV)',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: sealedVesselHarmonies,
};

// ── Upgrades off the Core Formation S ─────────────────────────────────────────

export const sealedVesselCauldronUV: CauldronItem = {
  kind: 'cauldron',
  stats: {
    ...getCraftingEquipmentStats(
      'pillarCreation',
      'Late',
      { pool: 0.2, control: 0.35, intensity: 0.45 },
      'cauldron',
    ),
    stabilityCostReduction: 75,
  },
  buffs: [
    {
      buff: makeSealedVesselBuff('Sealed Vessel U (V)', 3, 3),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Sealed Vessel Cauldron U (V)',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: sealedVesselCauldronSIV,
  upgradeHarmonies: sealedVesselCauldronSIV.upgradeHarmonies,
};

export const sealedVesselCauldrons = [
  sealedVesselCauldron,
  sealedVesselCauldronPlus,
  sealedVesselCauldronIV,
  sealedVesselCauldronPlusIV,
  sealedVesselCauldronSIV,
  sealedVesselCauldronUV,
];
