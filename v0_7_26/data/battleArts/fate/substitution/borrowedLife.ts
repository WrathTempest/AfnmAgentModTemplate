import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/fate/wovenReckoning.png';
import { fateVfx } from '../../../vfx/techniques/fate';
import { frayingThreadVfx } from '../../../vfx/actions/fraying-thread';
import { threadsOfShelterVfx } from '../../../vfx/actions/threads-of-shelter';
import { fateThreads } from './fateThreads';

export const borrowedLife: BattleArt = {
  name: 'Borrowed Life',
  icon,
  school: 'fate',
  type: 'special',
  role: 'protector',
  vfx: [
    { ...fateVfx, attack: [frayingThreadVfx], support: [threadsOfShelterVfx] },
  ],
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: { highest: 'healthPercent' },
    named: {
      wounded: {
        target: 'ally',
        range: 'far',
        count: 1,
        selection: { lowest: 'healthPercent' },
        condition: { kind: 'condition', condition: 'target.hp < target.maxhp' },
      },
    },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: fateThreads.name,
      amount: { value: 5, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'transferHealth',
      to: 'wounded',
      amount: { value: 1.95, stat: 'power' },
    },
  ],
};
