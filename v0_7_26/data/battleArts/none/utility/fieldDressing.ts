import { qiVfx } from '../../../vfx/techniques/qi';
import { qiContactVfx } from '../../../vfx/actions/qi-contact';
import { clearMeridiansVfx } from '../../../vfx/actions/clear-meridians';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/none/fieldDressing.png';

export const fieldDressing: BattleArt = {
  name: 'Field Dressing',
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
      condition: 'target.hp < target.maxhp',
    },
  },
  castTime: 0.2,
  cooldown: 8,
  effects: [
    {
      kind: 'heal',
      amount: { value: 0.611, stat: 'power' },
    },
  ],
};
