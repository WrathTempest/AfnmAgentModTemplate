import { TokenItem } from '../../../types';

import icon from '../../../assets/item/tokens/formationToken.png';

export const formationToken: TokenItem = {
  kind: 'token',
  name: 'Formation Token',
  description:
    'A residue of qi crystallized at the moment of successful formation repair onto a small plate. The internal pattern is unique to the formation it came from. Mo Haolang reads them to verify what was actually done, and accepts them in exchange for the parts and diagrams he keeps on hand.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'any',
};
