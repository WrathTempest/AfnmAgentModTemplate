import { RecipeItem } from '../../../../types';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { voidRipper, voidRipperPlus, voidRipperS } from '../../artefacts/voidRipper';
import { artefactBlankMap } from '../../material/artefactBlank';
import { voidEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { vividClawShard } from '../../material/refinedMonsterParts';

export const voidRipperRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: voidRipper,
  perfectItem: voidRipperPlus,
  sublimeItem: voidRipperS,
  ingredients: [
    { item: voidEssenceCrystal, quantity: 3 },
    { item: coreZongshiIngot, quantity: 5 },
    { item: vividClawShard, quantity: 3 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${voidRipper.name} Recipe`,
  description: `A recipe for a ${voidRipper.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
