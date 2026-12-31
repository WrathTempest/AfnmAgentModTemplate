import type { BattleArt } from '../../../../types/battleArt';
import cry from '../../../../assets/monster/techniques/buff3.png';
import { caojingFury } from '../buffs/caojingFury';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const caojingHowlingStampede: BattleArt = {
  name: 'Caojing Howling Stampede',
  icon: cry,
  type: 'finisher',
  school: 'none',
  role: 'enhancer',
  targetting: {
    target: 'ally',
    type: 'circle',
    center: 'self',
    range: 'close',
    named: {
      enemies: {
        target: 'enemy',
        type: 'circle',
        center: 'self',
        range: 'close',
      },
    },
  },
  effects: [
    {
      kind: 'createBuff',
      buff: caojingFury,
      amount: { value: 2, stat: undefined },
    },
    {
      kind: 'stun',
      targetting: 'enemies',
      duration: { value: 0.249, stat: undefined },
    },
    {
      kind: 'damage',
      targetting: 'enemies',
      amount: { value: 0.199, stat: 'power' },
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  finisher: { requiredQi: 25 },
  castTime: 1.4,
  cooldown: 0,
};
