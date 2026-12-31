import type { TreasureItem } from '../../../types/item';
import liftBrakeShoeIcon from '../../../assets/item/treasure/liftBrakeShoe.png';
import liftSuspensionCollarIcon from '../../../assets/item/treasure/liftSuspensionCollar.png';
import liftWardDistributorIcon from '../../../assets/item/treasure/liftWardDistributor.png';

export const liftBrakeShoe: TreasureItem = {
  kind: 'treasure',
  name: 'Lift Brake Shoe',
  icon: liftBrakeShoeIcon,
  description:
    'A curved iron block has a rough inner face and two square mounting holes. Its thick back fits beneath the brake lever.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
};

export const liftSuspensionCollar: TreasureItem = {
  kind: 'treasure',
  name: 'Lift Suspension Collar',
  icon: liftSuspensionCollarIcon,
  description:
    'Two fitted iron halves close around a deep central groove. A tapered pin locks the collar around the suspension chain.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
};

export const liftWardDistributor: TreasureItem = {
  kind: 'treasure',
  name: 'Lift Ward Distributor',
  icon: liftWardDistributorIcon,
  description:
    'Four narrow channels run from a jade centre to the corners of a square iron plate. Small glyphs are cut into the channel junctions.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
};

export const brokenDescentParts = [liftBrakeShoe, liftSuspensionCollar, liftWardDistributor];
