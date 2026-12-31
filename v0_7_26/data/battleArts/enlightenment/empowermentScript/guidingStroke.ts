import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/enlightenment/resonantRecitation.png';
import { enlightenmentVfx } from '../../../vfx/techniques/enlightenment';
import { martialTreatiseVfx } from '../../../vfx/actions/martial-treatise';
import { inscribedChallengeVfx } from '../../../vfx/actions/inscribed-challenge';
import { empowermentScript, guidingFocus } from './empowermentScript';

export const guidingStroke: BattleArt = {
  name: 'Guiding Stroke',
  icon,
  school: 'enlightenment',
  type: 'martial',
  role: 'enhancer',
  vfx: [
    {
      ...enlightenmentVfx,
      attack: [inscribedChallengeVfx],
      support: [martialTreatiseVfx],
    },
  ],
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      friends: {
        target: 'selfOrAlly',
        range: 'far',
        count: 1,
        selection: { highest: 'power' },
      },
    },
  },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    { kind: 'damage', amount: { value: 0.256, stat: 'power' } },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: empowermentScript,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'createBuff',
      targetting: 'friends',
      buff: guidingFocus,
      amount: { value: 1, stat: undefined },
    },
  ],
};
