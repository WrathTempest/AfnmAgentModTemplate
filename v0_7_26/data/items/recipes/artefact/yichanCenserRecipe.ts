import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { yichanCenser, yichanCenserPlus } from '../../artefacts/yichanCenser';
import { fragmentOfTheCourt } from '../../material/fragmentOfTheCourt';
import { fragmentOfTheRuler } from '../../material/fragmentOfTheRuler';
import { bloodIron } from '../../material/iron';

export const yichanCenserRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: yichanCenser,
  perfectItem: yichanCenserPlus,
  ingredients: [
    { item: artefactBlankMap.qiCondensation, quantity: 1 },
    { item: bloodIron, quantity: 10 },
    { item: fragmentOfTheCourt, quantity: 3 },
    { item: fragmentOfTheRuler, quantity: 1 },
  ],
  name: `${yichanCenser.name} Recipe`,
  description: `A recipe for a ${yichanCenser.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
