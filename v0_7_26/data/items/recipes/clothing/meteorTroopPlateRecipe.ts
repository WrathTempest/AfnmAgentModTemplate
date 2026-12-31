import { RecipeItem } from '../../../../types';
import {
  meteorTroopPlate,
  meteorTroopPlatePlus,
  meteorTroopPlateS,
} from '../../clothing/meteorTroopPlate';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { sigilOfTheRuler } from '../../material/fragmentOfTheRuler';
import { sigilOfTheCourt } from '../../material/fragmentOfTheCourt';
import { armourBlankMap } from '../../material/armourBlank';
import { vividScaleEssence } from '../../material/refinedMonsterParts';

export const meteorTroopPlateRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: meteorTroopPlate,
  perfectItem: meteorTroopPlatePlus,
  sublimeItem: meteorTroopPlateS,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    { item: sigilOfTheCourt, quantity: 3 },
    { item: vividScaleEssence, quantity: 3 },
    { item: sigilOfTheRuler, quantity: 1 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${meteorTroopPlate.name} Recipe`,
  description: `A recipe for a ${meteorTroopPlate.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
