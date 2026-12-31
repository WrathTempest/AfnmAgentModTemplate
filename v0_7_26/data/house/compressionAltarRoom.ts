import { Compress } from '@mui/icons-material';
import { Buff } from '../../types/buff';
import { CompressionAltarRoom } from '../../types/house';
import { CompressionAltarBuilding } from '../../types/location';

import altarBuffIcon from '../../assets/altar/meditativeVolley.png';
import { tr } from '../../util/translation';

export const compressionAltarBuff: Buff = {
  name: 'Meditative Surge',
  icon: altarBuffIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.2,
      scalesWithRoomEffectiveness: false,
      stat: 'power',
      scaling: 'stacks',
    },
    protection: {
      value: 20,
      scalesWithRoomEffectiveness: false,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        scalesWithRoomEffectiveness: false,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

/** The breakthrough bonus granted the first time you compress at each house
 *  altar: +3% power. Shared by every compression altar room. Typed with the
 *  same shape as a world altar's reward so it flows through the shared
 *  reward-text and stat-aggregation helpers. */
export const compressionAltarBreakthroughReward: CompressionAltarBuilding['breakthroughReward'] = {
  combatStats: {
    power: {
      value: 0.03,
      scalesWithRoomEffectiveness: false,
      stat: 'power',
    },
  },
};

export const compressionAltarRoom: CompressionAltarRoom = {
  kind: 'compressionAltar',
  name: 'Compression Altar',
  displayName: tr('Compression Altar', {}, 'building'),
  description:
    'A low stone dais carved with the same compression sigils found in the old ruins. Knelt before it, you can sink into yourself and force your core to compress, and empower yourself in the process.',
  realm: 'coreFormation',
  rarity: 'resplendent',
  icon: Compress,
  buildMonths: 6,
  valueTier: 10,
};
