import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { thirdFangSpear, thirdFangSpearPlus } from '../../artefacts/thirdFangSpear';
import { artefactBlankMap } from '../../material/artefactBlank';
import { dragoneyeGold } from '../../material/gold';
import { realmbreakerCoreMap } from '../../material/realmbreakerCore';

export const thirdFangSpearRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: thirdFangSpear,
  perfectItem: thirdFangSpearPlus,
  ingredients: [
    {
      item: dragoneyeGold,
      quantity: 3,
    },
    {
      item: realmbreakerCoreMap.qiCondensation,
      quantity: 1,
    },
    {
      item: artefactBlankMap.qiCondensation,
      quantity: 1,
    },
  ],
  name: `${thirdFangSpear.name} Recipe`,
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
