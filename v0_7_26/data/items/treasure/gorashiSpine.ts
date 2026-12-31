import { TreasureItem } from '../../../types/item';
import icon from '../../../assets/item/treasure/gorashiSpine.png';

export const gorashiSpine: TreasureItem = {
  kind: 'treasure',
  name: 'Gorashi Spine',
  description:
    'The spine of a Gorashi. Commonly used in carved-bone ornamentation as a cheaper replacement for the far rarer Elphile tusk.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};
