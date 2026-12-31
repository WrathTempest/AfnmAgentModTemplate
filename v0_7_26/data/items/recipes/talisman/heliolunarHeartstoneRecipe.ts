import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { shardOfTheCourt } from '../../material/fragmentOfTheCourt';
import { shardOfTheRuler } from '../../material/fragmentOfTheRuler';
import { spiritCoreMap } from '../../material/spiritCore';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  heliolunarHeartstone,
  heliolunarHeartstonePlus,
  heliolunarHeartstoneS,
} from '../../talisman/heliolunarHeartstone';

export const heliolunarHeartstoneRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: heliolunarHeartstone,
  perfectItem: heliolunarHeartstonePlus,
  sublimeItem: heliolunarHeartstoneS,
  ingredients: [
    { item: shardOfTheRuler, quantity: 5 },
    { item: shardOfTheCourt, quantity: 10 },
    { item: spiritCoreMap.coreFormation, quantity: 1 },
    { item: talismanBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${heliolunarHeartstone.name} Recipe`,
  description: `A recipe for a ${heliolunarHeartstone.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
