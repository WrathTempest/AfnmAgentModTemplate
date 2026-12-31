import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { infusedSpiritGrass } from '../../material/spiritGrass';
import { hardClaw, marbledClaw } from '../../material/claw';

export const marbledClawRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...marbledClaw, stacks: 3 },
  perfectItem: { ...marbledClaw, stacks: 6 },
  ingredients: [
    {
      item: hardClaw,
      quantity: 6,
    },
    {
      item: infusedSpiritGrass,
      quantity: 1,
    },
  ],
  name: `${marbledClaw.name} Recipe`,
  description: `A recipe for ${marbledClaw.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'medium',
};
