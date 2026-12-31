import { CauldronItem } from '../../../types';
import { CraftingBuff } from '../../../types/craftingBuff';
import { Scaling } from '../../../types/stat';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import {
  harmonyStacksStep,
  harmonyStatStep,
  harmonyStatUpgrade,
} from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/cauldron/BoundlessReinforcementCauldron.png';

const makePerfectedBuff = (
  name: string,
  stacks: number,
): { buff: CraftingBuff; buffStacks: Scaling } => ({
  buff: {
    name,
    icon,
    canStack: true,
    stats: undefined,
    effects: [],
    onStabilize: [
      {
        kind: 'maxStability',
        amount: { value: 1, stat: undefined },
      },
      {
        kind: 'stability',
        amount: { value: 3, stat: undefined, upgradeKey: 'stabilityRestore' },
      },
      {
        kind: 'addStack',
        stacks: { value: -1, stat: undefined },
      },
    ],
    stacks: 1,
    displayLocation: 'none',
  },
  buffStacks: { value: stacks, stat: undefined, upgradeKey: 'startStacks' },
});

const perfectedDescription =
  'The constant flow of qi into a cauldron during a craft causes almost unstoppable degradation of the materials within. This cauldron is designed to counteract that, a formation inscribed into its surface siphoning off the harsh excess of qi before it can cause any damage.';

export const boundlessReinforcementCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: -0.4, control: 0.6, intensity: 0.55 },
    'cauldron',
  ),
  buffs: [makePerfectedBuff('Boundless Reinforcement Cauldron', 10)],
  name: 'Boundless Reinforcement Cauldron',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const boundlessReinforcementCauldronPlus: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: -0.4, control: 0.65, intensity: 0.6 },
    'cauldron',
  ),
  buffs: [makePerfectedBuff('Boundless Reinforcement Cauldron+', 12)],
  name: 'Boundless Reinforcement Cauldron+',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const boundlessReinforcementCauldronS: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: -0.4, control: 0.7, intensity: 0.65 },
    'cauldron',
  ),
  buffs: [makePerfectedBuff('Boundless Reinforcement Cauldron S', 15)],
  name: 'Boundless Reinforcement Cauldron S',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    alchemical: harmonyStatUpgrade('stats_control', 'Qi Control'),
    resonance: harmonyStacksStep('startStacks', 'Boundless Reinforcement Cauldron S', 4, {
        step: 3,
      }),
    inscription: harmonyStatStep('stabilityRestore', 'Stability', 6, {
        step: 1,
        tooltip: 'Increase the <name>Stability</name> restored on stabilize by <num>{change}</num>',
      }),
  },
};
