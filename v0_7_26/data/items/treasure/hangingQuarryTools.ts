import type { TreasureItem } from '../../../types/item';
import shoeIcon from '../../../assets/item/treasure/quarrySupportShoe.png';
import collarIcon from '../../../assets/item/treasure/quarryExtractionCollar.png';

export const quarrySupportShoe: TreasureItem = {
  kind: 'treasure',
  name: 'Quarry Support Shoe',
  description:
    'A broad iron saddle carries a fitted bone lining. Its curved bed spreads the weight of a crystal across the stone support beneath it.',
  icon: shoeIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};

export const quarryExtractionCollar: TreasureItem = {
  kind: 'treasure',
  name: 'Quarry Extraction Collar',
  description:
    'Two iron bands close around a bone-lined socket. A pair of lifting eyes projects from the bands, clear of the crystal held between them.',
  icon: collarIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};
