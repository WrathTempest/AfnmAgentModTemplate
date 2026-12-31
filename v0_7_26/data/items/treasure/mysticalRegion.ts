import { TreasureItem } from '../../../types/item';

import zhangaiSigilFragmentIcon from '../../../assets/item/treasure/zhangaiSealFragment.png';
import yichanSceptreIcon from '../../../assets/item/treasure/yichanSceptre.png';
import scryingMarblesIcon from '../../../assets/item/treasure/scryingMarbles.png';
import dervishWhetstoneIcon from '../../../assets/item/treasure/dervishWhetstone.png';
import twoCraneFanIcon from '../../../assets/item/treasure/twoCraneFan.png';
import linRubyIcon from '../../../assets/item/treasure/linRuby.png';

export const zhangaiSigilFragment: TreasureItem = {
  kind: 'treasure',
  name: 'Zhangai Sigil Fragment',
  description:
    "The Zhangai were the ascended Emperor Lu Bu Lin's court guard, standing as the first line of defence against anything that may have disrupted the royal proceedings. Such protections were never tested, however, as the emperor's own reputation deterred any would-be-invaders. Their seals remain collectors items nonetheless.",
  icon: zhangaiSigilFragmentIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const yichanSceptre: TreasureItem = {
  kind: 'treasure',
  name: 'Yichan Sceptre',
  description:
    'This sceptre used to be the signifier of the judges that presided over the Yichan court, ensuring the Emperors edicts were upheld. Achieving such an exalted position was a feat that many families strove for generations to complete. Now, however, such items are nothing more than decorative ornaments of a forgotten time.',
  icon: yichanSceptreIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  valueTier: 1.5,
};

export const scryingMarbles: TreasureItem = {
  kind: 'treasure',
  name: 'Scrying Marbles',
  description:
    'The feared inquisitors of the Yichan court were those tasked with rooting out traitors. To do such they used inscribed marbles, which would allow them to listen in and observe suspicious persons from a distance. These powers have long since faded, but still the craftmanship of such items are beautiful to behold.',
  icon: scryingMarblesIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  valueTier: 1.5,
};

export const dervishWhetstone: TreasureItem = {
  kind: 'treasure',
  name: 'Dervish Whetstone',
  description:
    'To become a Yichan Dervish one needed to overcome a grueling series of trials, designed to weed out, even kill, all but the very strongest applicant. Those who passed, however, were admitted into an elite group, and presented with a whetstone crafted by the emperor himself. Nowadays such an item has little power, meaning it is little more than a rare oddity.',
  icon: dervishWhetstoneIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  valueTier: 1.5,
};

export const twoCraneFan: TreasureItem = {
  kind: 'treasure',
  name: 'Two Crane Fan',
  description:
    "Emperor Lu Bu Lin was known to have many vices, with one of the greatest being his love of the Dance of Two Cranes. A complex piece composed by the choreographer Xu Shen, it involved dozens of women and three score instruments. This fan was part of such a performance's ensemble, yet its lustre has long faded beneath the corrosion of time.",
  icon: twoCraneFanIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  valueTier: 1.5,
};

export const linRuby: TreasureItem = {
  kind: 'treasure',
  name: 'Lin Ruby',
  description:
    "Emperor Lu Bu Lin's reign at the peak of the ninth realm was unprecedented, in the eons before or since. As such, he was the centre of the ancient world, with everything from the smallest pieces of jewellery to the largest frescoes inscribed with his noble features. This glorious piece is one such item.",
  icon: linRubyIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
  valueTier: 2,
};

export const unblemishedZhangaiSigilFragment: TreasureItem = {
  kind: 'treasure',
  name: 'Unblemished Zhangai Sigil Fragment',
  description:
    'The Zhangai were known for their fanatical dedication to the Emperor, more so than even those of the Crimson Court. Strangely, however, it was recorded that this fanaticism was only formed after passing through the secretive initiation ceremony. What such a ceremony entailed is however lost to the annals of history, as all remnants of the Zhangai vanished alongside their leaders ascension.',
  icon: zhangaiSigilFragmentIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
};

export const unblemishedYichanSceptre: TreasureItem = {
  kind: 'treasure',
  name: 'Unblemished Yichan Sceptre',
  description:
    'Once the signature of a member of the Sapphire Court, these sceptres are now mere collectors items. In their heyday, however, the acquisition of the powerfully-enchanted item was a matter of much ceremony, with the Emperor himself bestowing the sceptre upon the recipient.',
  icon: yichanSceptreIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  valueTier: 1.5,
};

export const unblemishedScryingMarbles: TreasureItem = {
  kind: 'treasure',
  name: 'Unblemished Scrying Marbles',
  description:
    'One of the strange and powerful artefacts that came out of the depths of the Emerald Archive, these marbles were said to have played a crucial role in the downfall of the demonic-aligned aggressors during the Warring Sects period.',
  icon: scryingMarblesIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  valueTier: 1.5,
};

export const unblemishedDervishWhetstone: TreasureItem = {
  kind: 'treasure',
  name: 'Unblemished Dervish Whetstone',
  description:
    'The Crimson Court was the military arm of the Yichan, and the Dervishes within were the elite of the elite. A weapon that the Emperor used to bring down his enemies as the man himself stayed within his observatory, gazing up at the stars that he had left behind.',
  icon: dervishWhetstoneIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  valueTier: 1.5,
};

export const unblemishedTwoCraneFan: TreasureItem = {
  kind: 'treasure',
  name: 'Unblemished Two Crane Fan',
  description:
    'Many sought the attention and favour of the Emperor, hoping to glean some clue into his ascension through the realms so they could replicate it themselves. Lu Bu Lin held off most of these advances, unless the petitioner was young, beautiful, or could dance.',
  icon: twoCraneFanIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  valueTier: 1.5,
};

export const unblemishedLinRuby: TreasureItem = {
  kind: 'treasure',
  name: 'Unblemished Lin Ruby',
  description:
    'Enchanting, popularised by the Emerald Archive during the reign of Lu Bu Lin, was commonly performed on small gemstones such as this. When the formation within was discharged the item would disintegrate, making an intact piece such as this a rare and valuable find.',
  icon: linRubyIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
  valueTier: 2,
};

export const shimmeringZhangaiSigilFragment: TreasureItem = {
  kind: 'treasure',
  name: 'Shimmering Zhangai Sigil Fragment',
  description:
    'The Zhangai were known for their fanatical dedication to the Emperor, more so than even those of the Crimson Court. Strangely, however, it was recorded that this fanaticism was only formed after passing through the secretive initiation ceremony. What such a ceremony entailed is however lost to the annals of history, as all remnants of the Zhangai vanished alongside their leaders ascension.',
  icon: zhangaiSigilFragmentIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
};

export const shimmeringYichanSceptre: TreasureItem = {
  kind: 'treasure',
  name: 'Shimmering Yichan Sceptre',
  description:
    'Once the signature of a member of the Sapphire Court, these sceptres are now mere collectors items. In their heyday, however, the acquisition of the powerfully-enchanted item was a matter of much ceremony, with the Emperor himself bestowing the sceptre upon the recipient.',
  icon: yichanSceptreIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  valueTier: 1.5,
};

export const shimmeringScryingMarbles: TreasureItem = {
  kind: 'treasure',
  name: 'Shimmering Scrying Marbles',
  description:
    'One of the strange and powerful artefacts that came out of the depths of the Emerald Archive, these marbles were said to have played a crucial role in the downfall of the demonic-aligned aggressors during the Warring Sects period.',
  icon: scryingMarblesIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  valueTier: 1.5,
};

export const shimmeringDervishWhetstone: TreasureItem = {
  kind: 'treasure',
  name: 'Shimmering Dervish Whetstone',
  description:
    'The Crimson Court was the military arm of the Yichan, and the Dervishes within were the elite of the elite. A weapon that the Emperor used to bring down his enemies as the man himself stayed within his observatory, gazing up at the stars that he had left behind.',
  icon: dervishWhetstoneIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  valueTier: 1.5,
};

export const shimmeringTwoCraneFan: TreasureItem = {
  kind: 'treasure',
  name: 'Shimmering Two Crane Fan',
  description:
    'Many sought the attention and favour of the Emperor, hoping to glean some clue into his ascension through the realms so they could replicate it themselves. Lu Bu Lin held off most of these advances, unless the petitioner was young, beautiful, or could dance.',
  icon: twoCraneFanIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  valueTier: 1.5,
};

export const shimmeringLinRuby: TreasureItem = {
  kind: 'treasure',
  name: 'Shimmering Lin Ruby',
  description:
    'Enchanting, popularised by the Emerald Archive during the reign of Lu Bu Lin, was commonly performed on small gemstones such as this. When the formation within was discharged the item would disintegrate, making an intact piece such as this a rare and valuable find.',
  icon: linRubyIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  valueTier: 2,
};

export const crystallineZhangaiSigilFragment: TreasureItem = {
  kind: 'treasure',
  name: 'Crystalline Zhangai Sigil Fragment',
  description:
    'The Zhangai were known for their fanatical dedication to the Emperor, more so than even those of the Crimson Court. Strangely, however, it was recorded that this fanaticism was only formed after passing through the secretive initiation ceremony. What such a ceremony entailed is however lost to the annals of history, as all remnants of the Zhangai vanished alongside their leaders ascension.',
  icon: zhangaiSigilFragmentIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
};

export const crystallineYichanSceptre: TreasureItem = {
  kind: 'treasure',
  name: 'Crystalline Yichan Sceptre',
  description:
    'Once the signature of a member of the Sapphire Court, these sceptres are now mere collectors items. In their heyday, however, the acquisition of the powerfully-enchanted item was a matter of much ceremony, with the Emperor himself bestowing the sceptre upon the recipient.',
  icon: yichanSceptreIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  valueTier: 1.5,
};

export const crystallineScryingMarbles: TreasureItem = {
  kind: 'treasure',
  name: 'Crystalline Scrying Marbles',
  description:
    'One of the strange and powerful artefacts that came out of the depths of the Emerald Archive, these marbles were said to have played a crucial role in the downfall of the demonic-aligned aggressors during the Warring Sects period.',
  icon: scryingMarblesIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  valueTier: 1.5,
};

export const crystallineDervishWhetstone: TreasureItem = {
  kind: 'treasure',
  name: 'Crystalline Dervish Whetstone',
  description:
    'The Crimson Court was the military arm of the Yichan, and the Dervishes within were the elite of the elite. A weapon that the Emperor used to bring down his enemies as the man himself stayed within his observatory, gazing up at the stars that he had left behind.',
  icon: dervishWhetstoneIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  valueTier: 1.5,
};

export const crystallineTwoCraneFan: TreasureItem = {
  kind: 'treasure',
  name: 'Crystalline Two Crane Fan',
  description:
    'Many sought the attention and favour of the Emperor, hoping to glean some clue into his ascension through the realms so they could replicate it themselves. Lu Bu Lin held off most of these advances, unless the petitioner was young, beautiful, or could dance.',
  icon: twoCraneFanIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  valueTier: 1.5,
};

export const crystallineLinRuby: TreasureItem = {
  kind: 'treasure',
  name: 'Crystalline Lin Ruby',
  description:
    'Enchanting, popularised by the Emerald Archive during the reign of Lu Bu Lin, was commonly performed on small gemstones such as this. When the formation within was discharged the item would disintegrate, making an intact piece such as this a rare and valuable find.',
  icon: linRubyIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  valueTier: 2,
};

export const mysticalRegionTreasures = [
  zhangaiSigilFragment,
  yichanSceptre,
  scryingMarbles,
  dervishWhetstone,
  twoCraneFan,
  linRuby,
  unblemishedZhangaiSigilFragment,
  unblemishedYichanSceptre,
  unblemishedScryingMarbles,
  unblemishedDervishWhetstone,
  unblemishedTwoCraneFan,
  unblemishedLinRuby,
  shimmeringZhangaiSigilFragment,
  shimmeringYichanSceptre,
  shimmeringScryingMarbles,
  shimmeringDervishWhetstone,
  shimmeringTwoCraneFan,
  shimmeringLinRuby,
  crystallineZhangaiSigilFragment,
  crystallineYichanSceptre,
  crystallineScryingMarbles,
  crystallineDervishWhetstone,
  crystallineTwoCraneFan,
  crystallineLinRuby,
];
