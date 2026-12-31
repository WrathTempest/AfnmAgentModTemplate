import { Technique } from '../../../../../types';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';
import { flow } from '../../flow';
import { rippleForce } from '../../rippleForce';
import iconAsset from '../../../../../assets/techniques/fist/RipplingUppercut.png';

//requires 5 ripple cost 1 flow -- decent damage
export const ripplingUppercut: Technique = {
  name: 'Rippling Uppercut',
  icon: iconAsset,
  type: 'fist',
  costs: [
    {
      buff: flow,
      amount: 1,
    },
  ],
  realm: 'coreFormation',
  tooltip: `Deal {damage.amount} damage{damage.amount.scaling} damage.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
        upgradeKey: 'power',
        customScaling: {
          multiplier: 0.1,
          scaling: rippleForce.name,
        },
        max: {
          value: 12,
          stat: 'power',
        },
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
  disableCrystalDrop: true,
};
