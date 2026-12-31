import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { lunarFeather } from '../../material/lunarFeather';
import { lunarVane, lunarVanePlus, lunarVaneS } from '../../talisman/lunarVane';
import { vividBoneEssence, vividClawShard } from '../../material/refinedMonsterParts';
import { spiritCoreMap } from '../../material/spiritCore';
import { talismanBlankMap } from '../../material/talismanBlank';

export const lunarVaneRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...lunarVane, stacks: 1 },
  perfectItem: { ...lunarVanePlus, stacks: 1 },
  sublimeItem: { ...lunarVaneS, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    { item: lunarFeather, quantity: 1 },
    { item: vividBoneEssence, quantity: 3 },
    { item: vividClawShard, quantity: 5 },
    { item: spiritCoreMap.lifeFlourishing, quantity: 1 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${lunarVane.name} Recipe`,
  description: `A recipe for a ${lunarVane.name}, suitable for a Life Flourishing cultivator.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
