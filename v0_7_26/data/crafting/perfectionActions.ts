import { CraftingTechnique } from '../../types/craftingTechnique';

import delicateRefineIcon from '../../assets/techniques/crafting/delicateRefine.png';
import { createPerfectionUpgradeMap } from './mastery/createUpgradeMap';

export const delicateRefine: CraftingTechnique = {
  name: 'Delicate Refine',
  icon: delicateRefineIcon,
  poolCost: 25,
  stabilityCost: 5,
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
  type: 'refine',
  realm: 'qiCondensation',
  currentCooldown: 0,
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const perfectionActions = [delicateRefine];
