import { qiVfx } from '../../../vfx/techniques/qi';
import { qiContactVfx } from '../../../vfx/actions/qi-contact';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/none/disruptingThrow.png';

export const disruptingThrow: BattleArt = {
  name: 'Disrupting Throw',
  icon,
  vfx: [{ ...qiVfx, attack: [qiContactVfx] }],
  type: 'utility',
  school: 'none',
  role: 'controller',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'preparing',
    condition: {
      kind: 'condition',
      condition: 'target.castRemaining > 0.2',
    },
  },
  castTime: 0.2,
  cooldown: 10,
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.25, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'stun',
      duration: { value: 0.3, stat: undefined },
    },
  ],
};
