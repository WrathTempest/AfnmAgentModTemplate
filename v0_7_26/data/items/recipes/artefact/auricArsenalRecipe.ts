import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { auricArsenal, auricArsenalPlus, auricArsenalS } from '../../artefacts/auricArsenal';
import { artefactBlankMap } from '../../material/artefactBlank';
import { aureateCore } from '../../material/aureateCore';
import { spiritCoreMap } from '../../material/spiritCore';
import { zongshiIngot } from '../../material/zongshiIngot';

export const auricArsenalRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: auricArsenal,
  perfectItem: auricArsenalPlus,
  sublimeItem: auricArsenalS,
  ingredients: [
    {
      item: aureateCore,
      quantity: 1,
    },
    {
      item: zongshiIngot,
      quantity: 15,
    },
    {
      item: spiritCoreMap.coreFormation,
      quantity: 1,
    },
    {
      item: artefactBlankMap.coreFormation,
      quantity: 1,
    },
  ],
  name: `${auricArsenal.name} Recipe`,
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
