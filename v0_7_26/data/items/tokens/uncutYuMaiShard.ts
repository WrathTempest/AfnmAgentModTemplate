import iconMundane from '../../../assets/item/uncutStone/stone (16).png';
import iconQitouched from '../../../assets/item/uncutStone/stone (4).png';
import iconEmpowered from '../../../assets/item/uncutStone/stone (9).png';
import iconResplendent from '../../../assets/item/uncutStone/stone (12).png';
import iconIncandescent from '../../../assets/item/uncutStone/stone (20).png';
import iconTranscendent from '../../../assets/item/uncutStone/stone (8).png';
import {
  Item,
  rarities,
  Rarity,
  rarityToNameOnly,
  Realm,
  realms,
  realmToTier,
} from '../../../types';
import { tr } from '../../../util/translation';

const getIcon = (rarity: Rarity): string => {
  switch (rarity) {
    case 'mundane':
      return iconMundane;
    case 'qitouched':
      return iconQitouched;
    case 'empowered':
      return iconEmpowered;
    case 'resplendent':
      return iconResplendent;
    case 'incandescent':
      return iconIncandescent;
    case 'transcendent':
      return iconTranscendent;
  }
};

const createUncutShard = (realm: Realm, rarity: Rarity): Item => ({
  name: `uncutYuMaiShard_${realm}_${rarity}`,
  displayName: tr('{rarity} Uncut Jade ({realm})', {
    rarity: tr(rarityToNameOnly[rarity], {}, 'rarity'),
    realm: tr(realmToTier[realm], {}, 'realm'),
  }),
  icon: getIcon(rarity),
  description:
    'An uncut shard of stone and jade, pulled from the depths of the Yu Mai mine. What it contains is unknown, and only an expert jade cutter can reveal its secrets without destroying the treasure that could be hidden within.',
  kind: 'token',
  valueTier: 1,
  stacks: 1,
  rarity,
  realm,
});

const produceRarityMap = (realm: Realm): Record<Rarity, Item> => {
  const map: Record<Rarity, Item> = {} as Record<Rarity, Item>;
  rarities
    .filter((e) => e !== 'mundane' && e !== 'qitouched')
    .forEach((rarity) => {
      map[rarity] = createUncutShard(realm, rarity);
    });
  return map;
};

const produceRealmMap = (): Record<Realm, Record<Rarity, Item>> => {
  const map: Record<Realm, Record<Rarity, Item>> = {} as Record<Realm, Record<Rarity, Item>>;
  Object.values(realms).forEach((realm) => {
    map[realm] = produceRarityMap(realm);
  });
  return map;
};

export const uncutYuMaiShard: Record<Realm, Record<Rarity, Item>> = produceRealmMap();

export const uncutYuMaiShards = Object.values(uncutYuMaiShard).flatMap((rarityMap) =>
  Object.values(rarityMap),
);
