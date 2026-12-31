import { CraftingBuff } from '../../../types/craftingBuff';
import { CauldronItem } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

import icon from '../../../assets/item/cauldron/cyclicSynthesisCauldron.png';
import refineIcon from '../../../assets/item/cauldron/cycleRefine.png';
import fusionIcon from '../../../assets/item/cauldron/cycleFuse.png';
import {
  heavenwheelCauldron,
  heavenwheelCauldronPlus,
  heavenwheelCauldronS,
} from './heavenwheelCauldron';

const refinementBuff: CraftingBuff = {
  name: 'Cycle: Refinement',
  icon: refineIcon,
  canStack: false,
  stats: {
    control: {
      value: 0.5,
      stat: 'control',
      upgradeKey: 'refineBuff',
    },
    intensity: {
      value: -0.5,
      stat: 'intensity',
      upgradeKey: 'refineBuff',
    },
  },
  tooltip: 'Removed on next refine action.',
  effects: [],
  onFusion: [],
  onRefine: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};

const fusionBuff: CraftingBuff = {
  name: 'Cycle: Fusion',
  icon: fusionIcon,
  canStack: false,
  stats: {
    control: {
      value: -0.5,
      stat: 'control',
      upgradeKey: 'fusionBuff',
    },
    intensity: {
      value: 0.5,
      stat: 'intensity',
      upgradeKey: 'fusionBuff',
    },
  },
  tooltip: 'Removed on next fusion action.',
  effects: [],
  onFusion: [
    {
      kind: 'negate',
    },
  ],
  onRefine: [],
  stacks: 1,
  displayLocation: 'none',
};

const cyclicBuff: CraftingBuff = {
  name: 'Cyclic Synthesis',
  icon,
  canStack: false,
  stats: undefined,
  effects: [],
  onFusion: [
    {
      kind: 'createBuff',
      buff: refinementBuff,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  onRefine: [
    {
      kind: 'createBuff',
      buff: fusionBuff,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};

export const cyclicSynthesisCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    {
      pool: 0,
      control: 0.4,
      intensity: 0.4,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: cyclicBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Cyclic Synthesis Cauldron`,
  description:
    'The power of Lu Bu Lin inspired many a crafter in designing in the image of the new celestial cycle. This cauldron is one of those creations, twisting the craft from refinement to fusion just like the cycle of the heavens above.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const cyclicSynthesisCauldronPlus: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    {
      pool: 0,
      control: 0.45,
      intensity: 0.45,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: cyclicBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Cyclic Synthesis Cauldron+`,
  description:
    'The power of Lu Bu Lin inspired many a crafter in designing in the image of the new celestial cycle. This cauldron is one of those creations, twisting the craft from refinement to fusion just like the cycle of the heavens above.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const cyclicSynthesisCauldronS: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    {
      pool: 0,
      control: 0.5,
      intensity: 0.5,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: cyclicBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Cyclic Synthesis Cauldron S`,
  description:
    'The power of Lu Bu Lin inspired many a crafter in designing in the image of the new celestial cycle. This cauldron is one of those creations, twisting the craft from refinement to fusion just like the cycle of the heavens above.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    enhancingEcho: harmonyStatUpgrade('stats_control', 'Qi Control'),
    inscription: harmonyStatUpgrade('fusionBuff', fusionBuff.name, {
        tooltip: `Improve <name>${fusionBuff.name}</name> by <num>{change}%</num>`,
      }),
    forge: harmonyStatUpgrade('refineBuff', refinementBuff.name, {
        tooltip: `Improve <name>${refinementBuff.name}</name> by <num>{change}%</num>`,
      }),
    resonance: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
  },
};

export const cyclicSynthesisCauldronUV: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 0,
      control: 0.5,
      intensity: 0.5,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: cyclicBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Cyclic Synthesis Cauldron U (V)`,
  description:
    'The power of Lu Bu Lin inspired many a crafter in designing in the image of the new celestial cycle. This cauldron is one of those creations, twisting the craft from refinement to fusion just like the cycle of the heavens above.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: cyclicSynthesisCauldronS,
  upgradeHarmonies: cyclicSynthesisCauldronS.upgradeHarmonies,
};

export const cyclicSynthesisCauldrons = [
  cyclicSynthesisCauldron,
  cyclicSynthesisCauldronPlus,
  cyclicSynthesisCauldronS,
  cyclicSynthesisCauldronUV,
  heavenwheelCauldron,
  heavenwheelCauldronPlus,
  heavenwheelCauldronS,
];
