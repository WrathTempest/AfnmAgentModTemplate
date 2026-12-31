import { ElixirItem } from '../../../types/item';
import icon from '../../../assets/item/elixir/mysticalSecretions.png';
import { Realm, realmToTier, realms } from '../../../types/realm';
import { getBreakthroughQi, getRealmQi } from '../../../util/getMaxQi';

export const mysticalSecretionsElixirs: ElixirItem[] = realms.map((e) => ({
  kind: 'elixir',
  qi: Math.max(
    Math.floor(getBreakthroughQi(e, 'Late') * 0.25),
    Math.floor(getRealmQi(e, 'Late') * 0.4),
  ),
  name: `Mystical Secretions (${realmToTier[e]})`,
  description: `Secretions collected from the roiling power outside the usual boundaries of a Mystical Region. It can be immediately imbibed by a cultivator, imparting an exhilarating surge of qi.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const mysticalSecretionsElixirMap: Record<Realm, ElixirItem> =
  mysticalSecretionsElixirs.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ElixirItem>,
  );
