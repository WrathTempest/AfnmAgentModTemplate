import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  alchemicSynergyTalisman,
  alchemicSynergyTalismanPlus,
  alchemicSynergyTalismanS,
} from '../../talisman/alchemicSynergyTalisman';
import { regenPillMap } from '../../pills/combatPills/regenPill';
import { vividHideEssence, vividBoneShard } from '../../material/refinedMonsterParts';

// Crafted from pills: a perfect craft yields the + variant, a sublime craft yields the
// S variant (which grants the +1 Pill Replication).
export const alchemicSynergyTalismanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: alchemicSynergyTalisman,
  perfectItem: alchemicSynergyTalismanPlus,
  sublimeItem: alchemicSynergyTalismanS,
  ingredients: [
    { item: regenPillMap.lifeFlourishing, quantity: 5 },
    { item: vividHideEssence, quantity: 3 },
    { item: vividBoneShard, quantity: 3 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${alchemicSynergyTalisman.name} Recipe`,
  description: `A recipe for an ${alchemicSynergyTalisman.name}.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'hard',
};
