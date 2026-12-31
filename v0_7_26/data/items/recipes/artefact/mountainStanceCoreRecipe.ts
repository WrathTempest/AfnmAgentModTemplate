import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  mountainStanceCore,
  mountainStanceCorePlus,
  mountainStanceCoreS,
} from '../../artefacts/mountainStanceCore';
import { artefactBlankMap } from '../../material/artefactBlank';
import { mountainCoreStone } from '../../material/mountainCoreStone';
import { primordialVoidSeed } from '../../material/primordialVoidSeed';
import { spiritCoreMap } from '../../material/spiritCore';

export const mountainStanceCoreRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: mountainStanceCore,
  perfectItem: mountainStanceCorePlus,
  sublimeItem: mountainStanceCoreS,
  ingredients: [
    {
      item: mountainCoreStone,
      quantity: 1,
    },
    {
      item: primordialVoidSeed,
      quantity: 1,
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
  name: `${mountainStanceCore.name} Recipe`,
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
