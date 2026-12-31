import { TokenItem } from '../../../types';

import icon from '../../../assets/item/token/SerpentToken.png';

export const serpentToken: TokenItem = {
  kind: 'token',
  name: 'Serpent Token',
  description:
    "A sigil cast in the shape of a coiled serpent, issued by the Jade Serpent Sect to outside cultivators who answer their requests. The sect's quartermasters accept these as payment from the cultivators they bring in to perform some of the sect's more dangerous tasks.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'any',
};
