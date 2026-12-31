import type { BattleArt } from '../../../../types/battleArt';
import cry from '../../../../assets/monster/techniques/buff3.png';
import { feathzuiFlockCall } from '../buffs/feathzuiFlockCall';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const feathzuiRallyingScreech: BattleArt = {
  name: 'Feathzui Rallying Screech',
  icon: cry,
  type: 'special',
  school: 'none',
  role: 'enhancer',
  targetting: {
    target: 'ally',
    type: 'circle',
    center: 'self',
    range: 'close',
  },
  effects: [
    {
      kind: 'createBuff',
      buff: feathzuiFlockCall,
      amount: { value: 1, stat: undefined },
    },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 11,
};
