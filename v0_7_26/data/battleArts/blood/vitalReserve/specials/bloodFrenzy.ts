import { bloodVfx } from '../../../../vfx/techniques/blood';
import {
  battleBloodFrenzyVfx,
  battleBloodFrenzySurgeVfx,
} from '../../../../vfx/actions/battle-blood-frenzy';
import type { BattleArt, BattleBuff } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/blood/redReconstitution.png';
import { vitalReserve } from '../vitalReserve';

export const bloodFrenzyBuff: BattleBuff = {
  name: 'Blood Frenzy',
  icon,
  school: 'blood',

  canStack: true,

  stats: {
    actionSpeed: {
      value: 4.16,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 30, stat: undefined },
    },
  },
};

export const bloodFrenzy: BattleArt = {
  name: 'Blood Frenzy',
  icon,
  vfx: [
    {
      ...bloodVfx,
      attack: [battleBloodFrenzyVfx],
      support: [battleBloodFrenzySurgeVfx],
    },
  ],
  type: 'special',
  school: 'blood',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'close',
    count: 1,
    selection: 'closest',
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: vitalReserve.name,
      amount: { value: 6, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: { value: 3.25, stat: 'power' },
    },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: bloodFrenzyBuff,
      amount: { value: 1, stat: undefined },
    },
  ],
};
