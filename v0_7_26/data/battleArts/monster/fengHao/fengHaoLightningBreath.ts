import type { BattleArt } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const fengHaoLightningBreath: BattleArt = {
  name: 'Feng Hao Lightning Breath',
  icon: star,
  type: 'martial',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    type: 'line',
    center: 'self',
    range: 'far',
    width: 'touch',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.602, stat: 'power' },
      damageType: 'disruption',
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
