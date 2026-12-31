import type { BattleArt } from '../../../../types/battleArt';
import crush from '../../../../assets/monster/techniques/attackBig3.png';
import { shunyiOverextended } from '../buffs/shunyiOverextended';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const shunyiCrushingEmbrace: BattleArt = {
  name: 'Shunyi Crushing Embrace',
  icon: crush,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'touch',
    count: 1,
    selection: 'closest',
  },
  effects: [
    { kind: 'stun', duration: { value: 1.22, stat: undefined } },
    {
      kind: 'damage',
      amount: { value: 0.474, stat: 'power' },
      hits: { value: 3, stat: undefined },
      interval: 0.6,
    },
    {
      kind: 'createBuff',
      buff: shunyiOverextended,
      targetting: 'self',
      amount: { value: 1, stat: undefined },
      delay: 1.8,
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  castTime: 1.5,
  cooldown: 11,
};
