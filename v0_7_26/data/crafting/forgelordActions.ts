import { CraftingTechnique } from '../../types/craftingTechnique';

import controlledForgingIcon from '../../assets/techniques/crafting/controlledForging.png';
import forcedForgingIcon from '../../assets/techniques/crafting/forcedForging.png';
import { createStacksUpgradeMap, createUpgradeMapSimple } from './mastery/createUpgradeMap';

export const controlledForging: CraftingTechnique = {
  name: 'Controlled Forging',
  icon: controlledForgingIcon,
  poolCost: 50,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 10,
  upgradeKey: 'stacks',
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Controlled Forging',
        icon: controlledForgingIcon,
        canStack: true,
        stats: {
          successChanceBonus: {
            value: 0.2,
            stat: undefined,
            upgradeKey: 'successChanceBonus',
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
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'avatar',
      },
      stacks: {
        value: 10,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'support',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Controlled Forging', 5),
    successChanceBonus: createUpgradeMapSimple(
      'successChanceBonus',
      'resplendent',
      'Increase success chance bonus by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.05,
        incandescent: 0.075,
        transcendent: 0.1,
      },
      (value: number) => value * 100,
    ),
  },
};

export const forcedForging: CraftingTechnique = {
  name: 'Forced Forging',
  icon: forcedForgingIcon,
  poolCost: 40,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 10,
  upgradeKey: 'stacks',
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Forced Forging',
        icon: forcedForgingIcon,
        canStack: true,
        stats: {
          qiCostPenalty: {
            value: 15,
            stat: undefined,
          },
          critchance: {
            value: 25,
            stat: undefined,
            upgradeKey: 'critchance',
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
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'avatar',
      },
      stacks: {
        value: 10,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'support',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Forced Forging', 5),
    critchance: createUpgradeMapSimple(
      'critchance',
      'resplendent',
      'Increase crit chance bonus by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 5,
        incandescent: 10,
        transcendent: 15,
      },
      (value: number) => Math.floor(value),
    ),
  },
};

export const forgelordActions = [controlledForging, forcedForging];
