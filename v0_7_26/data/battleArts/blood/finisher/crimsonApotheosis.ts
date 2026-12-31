import { bloodVfx } from '../../../vfx/techniques/blood';
import {
  battleBloodFrenzyVfx,
  battleBloodFrenzySurgeVfx,
} from '../../../vfx/actions/battle-blood-frenzy';
import type { BattleArt, BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/blood/crimsonApotheosis.png';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
export const crimsonApotheosisBuff: BattleBuff = {
  name: 'Crimson Apotheosis',
  icon,
  canStack: false,
  unique: true,
  duration: { value: 9, stat: undefined },
  stats: {
    damageBoost: { value: 50, stat: undefined },
    actionSpeed: { value: 50, stat: undefined },
  },
};
export const crimsonApotheosis: BattleArt = {
  name: 'Crimson Apotheosis',
  icon,
  vfx: [
    {
      ...bloodVfx,
      attack: [{ ...battleBloodFrenzyVfx, name: 'Crimson Apotheosis', size: 90 }],
      support: [{ ...battleBloodFrenzySurgeVfx, size: 70 }],
    },
  ],
  type: 'finisher',
  school: 'blood',
  role: 'striker',
  targetting: { target: 'enemy', range: 'close', count: 1, selection: { highest: 'health' } },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    { kind: 'damageSelf', amount: { value: 0.15, stat: 'maxhp' }, damageType: 'true' },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: crimsonApotheosisBuff,
      amount: { value: 1, stat: undefined },
    },
    { kind: 'damage', amount: { value: 3, stat: 'power' } },
  ],
};
