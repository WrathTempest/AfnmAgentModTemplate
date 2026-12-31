import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { proteanBlade, proteanBladePlus, proteanBladeS } from '../../artefacts/proteanBlade';
import { artefactBlankMap } from '../../material/artefactBlank';
import { vividClawShard, vividBoneShard } from '../../material/refinedMonsterParts';
import { veinweaveFlax } from '../../material/veinweaveFlax';

export const proteanBladeRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: proteanBlade,
  perfectItem: proteanBladePlus,
  sublimeItem: proteanBladeS,
  ingredients: [
    { item: vividClawShard, quantity: 9 },
    { item: vividBoneShard, quantity: 9 },
    { item: veinweaveFlax, quantity: 1 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${proteanBlade.name} Recipe`,
  description: `A recipe for a ${proteanBlade.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
