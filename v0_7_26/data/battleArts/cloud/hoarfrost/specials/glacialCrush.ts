import { frostVfx } from '../../../../vfx/techniques/frost';
import { glacialCrushVfx } from '../../../../vfx/actions/glacial-crush';
import type { BattleArt, BattleBuff } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/cloud/glacialCrush.png';
import { hoarfrost } from '../hoarfrost';
import { stormMantle } from '../../sharedBuffs/stormMantle';
import { flag } from '../../../../../util/flag';

export const glacialCrushBuff: BattleBuff = {
  name: 'Glacial Crush',
  icon,

  canStack: true,

  stats: {
    actionSpeed: {
      value: -5,
      stat: undefined,
      scaling: 'stacks',
      max: { value: -60, stat: undefined },
    },
  },

  intervalEffects: [
    {
      interval: 3,
      effects: [
        {
          kind: 'consumeBuff',
          targetting: 'self',
          buff: 'self',
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
};

export const glacialCrush: BattleArt = {
  name: 'Glacial Crush',
  icon,
  vfx: [{ ...frostVfx, attack: [glacialCrushVfx] }],
  type: 'special',
  school: 'cloud',
  role: 'controller',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: { highest: 'power' },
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
      amount: { value: 2.1, stat: 'power' },
    },
    {
      kind: 'createBuff',
      buff: glacialCrushBuff,
      amount: { value: 3, stat: undefined, additiveEqn: flag(stormMantle.name) },
    },
  ],
};
