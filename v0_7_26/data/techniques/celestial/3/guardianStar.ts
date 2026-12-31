import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/guardianStar.png';
import { createBarrierUpgradeMap, createDamageUpgradeMap } from '../../mastery/createUpgradeMap';

const guardianStarBuff: Buff = {
  name: 'Guardian Star',
  icon: icon,
  canStack: false,
  stats: undefined,
  tooltip:
    'After each technique if there is <name>Sunlight</name> then deal {damage.amount} damage, if there is <name>Moonlight</name> then gain {barrier.amount} barrier. Removed at the end of the round.',
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      condition: {
        kind: 'condition',
        condition: `${sunlight.name} > 0`,
      },
      amount: {
        value: 0.5,
        stat: 'power',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'condition',
        condition: `${moonlight.name} > 0`,
      },
      amount: {
        value: 0.3,
        stat: 'power',
        upgradeKey: 'barrier',
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
  combatImage: {
    position: 'arc',
    image: icon,
  },
  type: 'celestial',
};

export const guardianStar: Technique = {
  name: 'Guardian Star',
  icon: icon,
  type: 'celestial',
  realm: 'qiCondensation',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: guardianStarBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    damage: createDamageUpgradeMap('damage', 'empowered'),
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
  },
};
