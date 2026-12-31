import { TreasureItem } from '../../../types';
import icon from '../../../assets/item/treasure/formationReplacementPart.png';

export const formationReplacementPart: TreasureItem = {
  kind: 'treasure',
  name: 'Formation Replacement Part',
  description: `A runic inscribed piece of standardized transportation formations. Used to systematically and efficiently repair formations under high load.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'any',
};

export const formationReplacementPartPlus: TreasureItem = {
  kind: 'treasure',
  name: 'Formation Replacement Part+',
  description: `A runic inscribed piece of standardized transportation formations. Used to systematically and efficiently repair formations under high load.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'any',
};

export const formationReplacementPartS: TreasureItem = {
  kind: 'treasure',
  name: 'Formation Replacement Part S',
  description: `A runic inscribed piece of standardized transportation formations. Used to systematically and efficiently repair formations under high load.`,
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'any',
};

export const formationReplacementParts = [
  formationReplacementPart,
  formationReplacementPartPlus,
  formationReplacementPartS,
];
