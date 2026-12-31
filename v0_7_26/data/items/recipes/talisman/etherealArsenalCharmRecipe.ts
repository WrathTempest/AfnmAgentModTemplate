import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { fluxForgedEssence } from '../../material/fluxForgedEssence';
import { nebulaFern } from '../../material/nebulaFern';
import { spiritCoreMap } from '../../material/spiritCore';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  etherealArsenalCharm,
  etherealArsenalCharmPlus,
  etherealArsenalCharmS,
} from '../../talisman/etherealArsenalCharm';

export const etherealArsenalCharmRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: etherealArsenalCharm,
  perfectItem: etherealArsenalCharmPlus,
  sublimeItem: etherealArsenalCharmS,
  ingredients: [
    { item: fluxForgedEssence, quantity: 1 },
    { item: nebulaFern, quantity: 4 },
    { item: spiritCoreMap.coreFormation, quantity: 1 },
    { item: talismanBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${etherealArsenalCharm.name} Recipe`,
  description: `A recipe for a ${etherealArsenalCharm.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
