import type { BattleArt } from '../../../../types/battleArt';
import claw from '../../../../assets/monster/techniques/attack1.png';
import { caojingFury } from '../buffs/caojingFury';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const caojingGremlinFlurry: BattleArt = {
  name: 'Caojing Gremlin Flurry',
  icon: claw,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'touch',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.8, stat: 'power' },
      hits: { value: 4, stat: undefined },
      interval: 0.15,
    },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  costs: [
    { resource: caojingFury.name, amount: { value: 5, stat: undefined } },
  ],
  cooldown: 0,
};
