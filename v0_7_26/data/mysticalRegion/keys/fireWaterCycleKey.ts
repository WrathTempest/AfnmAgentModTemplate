import { MysticalKeyItem } from '../../../types/item';
import { artefactPoolMap } from './rewardPools/artefactPool';
import { cauldronPoolMap } from './rewardPools/cauldronPool';
import { clothingPoolMap } from './rewardPools/clothingPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { mountPoolMap } from './rewardPools/mountPool';
import { talismanPoolMap } from './rewardPools/talismanPool';

import icon from '../../../assets/item/mysticalKey/fireWaterCycleKey.png';
import { riZhuBlessing } from '../blessings/riZhu';
import { chaoxiBlessing } from '../blessings/chaoxi';
import { gangtieBlessing } from '../blessings/gangtie';

export const fireWaterCycleKey: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'brutal',
  rewardRarities: ['resplendent', 'incandescent', 'transcendent'],
  factionCurses: [riZhuBlessing.buff.name, gangtieBlessing.buff.name, chaoxiBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.pillarCreation.name,
    clothingPoolMap.pillarCreation.name,
    artefactPoolMap.pillarCreation.name,
    talismanPoolMap.pillarCreation.name,
    mountPoolMap.pillarCreation.name,
    cauldronPoolMap.pillarCreation.name,
  ],
  hasCorePedestal: true,
  name: 'Fire Water Cycle Key',
  description:
    'A forced fusion of lesser keys. Most of these exploratory key-creation attempts end in failure, or a Mystical Region that tears anyone who attempts to enter it into shreds. However, this particular example is stable, if filled with brutal threats.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  valueTier: 5,
};
