import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  fatescribeBrush,
  fatescribeBrushPlus,
  fatescribeBrushS,
} from '../../artefacts/fatescribeBrush';
import { artefactBlankMap } from '../../material/artefactBlank';
import { vividBoneShard, vividClawShard } from '../../material/refinedMonsterParts';
import { undyingHeartbloom } from '../../material/undyingHeartbloom';

export const fatescribeBrushRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: fatescribeBrush,
  perfectItem: fatescribeBrushPlus,
  sublimeItem: fatescribeBrushS,
  ingredients: [
    { item: vividBoneShard, quantity: 9 },
    { item: vividClawShard, quantity: 9 },
    { item: undyingHeartbloom, quantity: 1 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${fatescribeBrush.name} Recipe`,
  description: `A recipe for a ${fatescribeBrush.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
