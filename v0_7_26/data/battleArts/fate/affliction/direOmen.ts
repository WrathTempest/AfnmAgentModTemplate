import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/techniques/omen/ForgedMarkofPain.png';
import { fateVfx } from '../../../vfx/techniques/fate';
import { cutThreadVfx } from '../../../vfx/actions/cut-thread';
import { malice } from './malice';
import { direMisfortune } from './misfortune';

export const direOmen: BattleArt = {
  name: 'Dire Omen',
  icon,
  school: 'fate',
  type: 'special',
  role: 'enhancer',
  vfx: [{ ...fateVfx, attack: [cutThreadVfx], support: fateVfx.support }],
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: { highest: 'power' },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: malice.name,
      amount: { value: 1, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'createBuff',
      buff: direMisfortune,
      amount: { value: 6, stat: undefined },
    },
  ],
};
