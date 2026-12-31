import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/enlightenment/etchingStroke.png';
import { enlightenmentVfx } from '../../../vfx/techniques/enlightenment';
import { inscribedChallengeVfx } from '../../../vfx/actions/inscribed-challenge';
import { ruptureScript } from './ruptureScript';

export const etchingStroke: BattleArt = {
  name: 'Etching Stroke',
  icon,
  school: 'enlightenment',
  type: 'martial',
  role: 'striker',
  vfx: [{ ...enlightenmentVfx, attack: [inscribedChallengeVfx], support: [] }],
  targetting: { target: 'enemy', range: 'far', count: 1, selection: 'closest' },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    { kind: 'damage', amount: { value: 0.386, stat: 'power' } },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: ruptureScript,
      amount: { value: 1, stat: undefined },
    },
  ],
};
