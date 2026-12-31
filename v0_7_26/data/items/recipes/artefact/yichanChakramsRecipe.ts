import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  yichanChakrams,
  yichanChakramsPlus,
  yichanChakramsS,
} from '../../artefacts/yichanChakrams';
import { artefactBlankMap } from '../../material/artefactBlank';
import { shardOfTheCourt } from '../../material/fragmentOfTheCourt';
import { shardOfTheRuler } from '../../material/fragmentOfTheRuler';
import { spiritCoreMap } from '../../material/spiritCore';

export const yichanChakramsRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: yichanChakrams,
  perfectItem: yichanChakramsPlus,
  sublimeItem: yichanChakramsS,
  ingredients: [
    {
      item: shardOfTheRuler,
      quantity: 3,
    },
    {
      item: shardOfTheCourt,
      quantity: 5,
    },
    {
      item: spiritCoreMap.coreFormation,
      quantity: 1,
    },
    {
      item: artefactBlankMap.coreFormation,
      quantity: 1,
    },
  ],
  name: `${yichanChakrams.name} Recipe`,
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};
