import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  ancientShardCore,
  ancientShardCorePlus,
  ancientShardCoreS,
} from '../../artefacts/ancientShardCore';
import { artefactBlankMap } from '../../material/artefactBlank';
import { tempestPlumeCore } from '../../material/tempestPlumeCore';
import { gossamerThreadCore } from '../../material/gossamerThreadCore';
import { prismaticCrystalCore } from '../../material/prismaticCrystalCore';
import { colossusStoneHeart } from '../../material/colossusStoneHeart';
import { vividBoneShard } from '../../material/refinedMonsterParts';

export const ancientShardCoreRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: ancientShardCore,
  perfectItem: ancientShardCorePlus,
  sublimeItem: ancientShardCoreS,
  ingredients: [
    { item: tempestPlumeCore, quantity: 1 },
    { item: gossamerThreadCore, quantity: 1 },
    { item: prismaticCrystalCore, quantity: 1 },
    { item: colossusStoneHeart, quantity: 1 },
    { item: vividBoneShard, quantity: 5 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${ancientShardCore.name} Recipe`,
  description: `A recipe for a ${ancientShardCore.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
