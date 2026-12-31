import { nativeVfx } from '../../vfx/techniques/native';
import { rottingSporeVfx } from '../../vfx/actions/rotting-spore';
import type { BattleArt } from '../../../types/battleArt';
import icon from '../../../assets/battleArts/monster/venomBurst.png';
import { venomBurstStatus } from './buffs/venomBurst';
import { quarryScent } from './quarryScent/quarryScent';

export const venomBurst: BattleArt = {
  name: 'Venom Burst',
  icon,
  vfx: [{ ...nativeVfx, attack: [rottingSporeVfx] }],
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: {
      highest: { resource: quarryScent.name },
    },
    named: {
      nearbyEnemies: {
        target: 'enemy',
        type: 'circle',
        center: 'target',
        range: 'close',
      },
    },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: quarryScent.name,
      amount: { value: 5, stat: undefined },
      target: 'enemy',
    },
  ],
  effects: [
    {
      kind: 'damage',
      targetting: 'nearbyEnemies',
      amount: { value: 0.0538, stat: 'power' },
      damageType: 'corrupt',
    },
    {
      kind: 'createBuff',
      targetting: 'nearbyEnemies',
      buff: venomBurstStatus,
      amount: { value: 1, stat: undefined },
    },
  ],
};
