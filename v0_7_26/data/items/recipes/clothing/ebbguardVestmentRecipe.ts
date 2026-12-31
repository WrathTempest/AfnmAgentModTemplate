import { RecipeItem } from '../../../../types';
import {
  ebbguardVestment,
  ebbguardVestmentPlus,
  ebbguardVestmentS,
} from '../../clothing/ebbguardVestment';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { clothingBlankMap } from '../../material/clothingBlank';
import { twistedRemnant } from '../../tokens/twistedRemnant';
import { verdantSpringFlax } from '../../material/verdantSpringFlax';
import { fleshweavingSprout } from '../../material/fleshweavingSprout';
import { spiritCoreMap } from '../../material/spiritCore';

export const ebbguardVestmentRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...ebbguardVestment, stacks: 1 },
  perfectItem: { ...ebbguardVestmentPlus, stacks: 1 },
  sublimeItem: { ...ebbguardVestmentS, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    {
      item: clothingBlankMap.pillarCreation,
      quantity: 1,
    },
    {
      item: twistedRemnant,
      quantity: 6,
    },
    {
      item: verdantSpringFlax,
      quantity: 4,
    },
    {
      item: fleshweavingSprout,
      quantity: 2,
    },
    {
      item: spiritCoreMap.pillarCreation,
      quantity: 1,
    },
  ],
  name: `${ebbguardVestment.name} Recipe`,
  description: `A recipe for a ${ebbguardVestment.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
