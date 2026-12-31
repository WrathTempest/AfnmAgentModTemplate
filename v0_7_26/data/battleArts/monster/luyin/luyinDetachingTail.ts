import type { BattleArt } from '../../../../types/battleArt';
import crush from '../../../../assets/monster/techniques/attackBig3.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const luyinDetachingTail: BattleArt = {
  name: 'Luyin Detaching Tail',
  icon: crush,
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
      kind: 'field',
      name: 'Detached Luyin Tail',
      placement: 'self',
      targetting: { target: 'enemy', type: 'circle', range: 'close' },
      duration: { value: 2.4, stat: undefined },
      interval: 2,
      maxActive: 1,
      endsOnSourceDefeat: false,
      effects: [{ kind: 'damage', amount: { value: 0.809, stat: 'power' } }],
    },
    {
      kind: 'damageSelf',
      amount: { value: 0.05, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'move',
      targetting: 'self',
      mode: 'retreat',
      amount: { value: 2.5, stat: undefined },
    },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 8,
};
