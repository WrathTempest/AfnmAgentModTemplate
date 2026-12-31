import { MysticalKeyItem } from '../../../types/item';
import { gangtieBlessing } from '../blessings/gangtie';
import { artefactPoolMap } from './rewardPools/artefactPool';
import { berryPoolIV } from './rewardPools/berryPool';
import { clothingPoolMap } from './rewardPools/clothingPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { corruptKeyPoolIV } from './rewardPools/corruptKeyPool';
import { pillPoolIV } from './rewardPools/pillPool';

import icon from '../../../assets/item/mysticalKey/gangtieKey.png';

export const gangtieKeyIV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'balanced',
  rewardRarities: ['qitouched', 'empowered'],
  factionCurses: [gangtieBlessing.buff.name],
  difficulty: 'Middle',
  rewardPools: [
    condensationArtPoolMap.coreFormation.name,
    artefactPoolMap.coreFormation.name,
    clothingPoolMap.coreFormation.name,
    pillPoolIV.name,
    berryPoolIV.name,
  ],
  hasCorePedestal: false,
  name: 'Gangtie Key (IV)',
  description:
    'A key usable within the Tomb of Lu Bu Lin to open the way to a Mystical Region. Attempts at communicating with the Yichan echoes within the tomb have as-of-yet proven fruitless. Yet, these beings seem to not be mere faceless entities. Wide variation has been observed in their appearance, and many resemble prominent members of the court that vanished alongside the Emperor.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const gangtieKeyIVPlus: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'elite',
  rewardRarities: ['empowered', 'resplendent'],
  factionCurses: [gangtieBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.coreFormation.name,
    artefactPoolMap.coreFormation.name,
    clothingPoolMap.coreFormation.name,
    pillPoolIV.name,
    berryPoolIV.name,
    corruptKeyPoolIV.name,
  ],
  hasCorePedestal: true,
  name: 'Gangtie Key+ (IV)',
  description:
    'A key usable within the Tomb of Lu Bu Lin to open the way to a Mystical Region. Attempts at communicating with the Yichan echoes within the tomb have as-of-yet proven fruitless. Yet, these beings seem to not be mere faceless entities. Wide variation has been observed in their appearance, and many resemble prominent members of the court that vanished alongside the Emperor.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const gangtieKeys = [gangtieKeyIV, gangtieKeyIVPlus];
