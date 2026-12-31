import { ScienceOutlined } from '@mui/icons-material';
import { BuffRoom } from '../../types';
import { getNumericReward } from '../../util/getNumericReward';
import { qiVial } from '../techniques/none/immortalFang/qiVial';

export const qiVialRoomIV: BuffRoom = {
  kind: 'buff',
  buffs: [
    {
      name: 'Prepared Vials (IV)',
      displayName: 'Prepared Vials (IV)',
      icon: qiVial.icon,
      canStack: true,
      stats: undefined,
      stacksAreDays: true,
      onCombatStartEffects: [
        {
          kind: 'buffSelf',
          buff: qiVial,
          amount: {
            value: 2,
            scalesWithRoomEffectiveness: true,
            stat: undefined,
          },
        },
      ],
      stacks: 2,
    },
  ],
  moneyCost: getNumericReward(50, 'coreFormation', 'Early'),
  name: 'Vial Preparation Chamber (IV)',
  description:
    'A chamber filled with the mechanisms required to produce the Qi Vials utilized by the Immortal Fang techniques. Unstable, yet powerful, the resulting items must be kept in a specially prepared nullifying bandolier and only activated on demand, lest the wielder destroy themselves by accident.',
  realm: 'coreFormation',
  rarity: 'empowered',
  icon: ScienceOutlined,
  buildMonths: 4,
};

export const qiVialRoomV: BuffRoom = {
  kind: 'buff',
  buffs: [
    {
      name: 'Prepared Vials (V)',
      displayName: 'Prepared Vials (V)',
      icon: qiVial.icon,
      canStack: true,
      stats: undefined,
      stacksAreDays: true,
      onCombatStartEffects: [
        {
          kind: 'buffSelf',
          buff: qiVial,
          amount: {
            value: 4,
            scalesWithRoomEffectiveness: true,
            stat: undefined,
          },
        },
      ],
      stacks: 2,
    },
  ],
  moneyCost: getNumericReward(50, 'pillarCreation', 'Early'),
  name: 'Vial Preparation Chamber (V)',
  description:
    'A chamber filled with the mechanisms required to produce the Qi Vials utilized by the Immortal Fang techniques. Unstable, yet powerful, the resulting items must be kept in a specially prepared nullifying bandolier and only activated on demand, lest the wielder destroy themselves by accident.',
  realm: 'pillarCreation',
  rarity: 'empowered',
  icon: ScienceOutlined,
  buildMonths: 4,
};

export const qiVialRoomVI: BuffRoom = {
  kind: 'buff',
  buffs: [
    {
      name: 'Prepared Vials (VI)',
      displayName: 'Prepared Vials (VI)',
      icon: qiVial.icon,
      canStack: true,
      stats: undefined,
      stacksAreDays: true,
      onCombatStartEffects: [
        {
          kind: 'buffSelf',
          buff: qiVial,
          amount: {
            value: 6,
            scalesWithRoomEffectiveness: true,
            stat: undefined,
          },
        },
      ],
      stacks: 2,
    },
  ],
  moneyCost: getNumericReward(50, 'lifeFlourishing', 'Early'),
  name: 'Vial Preparation Chamber (VI)',
  description:
    'Six black-metal filling frames stand around a sealed condensation vessel. Formation channels draw Life Flourishing qi into the vessel, divide it into stable measures, and lock each charge inside a sleeved crystal vial.',
  realm: 'lifeFlourishing',
  rarity: 'empowered',
  icon: ScienceOutlined,
  buildMonths: 4,
};

export const qiVialRooms = [qiVialRoomIV, qiVialRoomV, qiVialRoomVI];
