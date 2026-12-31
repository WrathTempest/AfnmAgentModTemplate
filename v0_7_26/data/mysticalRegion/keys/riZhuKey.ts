import { MysticalKeyItem } from '../../../types/item';
import { riZhuBlessing } from '../blessings/riZhu';
import { artefactPoolMap } from './rewardPools/artefactPool';
import { berryPoolIV } from './rewardPools/berryPool';
import { cauldronPoolMap } from './rewardPools/cauldronPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { corruptKeyPoolIV } from './rewardPools/corruptKeyPool';
import { pillPoolIV } from './rewardPools/pillPool';

import icon from '../../../assets/item/mysticalKey/riZhuKey.png';

export const riZhuKeyIV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'balanced',
  rewardRarities: ['qitouched', 'empowered'],
  factionCurses: [riZhuBlessing.buff.name],
  difficulty: 'Middle',
  rewardPools: [
    condensationArtPoolMap.coreFormation.name,
    artefactPoolMap.coreFormation.name,
    cauldronPoolMap.coreFormation.name,
    pillPoolIV.name,
    berryPoolIV.name,
  ],
  hasCorePedestal: false,
  name: 'Ri Zhu Key (IV)',
  description:
    "One of the earliest key recipes discovered after the opening of the tomb by the Heavenly Lin. Whispers say that their own research into the tomb's secrets was proving singularly unfruitful, and as such they made the hard decision to bring the world into their hunt. A choice that seems to have paid off manyfold, and the keys available to use have only grown in number and power.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const riZhuKeyIVPlus: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'elite',
  rewardRarities: ['empowered', 'resplendent'],
  factionCurses: [riZhuBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.coreFormation.name,
    artefactPoolMap.coreFormation.name,
    cauldronPoolMap.coreFormation.name,
    pillPoolIV.name,
    berryPoolIV.name,
    corruptKeyPoolIV.name,
  ],
  hasCorePedestal: true,
  name: 'Ri Zhu Key+ (IV)',
  description:
    "One of the earliest key recipes discovered after the opening of the tomb by the Heavenly Lin. Whispers say that their own research into the tomb's secrets was proving singularly unfruitful, and as such they made the hard decision to bring the world into their hunt. A choice that seems to have paid off manyfold, and the keys available to use have only grown in number and power.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const riZhuKeys = [riZhuKeyIV, riZhuKeyIVPlus];
