import { RecipeItem } from '../../../../types';
import {
  formationTonic,
  formationTonicV,
} from '../../combatConsumables/formationParts/formationTonic';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { greaterSpiritGrass, infusedSpiritGrass } from '../../material/spiritGrass';
import { artefactBlankMap } from '../../material/artefactBlank';
import { jiankangDistillation } from '../../material/jiankang';
import { spiritCoreMap } from '../../material/spiritCore';
import { trueflameOrchid } from '../../material/trueflameOrchid';
import { fleshweavingDistillation } from '../../material/distillations';

export const formationTonicRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationTonic, stacks: 3 },
  perfectItem: { ...formationTonic, stacks: 5 },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 5,
    },
    {
      item: artefactBlankMap.qiCondensation,
      quantity: 1,
    },
    {
      item: jiankangDistillation,
      quantity: 2,
    },
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 1,
    },
    {
      item: trueflameOrchid,
      quantity: 2,
    },
  ],
  name: 'Formation Tonic Recipe',
  description: 'A recipe for the Formation Tonic.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const formationTonicVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationTonicV, stacks: 3 },
  perfectItem: { ...formationTonicV, stacks: 5 },
  ingredients: [
    {
      item: infusedSpiritGrass,
      quantity: 5,
    },
    {
      item: artefactBlankMap.pillarCreation,
      quantity: 1,
    },
    {
      item: fleshweavingDistillation,
      quantity: 2,
    },
    {
      item: spiritCoreMap.pillarCreation,
      quantity: 1,
    },
  ],
  name: 'Formation Tonic (V) Recipe',
  description: 'A recipe for the Formation Tonic (V).',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};
