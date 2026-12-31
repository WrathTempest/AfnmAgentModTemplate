import { FlareItem } from '../../../types/item';

import icon from '../../../assets/item/flare/flare.png';

export const flare: FlareItem = {
  kind: 'flare',
  name: 'Yinying Flare',
  description:
    'The glaring light from this short stave helps beat back the gnawing dark that fills the depths of the Yinying mine.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'any',
};

import { bloomwardFlare } from './bloomwardFlare';

export const flares = [flare, bloomwardFlare];
