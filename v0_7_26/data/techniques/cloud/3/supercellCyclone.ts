import { supercellVfx } from '../../../vfx/signatures/supercell';
import { Technique } from '../../../../types/technique';
import { aspectType } from '../cloud';

import icon from '../../../../assets/techniques/cloud/supercellCyclone.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { flag } from '../../../../util/flag';

export const supercellCyclone: Technique = {
  vfx: [supercellVfx],
  name: 'Supercell Cyclone',
  icon: icon,
  type: 'cloud',
  realm: 'qiCondensation',
  stanceRestriction: 'finisher',
  tooltip: `Deal {damage.amount} damage per unique <name>Storm Aspect</name> buff currently on you. Then add <num>1</num> stack to every <name>Storm Aspect</name> buff currently on you.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
        upgradeKey: 'power',
        eqn: 'unique_' + flag(aspectType),
      },
    },
    {
      kind: 'modifyBuffGroup',
      group: aspectType,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
