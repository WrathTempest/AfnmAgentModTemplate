import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { solunarSphere, solunarSpherePlus, solunarSphereS } from '../../artefacts/solunarSphere';
import { artefactBlankMap } from '../../material/artefactBlank';
import { vividScaleShard, vividBoneShard } from '../../material/refinedMonsterParts';
import { firmamentSeed } from '../../material/firmamentSeed';

export const solunarSphereRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: solunarSphere,
  perfectItem: solunarSpherePlus,
  sublimeItem: solunarSphereS,
  ingredients: [
    { item: vividScaleShard, quantity: 9 },
    { item: vividBoneShard, quantity: 9 },
    { item: firmamentSeed, quantity: 1 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${solunarSphere.name} Recipe`,
  description: `A recipe for a ${solunarSphere.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
