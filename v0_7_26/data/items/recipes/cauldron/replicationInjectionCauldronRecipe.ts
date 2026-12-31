import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  replicationInjectionCauldron,
  replicationInjectionCauldronPlus,
  replicationInjectionCauldronS,
} from '../../cauldron/replicationInjectionCauldron';
import { primordialVoidSeed } from '../../material/primordialVoidSeed';
import { shadowedViridium } from '../../material/shadowedViridium';
import { stillnessThorn } from '../../material/stillnessThorn';
import { furyDistillation } from '../../material/distillations';

export const replicationInjectionCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...replicationInjectionCauldron,
    stacks: 1,
  },
  perfectItem: {
    ...replicationInjectionCauldronPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...replicationInjectionCauldronS,
    stacks: 1,
  },
  ingredients: [
    { item: primordialVoidSeed, quantity: 1 },
    { item: shadowedViridium, quantity: 2 },
    { item: furyDistillation, quantity: 5 },
    { item: stillnessThorn, quantity: 5 },
  ],
  name: `${replicationInjectionCauldron.name} Recipe`,
  description: `A recipe for an ${replicationInjectionCauldron.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
