import { Technique } from '../../../../types';
import { dancingWeaponFlag, metalShard, puppetFlag } from '../weapon';
import { flag } from '../../../../util/flag';
import icon from '../../../../assets/techniques/weapon/stormOfSteel.png';
import {
  createUpgradeMapSimple,
  createStacksInflictedUpgradeMap,
} from '../../mastery/createUpgradeMap';

export const stormOfBladesName = 'Storm of Blades';
export const stormOfPuppetsName = 'Storm of Puppets';

export const stormOfSteel: Technique = {
  name: 'Storm of Steel',
  icon: icon,
  type: 'weapon',
  realm: 'coreFormation',
  costs: [
    {
      buff: metalShard,
      amount: 3,
    },
  ],
  tooltip:
    'Inflict {[0].amount} of <name>Storm of Blades</name> per <name>Dancing Weapon</name>, and {[1].amount} of <name>Storm of Puppets</name> per <name>Puppet</name>.',
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: stormOfBladesName,
        icon: icon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 2,
            stat: undefined,
            scaling: 'stacks',
            max: {
              value: 100,
              stat: undefined,
              upgradeKey: 'stormOfBladesMax',
            },
          },
        },
        beforeTechniqueEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
        eqn: flag(dancingWeaponFlag),
        upgradeKey: 'bladesStacks',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: stormOfPuppetsName,
        icon: icon,
        canStack: true,
        stats: {
          weakness: {
            value: 2,
            stat: undefined,
            scaling: 'stacks',
            max: {
              value: 100,
              stat: undefined,
              upgradeKey: 'stormOfPuppetsMax',
            },
          },
        },
        beforeTechniqueEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
        eqn: puppetFlag,
        upgradeKey: 'puppetsStacks',
      },
    },
  ],
  upgradeMasteries: {
    stormOfBladesMax: createUpgradeMapSimple(
      'stormOfBladesMax',
      'empowered',
      `Increase <name>Storm of Blades</name> cap by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: 20,
        resplendent: 30,
        incandescent: 40,
        transcendent: 50,
      },
      (value: number) => value,
    ),
    stormOfPuppetsMax: createUpgradeMapSimple(
      'stormOfPuppetsMax',
      'resplendent',
      `Increase <name>Storm of Puppets</name> cap by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 20,
        incandescent: 30,
        transcendent: 40,
      },
      (value: number) => value,
    ),
    bladesStacks: createStacksInflictedUpgradeMap(
      'bladesStacks',
      'incandescent',
      'Storm of Blades',
      2,
    ),
    puppetsStacks: createStacksInflictedUpgradeMap(
      'puppetsStacks',
      'incandescent',
      'Storm of Puppets',
      2,
    ),
  },
};
