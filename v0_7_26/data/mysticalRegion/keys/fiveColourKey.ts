import { MysticalKeyItem } from '../../../types/item';
import { huoBlessing } from '../blessings/huo';
import { jinBlessing } from '../blessings/jin';
import { muBlessing } from '../blessings/mu';
import { shuiBlessing } from '../blessings/shui';
import { tuBlessing } from '../blessings/tu';
import { artefactPoolMap } from './rewardPools/artefactPool';
import { cauldronPoolMap } from './rewardPools/cauldronPool';
import { clothingPoolMap } from './rewardPools/clothingPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { mountPoolMap } from './rewardPools/mountPool';
import { talismanPoolMap } from './rewardPools/talismanPool';

import icon from '../../../assets/item/mysticalKey/fiveColourKey.png';

export const fiveColourKey: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'brutal',
  rewardRarities: ['resplendent', 'incandescent'],
  factionCurses: [
    huoBlessing.buff.name,
    jinBlessing.buff.name,
    muBlessing.buff.name,
    shuiBlessing.buff.name,
    tuBlessing.buff.name,
  ],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.coreFormation.name,
    clothingPoolMap.coreFormation.name,
    artefactPoolMap.coreFormation.name,
    talismanPoolMap.coreFormation.name,
    mountPoolMap.coreFormation.name,
    cauldronPoolMap.coreFormation.name,
  ],
  hasCorePedestal: true,
  name: 'Five Colour Key',
  description:
    'A forced fusion of lesser keys. Most of these exploratory key-creation attempts end in failure, or a Mystical Region that tears anyone who attempts to enter it into shreds. However, this particular example is stable, if filled with brutal threats.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  valueTier: 5,
};

export const fiveColourVKey: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'brutal',
  rewardRarities: ['resplendent', 'incandescent', 'transcendent'],
  factionCurses: [
    huoBlessing.buff.name,
    jinBlessing.buff.name,
    muBlessing.buff.name,
    shuiBlessing.buff.name,
    tuBlessing.buff.name,
  ],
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
  name: 'Five Colour Key (V)',
  description:
    'A forced fusion of lesser keys. Most of these exploratory key-creation attempts end in failure, or a Mystical Region that tears anyone who attempts to enter it into shreds. However, this particular example is stable, if filled with brutal threats.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  valueTier: 5,
};
