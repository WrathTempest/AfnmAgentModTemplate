import { RecipeItem } from '../../../../types';
import {
  rotaryBlendCauldron,
  rotaryBlendCauldronPlus,
  rotaryBlendCauldronS,
} from '../../cauldron/rotaryBlendCauldron';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { sigilOfTheCourt } from '../../material/fragmentOfTheCourt';
import { sigilOfTheRuler } from '../../material/fragmentOfTheRuler';
import { vividBoneAsh } from '../../material/refinedMonsterParts';
import { resonantCrystalCore } from '../../material/resonantCrystalCore';

export const rotaryBlendCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: rotaryBlendCauldron,
  perfectItem: rotaryBlendCauldronPlus,
  sublimeItem: rotaryBlendCauldronS,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    { item: sigilOfTheCourt, quantity: 3 },
    { item: vividBoneAsh, quantity: 5 },
    { item: resonantCrystalCore, quantity: 1 },
    { item: sigilOfTheRuler, quantity: 1 },
  ],
  name: `${rotaryBlendCauldron.name} Recipe`,
  description: `A recipe for an ${rotaryBlendCauldron.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
