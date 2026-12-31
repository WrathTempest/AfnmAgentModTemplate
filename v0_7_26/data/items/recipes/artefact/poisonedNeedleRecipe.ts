import { RecipeItem } from '../../../../types';
import { poisonedNeedle, poisonedNeedlePlus } from '../../artefacts/poisonedNeedle';
import { artefactBlankMap } from '../../material/artefactBlank';
import { crystallizedQi } from '../../material/crystallizedQi';
import { gallbladder } from '../../material/gallbladder';
import { resonatingSilver } from '../../material/resonatingSilver';
import { spiritCoreMap } from '../../material/spiritCore';
import recipeIcon from '../../../../assets/item/recipe/artefactRecipe.png';

export const poisonedNeedleRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: poisonedNeedle,
  perfectItem: poisonedNeedlePlus,
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    {
      item: spiritCoreMap.meridianOpening,
      quantity: 1,
    },
    {
      item: resonatingSilver,
      quantity: 5,
    },
    {
      item: crystallizedQi,
      quantity: 2,
    },
    {
      item: gallbladder,
      quantity: 1,
    },
    {
      item: artefactBlankMap.meridianOpening,
      quantity: 1,
    },
  ],
  name: `${poisonedNeedle.name} Recipe`,
  description: `The recipe for a ${poisonedNeedle.name}.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};
