import { Realm, RecipeItem, TalismanItem } from '../../../../types';
import { CraftingItem, TechniqueCrystalItem } from '../../../../types/item';
import { TechniqueElement } from '../../../../types/element';

import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { netherJade, pureDragonJade } from '../../material/jade';
import { crystallizedQi } from '../../material/crystallizedQi';
import {
  zongshiIngot,
  compressedZongshiIngot,
  coreZongshiIngot,
} from '../../material/zongshiIngot';
import {
  crystalsIMap,
  crystalsIIMap,
  crystalsIIIMap,
  crystalsIVMap,
  crystalsVMap,
  crystalsVIMap,
} from '../../technique/crystal';
import {
  diaoGianInsigniasMap,
  diaoGianInsigniasPlusMap,
  diaoGianInsigniasSMap,
} from '../../talisman/diaoGianInsignia';
import {
  yingMeihuaInsigniasMap,
  yingMeihuaInsigniasPlusMap,
  yingMeihuaInsigniasSMap,
} from '../../talisman/yingMeihuaInsignia';
import {
  luBuLinInsigniasMap,
  luBuLinInsigniasPlusMap,
  luBuLinInsigniasSMap,
} from '../../talisman/luBuLinInsignia';
import {
  teJinshuInsigniasMap,
  teJinshuInsigniasPlusMap,
  teJinshuInsigniasSMap,
} from '../../talisman/teJinshuInsignia';
import {
  ruGongInsigniasMap,
  ruGongInsigniasPlusMap,
  ruGongInsigniasSMap,
} from '../../talisman/ruGongInsignia';
import {
  dongTiangInsigniasMap,
  dongTiangInsigniasPlusMap,
  dongTiangInsigniasSMap,
} from '../../talisman/dongTiangInsignia';

type SchoolElement = Exclude<TechniqueElement, 'none'>;
type CrystalMap = Omit<Record<TechniqueElement, TechniqueCrystalItem>, 'none'>;

/**
 * The six progenitor-festival insignias are craftable from Body Forging up to
 * Core Formation at festivals, and through Life Flourishing from progenitor echoes.
 * Each demands the technique crystal of the school it honours,
 * so a Cloud insignia can only be cut from Cloud crystals, plus a spirit core to
 * drive the formations behind the engraving and a body to cut the medallion
 * from. Every material is matched to the recipe's own realm.
 */
const craftTiers: {
  realm: Realm;
  crystals: CrystalMap;
  crystalQuantity: number;
  body: CraftingItem;
  bodyQuantity: number;
}[] = [
  {
    realm: 'bodyForging',
    crystals: crystalsIMap,
    crystalQuantity: 1,
    body: netherJade,
    bodyQuantity: 3,
  },
  {
    realm: 'meridianOpening',
    crystals: crystalsIIMap,
    crystalQuantity: 1,
    body: crystallizedQi,
    bodyQuantity: 3,
  },
  {
    realm: 'qiCondensation',
    crystals: crystalsIIIMap,
    crystalQuantity: 2,
    body: pureDragonJade,
    bodyQuantity: 5,
  },
  {
    realm: 'coreFormation',
    crystals: crystalsIVMap,
    crystalQuantity: 2,
    body: zongshiIngot,
    bodyQuantity: 5,
  },
  {
    realm: 'pillarCreation',
    crystals: crystalsVMap,
    crystalQuantity: 2,
    body: compressedZongshiIngot,
    bodyQuantity: 5,
  },
  {
    realm: 'lifeFlourishing',
    crystals: crystalsVIMap,
    crystalQuantity: 2,
    body: coreZongshiIngot,
    bodyQuantity: 5,
  },
];

const sublimeRealms: Realm[] = ['coreFormation', 'pillarCreation', 'lifeFlourishing'];

interface InsigniaFamily {
  element: SchoolElement;
  base: Record<Realm, TalismanItem>;
  perfect: Record<Realm, TalismanItem>;
  sublime: Record<Realm, TalismanItem>;
}

const insigniaFamilies: InsigniaFamily[] = [
  {
    element: 'cloud',
    base: diaoGianInsigniasMap,
    perfect: diaoGianInsigniasPlusMap,
    sublime: diaoGianInsigniasSMap,
  },
  {
    element: 'fist',
    base: yingMeihuaInsigniasMap,
    perfect: yingMeihuaInsigniasPlusMap,
    sublime: yingMeihuaInsigniasSMap,
  },
  {
    element: 'celestial',
    base: luBuLinInsigniasMap,
    perfect: luBuLinInsigniasPlusMap,
    sublime: luBuLinInsigniasSMap,
  },
  {
    element: 'weapon',
    base: teJinshuInsigniasMap,
    perfect: teJinshuInsigniasPlusMap,
    sublime: teJinshuInsigniasSMap,
  },
  {
    element: 'blood',
    base: ruGongInsigniasMap,
    perfect: ruGongInsigniasPlusMap,
    sublime: ruGongInsigniasSMap,
  },
  {
    element: 'blossom',
    base: dongTiangInsigniasMap,
    perfect: dongTiangInsigniasPlusMap,
    sublime: dongTiangInsigniasSMap,
  },
];

const makeFamilyRecipes = (family: InsigniaFamily): RecipeItem[] =>
  craftTiers.map((tier) => ({
    kind: 'recipe',
    baseItem: family.base[tier.realm],
    perfectItem: family.perfect[tier.realm],
    ...(sublimeRealms.includes(tier.realm) ? { sublimeItem: family.sublime[tier.realm] } : {}),
    ingredients: [
      { item: tier.crystals[family.element], quantity: tier.crystalQuantity },
      { item: spiritCoreMap[tier.realm], quantity: tier.crystalQuantity },
      { item: tier.body, quantity: tier.bodyQuantity },
      { item: talismanBlankMap[tier.realm], quantity: 1 },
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

export const progenitorInsigniaRecipes: RecipeItem[] = insigniaFamilies.flatMap(makeFamilyRecipes);
