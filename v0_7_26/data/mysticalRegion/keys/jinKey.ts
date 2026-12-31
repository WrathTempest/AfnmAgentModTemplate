import { MysticalKeyItem } from '../../../types/item';

import icon from '../../../assets/item/mysticalKey/jinKey.png';
import { jinBlessing } from '../blessings/jin';
import { pillPoolIII } from './rewardPools/pillPool';
import { berryPoolIII } from './rewardPools/berryPool';
import { corruptKeyPoolIII } from './rewardPools/corruptKeyPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { artefactPoolMap } from './rewardPools/artefactPool';

export const jinKeyIII: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'balanced',
  rewardRarities: ['mundane', 'qitouched', 'empowered'],
  factionCurses: [jinBlessing.buff.name],
  difficulty: 'Middle',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    artefactPoolMap.qiCondensation.name,
    pillPoolIII.name,
    berryPoolIII.name,
  ],
  hasCorePedestal: false,
  name: 'Jin Key (III)',
  description:
    'A key usable within the Tomb of Lu Bu Lin to open the way to a Mystical Region. When the Heavenly Lin family opened access to the tomb to all, and released the recipe for the keys, it was considered to be one of the greatest acts of generosity within the cultivation world. However, there are a few who still question the motives behind such benevolence.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const jinKeyIIIPlus: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'elite',
  rewardRarities: ['qitouched', 'empowered', 'resplendent'],
  factionCurses: [jinBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    artefactPoolMap.qiCondensation.name,
    pillPoolIII.name,
    berryPoolIII.name,
    corruptKeyPoolIII.name,
  ],
  hasCorePedestal: true,
  name: 'Jin Key+ (III)',
  description:
    'A key usable within the Tomb of Lu Bu Lin to open the way to a more dangerous Mystical Region. When the Heavenly Lin family opened access to the tomb to all, and released the recipe for the keys, it was considered to be one of the greatest acts of generosity within the cultivation world. However, there are a few who still question the motives behind such benevolence.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const jinKeys = [jinKeyIII, jinKeyIIIPlus];
