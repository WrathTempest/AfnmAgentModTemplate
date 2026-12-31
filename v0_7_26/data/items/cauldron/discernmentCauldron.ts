import { CraftingBuff } from '../../../types/craftingBuff';
import { CauldronItem } from '../../../types/item';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { insight } from '../../crafting/insightActions';

import icon from '../../../assets/item/cauldron/DiscernmentCauldron.png';

const makeDiscernmentBuff = (name: string, poolCost: number): CraftingBuff => ({
  name,
  icon,
  canStack: false,
  stats: undefined,
  tooltip:
    'On each <name>Refine</name>, if you have <name>Insight</name>, spend {refine.[1].amount} <name>Qi Pool</name> to gain <num>1</num> stack of <name>Insight</name>.',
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
        count: -poolCost,
        upgradeKey: 'insightCost',
      },
    },
    {
      kind: 'pool',
      amount: {
        value: -poolCost,
        stat: undefined,
        upgradeKey: 'insightCost',
      },
      condition: {
        kind: 'condition',
        condition: 'pool >= -count && Insight >= 1',
        count: -poolCost,
        upgradeKey: 'insightCost',
      },
    },
  ],
  stacks: 1,
  displayLocation: 'none',
});

export const discernmentCauldronBuff = makeDiscernmentBuff('Discernment', 12);

const description =
  "Pale jade lenses cap narrow channels cut around the cauldron's dark bronze body. As you refine, blue qi flickers beneath each lens and passes through the channels in sequence before returning to the mixture.";

const buffEntry = (buff: CraftingBuff) => [
  {
    buff,
    buffStacks: {
      value: 1,
      stat: undefined,
    },
  },
];

export const discernmentCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    {
      pool: 0.25,
      control: 0.65,
      intensity: 0.1,
    },
    'cauldron',
  ),
  buffs: buffEntry(discernmentCauldronBuff),
  name: 'Discernment Cauldron',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const discernmentCauldronPlus: CauldronItem = {
  ...discernmentCauldron,
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    {
      pool: 0.3,
      control: 0.7,
      intensity: 0.1,
    },
    'cauldron',
  ),
  name: 'Discernment Cauldron+',
  rarity: 'resplendent',
};

export const discernmentCauldronS: CauldronItem = {
  ...discernmentCauldron,
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    {
      pool: 0.35,
      control: 0.75,
      intensity: 0.1,
    },
    'cauldron',
  ),
  name: 'Discernment Cauldron S',
  rarity: 'incandescent',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('stats_maxpool', 'Max Qi Pool'),
    resonance: harmonyStatUpgrade('stats_control', 'Qi Control'),
    forge: harmonyStatStep('insightCost', 'Qi Pool', 4, {
        step: 2,
        tooltip:
          'Reduce the <name>Qi Pool</name> cost to gain <name>Insight</name> by <num>{change}</num>',
      }),
  },
};

export const discernmentCauldronUV: CauldronItem = {
  ...discernmentCauldron,
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 0.35,
      control: 0.75,
      intensity: 0.1,
    },
    'cauldron',
  ),
  name: 'Discernment Cauldron U (V)',
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: discernmentCauldronS,
  upgradeHarmonies: discernmentCauldronS.upgradeHarmonies,
};

export const discernmentCauldrons = [
  discernmentCauldron,
  discernmentCauldronPlus,
  discernmentCauldronS,
  discernmentCauldronUV,
];
