import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { yichanVoulge, yichanVoulgePlus, yichanVoulgeS } from '../../artefacts/yichanVoulge';
import { artefactBlankMap } from '../../material/artefactBlank';
import { vestigeOfTheCourt } from '../../material/fragmentOfTheCourt';
import { vestigeOfTheRuler } from '../../material/fragmentOfTheRuler';
import { spiritCoreMap } from '../../material/spiritCore';

export const yichanVoulgeRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: yichanVoulge,
  perfectItem: yichanVoulgePlus,
  sublimeItem: yichanVoulgeS,
  ingredients: [
    {
      item: vestigeOfTheRuler,
      quantity: 2,
    },
    {
      item: vestigeOfTheCourt,
      quantity: 5,
    },
    {
      item: spiritCoreMap.pillarCreation,
      quantity: 1,
    },
    {
      item: artefactBlankMap.pillarCreation,
      quantity: 1,
    },
  ],
  name: `${yichanVoulge.name} Recipe`,
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};
