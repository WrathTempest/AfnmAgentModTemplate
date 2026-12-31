import type { BattleArt } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';
import { quijianStarSickness } from '../buffs/quijianStarSickness';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const quijianStarSpray: BattleArt = {
  name: 'Quijian Star Spray',
  icon: star,
  type: 'martial',
  school: 'none',
  role: 'controller',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.28, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: quijianStarSickness,
      amount: { value: 1, stat: undefined },
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
