import icon from '../../../../../assets/techniques/fist/stabiliseStances.png';
import { Technique } from '../../../../../types';
import { stanceBuffType } from '../../fistBuffs';
import { flow } from '../../flow';

export const stabiliseStances: Technique = {
  name: 'Stabilise Stances',
  icon,
  type: 'fist',
  realm: 'lifeFlourishing',
  disableCrystalDrop: true,
  costs: [
    {
      buff: flow,
      amount: 3,
    },
  ],
  tooltip:
    'Add {[0].amount} to every <name>Stance</name> buff you currently have (scales with stance length).',
  effects: [
    {
      kind: 'modifyBuffGroup',
      group: stanceBuffType,
      amount: {
        value: 1,
        stat: undefined,
        multiplyByStanceLength: true,
      },
    },
  ],
};
