import energisedFusionIcon from '../../assets/techniques/crafting/energisedFusion.png';
import tentativeFusionIcon from '../../assets/techniques/crafting/tentativeFusion.png';

import { CraftingTechnique } from '../../types/craftingTechnique';
import { createCompletionUpgradeMap } from './mastery/createUpgradeMap';

export const energisedFusion: CraftingTechnique = {
  name: 'Energised Fusion',
  icon: energisedFusionIcon,
  poolCost: 10,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 1.8,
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

export const tentativeFusion: CraftingTechnique = {
  name: 'Tentative Fusion',
  icon: tentativeFusionIcon,
  poolCost: 18,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 1.8,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
  ],
  currentCooldown: 0,
  type: 'fusion',
  realm: 'qiCondensation',
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

export const completionActions = [energisedFusion, tentativeFusion];
