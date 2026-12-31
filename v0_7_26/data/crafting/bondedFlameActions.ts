import { CraftingTechnique } from '../../types/craftingTechnique';

import coheringIcon from '../../assets/techniques/crafting/cyclingFusion.png';
import pyreIcon from '../../assets/techniques/crafting/stellarRefinement.png';
import {
  createPerfectionUpgradeMap,
  createStacksUpgradeMap,
  createUpgradeMapSimple,
} from './mastery/createUpgradeMap';

export const coheringFlame: CraftingTechnique = {
  name: 'Cohering Flame',
  icon: coheringIcon,
  poolCost: 25,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 6,
  upgradeKey: 'stacks',
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Cohering Flame',
        icon: coheringIcon,
        canStack: true,
        stats: {
          control: {
            value: 0.04,
            stat: 'control',
            scaling: 'stacks',
            upgradeKey: 'control',
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'avatar',
      },
      stacks: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'support',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Cohering Flame', 1),
    control: createUpgradeMapSimple(
      'control',
      'resplendent',
      'Increase control bonus per stack by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.005,
        incandescent: 0.01,
        transcendent: 0.015,
      },
      (value: number) => value * 100,
    ),
  },
};

export const pyresReach: CraftingTechnique = {
  name: "Pyre's Reach",
  icon: pyreIcon,
  poolCost: 0,
  stabilityCost: 10,
  successChance: 0.8,
  cooldown: 12,
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 0.5,
        stat: 'control',
        scaling: 'Cohering Flame',
        upgradeKey: 'perfection',
      },
    },
  ],
  type: 'refine',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'resplendent'),
  },
};

export const bondedFlameActions = [coheringFlame, pyresReach];
