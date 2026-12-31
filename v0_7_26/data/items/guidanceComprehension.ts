import type { ConsumablePillItem, MiscItem } from '../../types/item';
import guidingFragmentIcon from '../../assets/item/misc/guidingLightComprehensionFragment.png';
import legacyFragmentIcon from '../../assets/item/misc/legacyOfWisdomComprehensionFragment.png';
import guidingOrbIcon from '../../assets/item/pill/guidingLightComprehensionOrb.png';
import legacyOrbIcon from '../../assets/item/pill/legacyOfWisdomComprehensionOrb.png';

export const guidingLightOrb: ConsumablePillItem = {
  kind: 'pill',
  pillKind: 'consumable',
  name: 'Guiding Light Comprehension Orb',
  description:
    'Fine gold channels run beneath the translucent surface of this medicinal orb. As you turn it between your fingers, light gathers where the channels meet.',
  icon: guidingOrbIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'any',
  max: 3,
  physicalStatChoiceAmount: 1,
  physicalStats: {},
  socialStats: {},
};

export const legacyOfWisdomOrb: ConsumablePillItem = {
  kind: 'pill',
  pillKind: 'consumable',
  name: 'Legacy of Wisdom Comprehension Orb',
  description:
    'Layers of fine silver channels enclose the golden centre of this medicinal orb. Its smooth surface warms your fingertips through the paper wrapping.',
  icon: legacyOrbIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'any',
  max: 3,
  physicalStatChoiceAmount: 1,
  physicalStats: {},
  socialStats: {},
};

export const guidingLightFragment: MiscItem = {
  kind: 'misc',
  name: 'Guiding Light Comprehension Fragment',
  description:
    'A curved chip of translucent medicine bears a thin gold channel. The channel glows when you run a thread of qi along it.',
  icon: guidingFragmentIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'any',
  valueTier: 0,
  combine: { amount: 10, result: { name: guidingLightOrb.name } },
};

export const legacyOfWisdomFragment: MiscItem = {
  kind: 'misc',
  name: 'Legacy of Wisdom Comprehension Fragment',
  description:
    'Silver channels cross the golden underside of this medicinal fragment. You can feel each shallow groove along its curved edge.',
  icon: legacyFragmentIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'any',
  valueTier: 0,
  combine: { amount: 10, result: { name: legacyOfWisdomOrb.name } },
};
