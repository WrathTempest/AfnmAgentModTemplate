import { TreasureItem } from '../../../types';
import icon from '../../../assets/item/treasure/pickaxeHead.png';

export const pickaxeHead: TreasureItem = {
  kind: 'treasure',
  name: 'Star Collector Pickaxe Head',
  description: `A sturdy and powerful pickaxe head to be made into tools that can withstand the twisted qither of fallen stars for a time.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'any',
};

export const pickaxeHeadPlus: TreasureItem = {
  kind: 'treasure',
  name: 'Star Collector Pickaxe Head+',
  description:
    'A sturdy and powerful pickaxe head to be made into tools that can withstand the twisted qither of fallen stars for a time.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'any',
};

export const pickaxeHeadS: TreasureItem = {
  kind: 'treasure',
  name: 'Star Collector Pickaxe Head S',
  description:
    'A sturdy and powerful pickaxe head to be made into tools that can withstand the twisted qither of fallen stars for a time.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'any',
};

export const pickaxeHeads = [pickaxeHead, pickaxeHeadPlus, pickaxeHeadS];
