import { MysticalKeyItem } from '../../../types/item';

import icon from '../../../assets/item/mysticalKey/shuiKey.png';
import { shuiBlessing } from '../blessings/shui';
import { pillPoolIII } from './rewardPools/pillPool';
import { berryPoolIII } from './rewardPools/berryPool';
import { corruptKeyPoolIII } from './rewardPools/corruptKeyPool';
import { mountPoolMap } from './rewardPools/mountPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';

export const shuiKeyIII: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'balanced',
  rewardRarities: ['mundane', 'qitouched', 'empowered'],
  factionCurses: [shuiBlessing.buff.name],
  difficulty: 'Middle',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    mountPoolMap.qiCondensation.name,
    pillPoolIII.name,
    berryPoolIII.name,
  ],
  hasCorePedestal: false,
  name: 'Shui Key (III)',
  description:
    'A key usable within the Tomb of Lu Bu Lin to open the way to a Mystical Region. The keys used to open a gate into the region are strange indeed, seemingly nothing more than an elaborate series of interlocked dials. Yet, somehow, when placed into the pedestal at the heart of the tomb they whisk the owner away to a new, unique region.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const shuiKeyIIIPlus: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'elite',
  rewardRarities: ['qitouched', 'empowered', 'resplendent'],
  factionCurses: [shuiBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    mountPoolMap.qiCondensation.name,
    pillPoolIII.name,
    berryPoolIII.name,
    corruptKeyPoolIII.name,
  ],
  hasCorePedestal: true,
  name: 'Shui Key+ (III)',
  description:
    'A key usable within the Tomb of Lu Bu Lin to open the way to a more dangerous Mystical Region. The keys used to open a gate into the region are strange indeed, seemingly nothing more than an elaborate series of interlocked dials. Yet, somehow, when placed into the pedestal at the heart of the tomb they whisk the owner away to a new, unique region.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const shuiKeys = [shuiKeyIII, shuiKeyIIIPlus];
