import type { BattleArt } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';
import { zhiyanTimeDistortion } from '../buffs/zhiyanTimeDistortion';
import { zhiyanMirage } from '../buffs/zhiyanMirage';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const zhiyanDistortedSeconds: BattleArt = {
  name: 'Zhiyan Distorted Seconds',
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
      kind: 'createBuff',
      buff: zhiyanTimeDistortion,
      targetting: 'impact',
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'createBuff',
      buff: zhiyanMirage,
      amount: { value: 1, stat: undefined },
      targetting: 'self',
    },
    {
      kind: 'damage',
      targetting: 'impact',
      amount: { value: 0.116, stat: 'power' },
      damageType: 'normal',
    },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 11,
};
