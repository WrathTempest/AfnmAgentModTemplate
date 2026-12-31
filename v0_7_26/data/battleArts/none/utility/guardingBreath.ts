import { qiVfx } from '../../../vfx/techniques/qi';
import { qiContactVfx } from '../../../vfx/actions/qi-contact';
import { clearMeridiansVfx } from '../../../vfx/actions/clear-meridians';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/none/guardingBreath.png';

export const guardingBreath: BattleArt = {
  name: 'Guarding Breath',
  icon,
  vfx: [{ ...qiVfx, attack: [qiContactVfx], support: [clearMeridiansVfx] }],
  type: 'utility',
  school: 'none',
  role: 'protector',
  targetting: {
    target: 'self',
  },
  castTime: 0.2,
  cooldown: 8,
  effects: [
    {
      kind: 'barrier',
      amount: { value: 0.8, stat: 'power' },
    },
  ],
  condition: {
    kind: 'condition',
    condition: 'barrier < maxbarrier',
  },
};
