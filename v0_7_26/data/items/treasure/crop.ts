import { TreasureItem } from '../../../types/item';

import pearlRoseIcon from '../../../assets/item/treasure/pearlRose.png';
import lacquerRootIcon from '../../../assets/item/treasure/lacquerRoot.png';
import infusedDirtIcon from '../../../assets/item/treasure/infusedDirt.png';
import brilliantLotusIcon from '../../../assets/item/treasure/brilliantLotus.png';

export const pearlRose: TreasureItem = {
  kind: 'treasure',
  name: 'Pearl Rose',
  description:
    'A golden rose that gleams with an inner radiance. Though the petals are beautiful by themselves, it is the perfect pearl that grows in its centre that collectors desire the most.',
  icon: pearlRoseIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  valueTier: 2,
  isCollectible: true,
};

export const lacquerRoot: TreasureItem = {
  kind: 'treasure',
  name: 'Lacquer Root',
  description:
    'A small root that can be crushed and purified to produce a shimmering lacquer. Vast quantities of this are used in the production of ornamental houseware, so the root is always in demand.',
  icon: lacquerRootIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  valueTier: 2,
  isCollectible: true,
};

export const infusedDirt: TreasureItem = {
  kind: 'treasure',
  name: 'Infused Dirt',
  description:
    'Dirt infused with qi, a by-product of the soil-enhancement process utilized by many Qi Condensation cultivators. Though it has little use for growing alchemical herbs, it acts as a fantastic fertilizer for a variety of household plants.',
  icon: infusedDirtIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  valueTier: 0.3,
};

export const brilliantLotus: TreasureItem = {
  kind: 'treasure',
  name: 'Brilliant Lotus',
  description:
    'It is unknown where the gold this flower coats its petals with comes from. Despite such unknowns, there exists a thriving industry of harvesting, processing, and transferring this qi-enhanced substance into a myriad of ornate uses.',
  icon: brilliantLotusIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  valueTier: 2,
};
