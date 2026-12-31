import type { BattleTreasureItem, CraftingItem, RecipeItem } from '../types/item';
import type { Realm } from '../types/realm';
import type { CraftQuality } from './craftQiMultipliers';
import type { Rarity } from '../types/rarity';
import { realms, realmToTier } from '../types/realm';
import { realmAttributes } from '../battle/rules';
import { tr } from './translation';
import recipeIcon from '../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../data/items/material/artefactBlank';
import { spiritCoreMap } from '../data/items/material/spiritCore';
import { realmbreakerCoreMap } from '../data/items/material/realmbreakerCore';
import { resonantCrystalFragment } from '../data/items/material/resonantCrystalFragment';

const qualityRarity: Record<Exclude<CraftQuality, 'failed'>, Rarity> = {
  basic: 'empowered',
  perfect: 'resplendent',
  sublime: 'incandescent',
};

export function battleTreasureEdition(
  name: string,
  icon: string,
  realm: Realm,
  quality: Exclude<CraftQuality, 'failed'>,
) {
  if (quality === 'sublime' && realms.indexOf(realm) < realms.indexOf('coreFormation')) {
    throw new Error('Sublime battle treasures require Core Formation: ' + name);
  }
  const suffix = quality === 'perfect' ? '+' : quality === 'sublime' ? ' S' : '';
  const attributes = realmAttributes(realm);
  return {
    name: `${name}${suffix} (${realmToTier[realm]})`,
    icon,
    realm,
    quality,
    physical: quality === 'perfect' ? 1.15 : quality === 'sublime' ? 1.3 : 1,
    resource:
      (quality === 'perfect' ? 1.1 : quality === 'sublime' ? 1.2 : 1) *
      (realm === 'coreFormation'
        ? 1.05
        : realm === 'pillarCreation'
          ? 1.1
          : realm === 'lifeFlourishing'
            ? 1.15
            : 1),
    power: attributes.power,
    barrier: attributes.maxbarrier,
    item: {
      kind: 'battle_treasure',
      name: `${name}${suffix} (${realmToTier[realm]})`,
      icon,
      realm,
      rarity: qualityRarity[quality],
      stacks: 1,
    } satisfies Pick<
      BattleTreasureItem,
      'kind' | 'name' | 'icon' | 'realm' | 'rarity' | 'stacks'
    >,
  };
}

export function createBattleTreasureRecipe(
  baseItem: BattleTreasureItem,
  perfectItem: BattleTreasureItem,
  sublimeItem: BattleTreasureItem | undefined,
  material: CraftingItem,
): RecipeItem {
  const realm = baseItem.realm;
  if (realm === 'any') throw new Error('Missing recipe realm: ' + baseItem.name);
  const extra =
    realm === 'lifeFlourishing'
      ? realmbreakerCoreMap.lifeFlourishing
      : realm === 'pillarCreation'
        ? resonantCrystalFragment
        : undefined;
  return {
    kind: 'recipe',
    name: `${baseItem.name} Recipe`,
    description: tr('A recipe for {item}.', { item: baseItem.name }),
    icon: recipeIcon,
    stacks: 1,
    rarity:
      realm === 'lifeFlourishing'
        ? 'transcendent'
        : realm === 'pillarCreation'
          ? 'incandescent'
          : realm === 'coreFormation'
            ? 'resplendent'
            : realm === 'qiCondensation'
              ? 'empowered'
              : 'qitouched',
    realm,
    realmProgress: 'Middle',
    difficulty: realms.indexOf(realm) >= 4 ? 'hard' : 'medium',
    baseItem,
    perfectItem,
    ...(sublimeItem ? { sublimeItem } : {}),
    ingredients: [
      { item: artefactBlankMap[realm], quantity: 1 },
      { item: spiritCoreMap[realm], quantity: 2 },
      { item: material, quantity: 1 },
      ...(extra && extra.name !== material.name ? [{ item: extra, quantity: 1 }] : []),
    ],
  };
}
