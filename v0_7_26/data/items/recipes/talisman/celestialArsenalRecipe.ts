import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  celestialArsenal,
  celestialArsenalPlus,
  celestialArsenalS,
} from '../../talisman/celestialArsenal';
import { talismanBlankMap } from '../../material/talismanBlank';
import { vividScaleShard, vividClawShard } from '../../material/refinedMonsterParts';
import { undyingHeartbloom } from '../../material/undyingHeartbloom';

export const celestialArsenalRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: celestialArsenal,
  perfectItem: celestialArsenalPlus,
  sublimeItem: celestialArsenalS,
  ingredients: [
    { item: vividScaleShard, quantity: 9 },
    { item: vividClawShard, quantity: 9 },
    { item: undyingHeartbloom, quantity: 1 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${celestialArsenal.name} Recipe`,
  description: `A recipe for a ${celestialArsenal.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
