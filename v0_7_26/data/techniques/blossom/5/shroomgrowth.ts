import { Technique } from '../../../../types/technique';
import { fungalBuffType } from '../blossom';
import icon from '../../../../assets/techniques/blossom/shroomgrowth.png';

export const shroomgrowth: Technique = {
  name: 'Shroomgrowth',
  icon,
  type: 'blossom',
  realm: 'pillarCreation',
  tooltip:
    'Grow all your <name>Fungals</name> by {[0].amount} for each fully grown <name>Plant</name> you have.',
  effects: [
    {
      kind: 'modifyBuffGroup',
      group: fungalBuffType,
      amount: { value: 1, stat: undefined, eqn: 'instances_Plant' },
    },
  ],
};
