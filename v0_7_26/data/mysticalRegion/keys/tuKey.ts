import { MysticalKeyItem } from '../../../types/item';
import { tuBlessing } from '../blessings/tu';

import icon from '../../../assets/item/mysticalKey/tuKey.png';
import { pillPoolIII } from './rewardPools/pillPool';
import { berryPoolIII } from './rewardPools/berryPool';
import { corruptKeyPoolIII } from './rewardPools/corruptKeyPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { talismanPoolMap } from './rewardPools/talismanPool';

export const tuKeyIII: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'balanced',
  rewardRarities: ['mundane', 'qitouched', 'empowered'],
  factionCurses: [tuBlessing.buff.name],
  difficulty: 'Middle',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    talismanPoolMap.qiCondensation.name,
    pillPoolIII.name,
    berryPoolIII.name,
  ],
  hasCorePedestal: false,
  name: 'Tu Key (III)',
  description:
    "A key usable within the Tomb of Lu Bu Lin to open the way to a Mystical Region. The source of the immense qi required to power the Mystical Regions is still to be found, but all attempts to probe its depths have been rebuffed by the lingering echoes of the Emperor's will. Even now, eons after his death, his power stands unrivalled.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const tuKeyIIIPlus: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'elite',
  rewardRarities: ['qitouched', 'empowered', 'resplendent'],
  factionCurses: [tuBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    talismanPoolMap.qiCondensation.name,
    pillPoolIII.name,
    berryPoolIII.name,
    corruptKeyPoolIII.name,
  ],
  hasCorePedestal: true,
  name: 'Tu Key+ (III)',
  description:
    "A key usable within the Tomb of Lu Bu Lin to open the way to a more dangerous Mystical Region. The source of the immense qi required to power the Mystical Regions is still to be found, but all attempts to probe its depths have been rebuffed by the lingering echoes of the Emperor's will. Even now, eons after his death, his power stands unrivalled.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const tuKeys = [tuKeyIII, tuKeyIIIPlus];
