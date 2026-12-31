import { Technique } from '../../../../types/technique';
import { dancingWeaponFlag, metalShard, temperedTrigger } from '../weapon';

import icon from '../../../../assets/techniques/weapon/reinforceWeaponry.png';
import { flag } from '../../../../util/flag';

export const reinforceWeaponry: Technique = {
  name: 'Reinforce Weaponry',
  icon: icon,
  type: 'weapon',
  realm: 'bodyForging',
  costs: [],
  tooltip: `Add <num>1</num> <name>Temper</name> to all your <name>Dancing Weapons</name> and gain <num>1</num> stack of <name>Metal Shard</name>. If you only have <num>1</num> weapon, double both.`,
  effects: [
    {
      kind: 'trigger',
      triggerKey: temperedTrigger,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `${flag(dancingWeaponFlag)} == 1 ? 2 : 1`,
      },
    },
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `${flag(dancingWeaponFlag)} == 1 ? 2 : 1`,
      },
    },
  ],
};
