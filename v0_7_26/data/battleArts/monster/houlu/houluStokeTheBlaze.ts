import type { BattleArt } from '../../../../types/battleArt';
import fire from '../../../../assets/monster/techniques/buff9.png';
import { houluConsumingFlames } from '../buffs/houluConsumingFlames';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const houluStokeTheBlaze: BattleArt = {
  name: 'Houlu Stoke the Blaze',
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
      kind: 'detonateBuff',
      buff: houluConsumingFlames.name,
      amount: { value: 0.458, stat: 'power' },
      baseDamage: { value: 0.393, stat: 'power' },
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  castTime: 1.5,
  cooldown: 0,
  condition: {
    kind: 'resource',
    resource: houluConsumingFlames.name,
    amount: 4,
    target: 'enemy',
  },
};
