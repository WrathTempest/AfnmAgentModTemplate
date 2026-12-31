import type { BattleBuff } from '../../../../types/battleArt';
import cadenceIcon from '../../../../assets/techniques/fist/flow.png';

export const warCadence: BattleBuff = {
  name: 'War Cadence',
  icon: cadenceIcon,
  school: 'fist',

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
