import { CraftingBuff } from '../../../types/craftingBuff';
import { CauldronItem } from '../../../types/item';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { insight } from '../../crafting/insightActions';

import icon from '../../../assets/item/cauldron/HundredfoldLensCauldron.png';

export const hundredfoldLensCauldronBuff: CraftingBuff = {
  name: 'Hundredfold Lens',
  icon,
  canStack: false,
  stats: undefined,
  tooltip:
    'On each <name>Refine</name>, if you have <name>Insight</name>, spend {refine.[2].amount} <name>Qi Pool</name> to gain <num>1</num> stack of <name>Insight</name> and increase perfection by {refine.[1].amount}.',
  effects: [],
  onFusion: [],
  onRefine: [
    {
      kind: 'createBuff',
      buff: insight,
      stacks: {
        value: 1,
        stat: undefined,
      },
      condition: {
        kind: 'condition',
        condition: 'pool >= -count && Insight >= 1',
        count: -12,
        upgradeKey: 'insightCost',
      },
    },
    {
      kind: 'perfection',
      amount: {
        value: 0.1,
        stat: 'control',
        upgradeKey: 'perfection',
      },
      condition: {
        kind: 'condition',
        condition: 'pool >= -count && Insight >= 1',
        count: -12,
        upgradeKey: 'insightCost',
      },
    },
    {
      kind: 'pool',
      amount: {
        value: -12,
        stat: undefined,
        upgradeKey: 'insightCost',
      },
      condition: {
        kind: 'condition',
        condition: 'pool >= -count && Insight >= 1',
        count: -12,
        upgradeKey: 'insightCost',
      },
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};

const description =
  "Rows of pale jade lenses cover the underside of the cauldron's broad lid, each joined to the next by a hair-thin channel. As you refine, the array splits the rising blue qi into narrow beams and returns them to precise points across the mixture.";

const buffEntry = {
  buff: hundredfoldLensCauldronBuff,
  buffStacks: {
    value: 1,
    stat: undefined,
  },
};

export const hundredfoldLensCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    {
      pool: 0.3,
      control: 0.75,
      intensity: 0.1,
    },
    'cauldron',
  ),
  buffs: [buffEntry],
  name: 'Hundredfold Lens Cauldron',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const hundredfoldLensCauldronPlus: CauldronItem = {
  ...hundredfoldLensCauldron,
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    {
      pool: 0.35,
      control: 0.8,
      intensity: 0.1,
    },
    'cauldron',
  ),
  name: 'Hundredfold Lens Cauldron+',
  rarity: 'resplendent',
};

export const hundredfoldLensCauldronS: CauldronItem = {
  ...hundredfoldLensCauldron,
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    {
      pool: 0.4,
      control: 0.85,
      intensity: 0.1,
    },
    'cauldron',
  ),
  name: 'Hundredfold Lens Cauldron S',
  rarity: 'incandescent',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    resonance: harmonyStatUpgrade('stats_control', 'Qi Control'),
    alchemical: harmonyStatStep('perfection', 'Perfection', 4, {
        step: 0.025,
        tooltip: 'Increase the perfection gained on <name>Refine</name> by <num>{change}</num>',
      }),
    forge: harmonyStatStep('insightCost', 'Qi Pool', 4, {
        step: 2,
        tooltip:
          'Reduce the <name>Qi Pool</name> cost to gain <name>Insight</name> by <num>{change}</num>',
      }),
  },
};

export const hundredfoldLensCauldrons = [
  hundredfoldLensCauldron,
  hundredfoldLensCauldronPlus,
  hundredfoldLensCauldronS,
];
