import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import {
  steelthreadTelescopeCharm,
  steelthreadTelescopeCharmPlus,
  steelthreadTelescopeCharmS,
} from '../../talisman/steelthreadTelescopeCharm';
import { dualisticThreadCore } from '../../material/dualisticThreadCore';
import { shadowedViridium } from '../../material/shadowedViridium';

export const steelthreadTelescopeCharmRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: steelthreadTelescopeCharm,
  perfectItem: steelthreadTelescopeCharmPlus,
  sublimeItem: steelthreadTelescopeCharmS,
  ingredients: [
    { item: spiritCoreMap.pillarCreation, quantity: 1 },
    { item: dualisticThreadCore, quantity: 1 },
    { item: shadowedViridium, quantity: 3 },
    { item: talismanBlankMap.pillarCreation, quantity: 1 },
  ],
  name: `${steelthreadTelescopeCharm.name} Recipe`,
  description: `A recipe for a ${steelthreadTelescopeCharm.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
