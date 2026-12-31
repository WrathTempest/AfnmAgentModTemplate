import { ClothingItem, Realm, RecipeItem } from '../../../../types';
import { CraftingItem, TechniqueCrystalItem } from '../../../../types/item';
import { TechniqueElement } from '../../../../types/element';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { clothingBlankMap } from '../../material/clothingBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { resonatingSilver } from '../../material/resonatingSilver';
import { dragoneyeGold } from '../../material/gold';
import { oceanNephrite } from '../../material/nephrite';
import { gravitysilk } from '../../material/gravitySilk';
import { dualisticThreadCore } from '../../material/dualisticThreadCore';
import { gossamerThreadCore } from '../../material/gossamerThreadCore';
import {
  crystalsIMap,
  crystalsIIMap,
  crystalsIIIMap,
  crystalsIVMap,
  crystalsVMap,
  crystalsVIMap,
} from '../../technique/crystal';
import {
  diaoGianSashesMap,
  diaoGianSashesPlusMap,
  diaoGianSashesSMap,
} from '../../clothing/diaoGianSash';
import {
  yingMeihuaSashesMap,
  yingMeihuaSashesPlusMap,
  yingMeihuaSashesSMap,
} from '../../clothing/yingMeihuaSash';
import {
  luBuLinSashesMap,
  luBuLinSashesPlusMap,
  luBuLinSashesSMap,
} from '../../clothing/luBuLinSash';
import {
  teJinshuSashesMap,
  teJinshuSashesPlusMap,
  teJinshuSashesSMap,
} from '../../clothing/teJinshuSash';
import { ruGongSashesMap, ruGongSashesPlusMap, ruGongSashesSMap } from '../../clothing/ruGongSash';
import {
  dongTiangSashesMap,
  dongTiangSashesPlusMap,
  dongTiangSashesSMap,
} from '../../clothing/dongTiangSash';

type SchoolElement = Exclude<TechniqueElement, 'none'>;
type CrystalMap = Omit<Record<TechniqueElement, TechniqueCrystalItem>, 'none'>;

/**
 * The six progenitor-festival sashes are craftable from Body Forging up to Core
 * Formation at festivals, and through Life Flourishing from progenitor echoes.
 * Each demands the technique crystal of the school it honours, so a
 * Blood sash can only be woven from Blood crystals, plus a spirit core to drive
 * the formations and a trim worked into the embroidery that carries them. Every
 * material is matched to the recipe's own realm.
 */
const craftTiers: {
  realm: Realm;
  crystals: CrystalMap;
  crystalQuantity: number;
  trim: CraftingItem;
  trimQuantity: number;
}[] = [
  {
    realm: 'bodyForging',
    crystals: crystalsIMap,
    crystalQuantity: 1,
    trim: oceanNephrite,
    trimQuantity: 3,
  },
  {
    realm: 'meridianOpening',
    crystals: crystalsIIMap,
    crystalQuantity: 1,
    trim: resonatingSilver,
    trimQuantity: 3,
  },
  {
    realm: 'qiCondensation',
    crystals: crystalsIIIMap,
    crystalQuantity: 2,
    trim: dragoneyeGold,
    trimQuantity: 5,
  },
  {
    realm: 'coreFormation',
    crystals: crystalsIVMap,
    crystalQuantity: 2,
    trim: gravitysilk,
    trimQuantity: 5,
  },
  {
    realm: 'pillarCreation',
    crystals: crystalsVMap,
    crystalQuantity: 2,
    trim: dualisticThreadCore,
    trimQuantity: 1,
  },
  {
    realm: 'lifeFlourishing',
    crystals: crystalsVIMap,
    crystalQuantity: 2,
    trim: gossamerThreadCore,
    trimQuantity: 1,
  },
];

const sublimeRealms: Realm[] = ['coreFormation', 'pillarCreation', 'lifeFlourishing'];

interface SashFamily {
  element: SchoolElement;
  base: Record<Realm, ClothingItem>;
  perfect: Record<Realm, ClothingItem>;
  sublime: Record<Realm, ClothingItem>;
}

const sashFamilies: SashFamily[] = [
  {
    element: 'cloud',
    base: diaoGianSashesMap,
    perfect: diaoGianSashesPlusMap,
    sublime: diaoGianSashesSMap,
  },
  {
    element: 'fist',
    base: yingMeihuaSashesMap,
    perfect: yingMeihuaSashesPlusMap,
    sublime: yingMeihuaSashesSMap,
  },
  {
    element: 'celestial',
    base: luBuLinSashesMap,
    perfect: luBuLinSashesPlusMap,
    sublime: luBuLinSashesSMap,
  },
  {
    element: 'weapon',
    base: teJinshuSashesMap,
    perfect: teJinshuSashesPlusMap,
    sublime: teJinshuSashesSMap,
  },
  {
    element: 'blood',
    base: ruGongSashesMap,
    perfect: ruGongSashesPlusMap,
    sublime: ruGongSashesSMap,
  },
  {
    element: 'blossom',
    base: dongTiangSashesMap,
    perfect: dongTiangSashesPlusMap,
    sublime: dongTiangSashesSMap,
  },
];

const makeFamilyRecipes = (family: SashFamily): RecipeItem[] =>
  craftTiers.map((tier) => ({
    kind: 'recipe',
    baseItem: family.base[tier.realm],
    perfectItem: family.perfect[tier.realm],
    ...(sublimeRealms.includes(tier.realm) ? { sublimeItem: family.sublime[tier.realm] } : {}),
    ingredients: [
      { item: tier.crystals[family.element], quantity: tier.crystalQuantity },
      { item: spiritCoreMap[tier.realm], quantity: tier.crystalQuantity },
      { item: tier.trim, quantity: tier.trimQuantity },
      { item: clothingBlankMap[tier.realm], quantity: 1 },
    ],
    name: `${family.base[tier.realm].name} Recipe`,
    description: `A recipe for a ${family.base[tier.realm].name}.`,
    icon: icon,
    stacks: 1,
    rarity: 'qitouched',
    realm: tier.realm,
    realmProgress: 'Late',
    difficulty: 'hard',
  }));

export const progenitorSashRecipes: RecipeItem[] = sashFamilies.flatMap(makeFamilyRecipes);
