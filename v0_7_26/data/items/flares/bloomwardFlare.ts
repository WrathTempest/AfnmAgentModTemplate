import { FlareItem } from '../../../types/item';

import icon from '../../../assets/item/flare/BloomwardFlare.png';

export const bloomwardFlare: FlareItem = {
  kind: 'flare',
  name: 'Bloomward Flare',
  description:
    'A short stave wrapped in jade-pollen wax. Its smoke holds back the Bloom long enough for a delver to push deeper into the Yu Mai mine.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'any',
};
