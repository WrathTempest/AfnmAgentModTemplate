import { Buff, Technique } from '../../../../../types';
import { createCostUpgradeMap, createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { deadlyFocus } from '../../deadlyFocus';
import { flow } from '../../flow';
import iconAsset from '../../../../../assets/techniques/fist/VisualiseReckoning.png';

const critBuff: Buff = {
  name: 'Visualised Reckoning',
  icon: iconAsset,
  canStack: true,
  stats: {
    critmultiplier: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 300,
        stat: undefined,
      },
    },
  },
  stacks: 1,
  type: 'fist',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
};

export const visualiseReckoning: Technique = {
  vfxPriority: 'featured',
  name: 'Visualise Reckoning',
  icon: iconAsset,
  type: 'fist',
  realm: `pillarCreation`,
  disableCrystalDrop: true,
  costs: [
    {
      buff: flow,
      amount: 5,
      upgradeKey: 'cost',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: deadlyFocus,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'focusStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: critBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'otherStacks',
      },
    },
  ],
  upgradeMasteries: {
    focusStacks: createStacksUpgradeMap('focusStacks', 'resplendent', deadlyFocus.name, 2),
    otherStacks: createStacksUpgradeMap('otherStacks', 'resplendent', critBuff.name, 1),
    cost: createCostUpgradeMap('cost', 'resplendent', flow.name, -2),
  },
};
