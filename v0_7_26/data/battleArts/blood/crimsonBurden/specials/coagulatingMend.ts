import { bloodVfx } from '../../../../vfx/techniques/blood';
import { battleCoagulatingMendVfx } from '../../../../vfx/actions/battle-coagulating-mend';
import type { BattleArt } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/blood/coagulatingMend.png';
import { crimsonBurden } from '../crimsonBurden';
import { bloodforgedStrength } from '../../sharedBuffs/bloodforgedStrength';

export const coagulatingMend: BattleArt = {
  name: 'Coagulating Mend',
  icon,
  vfx: [
    {
      ...bloodVfx,
      attack: [{ ...battleCoagulatingMendVfx, delivery: 'impact' }],
      support: [battleCoagulatingMendVfx],
    },
  ],
  type: 'special',
  school: 'blood',
  role: 'enhancer',
  targetting: {
    target: 'selfOrAlly',
    type: 'circle',
    center: 'self',
    range: 'far',
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: crimsonBurden.name,
      amount: { value: 6, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'heal',
      amount: { value: 1.01, stat: 'power' },
    },
    {
      kind: 'createBuff',
      buff: bloodforgedStrength,
      amount: { value: 1, stat: undefined },
    },
  ],
};
