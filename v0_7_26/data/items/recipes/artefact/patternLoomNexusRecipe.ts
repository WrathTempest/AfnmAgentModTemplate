import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  patternLoomNexus,
  patternLoomNexusPlus,
  patternLoomNexusS,
} from '../../artefacts/patternLoomNexus';
import { artefactBlankMap } from '../../material/artefactBlank';
import { furyDistillation } from '../../material/distillations';
import { dualisticThreadCore } from '../../material/dualisticThreadCore';
import { spiritCoreMap } from '../../material/spiritCore';

export const patternLoomNexusRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: patternLoomNexus,
  perfectItem: patternLoomNexusPlus,
  sublimeItem: patternLoomNexusS,
  ingredients: [
    {
      item: dualisticThreadCore,
      quantity: 1,
    },
    {
      item: furyDistillation,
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
  name: `${patternLoomNexus.name} Recipe`,
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
