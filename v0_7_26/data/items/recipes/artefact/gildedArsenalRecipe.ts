import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { gildedArsenal, gildedArsenalPlus, gildedArsenalS } from '../../artefacts/gildedArsenal';
import { artefactBlankMap } from '../../material/artefactBlank';
import { vividBoneShard, vividClawShard } from '../../material/refinedMonsterParts';
import { nightmantleFiber } from '../../material/nightmantleFiber';

export const gildedArsenalRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: gildedArsenal,
  perfectItem: gildedArsenalPlus,
  sublimeItem: gildedArsenalS,
  ingredients: [
    { item: vividBoneShard, quantity: 9 },
    { item: vividClawShard, quantity: 9 },
    { item: nightmantleFiber, quantity: 1 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${gildedArsenal.name} Recipe`,
  description: `A recipe for a ${gildedArsenal.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
