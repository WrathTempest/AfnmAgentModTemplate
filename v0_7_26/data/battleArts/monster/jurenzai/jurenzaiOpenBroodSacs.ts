import type { BattleArt } from '../../../../types/battleArt';
import cry from '../../../../assets/monster/techniques/buff3.png';
import { jurenzaiSwarmling } from './jurenzaiSwarmling';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const jurenzaiOpenBroodSacs: BattleArt = {
  name: 'Jurenzai Open Brood Sacs',
  icon: cry,
  type: 'special',
  school: 'none',
  role: 'summoner',
  targetting: { target: 'self' },
  effects: [
    {
      kind: 'summon',
      unit: jurenzaiSwarmling,
      amount: { value: 2, stat: undefined },
      maxActive: 3,
      endsOnSourceDefeat: true,
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  castTime: 1.2,
  cooldown: 7,
};
