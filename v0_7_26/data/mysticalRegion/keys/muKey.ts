import { MysticalKeyItem } from '../../../types/item';
import { muBlessing } from '../blessings/mu';

import icon from '../../../assets/item/mysticalKey/muKey.png';
import { pillPoolIII } from './rewardPools/pillPool';
import { berryPoolIII } from './rewardPools/berryPool';
import { corruptKeyPoolIII } from './rewardPools/corruptKeyPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { clothingPoolMap } from './rewardPools/clothingPool';

export const muKeyIII: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'balanced',
  rewardRarities: ['mundane', 'qitouched', 'empowered'],
  factionCurses: [muBlessing.buff.name],
  difficulty: 'Middle',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    clothingPoolMap.qiCondensation.name,
    pillPoolIII.name,
    berryPoolIII.name,
  ],
  hasCorePedestal: false,
  name: 'Mu Key (III)',
  description:
    'A key usable within the Tomb of Lu Bu Lin to open the way to a Mystical Region. Within its arcane depths a cultivator can find themselves guided along the path to ascension by the remaining whispers of the Emperor. What grander purpose this serves remains a subject of much debate.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const muKeyIIIPlus: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'elite',
  rewardRarities: ['qitouched', 'empowered', 'resplendent'],
  factionCurses: [muBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    clothingPoolMap.qiCondensation.name,
    pillPoolIII.name,
    berryPoolIII.name,
    corruptKeyPoolIII.name,
  ],
  hasCorePedestal: true,
  name: 'Mu Key+ (III)',
  description:
    'A key usable within the Tomb of Lu Bu Lin to open the way to a more dangerous Mystical Region. Within its arcane depths a cultivator can find themselves guided along the path to ascension by the remaining whispers of the Emperor. What grander purpose this serves remains a subject of much debate.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const muKeys = [muKeyIII, muKeyIIIPlus];
