import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/weapon/hammerOrder.png';

export const puppetWrits: BattleBuff = {
  name: 'Puppet Writs',
  icon,
  school: 'weapon',
  canStack: true,
  ownedStats: {
    family: 'supportPuppets',
    label: 'your puppet',
    stats: {
      damageReduction: {
        value: 2,
        stat: undefined,
        scaling: 'stacks',
        max: { value: 20, stat: undefined },
      },
    },
  },
};
