import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { clouds, galeAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/suppressingGale.png';
import { createUpgradeMapSimple } from '../../mastery/createUpgradeMap';

const suppressingGaleBuff: Buff = {
  name: 'Suppressing Gale',
  icon: icon,
  canStack: true,
  type: 'cloud',
  stats: {
    weakness: {
      value: 30,
      stat: undefined,
      upgradeKey: 'reduction',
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

export const suppressingGale: Technique = {
  name: 'Suppressing Gale',
  icon: icon,
  type: 'cloud',
  realm: 'meridianOpening',
  costs: [
    {
      buff: clouds,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffTarget',
      buff: suppressingGaleBuff,
      amount: {
        value: 1,
        stat: undefined,
        multiplier: {
          value: 1 / 3,
          increment: 3,
          additiveEqn: '1',
          stat: undefined,
          scaling: galeAspect.name,
          buff: galeAspect,
        },
      },
    },
    {
      kind: 'buffSelf',
      isAdditionalTooltip: true,
      buff: galeAspect,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    reduction: createUpgradeMapSimple(
      'reduction',
      'empowered',
      `Increase weakness by <num>{change}%</num>.`,
      false,
      {
        mundane: 2,
        qitouched: 4,
        empowered: 6,
        resplendent: 8,
        incandescent: 10,
        transcendent: 12,
      },
      (value: number) => Math.floor(value),
    ),
  },
};
