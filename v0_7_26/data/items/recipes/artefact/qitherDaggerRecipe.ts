import { RecipeItem } from '../../../../types';
import { qitherDagger, qitherDaggerPlus, qitherDaggerS } from '../../artefacts/qitherDagger';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { twistedRemnant } from '../../tokens/twistedRemnant';
import { orichalcumIngot } from '../../material/orichalcumIngot';
import { spiritCoreMap } from '../../material/spiritCore';
import { crushingEssenceCrystal } from '../../material/pressureEssenceCrystal';

export const qitherDaggerRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...qitherDagger, stacks: 1 },
  perfectItem: { ...qitherDaggerPlus, stacks: 1 },
  sublimeItem: { ...qitherDaggerS, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    {
      item: artefactBlankMap.pillarCreation,
      quantity: 1,
    },
    {
      item: twistedRemnant,
      quantity: 5,
    },
    {
      item: orichalcumIngot,
      quantity: 2,
    },
    {
      item: crushingEssenceCrystal,
      quantity: 1,
    },
    {
      item: spiritCoreMap.pillarCreation,
      quantity: 1,
    },
  ],
  name: `${qitherDagger.name} Recipe`,
  description: `A recipe for a ${qitherDagger.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
