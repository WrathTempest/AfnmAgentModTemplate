import { MysticalKeyItem } from '../../../types/item';
import { huoBlessing } from '../blessings/huo';
import { jinBlessing } from '../blessings/jin';

import huoIcon from '../../../assets/item/mysticalKey/huoKey.png';
import jinIcon from '../../../assets/item/mysticalKey/jinKey.png';
import muIcon from '../../../assets/item/mysticalKey/muKey.png';
import shuiIcon from '../../../assets/item/mysticalKey/shuiKey.png';
import tuIcon from '../../../assets/item/mysticalKey/tuKey.png';
import riZhuIcon from '../../../assets/item/mysticalKey/riZhuKey.png';
import chaoxiIcon from '../../../assets/item/mysticalKey/chaoxiKey.png';
import gangtieIcon from '../../../assets/item/mysticalKey/gangtieKey.png';
import destructionIcon from '../../../assets/item/mysticalKey/destructionCycleKey.png';
import protectionIcon from '../../../assets/item/mysticalKey/protectionCycleKey.png';
import directiveIcon from '../../../assets/item/mysticalKey/directiveKey.png';
import edictIcon from '../../../assets/item/mysticalKey/edictKey.png';

import { muBlessing } from '../blessings/mu';
import { shuiBlessing } from '../blessings/shui';
import { tuBlessing } from '../blessings/tu';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { cauldronPoolMap } from './rewardPools/cauldronPool';
import { artefactPoolMap } from './rewardPools/artefactPool';
import { clothingPoolMap } from './rewardPools/clothingPool';
import { mountPoolMap } from './rewardPools/mountPool';
import { talismanPoolMap } from './rewardPools/talismanPool';
import { chaoxiBlessing } from '../blessings/chaoxi';
import { gangtieBlessing } from '../blessings/gangtie';
import { riZhuBlessing } from '../blessings/riZhu';
import {
  corruptKeyPoolIIIName,
  corruptKeyPoolIVName,
  corruptKeyPoolVIName,
  corruptKeyPoolVName,
} from './rewardPools/corruptKeyPoolName';
import { destructionCycleBlessing } from '../blessings/destructionCycle';
import { protectionCycleBlessing } from '../blessings/protectionCycle';
import { mergedKeyPoolV } from './rewardPools/mergedKeyPool';
import { decreeKeyPool } from './rewardPools/decreePool';
import { directiveBlessing } from '../blessings/directive';
import { edictBlessing } from '../blessings/edict';

export const huoKeyIIICorrupt: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'cursed',
  rewardRarities: ['empowered', 'resplendent', 'incandescent'],
  factionCurses: [huoBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    cauldronPoolMap.qiCondensation.name,
    corruptKeyPoolIIIName,
  ],
  hasCorePedestal: true,
  name: 'Corrupt Huo Key (III)',
  description:
    'A corrupted key that formed within the depths of a Mystical Region, bathed in that roiling qi until it corrupted into something far more dangerous. The Regions opened by this key are deadly challenges, but also filled with some of the most powerful treasures.',
  icon: huoIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const jinKeyIIICorrupt: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'cursed',
  rewardRarities: ['empowered', 'resplendent', 'incandescent'],
  factionCurses: [jinBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    artefactPoolMap.qiCondensation.name,
    corruptKeyPoolIIIName,
  ],
  hasCorePedestal: true,
  name: 'Corrupt Jin Key (III)',
  description:
    'A corrupted key that formed within the depths of a Mystical Region, bathed in that roiling qi until it corrupted into something far more dangerous. The Regions opened by this key are deadly challenges, but also filled with some of the most powerful treasures.',
  icon: jinIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const muKeyIIICorrupt: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'cursed',
  rewardRarities: ['empowered', 'resplendent', 'incandescent'],
  factionCurses: [muBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    clothingPoolMap.qiCondensation.name,
    corruptKeyPoolIIIName,
  ],
  hasCorePedestal: true,
  name: 'Corrupt Mu Key (III)',
  description:
    'A corrupted key that formed within the depths of a Mystical Region, bathed in that roiling qi until it corrupted into something far more dangerous. The Regions opened by this key are deadly challenges, but also filled with some of the most powerful treasures.',
  icon: muIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const shuiKeyIIICorrupt: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'cursed',
  rewardRarities: ['empowered', 'resplendent', 'incandescent'],
  factionCurses: [shuiBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    mountPoolMap.qiCondensation.name,
    corruptKeyPoolIIIName,
  ],
  hasCorePedestal: true,
  name: 'Corrupt Shui Key (III)',
  description:
    'A corrupted key that formed within the depths of a Mystical Region, bathed in that roiling qi until it corrupted into something far more dangerous. The Regions opened by this key are deadly challenges, but also filled with some of the most powerful treasures.',
  icon: shuiIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const tuKeyIIICorrupt: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'cursed',
  rewardRarities: ['empowered', 'resplendent', 'incandescent'],
  factionCurses: [tuBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    talismanPoolMap.qiCondensation.name,
    corruptKeyPoolIIIName,
  ],
  hasCorePedestal: true,
  name: 'Corrupt Tu Key (III)',
  description:
    'A corrupted key that formed within the depths of a Mystical Region, bathed in that roiling qi until it corrupted into something far more dangerous. The Regions opened by this key are deadly challenges, but also filled with some of the most powerful treasures.',
  icon: tuIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const chaoxiKeyIVCorrupt: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'cursed',
  rewardRarities: ['empowered', 'resplendent', 'incandescent'],
  factionCurses: [chaoxiBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.coreFormation.name,
    mountPoolMap.coreFormation.name,
    talismanPoolMap.coreFormation.name,
    corruptKeyPoolIVName,
  ],
  hasCorePedestal: true,
  name: 'Corrupt Chaoxi Key (IV)',
  description:
    "A key usable within the Tomb of Lu Bu Lin to open the way to a Mystical Region. The enchantments extracted from within one of these regions are strange indeed. Small crystalline qi-formations, they discharge their energy in an instant when touched to a relevant object. A few other researchers and natural locations have managed to replicate this effect, but Lu Bu Lin's tomb remains their foremost source.",
  icon: chaoxiIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const gangtieKeyIVCorrupt: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'cursed',
  rewardRarities: ['empowered', 'resplendent', 'incandescent'],
  factionCurses: [gangtieBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.coreFormation.name,
    artefactPoolMap.coreFormation.name,
    clothingPoolMap.coreFormation.name,
    corruptKeyPoolIVName,
  ],
  hasCorePedestal: true,
  name: 'Corrupt Gangtie Key (IV)',
  description:
    'A key usable within the Tomb of Lu Bu Lin to open the way to a Mystical Region. Attempts at communicating with the Yichan echoes within the tomb have as-of-yet proven fruitless. Yet, these beings seem to not be mere faceless entities. Wide variation has been observed in their appearance, and many resemble prominent members of the court that vanished alongside the Emperor.',
  icon: gangtieIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const riZhuKeyIVCorrupt: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'cursed',
  rewardRarities: ['empowered', 'resplendent', 'incandescent'],
  factionCurses: [riZhuBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.coreFormation.name,
    artefactPoolMap.coreFormation.name,
    cauldronPoolMap.coreFormation.name,
    corruptKeyPoolIVName,
  ],
  hasCorePedestal: true,
  name: 'Corrupt Ri Zhu Key (IV)',
  description:
    "One of the earliest key recipes discovered after the opening of the tomb by the Heavenly Lin. Whispers say that their own research into the tomb's secrets was proving singularly unfruitful, and as such they made the hard decision to bring the world into their hunt. A choice that seems to have paid off manyfold, and the keys available to use have only grown in number and power.",
  icon: riZhuIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const destructionCycleKeyVCorrupt: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'cursed',
  rewardRarities: ['empowered', 'resplendent', 'incandescent'],
  factionCurses: [destructionCycleBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.pillarCreation.name,
    artefactPoolMap.pillarCreation.name,
    talismanPoolMap.pillarCreation.name,
    corruptKeyPoolVName,
    mergedKeyPoolV.name,
  ],
  hasCorePedestal: true,
  name: 'Corrupt Destruction Key (V)',
  description:
    'It takes a mere single exploration of a Fallen Star to see the parallels between their powers and the blessings that fill the Mystical Regions. Some scholars have speculated that the purpose of the Lin inheritance is to allow a cultivator to train under those conditions, to combat the beasts that come from above. Yet more have thought on the source of such powers. What truly lies at the heart of the tomb, to be able to replicate such awful energies?',
  icon: destructionIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const protectionCycleKeyVCorrupt: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'cursed',
  rewardRarities: ['empowered', 'resplendent', 'incandescent'],
  factionCurses: [protectionCycleBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    mountPoolMap.pillarCreation.name,
    clothingPoolMap.pillarCreation.name,
    cauldronPoolMap.pillarCreation.name,
    corruptKeyPoolVName,
    mergedKeyPoolV.name,
  ],
  hasCorePedestal: true,
  name: 'Corrupt Protection Key (V)',
  description:
    'The deepest point of any Mystical Region is guarded by a terrifying echo of the celestial emperor himself. Unlike the man that once ruled the heavens, they are seemingly mindless beasts, screaming and raging against any who venture within. Yet, the further one progresses through the realms, the less mad these reflections seem. It is said that if anyone managed to reach the ninth realm, maybe these echoes would have lucidity enough to speak.',
  icon: protectionIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const edictKeyCorrupt: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'cursed',
  rewardRarities: ['empowered', 'resplendent', 'incandescent'],
  hasCorePedestal: true,
  difficulty: 'Late',
  factionCurses: [edictBlessing.buff.name],
  rewardPools: [
    condensationArtPoolMap.lifeFlourishing.name,
    artefactPoolMap.lifeFlourishing.name,
    talismanPoolMap.lifeFlourishing.name,
    corruptKeyPoolVIName,
    decreeKeyPool.name,
  ],
  name: 'Corrupt Edict Key',
  description:
    'The location of the tomb is no mere coincidence. Long ago, in the time of Yichan court, it is said something was uncovered there. A crypt that was dug too deeply and broke into something that should have been left alone. A discovery that instantly drew the eye of the emperor. The mausoleum valley was sealed for decades after that event, transformed into a hive of activity where only the most trusted of the Yichan court were allowed to enter. When it was finally complete, the great tomb of Lu Bu Lin stood proudly carved into the valley wall, whatever was uncovered buried deep within.',
  icon: edictIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const directiveKeyCorrupt: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'cursed',
  rewardRarities: ['empowered', 'resplendent', 'incandescent'],
  hasCorePedestal: true,
  difficulty: 'Late',
  factionCurses: [directiveBlessing.buff.name],
  rewardPools: [
    mountPoolMap.lifeFlourishing.name,
    clothingPoolMap.lifeFlourishing.name,
    cauldronPoolMap.lifeFlourishing.name,
    corruptKeyPoolVIName,
    decreeKeyPool.name,
  ],
  name: 'Corrupt Directive Key',
  description:
    "As one delves deeper into the Mystical Regions the pushback of it's inhabitants continues to climb. Mindless, continuous, and frenzied creatures stop at nothing to expel intruders the instant they are detected. Clearly they differ from the typical spirit beast of the continent, but what drives them? Is there someone maintaining their orders, <b><i>do</i></b> they have orders? And how do they continue to populate the space even after decades?",
  icon: directiveIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const corruptKeys = [
  huoKeyIIICorrupt,
  jinKeyIIICorrupt,
  muKeyIIICorrupt,
  shuiKeyIIICorrupt,
  tuKeyIIICorrupt,
  chaoxiKeyIVCorrupt,
  gangtieKeyIVCorrupt,
  riZhuKeyIVCorrupt,
  destructionCycleKeyVCorrupt,
  protectionCycleKeyVCorrupt,
  edictKeyCorrupt,
  directiveKeyCorrupt,
];
