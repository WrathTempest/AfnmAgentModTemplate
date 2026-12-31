import { CondensationArtItem } from '../../../types/item';

import icon from '../../../assets/item/condensationArt/mortalCondensation.png';
import pattern from '../../../assets/item/condensationArt/mortalCondensationBg.png';

export const mortalCondensationArt: CondensationArtItem = {
  kind: 'condensation_art',
  artName: 'Mortal Condensation',
  maxDroplets: 10,
  statChange: {},
  charismaMult: 0.8,
  lifespanMult: 0.8,
  patternBg: pattern,
  patternOpacity: 0.1,
  name: 'Mortal Condensation Art',
  description:
    'The condensation art all mortals form naturally within their bodies as they advance through the realms. Though lacking in efficiency and capacity, it is still more than enough to allow a cultivator to form <name>Qi Droplets</name>, and to wield them to devastating effect.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
  hideRealmTier: true,
  valueTier: 0,
};
