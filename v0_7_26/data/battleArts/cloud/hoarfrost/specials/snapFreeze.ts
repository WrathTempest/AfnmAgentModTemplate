import { frostVfx } from '../../../../vfx/techniques/frost';
import { frozenMeridianVfx } from '../../../../vfx/actions/frozen-meridian';
import type { BattleArt } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/cloud/snapFreeze.png';
import { hoarfrost } from '../hoarfrost';
import { frostbite } from '../../sharedBuffs/frostbite';
import { stormMantle } from '../../sharedBuffs/stormMantle';
import { flag } from '../../../../../util/flag';

export const snapFreeze: BattleArt = {
  name: 'Snap Freeze',
  icon,
  vfx: [{ ...frostVfx, attack: [frozenMeridianVfx] }],
  type: 'special',
  school: 'cloud',
  role: 'controller',
  targetting: {
    target: 'enemy',
    range: 'far',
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
      resource: hoarfrost.name,
      amount: { value: 5, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: stormMantle,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'damage',
      targetting: 'nearbyEnemies',
      amount: { value: 0.668, stat: 'power' },
    },
    {
      kind: 'createBuff',
      targetting: 'nearbyEnemies',
      buff: frostbite,
      amount: { value: 6, stat: undefined },
    },
    {
      kind: 'stun',
      targetting: 'nearbyEnemies',
      duration: {
        value: 0.401,
        stat: undefined,
        additiveEqn: `0.1 * ${flag(stormMantle.name)}`,
      },
    },
  ],
};
