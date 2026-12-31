import { CraftingBuff } from '../../../types/craftingBuff';
import { CauldronItem } from '../../../types/item';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/cauldron/HeavenwheelCauldron.png';
import refineIcon from '../../../assets/item/cauldron/cycleRefine.png';
import fusionIcon from '../../../assets/item/cauldron/cycleFuse.png';

const perfectedRefinementBuff: CraftingBuff = {
  name: 'Cycle: Refinement',
  icon: refineIcon,
  canStack: false,
  stats: {
    control: {
      value: 0.5,
      stat: 'control',
    },
    intensity: {
      value: -0.5,
      stat: 'intensity',
    },
  },
  effects: [],
  onFusion: [],
  onRefine: [
    {
      kind: 'pool',
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'cyclePool',
      },
    },
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};

const perfectedFusionBuff: CraftingBuff = {
  name: 'Cycle: Fusion',
  icon: fusionIcon,
  canStack: false,
  stats: {
    control: {
      value: -0.5,
      stat: 'control',
    },
    intensity: {
      value: 0.5,
      stat: 'intensity',
    },
  },
  effects: [],
  onFusion: [
    {
      kind: 'pool',
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'cyclePool',
      },
    },
    {
      kind: 'negate',
    },
  ],
  onRefine: [],
  stacks: 1,
  displayLocation: 'none',
};

const perfectedCyclicBuff: CraftingBuff = {
  name: 'Heavenwheel',
  icon,
  canStack: false,
  stats: undefined,
  effects: [],
  onFusion: [
    {
      kind: 'createBuff',
      buff: perfectedRefinementBuff,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  onRefine: [
    {
      kind: 'createBuff',
      buff: perfectedFusionBuff,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};

const perfectedDescription =
  'The power of Lu Bu Lin inspired many a crafter in designing in the image of the new celestial cycle. What he unveiled is another fundemental principle of the cosmos, the cycle of the heavens. Through integrating such ideas into their work a crafter can produce items that can elevate anything crafted within to greater heights than were possible ever before.';

export const heavenwheelCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    {
      pool: 0,
      control: 0.55,
      intensity: 0.55,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: perfectedCyclicBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Heavenwheel Cauldron',
  description: perfectedDescription,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const heavenwheelCauldronPlus: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    {
      pool: 0,
      control: 0.6,
      intensity: 0.6,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: perfectedCyclicBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Heavenwheel Cauldron+',
  description: perfectedDescription,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const heavenwheelCauldronS: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    {
      pool: 0,
      control: 0.65,
      intensity: 0.65,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: perfectedCyclicBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Heavenwheel Cauldron S',
  description: perfectedDescription,
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    inscription: harmonyStatUpgrade('stats_control', 'Qi Control'),
    resonance: harmonyStatStep('cyclePool', 'Qi Pool', 7, {
        step: 2,
        tooltip: 'Increase the <name>Qi Pool</name> restored each cycle by <num>{change}</num>',
      }),
  },
};
