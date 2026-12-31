import { CraftingTechnique } from '../../types/craftingTechnique';

import simplefusionIcon from '../../assets/techniques/crafting/simplefusion.png';
import simplerefineIcon from '../../assets/techniques/crafting/simplerefine.png';
import forcefulStablizeIcon from '../../assets/techniques/crafting/forcefulStabilize.png';
import {
  createCompletionUpgradeMap,
  createPerfectionUpgradeMap,
  createStabilityUpgradeMap,
} from './mastery/createUpgradeMap';

export const simpleFusion: CraftingTechnique = {
  name: 'Simple Fusion',
  icon: simplefusionIcon,
  poolCost: 0,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 1,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
  ],
  currentCooldown: 0,
  type: 'fusion',
  realm: 'bodyForging',
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

export const simpleRefine: CraftingTechnique = {
  name: 'Simple Refine',
  icon: simplerefineIcon,
  poolCost: 18,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 1,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
  ],
  currentCooldown: 0,
  type: 'refine',
  realm: 'bodyForging',
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const forcefulStabilize: CraftingTechnique = {
  name: 'Forceful Stabilize',
  icon: forcefulStablizeIcon,
  poolCost: 88,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 0,
  noMaxStabilityLoss: true,
  effects: [
    {
      kind: 'stability',
      amount: {
        value: 40,
        stat: undefined,
        upgradeKey: 'stability',
      },
    },
  ],
  currentCooldown: 0,
  type: 'stabilize',
  realm: 'bodyForging',
  upgradeMasteries: {
    stability: createStabilityUpgradeMap('stability', 'empowered'),
  },
};

export const newGameActions = [simpleFusion, simpleRefine, forcefulStabilize];
