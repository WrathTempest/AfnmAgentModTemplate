import {
  CraftingTechnique,
  craftingTechniqueType,
} from '../types/craftingTechnique';
import { TechniqueElement, techniqueElements } from '../types/element';
import { Item, ItemKind, RecipeItem, itemKinds } from '../types/item';
import { rarities } from '../types/rarity';
import { Realm, realms } from '../types/realm';
import { Technique, stanceRestriction } from '../types/technique';
import { getItemKey } from './itemMatching';
import { getRecipeDisplayItem } from './recipeDisplayItem';

const sortPrimaryType = (
  t: Technique['type'],
): TechniqueElement => {
  if (t === 'origin' || t === undefined) return 'none';
  if (Array.isArray(t)) return t[0] ?? 'none';
  return t;
};

export const compareItem = (a: Item, b: Item): number => {
  if (a.kind === 'technique' && b.kind === 'technique') {
    return b.subKind.length - a.subKind.length || a.name.localeCompare(b.name);
  }
  if (a.kind === 'enchantment' && b.kind === 'enchantment') {
    return (
      itemKinds.indexOf(a.targetKind) - itemKinds.indexOf(b.targetKind) ||
      a.name.localeCompare(b.name)
    );
  }

  return a.name.localeCompare(b.name);
};

export const itemBelongsInRealmGroup = (
  item: Item,
  groupRealm: Realm,
  playerRealm: Realm,
): boolean => {
  if (item.kind === 'transport_seal') {
    return groupRealm === playerRealm;
  }
  if (item.realm === groupRealm) {
    return true;
  }
  return item.realm === 'any' && groupRealm === playerRealm;
};

export const matchesItemCategory = (
  item: Item,
  category: 'all' | 'favourites' | ItemKind,
  favoritedItems?: Set<string> | readonly string[],
): boolean => {
  if (category === 'favourites') {
    const key = getItemKey(item);
    return favoritedItems instanceof Set ? favoritedItems.has(key) : !!favoritedItems?.includes(key);
  }
  return category === 'all' || item.kind === category;
};

export const groupItemsGrid = (
  items: Item[],
  itemsPerRow: number,
  playerRealm: Realm,
  categoryFilter: 'all' | 'favourites' | ItemKind,
  favoritedItems?: Set<string>,
): { rows: Item[][]; groups: { realm: Realm; count: number }[] } => {
  const output: { rows: Item[][]; groups: { realm: Realm; count: number }[] } = {
    groups: [],
    rows: [],
  };

  const categoryItems =
    categoryFilter === 'all'
      ? items
      : items.filter((item) => matchesItemCategory(item, categoryFilter, favoritedItems));

  for (let i = realms.length - 1; i >= 0; i--) {
    const realm = realms[i];

    const realmItems = categoryItems
      .filter((e) => itemBelongsInRealmGroup(e, realm, playerRealm))
      .sort(
        (a, b) =>
          itemKinds.indexOf(a.kind) - itemKinds.indexOf(b.kind) ||
          rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity) ||
          compareItem(a, b),
      );

    if (realmItems.length === 0) {
      continue;
    }

    const rows: Item[][] = [];

    let row: Item[] = [];
    for (let j = 0; j < realmItems.length; j++) {
      row.push(realmItems[j]);
      if (row.length === itemsPerRow) {
        rows.push(row);
        row = [];
      }
    }

    if (row.length > 0) {
      rows.push(row);
    }

    output.groups.push({ realm, count: rows.length });
    output.rows.push(...rows);
  }

  return output;
};

export const groupTechniquesGrid = (
  techniques: Technique[],
  techniquesPerRow: number,
  filter: (technique: Technique) => boolean,
  costSortBuff?: string,
): { rows: Technique[][]; groups: { realm: Realm; count: number }[] } => {
  const output: { rows: Technique[][]; groups: { realm: Realm; count: number }[] } = {
    groups: [],
    rows: [],
  };

  const isHybrid = (t: Technique) => Array.isArray(t.type);

  const getCostAmount = (t: Technique): number => {
    if (!costSortBuff) return 0;
    const cost = t.costs?.find((c) => c.buff.name === costSortBuff);
    return cost?.amount ?? 0;
  };

  for (let i = realms.length - 1; i >= 0; i--) {
    const realm = realms[i];

    const realmItems = techniques
      .filter(filter)
      .filter((e) => e.realm === realm || (!e.realm && realm === 'mundane'))
      .sort(
        (a, b) =>
          (costSortBuff ? getCostAmount(b) - getCostAmount(a) : 0) ||
          (isHybrid(a) ? 1 : 0) - (isHybrid(b) ? 1 : 0) ||
          techniqueElements.indexOf(sortPrimaryType(a.type)) -
            techniqueElements.indexOf(sortPrimaryType(b.type)) ||
          a.noneType?.localeCompare(b.noneType ?? '') ||
          0 ||
          (a.stanceRestriction ? stanceRestriction.indexOf(a.stanceRestriction) : 99) -
            (b.stanceRestriction ? stanceRestriction.indexOf(b.stanceRestriction) : 99) ||
          a.name.localeCompare(b.name),
      );

    if (realmItems.length === 0) {
      continue;
    }

    const rows: Technique[][] = [];

    let row: Technique[] = [];
    for (let i = 0; i < realmItems.length; i++) {
      row.push(realmItems[i]);
      if (row.length === techniquesPerRow) {
        rows.push(row);
        row = [];
      }
    }

    if (row.length > 0) {
      rows.push(row);
    }

    output.groups.push({ realm, count: rows.length });
    output.rows.push(...rows);
  }

  return output;
};

export const groupActionsGrid = (
  techniques: CraftingTechnique[],
  techniquesPerRow: number,
  categoryFilter: string,
): { rows: CraftingTechnique[][]; groups: { realm: Realm; count: number }[] } => {
  const output: { rows: CraftingTechnique[][]; groups: { realm: Realm; count: number }[] } = {
    groups: [],
    rows: [],
  };

  const isTechniqueType = (craftingTechniqueType as readonly string[]).includes(categoryFilter);

  for (let i = realms.length - 1; i >= 0; i--) {
    const realm = realms[i];

    const realmItems = techniques
      .filter((e) => !isTechniqueType || categoryFilter === 'all' || e.type === categoryFilter)
      .filter((e) => e.realm === realm || (!e.realm && realm === 'mundane'))
      .sort(
        (a, b) =>
          craftingTechniqueType.indexOf(a.type) - craftingTechniqueType.indexOf(b.type) ||
          a.name.localeCompare(b.name),
      );

    if (realmItems.length === 0) {
      continue;
    }

    const rows: CraftingTechnique[][] = [];

    let row: CraftingTechnique[] = [];
    for (let i = 0; i < realmItems.length; i++) {
      row.push(realmItems[i]);
      if (row.length === techniquesPerRow) {
        rows.push(row);
        row = [];
      }
    }

    if (row.length > 0) {
      rows.push(row);
    }

    output.groups.push({ realm, count: rows.length });
    output.rows.push(...rows);
  }

  return output;
};

export const groupItems = (
  items: Item[],
  playerRealm: Realm,
  categoryFilter: 'all' | ItemKind,
  getValue?: (item: Item) => number,
): { items: Item[]; groups: { realm: Realm; count: number }[] } => {
  const output: { items: Item[]; groups: { realm: Realm; count: number }[] } = {
    groups: [],
    items: [],
  };

  for (let i = realms.length - 1; i >= 0; i--) {
    const realm = realms[i];

    const realmItems = items
      .filter((e) => categoryFilter === 'all' || e.kind === categoryFilter)
      .filter((e) => itemBelongsInRealmGroup(e, realm, playerRealm))
      .sort((a, b) =>
        getValue
          ? getValue(b) - getValue(a)
          : itemKinds.indexOf(a.kind) - itemKinds.indexOf(b.kind) ||
            rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity) ||
            compareItem(a, b),
      );

    if (realmItems.length === 0) {
      continue;
    }

    output.items.push(...realmItems);
    output.groups.push({ realm, count: realmItems.length });
  }

  return output;
};

export const groupRecipes = (
  items: RecipeItem[],
  playerRealm: Realm,
  categoryFilter: 'all' | 'pinned' | 'pinned-upgrades' | ItemKind,
  pinned?: string[],
): { items: RecipeItem[]; groups: { realm: Realm; count: number }[] } => {
  const output: { items: RecipeItem[]; groups: { realm: Realm; count: number }[] } = {
    groups: [],
    items: [],
  };

  for (let i = realms.length - 1; i >= 0; i--) {
    const realm = realms[i];

    const realmItems = items
      .filter(
        (e) =>
          categoryFilter === 'all' ||
          (categoryFilter === 'pinned' && pinned?.includes(e.name)) ||
          getRecipeDisplayItem(e)?.kind === categoryFilter,
      )
      .filter((e) => itemBelongsInRealmGroup(e, realm, playerRealm))
      .sort((ar, br) => {
        // Fall back through the preferred display tiers when an item is
        // missing. Defensive against modded or corrupt recipes that omit a
        // result item. Both sides use the same fallback so the comparator
        // never sees undefined.
        const a = getRecipeDisplayItem(ar);
        const b = getRecipeDisplayItem(br);
        if (!a || !b) return 0;

        return (
          itemKinds.indexOf(a.kind) - itemKinds.indexOf(b.kind) ||
          rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity) ||
          compareItem(a, b)
        );
      });

    if (realmItems.length === 0) {
      continue;
    }

    output.items.push(...realmItems);
    output.groups.push({ realm, count: realmItems.length });
  }

  return output;
};
