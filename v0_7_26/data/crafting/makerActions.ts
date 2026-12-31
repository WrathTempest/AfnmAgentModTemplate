import { CraftingBuff, CraftingTechnique } from '../../types';

import breathIcon from '../../assets/techniques/crafting/BreathoftheMade.png';
import {
  createPerfectionUpgradeMap,
  createUpgradeMapSimple,
} from './mastery/createUpgradeMap';

// Reward crafting action from the Maker shard delve. The Maker's art was making forms
// that grew on their own. Breath of the Made stacks a quickening on the craft: each
// stack raises intensity, and while it holds, every fusion also nudges completion
// forward, the work taking on a little life of its own.
const breathOfTheMadeBuff: CraftingBuff = {
  name: 'Breath of the Made',
  icon: breathIcon,
  canStack: true,
  stats: {
    control: {
      value: 0.3,
      stat: 'control',
      upgradeKey: 'control',
    },
  },
  effects: [
    {
      kind: 'addStack',
      stacks: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  onFusion: [
    {
      kind: 'perfection',
      amount: {
        value: 0.15,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
  ],
  onRefine: [],
  stacks: 1,
  displayLocation: 'avatar',
};

export const breathOfTheMade: CraftingTechnique = {
  name: 'Breath of the Made',
  icon: breathIcon,
  poolCost: 25,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 8,
  effects: [
    {
      kind: 'createBuff',
      buff: breathOfTheMadeBuff,
      stacks: {
        value: 8,
        stat: undefined,
      },
    },
  ],
  type: 'support',
  realm: 'lifeFlourishing',
  currentCooldown: 0,
  upgradeMasteries: {
    control: createUpgradeMapSimple(
      'control',
      'resplendent',
      'Increase control gained by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.05,
        incandescent: 0.1,
        transcendent: 0.15,
      },
      (value: number) => Math.floor(value * 100),
    ),
    perfection: createPerfectionUpgradeMap('perfection', 'resplendent'),
  },
};

export const makerActions = [breathOfTheMade];
