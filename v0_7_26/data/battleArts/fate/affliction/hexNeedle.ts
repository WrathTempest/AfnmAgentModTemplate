import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/fate/lingeringSentence.png';
import { fateVfx } from '../../../vfx/techniques/fate';
import { frayingThreadVfx } from '../../../vfx/actions/fraying-thread';
import { malice } from './malice';
import { misfortune } from './misfortune';

export const hexNeedle: BattleArt = {
  name: 'Hex Needle',
  icon,
  school: 'fate',
  type: 'martial',
  role: 'controller',
  vfx: [{ ...fateVfx, attack: [frayingThreadVfx], support: fateVfx.support }],
  targetting: { target: 'enemy', range: 'far', count: 1, selection: 'closest' },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    { kind: 'damage', amount: { value: 0.25, stat: 'power' } },
    { kind: 'createBuff', targetting: 'self', buff: malice, amount: { value: 1, stat: undefined } },
    { kind: 'createBuff', buff: misfortune, amount: { value: 1, stat: undefined } },
  ],
};
