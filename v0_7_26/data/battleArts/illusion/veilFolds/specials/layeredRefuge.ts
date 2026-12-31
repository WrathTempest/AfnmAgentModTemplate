import type { BattleArt, BattleBuff } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/illusion/layeredRefuge.png';
import echoIcon from '../../../../../assets/techniques/illusion/PhantasmalEcho.png';
import { illusionVfx } from '../../../../vfx/techniques/illusion';
import { reflectedShelterVfx } from '../../../../vfx/actions/reflected-shelter';
import { veilFolds } from '../veilFolds';

export const refugeEcho: BattleBuff = {
  name: 'Refuge Echo',
  icon: echoIcon,
  canStack: false,
  unique: true,
  duration: { value: 4, stat: undefined },
  targetting: { target: 'self' },
  triggeredEffects: [
    {
      trigger: 'attackDodged',
      vfx: [illusionVfx],
      effects: [
        { kind: 'martialResource', amount: { value: 1, stat: undefined } },
        { kind: 'removeStatus', status: 'Refuge Echo' },
      ],
    },
  ],
};

export const layeredRefuge: BattleArt = {
  name: 'Layered Refuge',
  icon,
  school: 'illusion',
  type: 'special',
  role: 'protector',
  vfx: [
    {
      ...illusionVfx,
      attack: [reflectedShelterVfx],
      support: illusionVfx.support,
    },
  ],
  targetting: {
    target: 'ally',
    range: 'far',
    count: 3,
    selection: 'random',
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: veilFolds.name,
      amount: { value: 6, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    { kind: 'cleanse', amount: { value: 2, stat: undefined } },
    {
      kind: 'createBuff',
      buff: refugeEcho,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'dodge',
      hits: { value: 1, stat: undefined },
      duration: { value: 2.63, stat: undefined },
    },
  ],
};
