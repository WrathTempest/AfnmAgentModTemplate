import type { BattleArt } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';
import { quijianStarSickness } from '../buffs/quijianStarSickness';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const quijianSickeningPulse: BattleArt = {
  name: 'Quijian Sickening Pulse',
  icon: star,
  type: 'special',
  school: 'none',
  role: 'controller',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      impact: {
        target: 'enemy',
        type: 'circle',
        center: 'target',
        range: 'close',
      },
    },
  },
  effects: [
    {
      kind: 'damage',
      targetting: 'impact',
      amount: { value: 0.333, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      targetting: 'impact',
      buff: quijianStarSickness,
      amount: { value: 1, stat: undefined },
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 9,
  castTime: 1.4,
};
