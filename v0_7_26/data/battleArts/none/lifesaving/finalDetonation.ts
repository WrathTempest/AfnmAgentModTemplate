import { qiVfx } from '../../../vfx/techniques/qi';
import { voidRuptureVfx } from '../../../vfx/actions/void-rupture';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/none/finalDetonation.png';
import { finalDetonationStatus } from '../buffs/finalDetonation';

export const finalDetonation: BattleArt = {
  name: 'Final Detonation',
  icon,
  vfx: [{ ...qiVfx, attack: [voidRuptureVfx] }],
  type: 'lifesaving',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'self',
  },
  castTime: 0,
  cooldown: 0,
  oncePerBattle: true,
  effects: [
    {
      kind: 'createBuff',
      buff: finalDetonationStatus,
      amount: { value: 1, stat: undefined },
    },
  ],
  condition: {
    kind: 'condition',
    condition: 'hp < maxhp * 0.3',
  },
};
