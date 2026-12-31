import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { bloodreignSeal, bloodreignSealPlus, bloodreignSealS } from '../../talisman/bloodreignSeal';
import { talismanBlankMap } from '../../material/talismanBlank';
import { vividBoneShard, vividClawShard } from '../../material/refinedMonsterParts';
import { undyingHeartbloom } from '../../material/undyingHeartbloom';

export const bloodreignSealRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: bloodreignSeal,
  perfectItem: bloodreignSealPlus,
  sublimeItem: bloodreignSealS,
  ingredients: [
    { item: vividBoneShard, quantity: 9 },
    { item: vividClawShard, quantity: 9 },
    { item: undyingHeartbloom, quantity: 1 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${bloodreignSeal.name} Recipe`,
  description: `A recipe for a ${bloodreignSeal.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
