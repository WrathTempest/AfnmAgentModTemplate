import { blossomVfx } from '../../vfx/techniques/blossom';
import { rottingSporeVfx } from '../../vfx/actions/rotting-spore';
import type { BattleArt } from '../../../types/battleArt';
import icon from '../../../assets/techniques/blossom/fungalBlight3.png';

export const blightSpores: BattleArt = {
  name: 'Blight Spores',
  icon,
  vfx: [{ ...blossomVfx, attack: [rottingSporeVfx] }],
  type: 'martial',
  school: 'blossom',
  role: 'striker',
  targetting: {
    target: 'enemy',
    type: 'circle',
    center: 'self',
    range: 'close',
  },
  castTime: 0.5,
  cooldown: 1.5,
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.65, stat: 'power' },
      damageType: 'normal',
    },
  ],
};
