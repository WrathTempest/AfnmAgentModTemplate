import { getFlatHealth } from '../../util/battleLengthToTTK';
import { Layers } from '@mui/icons-material';
import { BuffRoom } from '../../types/house';
import { getNumericReward } from '../../util/getNumericReward';

import icon from '../../assets/house/energizedDantian.png';

export const ancientFormationRoom: BuffRoom = {
  kind: 'buff',
  buffs: [
    {
      name: 'Formation-Fed Resonance (V)',
      displayName: 'Formation-Fed Resonance (V)',
      icon: icon,
      canStack: true,
      stats: {
        formationPartRecovery: {
          value: 1,
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
        maxbarrier: {
          value: Math.floor(getFlatHealth('pillarCreation', 'Early') * 1.5),
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
      },
      stacks: 3,
      stacksAreDays: true,
    },
  ],
  moneyCost: getNumericReward(80, 'pillarCreation', 'Early'),
  name: 'Ancient Formation Hall',
  description:
    'A chamber reconstructed from diagrams recovered across an ancient network of world-maintenance formations, predating every established school. The glyph architecture uses techniques long since lost or absorbed piecemeal into the modern traditions. Practitioners who meditate within find their formation capacity and barrier projection both enhanced by the concentrated resonance the array produces.',
  realm: 'pillarCreation',
  rarity: 'incandescent',
  icon: Layers,
  buildMonths: 6,
};
