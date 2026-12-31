import { illusionVfx } from '../../vfx/techniques/illusion';
import { glassNeedleVfx } from '../../vfx/actions/glass-needle';
import type { BattleArt } from '../../../types/battleArt';
import icon from '../../../assets/battleArts/creations/reflectedStrike.png';

export const reflectedStrike: BattleArt = {
  name: 'Reflected Strike',
  icon,
  vfx: [{ ...illusionVfx, attack: [glassNeedleVfx] }],
  type: 'martial',
  school: 'illusion',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'close',
    count: 1,
    selection: 'closest',
  },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    {
      kind: 'damage',
      amount: { value: 1, stat: 'power' },
      damageType: 'normal',
    },
  ],
};
