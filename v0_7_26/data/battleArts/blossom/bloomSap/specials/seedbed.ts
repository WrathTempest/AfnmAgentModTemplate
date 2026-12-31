import { blossomVfx } from '../../../../vfx/techniques/blossom';
import { seedBearingThornVfx } from '../../../../vfx/actions/seed-bearing-thorn';
import { lotusBornHostVfx } from '../../../../vfx/actions/lotus-born-host';
import type { BattleArt } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/blossom/seedbed.png';
import { bloomSap } from '../bloomSap';

export const seedbed: BattleArt = {
  name: 'Seedbed',
  icon,
  vfx: [
    {
      ...blossomVfx,
      attack: [seedBearingThornVfx],
      support: [lotusBornHostVfx],
    },
  ],
  type: 'special',
  school: 'blossom',
  role: 'protector',
  targetting: {
    target: 'selfOrAlly',
    range: 'far',
    count: 1,
    selection: {
      lowest: 'healthPercent',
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
      resource: bloomSap.name,
      amount: { value: 6, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'stun',
      targetting: 'nearbyEnemies',
      duration: { value: 0.626, stat: undefined },
    },
    {
      kind: 'field',
      name: 'Healing Field',
      targetting: {
        target: 'selfOrAlly',
        type: 'circle',
        range: 'close',
      },
      duration: { value: 4, stat: undefined },
      interval: 1,
      maxActive: 1,
      effects: [
        {
          kind: 'heal',
          amount: { value: 0.501, stat: 'power' },
        },
      ],
    },
  ],
};
