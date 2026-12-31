import type { BattleArt } from '../../../../types/battleArt';
import fire from '../../../../assets/monster/techniques/buff9.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const daluHuoxinMagmaFissure: BattleArt = {
  name: 'Dalu Huoxin Magma Fissure',
  icon: fire,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'field',
      name: 'Magma Fissure',
      targetting: { target: 'enemy', type: 'circle', range: 'close' },
      duration: { value: 5, stat: undefined },
      interval: 1,
      maxActive: 1,
      endsOnSourceDefeat: true,
      effects: [
        {
          kind: 'damage',
          amount: { value: 0.195, stat: 'power' },
          damageType: 'corrupt',
        },
      ],
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  castTime: 1.8,
  cooldown: 12,
  tracking: 'location',
};
