import type { BattleArt } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';
import { fengHaoFreezingBreath } from '../buffs/fengHaoFreezingBreath';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const fengHaoStormOfThreeBreaths: BattleArt = {
  name: 'Feng Hao Storm of Three Breaths',
  icon: star,
  type: 'finisher',
  school: 'none',
  role: 'controller',
  targetting: {
    target: 'enemy',
    type: 'cone',
    center: 'self',
    range: 'close',
    angle: 70,
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.271, stat: 'power' },
      damageType: 'disruption',
    },
    {
      kind: 'createBuff',
      buff: fengHaoFreezingBreath,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'damage',
      amount: { value: 0.23, stat: 'power' },
      delay: 0.7,
      damageType: 'corrupt',
    },
    {
      kind: 'move',
      mode: 'knockback',
      amount: { value: 3, stat: undefined },
      delay: 1.1,
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  finisher: { requiredQi: 25 },
  castTime: 2.2,
  cooldown: 0,
};
