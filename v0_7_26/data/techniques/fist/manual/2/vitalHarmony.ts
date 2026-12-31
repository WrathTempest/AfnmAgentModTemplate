import { Buff, Technique } from '../../../../../types';
import { createCostUpgradeMap, createUpgradeMapStepped } from '../../../mastery/createUpgradeMap';
import { flow } from '../../flow';
import image from '../../../../../assets/techniques/fist/vitalHarmony.png';

const buff: Buff = {
  name: 'Vital Harmony',
  icon: image,
  canStack: true,
  stats: {
    temphpDecayReduction: {
      value: 66,
      stat: undefined,
    },
    temphpBoost: {
      value: 15,
      stat: undefined,
      upgradeKey: 'tempBoost',
    },
  },
  afterTechniqueEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  type: `fist`,
};

export const vitalHarmony: Technique = {
  vfxPriority: 'featured',
  name: 'Vital Harmony',
  icon: image,
  type: 'fist',
  realm: `meridianOpening`,
  disableCrystalDrop: true,
  costs: [
    {
      buff: flow,
      amount: 4,
      upgradeKey: 'cost',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: buff,
      amount: {
        value: 1,
        stat: undefined,
        multiplyByStanceLength: true,
      },
    },
  ],
  upgradeMasteries: {
    cost: createCostUpgradeMap('cost', 'incandescent', flow.name, -1),
    tempBoost: createUpgradeMapStepped(
      'tempBoost',
      'empowered',
      'Increase temporary health boost by <num>{change}%</num>',
      10,
    ),
  },
};
