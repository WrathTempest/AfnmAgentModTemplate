import { MysticalKeyItem } from '../../../types';
import { decreeBlessing } from '../blessings/decree';
import { directiveBlessing } from '../blessings/directive';
import { edictBlessing } from '../blessings/edict';
import { mandateBlessing } from '../blessings/mandate';
import { artefactPoolMap } from './rewardPools/artefactPool';
import { cauldronPoolMap } from './rewardPools/cauldronPool';
import { clothingPoolMap } from './rewardPools/clothingPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { mountPoolMap } from './rewardPools/mountPool';
import { talismanPoolMap } from './rewardPools/talismanPool';
import decreeIcon from '../../../assets/item/mysticalKey/decreeKey.png';

export const decreeKey: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'brutal',
  rewardRarities: ['incandescent', 'transcendent'],
  factionCurses: [
    decreeBlessing.buff.name,
    mandateBlessing.buff.name,
    edictBlessing.buff.name,
    directiveBlessing.buff.name,
  ],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.lifeFlourishing.name,
    clothingPoolMap.lifeFlourishing.name,
    artefactPoolMap.lifeFlourishing.name,
    talismanPoolMap.lifeFlourishing.name,
    mountPoolMap.lifeFlourishing.name,
    cauldronPoolMap.lifeFlourishing.name,
  ],
  hasCorePedestal: true,
  name: 'Decree Key',
  description:
    "In the latter century of the emperor it is said his focus was fully on his great mausoleum. Spending years on end in its depths with only his closest servants allowed to accompany him, it is no surprise that on his ascension the region turned out to be a true mystery. Only cryptic writings and recipes left to his children gave even the smallest clue as to the purpose of the labyrinthine tomb, and they've been striving to uncoverthe rest of its secrets for a millenia since.",
  icon: decreeIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  valueTier: 5,
};
