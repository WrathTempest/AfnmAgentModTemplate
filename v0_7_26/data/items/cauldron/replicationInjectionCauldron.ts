import { CraftingBuff } from '../../../types/craftingBuff';
import { CauldronItem } from '../../../types/item';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/cauldron/replicationInjectionCauldron.png';

const buff: CraftingBuff = {
  name: 'Injection Replication',
  icon,
  canStack: false,
  tooltip:
    'Each time you refine, if you have less than <num>90%</num> toxicity, then increase perfection by {perfection.amount} and gain {changeToxicity.amount} toxicity.',
  stats: {},
  effects: [],
  onFusion: [],
  onRefine: [
    {
      kind: 'perfection',
      condition: {
        kind: 'toxicity',
        percentage: 90,
        mode: 'less',
      },
      amount: {
        value: 0.3,
        stat: 'control',
        upgradeKey: 'perfectionGain',
      },
    },
    {
      kind: 'changeToxicity',
      condition: {
        kind: 'toxicity',
        percentage: 90,
        mode: 'less',
      },
      amount: {
        value: -15,
        stat: undefined,
        upgradeKey: 'toxicityGain',
      },
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};

export const replicationInjectionCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 0,
      control: 0.45,
      intensity: 0.3,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: buff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Replication Injection Cauldron`,
  description:
    "Intricately designed tubes circling the cauldron siphon off the more intense elements from a crafter's attempts at refining the solution, circling the qi until it has stabilized before releasing it back into the mix. The echoing effect of this process lets out a pleasing sound, one that is said to be a sign of success.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const replicationInjectionCauldronPlus: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 0,
      control: 0.5,
      intensity: 0.35,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: buff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Replication Injection Cauldron+`,
  description:
    "Intricately designed tubes circling the cauldron siphon off the more intense elements from a crafter's attempts at refining the solution, circling the qi until it has stabilized before releasing it back into the mix. The echoing effect of this process lets out a pleasing sound, one that is said to be a sign of success.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const replicationInjectionCauldronS: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 0,
      control: 0.55,
      intensity: 0.4,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: buff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Replication Injection Cauldron S`,
  description:
    "Intricately designed tubes circling the cauldron siphon off the more intense elements from a crafter's attempts at refining the solution, circling the qi until it has stabilized before releasing it back into the mix. The echoing effect of this process lets out a pleasing sound, one that is said to be a sign of success.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    forge: harmonyStatUpgrade('stats_control', 'Qi Control'),
    inscription: harmonyStatUpgrade('perfectionGain', 'Perfection', {
        tooltip:
          'Increase the <name>Perfection</name> gained on each refine by <num>{change}%</num>',
      }),
    eccentricDecree: harmonyStatStep('toxicityGain', 'Toxicity', 4, {
        step: 1,
        tooltip: 'Reduce the <name>Toxicity</name> gained on each refine by <num>{change}</num>',
      }),
  },
};

export const replicationInjectionCauldronUVI: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    {
      pool: 0,
      control: 0.55,
      intensity: 0.4,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: buff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Replication Injection Cauldron U (VI)`,
  description:
    "Intricately designed tubes circling the cauldron siphon off the more intense elements from a crafter's attempts at refining the solution, circling the qi until it has stabilized before releasing it back into the mix. The echoing effect of this process lets out a pleasing sound, one that is said to be a sign of success.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: replicationInjectionCauldronS,
  upgradeHarmonies: replicationInjectionCauldronS.upgradeHarmonies,
};

export const replicationInjectionCauldrons = [
  replicationInjectionCauldron,
  replicationInjectionCauldronPlus,
  replicationInjectionCauldronS,
  replicationInjectionCauldronUVI,
];
