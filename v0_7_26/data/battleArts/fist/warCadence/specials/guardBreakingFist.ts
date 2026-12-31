import { battleFistVfx } from '../../../../vfx/techniques/battle-fist';
import { battleGuardBreakingFistVfx } from '../../../../vfx/actions/battle-guard-breaking-fist';
import type { BattleArt, BattleBuff } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/fist/guardBreakingFist.png';
import { warCadence } from '../warCadence';

export const brokenGuard: BattleBuff = {
  name: 'Broken Guard',
  icon,

  canStack: false,
  duration: { value: 4, stat: undefined },

  stats: {
    vulnerability: { value: 18.3, stat: undefined },
  },
};

export const guardBreakingFist: BattleArt = {
  name: 'Guard-breaking Fist',
  icon,
  vfx: [{ ...battleFistVfx, attack: [battleGuardBreakingFistVfx] }],
  type: 'special',
  school: 'fist',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'touch',
    count: 1,
    selection: { highest: 'barrier' },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: warCadence.name,
      amount: { value: 2, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.03, stat: 'power' },
      damageType: 'disruption',
    },
    {
      kind: 'createBuff',
      buff: brokenGuard,
      amount: { value: 1, stat: undefined },
    },
  ],
};
