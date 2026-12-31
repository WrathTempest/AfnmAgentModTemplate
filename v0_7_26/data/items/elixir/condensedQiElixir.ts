import { ElixirItem } from '../../../types/item';
import icon from '../../../assets/item/elixir/condensedQiElixir.png';
import { Realm, realmToName, realmToTier, realms } from '../../../types/realm';
import { getBreakthroughQi, getRealmQi } from '../../../util/getMaxQi';
import { tr } from '../../../util/translation';

export const condensedQiElixirs: ElixirItem[] = realms.map((e) => ({
  kind: 'elixir',
  qi: Math.max(
    Math.floor(getBreakthroughQi(e, 'Late') * 0.06),
    Math.floor(getRealmQi(e, 'Late') * 0.25),
  ),
  name: `Condensed Qi Elixir (${realmToTier[e]})`,
  displayName: tr(`Condensed Qi Elixir (${realmToTier[e]})`),
  description: tr(
    `An elixir of condensed qi, suitable for a ${realmToName[e]} cultivator. Consuming this and cycling it through ones dantian can greatly aid in developing a persons cultivation, and as such Elixirs such as this are highly sought after.`,
  ),
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const condensedQiElixirMap: Record<Realm, ElixirItem> = condensedQiElixirs.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ElixirItem>,
);

export const sublimeCondensedQiElixirIII: ElixirItem = {
  ...condensedQiElixirMap.qiCondensation,
  name: 'Condensed Qi Elixir S (III)',
  displayName: tr('Condensed Qi Elixir S (III)'),
  rarity: 'incandescent',
};
