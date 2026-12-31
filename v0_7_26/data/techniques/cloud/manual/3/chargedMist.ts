import { Technique } from '../../../../../types';
import { clouds, mistAspect, thunderAspect } from '../../cloud';
import chargedMistIconAsset from '../../../../../assets/techniques/cloud/ChargedMist.png';

export const chargedMist: Technique = {
  name: 'Charged Mist',
  icon: chargedMistIconAsset,
  type: 'cloud',
  realm: 'qiCondensation',
  disableCrystalDrop: true,
  costs: [
    {
      buff: clouds,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      amount: {
        value: 1,
        stat: undefined,
        multiplier: {
          value: 1 / 5,
          increment: 1,
          additiveEqn: '1',
          stat: undefined,
          scaling: mistAspect.name,
          buff: mistAspect,
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: mistAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'mistStacks',
      },
    },
  ],
};
