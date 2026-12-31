import { MountItem } from '../../../types/item';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { getMountSpeed } from '../../../util/getMountSpeed';

import icon from '../../../assets/item/mount/brilliantPalanquin.png';

export const brilliantPalanquin: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('qiCondensation', 'Late', 0.8),
  charisma: getClothingCharisma('qiCondensation', 0.3),
  name: 'Brilliant Palanquin',
  description:
    'Crafted with the most beautiful of materials, this flying sword evokes intense envy in the hearts of anyone who sees it. Certain to complete any cultivators outfit and give them an air of riches.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const brilliantPalanquinPlus: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('qiCondensation', 'Late', 1),
  charisma: getClothingCharisma('qiCondensation', 0.5),
  name: 'Brilliant Palanquin+',
  description:
    'Crafted with the most beautiful of materials, this flying sword evokes intense envy in the hearts of anyone who sees it. Certain to complete any cultivators outfit and give them an air of riches.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const brilliantPalanquins = [brilliantPalanquin, brilliantPalanquinPlus];
