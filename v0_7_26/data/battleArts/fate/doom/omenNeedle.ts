import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/fate/omenNeedle.png';
import { fateVfx } from '../../../vfx/techniques/fate';
import { boundBurdenVfx } from '../../../vfx/actions/bound-burden';
import { foreboding } from './foreboding';

export const omenNeedle: BattleArt = {
  name: 'Omen Needle',
  icon,
  school: 'fate',
  type: 'martial',
  role: 'striker',
  vfx: [{ ...fateVfx, attack: [boundBurdenVfx], support: [] }],
  targetting: { target: 'enemy', range: 'far', count: 1, selection: 'closest' },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    { kind: 'damage', amount: { value: 0.4, stat: 'power' } },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: foreboding,
      amount: { value: 1, stat: undefined },
    },
  ],
};
