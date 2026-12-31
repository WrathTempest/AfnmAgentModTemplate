import { qiVfx } from '../../../vfx/techniques/qi';
import { qiContactVfx } from '../../../vfx/actions/qi-contact';
import { slipstreamVfx } from '../../../vfx/actions/slipstream';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/none/desperateEvasion.png';

export const desperateEvasion: BattleArt = {
  name: 'Desperate Evasion',
  icon,
  vfx: [{ ...qiVfx, attack: [qiContactVfx], support: [slipstreamVfx] }],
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
      kind: 'dodge',
      duration: { value: 1.5, stat: undefined },
    },
  ],
  condition: {
    kind: 'condition',
    condition: 'hp > 0 && hp < maxhp * 0.3',
  },
};
