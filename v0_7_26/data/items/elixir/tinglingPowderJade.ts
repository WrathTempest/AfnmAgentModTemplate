import { ElixirItem } from '../../../types/item';
import icon from '../../../assets/item/elixir/tinglingPowderJade.png';
import { Realm, realmToTier, realms } from '../../../types/realm';
import { getBreakthroughQi, getRealmQi } from '../../../util/getMaxQi';

export const tinglingPowderJadeElixirs: ElixirItem[] = realms.map((e) => ({
  kind: 'elixir',
  qi: Math.max(
    Math.floor(getBreakthroughQi(e, 'Late') * 0.15),
    Math.floor(getRealmQi(e, 'Late') * 0.33),
  ),
  name: `Tingling Powder Jade (${realmToTier[e]})`,
  description: `One of the stranger materials formed in the qi-saturated depths of the Jade Forest mines. This jade barely holds itself as a solid, and can easily be bitten through. Once consumed it will fill the imbibers mouth with a delectable tingling sensation, and a heady rush of qi. It is said to be quite an addictive experience, and much sought after.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const tinglingPowderJadeElixirMap: Record<Realm, ElixirItem> =
  tinglingPowderJadeElixirs.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ElixirItem>,
  );
