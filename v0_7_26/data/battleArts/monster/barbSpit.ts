import { nativeVfx } from '../../vfx/techniques/native';
import { barbedSpitVfx } from '../../vfx/actions/barbed-spit';
import type { BattleArt } from '../../../types/battleArt';
import icon from '../../../assets/battleArts/monster/barbSpit.png';
import { quarryScent } from './quarryScent/quarryScent';

export const barbSpit: BattleArt = {
  name: 'Barb Spit',
  icon,
  vfx: [{ ...nativeVfx, attack: [barbedSpitVfx] }],
  type: 'martial',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: {
      highest: { resource: quarryScent.name },
    },
  },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.674, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: quarryScent,
      amount: { value: 1, stat: undefined },
    },
  ],
};
