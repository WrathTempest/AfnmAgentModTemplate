import { RecipeItem } from '../../../../types';
import { myriadSpiritSlip } from '../../combatConsumables/formationParts/myriadSpiritSlip';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { hardBone } from '../../material/bone';
import { mysticalEcho } from '../../material/mysticalEcho';
import { qiteraFiber } from '../../material/qiteraFiber';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';

export const myriadSpiritSlipRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...myriadSpiritSlip, stacks: 3 },
  perfectItem: { ...myriadSpiritSlip, stacks: 5 },
  realmProgress: 'Early',
  difficulty: 'hard',
  ingredients: [
    {
      item: qiteraFiber,
      quantity: 3,
    },
    {
      item: hardBone,
      quantity: 3,
    },
    {
      item: mysticalEcho,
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
  name: `${myriadSpiritSlip.name} Recipe`,
  description: `A recipe for a ${myriadSpiritSlip.name}.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};
