import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  exaltedMountainCleaver,
  exaltedMountainCleaverPlus,
} from '../../mount/exaltedMountainCleaver';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { resonatingSilver } from '../../material/resonatingSilver';
import { livingMeteor } from '../../material/livingMeteor';

export const exaltedMountainCleaverRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: exaltedMountainCleaver,
  perfectItem: exaltedMountainCleaverPlus,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: artefactBlankMap['meridianOpening'],
      quantity: 1,
    },
    {
      item: spiritCoreMap['meridianOpening'],
      quantity: 3,
    },
    {
      item: resonatingSilver,
      quantity: 2,
    },
    {
      item: livingMeteor,
      quantity: 2,
    },
  ],
  name: `${exaltedMountainCleaver.name} Recipe`,
  description: `A recipe for a ${exaltedMountainCleaver.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};
