import { Technique } from '../../../types';
import { waitAction } from '../../crafting/waitAction';

export const waitTechnique: Technique = {
  name: 'Wait',
  icon: waitAction.icon,
  type: 'none',
  tooltip: 'Do nothing.',
  effects: [],
};
