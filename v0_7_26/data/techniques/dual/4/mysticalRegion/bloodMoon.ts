import { Technique } from '../../../../../types';
import { bloodReservoir } from '../../../blood/blood';
import { celestialRotation, moonlight, sunlight } from '../../../celestial/celestial';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/dual/bloodMoon.png';

export const bloodMoon: Technique = {
  name: 'Blood Moon',
  icon: icon,
  type: ['celestial', 'blood'],
  realm: 'coreFormation',
  requirements: [
    {
      buff: moonlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: bloodReservoir,
      amount: {
        value: 2,
        stat: undefined,
        scaling: moonlight.name,
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 1,
        stat: 'power',
        upgradeKey: 'barrier',
      },
    },
    {
      kind: 'convertSelf',
      source: moonlight,
      target: sunlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: moonlight.name,
      },
      triggerKey: celestialRotation,
    },
  ],
  upgradeMasteries: {
    barrier: createPowerUpgradeMap('barrier', 'empowered'),
  },
};
