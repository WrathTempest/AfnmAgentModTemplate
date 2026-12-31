import { MysticalKeyItem } from '../../../types/item';

import icon from '../../../assets/item/mysticalKey/huoKey.png';
import { huoBlessing } from '../blessings/huo';
import { pillPoolIII } from './rewardPools/pillPool';
import { berryPoolIII } from './rewardPools/berryPool';
import { corruptKeyPoolIII } from './rewardPools/corruptKeyPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { cauldronPoolMap } from './rewardPools/cauldronPool';

export const huoKeyIII: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'balanced',
  rewardRarities: ['mundane', 'qitouched', 'empowered'],
  factionCurses: [huoBlessing.buff.name],
  difficulty: 'Middle',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    cauldronPoolMap.qiCondensation.name,
    pillPoolIII.name,
    berryPoolIII.name,
  ],
  hasCorePedestal: false,
  name: 'Huo Key (III)',
  description:
    "A key usable within the Tomb of Lu Bu Lin to open the way to a Mystical Region. Flying in the face of tradition, the Heavenly Emperor constructed his tomb himself, surrounding the site with an impenetrable barrier until his death. Then, the inheritance he'd left behind was discovered, a bottomless well of priceless treasures.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const huoKeyIIIPlus: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'elite',
  rewardRarities: ['qitouched', 'empowered', 'resplendent'],
  factionCurses: [huoBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    cauldronPoolMap.qiCondensation.name,
    pillPoolIII.name,
    berryPoolIII.name,
    corruptKeyPoolIII.name,
  ],
  hasCorePedestal: true,
  name: 'Huo Key+ (III)',
  description:
    "A key usable within the Tomb of Lu Bu Lin to open the way to a more dangerous Mystical Region. Flying in the face of tradition, the Heavenly Emperor constructed his tomb himself, surrounding the site with an impenetrable barrier until his death. Then, the inheritance he'd left behind was discovered, a bottomless well of priceless treasures.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const huoKeys = [huoKeyIII, huoKeyIIIPlus];
