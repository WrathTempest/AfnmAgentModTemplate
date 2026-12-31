import type { BattleBuff } from '../../../../types/battleArt';
import rakingClawIcon from '../../../../assets/battleArts/monster/rakingClaw.png';

export const feralDrive: BattleBuff = {
  name: 'Feral Drive',
  icon: rakingClawIcon,
  school: 'none',

  canStack: true,
  stats: {
    actionSpeed: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 20, stat: undefined },
    },
  },
};
