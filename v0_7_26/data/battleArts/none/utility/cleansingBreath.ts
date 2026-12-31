import { qiVfx } from '../../../vfx/techniques/qi';
import { qiContactVfx } from '../../../vfx/actions/qi-contact';
import { clearMeridiansVfx } from '../../../vfx/actions/clear-meridians';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/none/cleansingBreath.png';

export const cleansingBreath: BattleArt = {
  name: 'Cleansing Breath',
  icon,
  vfx: [{ ...qiVfx, attack: [qiContactVfx], support: [clearMeridiansVfx] }],
  type: 'utility',
  school: 'none',
  role: 'protector',
  targetting: {
    target: 'selfOrAlly',
    range: 'far',
    count: 1,
    selection: {
      lowest: 'healthPercent',
    },
    condition: {
      kind: 'condition',
      condition: 'target.negativeBuffStacks > 0',
    },
  },
  castTime: 0.2,
  cooldown: 10,
  effects: [
    {
      kind: 'cleanse',
      amount: { value: 4, stat: undefined },
    },
  ],
};
