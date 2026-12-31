import { battleFistVfx } from '../../../../vfx/techniques/battle-fist';
import { battleGuardiansOathVfx } from '../../../../vfx/actions/battle-guardians-oath';
import type { BattleArt, BattleBuff } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/fist/guardiansOath.png';
import { goldenMarrow } from '../goldenMarrow';

export const guardiansOathBuff: BattleBuff = {
  name: "Guardian's Oath",
  icon,

  canStack: false,
  duration: { value: 4, stat: undefined },

  stats: {
    damageReduction: { value: 29.2, stat: undefined },
  },
};

export const guardiansOath: BattleArt = {
  name: "Guardian's Oath",
  icon,
  vfx: [{ ...battleFistVfx, support: [battleGuardiansOathVfx] }],
  type: 'special',
  school: 'fist',
  role: 'protector',
  targetting: {
    target: 'ally',
    range: 'far',
    count: 1,
    selection: { lowest: 'healthPercent' },
    condition: {
      kind: 'condition',
      condition: 'target.hp < target.maxhp * 0.7',
    },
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
      amount: { value: 0.818, stat: 'power' },
    },
    {
      kind: 'createBuff',
      buff: guardiansOathBuff,
      amount: { value: 1, stat: undefined },
    },
  ],
};
