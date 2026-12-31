import { bloodVfx } from '../../../vfx/techniques/blood';
import { scarletPursuitVfx } from '../../../vfx/actions/scarlet-pursuit';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/blood/sacrificialRend.png';
import { vitalReserve } from './vitalReserve';

export const sacrificialRend: BattleArt = {
  name: 'Sacrificial Rend',
  icon,
  vfx: [{ ...bloodVfx, attack: [scarletPursuitVfx] }],
  type: 'martial',
  school: 'blood',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'close',
    count: 1,
    selection: 'closest',
  },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.678, stat: 'power' },
    },
    {
      kind: 'damageSelf',
      amount: { value: 0.03, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: vitalReserve,
      amount: { value: 1, stat: undefined },
    },
  ],
};
