import { RecipeItem } from '../../../../types';
import {
  replicationTalisman,
  replicationTalismanPlus,
  replicationTalismanS,
} from '../../talisman/replicationTalisman';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { yinyingGlobule } from '../../material/yinyingGlobule';
import { resonanceQuartz } from '../../material/resonanceQuartz';

export const replicationTalismanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: replicationTalisman,
  perfectItem: replicationTalismanPlus,
  sublimeItem: replicationTalismanS,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: talismanBlankMap.coreFormation,
      quantity: 1,
    },
    {
      item: spiritCoreMap.coreFormation,
      quantity: 1,
    },
    {
      item: yinyingGlobule,
      quantity: 2,
    },
    {
      item: resonanceQuartz,
      quantity: 4,
    },
  ],
  name: 'Replication Talisman Recipe',
  description: `A recipe for a ${replicationTalisman.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};
