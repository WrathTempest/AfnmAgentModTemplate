import { CauldronItem } from '../../../types';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getExpectedControl, getExpectedIntensity } from '../../../util/entityUtils';
import { firmamentsTaint } from '../../techniques/none/starObservers/starBuffs';
import icon from '../../../assets/item/cauldron/remnantWillCauldron.png';

export const remnantWillCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: {
    critmultiplier: 15,
    control: Math.floor(getExpectedControl('meridianOpening', 'Late') / 1.2),
    intensity: Math.floor(getExpectedIntensity('meridianOpening', 'Late')),
  },
  buffs: [
    {
      buff: firmamentsTaint,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Will Cauldron',
  description:
    "This cauldron contains the trace will of a mysterious power. Mostly formless and undetectable, through the delicate carvings on the cauldron this power is directed to impart benefits on the user's own qi. However, careful management of resources and purity are necessary to ensure that the fragmented will continues to impart benefits, rather than destabilizing the item entirely.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const remnantWillCauldronPlus: CauldronItem = {
  kind: 'cauldron',
  stats: {
    critmultiplier: 20,
    control: Math.floor(getExpectedControl('meridianOpening', 'Late') * 1.2),
    intensity: Math.floor(getExpectedIntensity('meridianOpening', 'Late') * 1.5),
  },
  buffs: [
    {
      buff: firmamentsTaint,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Will Cauldron+',
  description:
    "This cauldron contains the trace will of a mysterious power. Mostly formless and undetectable, through the delicate carvings on the cauldron this power is directed to impart benefits on the user's own qi. However, careful management of resources and purity are necessary to ensure that the fragmented will continues to impart benefits, rather than destabilizing the item entirely.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const remnantWillCauldronIII: CauldronItem = {
  kind: 'cauldron',
  stats: {
    critmultiplier: 17,
    control: Math.floor(getExpectedControl('qiCondensation', 'Late') / 1.2),
    intensity: Math.floor(getExpectedIntensity('qiCondensation', 'Late')),
  },
  buffs: [
    {
      buff: firmamentsTaint,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Will Cauldron (III)',
  description:
    "This cauldron contains the trace will of a mysterious power. Mostly formless and undetectable, through the delicate carvings on the cauldron this power is directed to impart benefits on the user's own qi. However, careful management of resources and purity are necessary to ensure that the fragmented will continues to impart benefits, rather than destabilizing the item entirely.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const remnantWillCauldronPlusIII: CauldronItem = {
  kind: 'cauldron',
  stats: {
    critmultiplier: 22,
    control: Math.floor(getExpectedControl('qiCondensation', 'Late') * 1.2),
    intensity: Math.floor(getExpectedIntensity('qiCondensation', 'Late') * 1.5),
  },
  buffs: [
    {
      buff: firmamentsTaint,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Will Cauldron+ (III)',
  description:
    "This cauldron contains the trace will of a mysterious power. Mostly formless and undetectable, through the delicate carvings on the cauldron this power is directed to impart benefits on the user's own qi. However, careful management of resources and purity are necessary to ensure that the fragmented will continues to impart benefits, rather than destabilizing the item entirely.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const remnantWillCauldronIV: CauldronItem = {
  kind: 'cauldron',
  stats: {
    critmultiplier: 18,
    control: Math.floor(getExpectedControl('coreFormation', 'Late') / 1.2),
    intensity: Math.floor(getExpectedIntensity('coreFormation', 'Late')),
  },
  buffs: [
    {
      buff: firmamentsTaint,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Will Cauldron (IV)',
  description:
    "This cauldron contains the trace will of a mysterious power. Mostly formless and undetectable, through the delicate carvings on the cauldron this power is directed to impart benefits on the user's own qi. However, careful management of resources and purity are necessary to ensure that the fragmented will continues to impart benefits, rather than destabilizing the item entirely.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const remnantWillCauldronPlusIV: CauldronItem = {
  kind: 'cauldron',
  stats: {
    critmultiplier: 23,
    control: Math.floor(getExpectedControl('coreFormation', 'Late') * 1.2),
    intensity: Math.floor(getExpectedIntensity('coreFormation', 'Late') * 1.5),
  },
  buffs: [
    {
      buff: firmamentsTaint,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Will Cauldron+ (IV)',
  description:
    "This cauldron contains the trace will of a mysterious power. Mostly formless and undetectable, through the delicate carvings on the cauldron this power is directed to impart benefits on the user's own qi. However, careful management of resources and purity are necessary to ensure that the fragmented will continues to impart benefits, rather than destabilizing the item entirely.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const remnantWillCauldronSIV: CauldronItem = {
  kind: 'cauldron',
  stats: {
    critmultiplier: 25,
    control: Math.floor(getExpectedControl('coreFormation', 'Late') * 1.4),
    intensity: Math.floor(getExpectedIntensity('coreFormation', 'Late') * 1.9),
  },
  buffs: [
    {
      buff: firmamentsTaint,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Will Cauldron S (IV)',
  description:
    "This cauldron contains the trace will of a mysterious power. Mostly formless and undetectable, through the delicate carvings on the cauldron this power is directed to impart benefits on the user's own qi. However, careful management of resources and purity are necessary to ensure that the fragmented will continues to impart benefits, rather than destabilizing the item entirely.",
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatStep('stab', 'Stability', 8, {
        tooltip: `Reduce <name>Stability</name> lost from <name>${firmamentsTaint.name}</name> by <num>{change}</num>`,
      }),
    alchemical: harmonyStatUpgrade('recPool', 'Qi Pool', {
        threshold: 13,
        percent: 100,
        tooltip: `Double <name>Qi Pool</name> restored by <name>${firmamentsTaint.name}</name>.`,
      }),
    resonance: harmonyStatUpgrade('recTox', 'Toxicity', {
        threshold: 13,
        percent: 100,
        tooltip: `Double <name>Toxicity</name> restored by <name>${firmamentsTaint.name}</name>.`,
      }),
    inscription: harmonyStatUpgrade('stats_critmultiplier', 'Crit Multiplier'),
    eccentricDecree: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    enhancingEcho: harmonyStatUpgrade('stats_control', 'Qi Control'),
  },
};

export const remnantWillCauldronU: CauldronItem = {
  kind: 'cauldron',
  stats: {
    critmultiplier: 30,
    control: Math.floor(getExpectedControl('pillarCreation', 'Late') * 1.55),
    intensity: Math.floor(getExpectedIntensity('pillarCreation', 'Late') * 2),
  },
  buffs: [
    {
      buff: firmamentsTaint,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Will Cauldron U (V)',
  description:
    "This cauldron contains the trace will of a mysterious power. Mostly formless and undetectable, through the delicate carvings on the cauldron this power is directed to impart benefits on the user's own qi. However, careful management of resources and purity are necessary to ensure that the fragmented will continues to impart benefits, rather than destabilizing the item entirely.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: remnantWillCauldronSIV,
  upgradeHarmonies: remnantWillCauldronSIV.upgradeHarmonies,
};

export const remnantWillCauldrons = [
  remnantWillCauldron,
  remnantWillCauldronPlus,
  remnantWillCauldronIII,
  remnantWillCauldronPlusIII,
  remnantWillCauldronIV,
  remnantWillCauldronPlusIV,
  remnantWillCauldronSIV,
  remnantWillCauldronU,
];
