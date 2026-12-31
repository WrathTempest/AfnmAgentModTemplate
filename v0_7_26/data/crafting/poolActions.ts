import { CraftingTechnique } from '../../types/craftingTechnique';

import fairysBlessingIcon from '../../assets/techniques/crafting/fairysBlessing.png';

import { createPoolUpgradeMap } from './mastery/createUpgradeMap';

export const fairysBlessing: CraftingTechnique = {
  name: "Fairy's Blessing",
  icon: fairysBlessingIcon,
  poolCost: 0,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 9999999,
  effects: [
    {
      kind: 'pool',
      amount: {
        value: 0.5,
        stat: 'maxpool',
        upgradeKey: 'pool',
      },
    },
  ],
  type: 'support',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    pool: createPoolUpgradeMap('pool', 'empowered'),
  },
};

export const poolActions = [fairysBlessing];
