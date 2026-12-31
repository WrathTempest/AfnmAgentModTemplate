import { battleFistVfx } from '../../../../vfx/techniques/battle-fist';
import { battleGoldenReprisalVfx } from '../../../../vfx/actions/battle-golden-reprisal';
import type { BattleArt, BattleBuff } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/fist/goldenReprisal.png';
import { goldenMarrow } from '../goldenMarrow';

export const goldenReprisalBuff: BattleBuff = {
  name: 'Golden Reprisal',
  icon,
  canStack: false,
  duration: { value: 4, stat: undefined },

  targetting: {
    target: 'self',
    named: {
      nearbyEnemy: {
        target: 'enemy',
        range: 'touch',
        count: 1,
        selection: 'closest',
      },
    },
  },
  triggeredEffects: [
    {
      trigger: 'directHitTaken',
      effects: [
        {
          kind: 'damage',
          targetting: 'nearbyEnemy',
          amount: { value: 0.272, stat: 'power' },
        },
      ],
    },
  ],
};

export const goldenReprisal: BattleArt = {
  name: 'Golden Reprisal',
  icon,
  vfx: [
    {
      ...battleFistVfx,
      support: [battleGoldenReprisalVfx],
    },
  ],
  type: 'special',
  school: 'fist',
  role: 'protector',
  targetting: {
    target: 'self',
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: goldenMarrow.name,
      amount: { value: 4, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'barrier',
      amount: { value: 2.17, stat: 'power' },
    },
    {
      kind: 'createBuff',
      buff: goldenReprisalBuff,
      amount: { value: 1, stat: undefined },
    },
  ],
};
