import { Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/none/All-OutAttack.png';

export const allOutAttack: Technique = {
  name: 'All-Out Attack',
  icon,
  type: 'none',
  noneType: 'Star Observers',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  tooltip:
    'Deal {damage.amount} damage. Increased by <num>50%</num> per follower (multiplicative).',
  effects: [
    {
      kind: 'damage',
      amount: {
        // Expected damage before other modifiers:
        // 0 allies:  2.0000x Power
        // 1 ally:    3.0000x Power
        // 2 allies:  4.5000x Power
        // 3 allies:  6.7500x Power
        // 4 allies: 10.1250x Power
        // 5 allies: 15.1875x Power
        value: 2,
        stat: 'power',
        eqn: '1.5 ^ ally_count',
      },
    },
  ],
};
