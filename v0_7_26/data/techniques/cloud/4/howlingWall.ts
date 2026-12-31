import { howlingWallVfx } from '../../../vfx/signatures/gapProfiles';
import { Technique } from '../../../../types/technique';
import { clouds, galeAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/howlingWall.png';
import { createBarrierUpgradeMap, createDamageUpgradeMap } from '../../mastery/createUpgradeMap';

export const howlingWall: Technique = {
  vfx: [howlingWallVfx],
  name: 'Howling Wall',
  icon: icon,
  type: 'cloud',
  realm: 'coreFormation',
  stanceRestriction: 'finisher',
  costs: [
    {
      buff: clouds,
      amount: 4,
    },
  ],
  tooltip:
    'Deal {damage.amount} damage and gain {barrier.amount} barrier, <num>+100%</num> more at <num>2</num> <name>Gale</name>, each further increment requiring <num>5</num> more (<num>2</num>, <num>9</num>, <num>21</num>, <num>38</num>...)',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.97,
        stat: 'power',
        upgradeKey: 'damage',
        multiplier: {
          value: 1 / 2,
          increment: 5,
          additiveEqn: '1',
          stat: undefined,
          scaling: galeAspect.name,
          buff: galeAspect,
        },
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 0.97,
        stat: 'power',
        upgradeKey: 'barrier',
        multiplier: {
          value: 1 / 2,
          increment: 5,
          additiveEqn: '1',
          stat: undefined,
          scaling: galeAspect.name,
          buff: galeAspect,
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: galeAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    damage: createDamageUpgradeMap('damage', 'empowered'),
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
  },
};
