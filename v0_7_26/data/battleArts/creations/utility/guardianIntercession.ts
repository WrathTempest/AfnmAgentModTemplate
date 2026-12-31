import { illusionVfx } from '../../../vfx/techniques/illusion';
import { reflectedWardVfx } from '../../../vfx/actions/reflected-ward';
import { mirroredReserveVfx } from '../../../vfx/actions/mirrored-reserve';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/creations/guardianIntercession.png';

export const guardianIntercession: BattleArt = {
  name: 'Guardian Intercession',
  icon,
  vfx: [
    {
      ...illusionVfx,
      attack: [reflectedWardVfx],
      support: [mirroredReserveVfx],
    },
  ],
  type: 'utility',
  school: 'none',
  role: 'protector',
  targetting: {
    target: 'guarded',
    range: 'close',
    count: 1,
    selection: 'closest',
  },
  castTime: 0,
  cooldown: 3,
  effects: [
    {
      kind: 'intercept',
      percent: { value: 1, stat: undefined, eqn: 'guardShare' },
      interceptor: 'caster',
      guardRange: 'close',
      duration: { value: 3.2, stat: undefined },
    },
  ],
};
