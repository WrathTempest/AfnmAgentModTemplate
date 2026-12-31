import { TreasureItem } from '../../../types/item';

import milkNephriteIcon from '../../../assets/item/treasure/milkNephrite.png';
import mortalJadeIcon from '../../../assets/item/treasure/mortalJade.png';
import cloudyDragonJadeIcon from '../../../assets/item/treasure/cloudyDragonJade.png';
import bandedDragonJadeIcon from '../../../assets/item/treasure/bandedDragonJade.png';

export const mortalJade: TreasureItem = {
  kind: 'treasure',
  name: 'Mortal Jade',
  description:
    'This particular kind of jade is often fashioned into jewellery, due to its complete lack of interaction with qi. Such properties make it useless for cultivator gear, but does help it withstand the often degrading effects the qi of the higher realms can cause.',
  icon: mortalJadeIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  valueTier: 2,
  isCollectible: true,
};

export const milkNephrite: TreasureItem = {
  kind: 'treasure',
  name: 'Milk Nephrite',
  description:
    'This rare gemstone is said to have bolstering properties for the virility of older men. No evidence of this working has ever been shown, but still this continues to stay in high demand.',
  icon: milkNephriteIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  valueTier: 3,
  isCollectible: true,
};

export const cloudyDragonJade: TreasureItem = {
  kind: 'treasure',
  name: 'Cloudy Dragon Jade',
  description:
    'The cloudy specimen from a Dragon Jade vein. Though without the power of a pure sample of the vein, this piece of jade is still dazzlingly beautiful, and as such always stays in high demand.',
  icon: cloudyDragonJadeIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const bandedDragonJade: TreasureItem = {
  kind: 'treasure',
  name: 'Banded Dragon Jade',
  description:
    'Dark bands run through this green jade, showing through its translucent edges when you hold it to the light. Its dense grain takes a smooth polish, making it valuable for carved ornaments and jewellery.',
  icon: bandedDragonJadeIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const mineTreasures = [mortalJade, milkNephrite, cloudyDragonJade, bandedDragonJade];
