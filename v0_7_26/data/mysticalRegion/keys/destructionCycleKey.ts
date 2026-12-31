import { MysticalKeyItem } from '../../../types/item';
import { destructionCycleBlessing } from '../blessings/destructionCycle';
import { artefactPoolMap } from './rewardPools/artefactPool';
import { berryPoolV } from './rewardPools/berryPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { pillPoolV } from './rewardPools/pillPool';
import { talismanPoolMap } from './rewardPools/talismanPool';

import icon from '../../../assets/item/mysticalKey/destructionCycleKey.png';
import { corruptKeyPoolVName } from './rewardPools/corruptKeyPoolName';

export const destructionKeyV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'balanced',
  rewardRarities: ['qitouched', 'empowered'],
  factionCurses: [destructionCycleBlessing.buff.name],
  difficulty: 'Middle',
  rewardPools: [
    condensationArtPoolMap.pillarCreation.name,
    artefactPoolMap.pillarCreation.name,
    talismanPoolMap.pillarCreation.name,
    pillPoolV.name,
    berryPoolV.name,
  ],
  hasCorePedestal: false,
  name: 'Destruction Key (V)',
  description:
    'It takes a mere single exploration of a Fallen Star to see the parallels between their powers and the blessings that fill the Mystical Regions. Some scholars have speculated that the purpose of the Lin inheritance is to allow a cultivator to train under those conditions, to combat the beasts that come from above. Yet more have thought on the source of such powers. What truly lies at the heart of the tomb, to be able to replicate such awful energies?',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const destructionKeyVPlus: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'elite',
  rewardRarities: ['empowered', 'resplendent'],
  factionCurses: [destructionCycleBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.pillarCreation.name,
    artefactPoolMap.pillarCreation.name,
    talismanPoolMap.pillarCreation.name,
    pillPoolV.name,
    berryPoolV.name,
    corruptKeyPoolVName,
  ],
  hasCorePedestal: true,
  name: 'Destruction Key+ (V)',
  description:
    'It takes a mere single exploration of a Fallen Star to see the parallels between their powers and the blessings that fill the Mystical Regions. Some scholars have speculated that the purpose of the Lin inheritance is to allow a cultivator to train under those conditions, to combat the beasts that come from above. Yet more have thought on the source of such powers. What truly lies at the heart of the tomb, to be able to replicate such awful energies?',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const destructionKeys = [destructionKeyV, destructionKeyVPlus];
