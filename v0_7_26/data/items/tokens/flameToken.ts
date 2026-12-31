import { TokenItem } from '../../../types';

import icon from '../../../assets/item/tokens/flameToken.png';

export const flameToken: TokenItem = {
  kind: 'token',
  name: 'Flame Token',
  description:
    'A token that signifies a service to the Celadon Flame Brewers. Can be traded in exchange for brief access to the Living Flame itself.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'any',
};
