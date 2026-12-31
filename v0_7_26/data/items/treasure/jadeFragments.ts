import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/jadeFragments.png';

export const jadeFragmentsV: TreasureItem = {
  kind: 'treasure',
  name: 'Jade Fragments (V)',
  description:
    'Small fragments of jade cut from within a stone. Of little worth but to be ground down and used as pigment.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  valueTier: 0.5,
};

export const jadeFragmentsVI: TreasureItem = {
  kind: 'treasure',
  name: 'Jade Fragments (VI)',
  description:
    'Small fragments of jade cut from within a stone. Of little worth but to be ground down and used as pigment.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  valueTier: 0.5,
};
