import { CauldronItem } from '../../../types';
import { CraftingBuff } from '../../../types/craftingBuff';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/cauldron/MarrowCauldron.png';

const description =
  'A cauldron lined with soul marrow set in resin. The marrow has a peculiar property: qi poured into it returns to the crafter slowly, in steady increments over many minutes.';

const makeMarrowReserveBuff = (
  name: string,
  stabilityGain: number,
  poolGain: number,
): CraftingBuff => ({
  name,
  icon,
  canStack: true,
  maxStacks: 3,
  stats: undefined,
  tooltip: `Each <name>Fusion</name> or <name>Refine</name> consumes a stack to restore {stability.amount} stability and {pool.amount} Qi Pool.`,
  effects: [],
  onFusion: [
    {
      kind: 'stability',
      amount: { value: stabilityGain, stat: undefined },
    },
    {
      kind: 'pool',
      amount: { value: poolGain, stat: undefined, upgradeKey: 'marrowPool' },
    },
    {
      kind: 'addStack',
      stacks: { value: -1, stat: undefined },
    },
  ],
  onRefine: [
    {
      kind: 'stability',
      amount: { value: stabilityGain, stat: undefined },
    },
    {
      kind: 'pool',
      amount: { value: poolGain, stat: undefined, upgradeKey: 'marrowPool' },
    },
    {
      kind: 'addStack',
      stacks: { value: -1, stat: undefined },
    },
  ],
  stacks: 1,
  displayLocation: 'stabilityRight',
});

const makeMarrowCauldronBuff = (
  name: string,
  stabilityGain: number,
  poolGain: number,
): CraftingBuff => ({
  name,
  icon,
  canStack: false,
  stats: undefined,
  effects: [],
  onStabilize: [
    {
      kind: 'createBuff',
      buff: makeMarrowReserveBuff(`${name} Reserve`, stabilityGain, poolGain),
      stacks: { value: 3, stat: undefined },
    },
  ],
  stacks: 1,
  displayLocation: 'none',
});

export const marrowCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: 0.5, control: 0.25, intensity: 0.15 },
    'cauldron',
  ),
  buffs: [
    {
      buff: makeMarrowCauldronBuff('Marrow Cauldron', 5, 10),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Marrow Cauldron',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const marrowCauldronPlus: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: 0.55, control: 0.3, intensity: 0.2 },
    'cauldron',
  ),
  buffs: [
    {
      buff: makeMarrowCauldronBuff('Marrow Cauldron+', 7, 14),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Marrow Cauldron+',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const marrowCauldronS: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: 0.6, control: 0.35, intensity: 0.25 },
    'cauldron',
  ),
  buffs: [
    {
      buff: makeMarrowCauldronBuff('Marrow Cauldron S', 9, 18),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Marrow Cauldron S',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    resonance: harmonyStatUpgrade('stats_control', 'Qi Control'),
    forge: harmonyStatUpgrade('stats_maxpool', 'Max Qi Pool'),
    enhancingEcho: harmonyStatStep('marrowPool', 'Qi Pool', 4, {
        step: 4,
        tooltip:
          'Increase the <name>Qi Pool</name> restored on each <name>Fusion</name> or <name>Refine</name> by <num>{change}</num>',
      }),
  },
};

export const marrowCauldrons = [marrowCauldron, marrowCauldronPlus, marrowCauldronS];
