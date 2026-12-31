import icon from '../../../../../assets/techniques/cloud/drenchingDownpour.png';
import { Buff, Technique } from '../../../../../types';
import {
  createStacksInflictedUpgradeMap,
  createUpgradeMapStepped,
} from '../../../mastery/createUpgradeMap';
import { clouds, monsoonAspect } from '../../cloud';

const drenchingDownpourBuff: Buff = {
  name: 'Drenching Downpour',
  icon,
  canStack: true,
  type: 'cloud',
  stats: {
    cloudResistance: {
      value: -20,
      stat: undefined,
      upgradeKey: 'cloudRes',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const drenchingDownpour: Technique = {
  name: 'Drenching Downpour',
  icon,
  type: 'cloud',
  realm: 'coreFormation',
  disableCrystalDrop: true,
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffTarget',
      buff: drenchingDownpourBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: monsoonAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksInflictedUpgradeMap('stacks', 'resplendent', 'Drenching Downpour', 1),
    cloudRes: createUpgradeMapStepped(
      'cloudRes',
      'incandescent',
      'Increase cloud resistance debuff by <num>{change}%</num>',
      -10,
      false,
      (change) => change * -1,
    ),
  },
};
