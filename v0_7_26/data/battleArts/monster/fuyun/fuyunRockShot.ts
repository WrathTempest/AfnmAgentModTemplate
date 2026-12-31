import type { BattleArt } from '../../../../types/battleArt';
import shot from '../../../../assets/monster/techniques/attack3.png';
import { fuyunOrbitingStones } from '../buffs/fuyunOrbitingStones';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const fuyunRockShot: BattleArt = {
  name: 'Fuyun Rock Shot',
  icon: shot,
  type: 'martial',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.38, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: fuyunOrbitingStones,
      amount: { value: 1, stat: undefined },
      targetting: 'self',
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
