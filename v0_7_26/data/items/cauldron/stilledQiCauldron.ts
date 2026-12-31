import { CauldronItem } from '../../../types';
import { CraftingBuff } from '../../../types/craftingBuff';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/cauldron/Stilled-QiCauldron.png';

const description =
  'Stilled-Qi cauldrons have a reputation among veteran crafters: they are unforgiving early. A working in one starts off heavy, the qi flow into the brew dragging hard against the dead-qi walls. Crafters who push through the opening period find the same walls return what was drained, and the late-stage refinements settle into place with unusual precision.';

const makeStilledQiBuff = (name: string, scalar: number): CraftingBuff => ({
  name,
  icon,
  canStack: false,
  stats: {
    control: {
      value: scalar,
      stat: 'control',
      eqn: 'completionPercentage + perfectionPercentage',
      upgradeKey: 'stilledControl',
    },
    intensity: {
      value: scalar,
      stat: 'intensity',
      eqn: 'completionPercentage + perfectionPercentage',
      upgradeKey: 'stilledIntensity',
    },
  },
  statsTooltip: `Control: {control} per <num>1%</num> of completion or perfection on the current craft.<br/>Intensity: {intensity} per <num>1%</num> of completion or perfection on the current craft.`,
  effects: [],
  stacks: 1,
  displayLocation: 'none',
});

export const stilledQiCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: -0.5, control: 0, intensity: 0 },
    'cauldron',
  ),
  buffs: [
    {
      buff: makeStilledQiBuff('Stilled-Qi Cauldron', 0.005),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Stilled-Qi Cauldron',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const stilledQiCauldronPlus: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: -0.5, control: 0, intensity: 0 },
    'cauldron',
  ),
  buffs: [
    {
      buff: makeStilledQiBuff('Stilled-Qi Cauldron+', 0.0075),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Stilled-Qi Cauldron+',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const stilledQiCauldronS: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: -0.5, control: 0, intensity: 0 },
    'cauldron',
  ),
  buffs: [
    {
      buff: makeStilledQiBuff('Stilled-Qi Cauldron S', 0.01),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Stilled-Qi Cauldron S',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stilledIntensity', 'Qi Intensity', {
        tooltip:
          "Increase <name>Stilled-Qi Cauldron</name>'s <name>Qi Intensity</name> scaling by <num>{change}%</num>",
      }),
    alchemical: harmonyStatUpgrade('stilledControl', 'Qi Control', {
        tooltip:
          "Increase <name>Stilled-Qi Cauldron</name>'s <name>Qi Control</name> scaling by <num>{change}%</num>",
      }),
  },
};

export const stilledQiCauldrons = [stilledQiCauldron, stilledQiCauldronPlus, stilledQiCauldronS];
