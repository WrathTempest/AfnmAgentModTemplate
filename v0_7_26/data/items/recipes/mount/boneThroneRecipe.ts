import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { boneThrone, boneThronePlus, boneThroneS } from '../../mount/boneThrone';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { vividBone } from '../../material/bone';
import { vividBoneAsh, vividBoneEssence } from '../../material/refinedMonsterParts';

export const boneThroneRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...boneThrone, stacks: 1 },
  perfectItem: { ...boneThronePlus, stacks: 1 },
  sublimeItem: { ...boneThroneS, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'extreme',
  ingredients: [
    { item: vividBone, quantity: 15 },
    { item: vividBoneEssence, quantity: 5 },
    { item: vividBoneAsh, quantity: 5 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
    { item: spiritCoreMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${boneThrone.name} Recipe`,
  description: `The recipe for a ${boneThrone.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
