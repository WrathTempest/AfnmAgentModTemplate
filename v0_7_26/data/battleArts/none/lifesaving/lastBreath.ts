import { qiVfx } from '../../../vfx/techniques/qi';
import { qiContactVfx } from '../../../vfx/actions/qi-contact';
import { clearMeridiansVfx } from '../../../vfx/actions/clear-meridians';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/none/lastBreath.png';

export const lastBreath: BattleArt = {
  name: 'Last Breath',
  icon,
  vfx: [{ ...qiVfx, attack: [qiContactVfx], support: [clearMeridiansVfx] }],
  type: 'lifesaving',
  school: 'none',
  role: 'protector',
  targetting: {
    target: 'self',
  },
  castTime: 0,
  cooldown: 0,
  oncePerBattle: true,
  effects: [
    {
      kind: 'heal',
      amount: { value: 3, stat: 'power' },
    },
  ],
  condition: {
    kind: 'condition',
    condition: 'hp > 0 && hp < maxhp * 0.3',
  },
};
