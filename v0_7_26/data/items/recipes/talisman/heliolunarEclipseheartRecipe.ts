import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  heliolunarEclipseheart,
  heliolunarEclipseheartPlus,
  heliolunarEclipseheartS,
} from '../../talisman/heliolunarEclipseheart';
import { talismanBlankMap } from '../../material/talismanBlank';
import { vividBoneShard, vividScaleShard } from '../../material/refinedMonsterParts';
import { firmamentSeed } from '../../material/firmamentSeed';

export const heliolunarEclipseheartRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: heliolunarEclipseheart,
  perfectItem: heliolunarEclipseheartPlus,
  sublimeItem: heliolunarEclipseheartS,
  ingredients: [
    { item: vividBoneShard, quantity: 9 },
    { item: vividScaleShard, quantity: 9 },
    { item: firmamentSeed, quantity: 1 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${heliolunarEclipseheart.name} Recipe`,
  description: `A recipe for a ${heliolunarEclipseheart.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
