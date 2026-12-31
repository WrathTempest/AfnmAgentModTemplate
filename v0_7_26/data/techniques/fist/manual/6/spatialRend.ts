import icon from '../../../../../assets/techniques/fist/spatialRend.png';
import { Technique } from '../../../../../types';
import { spatialRendVfx } from '../../../../vfx/signatures/spatial-rend';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';
import { flow } from '../../flow';

export const spatialRend: Technique = {
  vfx: [spatialRendVfx],
  vfxPriority: 'featured',
  name: 'Spatial Rend',
  icon,
  type: 'fist',
  dropletCost: 3,
  realm: 'lifeFlourishing',
  maxInstances: 1,
  disableCrystalDrop: true,
  costs: [
    {
      buff: flow,
      amount: 9,
    },
  ],
  tooltip:
    'Deal {damage.amount} <name>Disruption Damage</name> then deal {damage.amount} damage. Both these damages have <num>+50%</num> <name>Overcrit</name> and <num>+2%</num> <name>Overcrit Cap Bonus</name>.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 9,
        stat: 'power',
        upgradeKey: 'power',
      },
      damageType: 'disruption',
      statChanges: {
        overcrit: {
          value: 50,
          stat: undefined,
        },
        overcritCapBonus: {
          value: 2,
          stat: undefined,
        },
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 9,
        stat: 'power',
        upgradeKey: 'power',
      },
      statChanges: {
        overcrit: {
          value: 50,
          stat: undefined,
        },
        overcritCapBonus: {
          value: 2,
          stat: undefined,
        },
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
