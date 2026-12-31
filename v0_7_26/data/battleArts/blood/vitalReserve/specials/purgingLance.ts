import { bloodVfx } from '../../../../vfx/techniques/blood';
import { battlePurgingLanceVfx } from '../../../../vfx/actions/battle-purging-lance';
import type { BattleArt } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/blood/purgingLance.png';
import { vitalReserve } from '../vitalReserve';

export const purgingLance: BattleArt = {
  name: 'Purging Lance',
  icon,
  vfx: [
    {
      ...bloodVfx,
      attack: [battlePurgingLanceVfx],
      support: [{ ...battlePurgingLanceVfx, delivery: 'support' }],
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
      resource: vitalReserve.name,
      amount: { value: 8, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'damage',
      targetting: 'nearbyEnemies',
      amount: { value: 2, stat: 'power' },
    },
    {
      kind: 'cleanse',
      targetting: 'nearbyEnemies',
      amount: { value: 2, stat: undefined },
    },
  ],
};
