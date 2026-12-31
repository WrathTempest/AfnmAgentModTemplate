import { MysticalKeyItem } from '../../../types';
import { edictBlessing } from '../blessings/edict';
import { mandateBlessing } from '../blessings/mandate';
import { artefactPoolMap } from './rewardPools/artefactPool';
import { cauldronPoolMap } from './rewardPools/cauldronPool';
import { clothingPoolMap } from './rewardPools/clothingPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { mountPoolMap } from './rewardPools/mountPool';
import { talismanPoolMap } from './rewardPools/talismanPool';
import mandateIcon from '../../../assets/item/mysticalKey/mandateKey.png';

export const mandateKey: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'brutal',
  rewardRarities: ['resplendent', 'incandescent', 'transcendent'],
  factionCurses: [mandateBlessing.buff.name, edictBlessing.buff.name],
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
  name: 'Mandate Key',
  description:
    'All who delve the depths of a mystical region find both themselves and their opponents infused with a strange power. A power eerily reminiscent of the twisted energies brought from the heavens by falling stars. Whether there is a true link between the two has never been conclusively proven, but no matter the truth the regions remain a patient teacher of techniques to withstand such deadly forces.',
  icon: mandateIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  valueTier: 5,
};
