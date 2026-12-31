import { RecipeItem } from '../../../../types';
import {
  formationShield,
  formationShieldV,
} from '../../combatConsumables/formationParts/formationShield';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { hardScale, marbledScale } from '../../material/scale';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { hardBone, marbledBone } from '../../material/bone';
import { shimmeringCopperite } from '../../material/copper';

export const formationShieldRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationShield, stacks: 3 },
  perfectItem: { ...formationShield, stacks: 5 },
  ingredients: [
    {
      item: hardScale,
      quantity: 8,
    },
    {
      item: artefactBlankMap.qiCondensation,
      quantity: 1,
    },
    {
      item: hardBone,
      quantity: 6,
    },
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 1,
    },
    {
      item: shimmeringCopperite,
      quantity: 2,
    },
  ],
  name: 'Formation Shield Recipe',
  description: 'A recipe for a Formation Shield.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'hard',
};

export const formationShieldVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationShieldV, stacks: 3 },
  perfectItem: { ...formationShieldV, stacks: 5 },
  ingredients: [
    {
      item: marbledScale,
      quantity: 6,
    },
    {
      item: artefactBlankMap.pillarCreation,
      quantity: 1,
    },
    {
      item: marbledBone,
      quantity: 4,
    },
    {
      item: spiritCoreMap.pillarCreation,
      quantity: 1,
    },
  ],
  name: 'Formation Shield (V) Recipe',
  description: 'A recipe for a Formation Shield (V).',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'hard',
};
