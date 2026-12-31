import { Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import {
  magnetizedMetal,
  puppetPolarizationBuff,
  puppetPolarizationInversionBuff,
} from '../weapon';

import icon from '../../../../assets/techniques/weapon/puppetPolarization.png';

export const puppetPolarization: Technique = {
  name: 'Puppet Polarization',
  icon: icon,
  type: 'weapon',
  realm: 'pillarCreation',
  costs: [
    {
      buff: magnetizedMetal,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: puppetPolarizationBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', puppetPolarizationBuff.name, 1),
    inversion: {
      rarity: 'transcendent',
      mundane: undefined,
      qitouched: undefined,
      empowered: undefined,
      resplendent: undefined,
      incandescent: undefined,
      transcendent: {
        kind: 'overwriteEffects',
        tooltip: 'Puppet Polarization now <name>decreases</name> interception instead.',
        newEffects: [
          {
            kind: 'buffSelf',
            buff: puppetPolarizationInversionBuff,
            amount: {
              value: 2,
              stat: undefined,
              upgradeKey: 'stacks',
            },
          },
        ],
      },
    },
  },
};
