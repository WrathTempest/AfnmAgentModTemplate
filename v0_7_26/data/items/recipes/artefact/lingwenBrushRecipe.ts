import { RecipeItem } from '../../../../types';
import { lingwenBrush, lingwenBrushPlus, lingwenBrushS } from '../../artefacts/lingwenBrush';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { thirstingFibers } from '../../material/thirstingFibers';
import { spiritCoreMap } from '../../material/spiritCore';
import { artefactBlankMap } from '../../material/artefactBlank';
import { zongshiIngot } from '../../material/zongshiIngot';

export const lingwenBrushRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: lingwenBrush,
  perfectItem: lingwenBrushPlus,
  sublimeItem: lingwenBrushS,
  realmProgress: 'Middle',
  difficulty: `veryhard`,
  ingredients: [
    {
      item: thirstingFibers,
      quantity: 3,
    },
    {
      item: spiritCoreMap.coreFormation,
      quantity: 1,
    },
    {
      item: artefactBlankMap.coreFormation,
      quantity: 1,
    },
    {
      item: zongshiIngot,
      quantity: 3,
    },
  ],
  name: 'Lingwen Brush Recipe',
  description: `A recipe for a ${lingwenBrush.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};
