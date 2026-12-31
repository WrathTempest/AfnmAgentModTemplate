import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/enlightenment/wardingStroke.png';
import { enlightenmentVfx } from '../../../vfx/techniques/enlightenment';
import { restoringInscriptionVfx } from '../../../vfx/actions/restoring-inscription';
import { shelterScript } from './shelterScript';

export const wardingStroke: BattleArt = {
  name: 'Warding Stroke',
  icon,
  school: 'enlightenment',
  type: 'martial',
  role: 'protector',
  vfx: [
    {
      ...enlightenmentVfx,
      attack: [restoringInscriptionVfx],
      support: enlightenmentVfx.support,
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
        selection: { lowest: 'healthPercent' },
      },
    },
  },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    { kind: 'damage', amount: { value: 0.286, stat: 'power' } },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: shelterScript,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'barrier',
      targetting: 'friends',
      amount: { value: 0.143, stat: 'power' },
    },
  ],
};
