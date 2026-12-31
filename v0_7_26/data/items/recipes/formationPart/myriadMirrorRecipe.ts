import { RecipeItem } from '../../../../types';
import { myriadMirror } from '../../combatConsumables/formationParts/myriadMirror';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { distillationVialIII } from '../../material/distillationVial';
import { pureDragonJade } from '../../material/jade';
import { spiritCoreMap } from '../../material/spiritCore';
import { artefactBlankMap } from '../../material/artefactBlank';

export const myriadMirrorRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...myriadMirror, stacks: 3 },
  perfectItem: { ...myriadMirror, stacks: 5 },
  realmProgress: 'Early',
  difficulty: 'hard',
  ingredients: [
    {
      item: distillationVialIII,
      quantity: 3,
    },
    {
      item: pureDragonJade,
      quantity: 4,
    },
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 1,
    },
    {
      item: artefactBlankMap.qiCondensation,
      quantity: 1,
    },
  ],
  name: `${myriadMirror.name} Recipe`,
  description: `A recipe for a ${myriadMirror.name}.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};
