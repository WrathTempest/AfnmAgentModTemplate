// Long fuse, huge number of small hits. Each tiny shard gets chewed by flat
// DR a separate time, so this bomb favours opponents with low flat defense
// and feels weak against heavily armored ones.
import icon from '../../../assets/item/concoction/clusterBomb.png';
import { Buff, BuffEffect, ConcoctionItem, Realm, realms, realmToTier } from '../../../types';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { tr } from '../../../util/translation';

const FUSE = 3;
const HITS = 8;

const createBuff = (e: Realm, hitMult: number): Buff => {
  const hitDamage = getExpectedPlayerPower(e, 'Early') * hitMult;
  const clusterHits: BuffEffect[] = Array.from({ length: HITS }, () => ({
    kind: 'damageSelf',
    amount: { value: hitDamage, stat: undefined, isItem: true },
    condition: { kind: 'buff', buff: 'self', count: 1, mode: 'equal' },
  }));
  return {
    name: `Cluster Bomb (${realmToTier[e]})`,
    icon,
    canStack: true,
    allowMultipleInstances: true,
    stats: {},
    tooltip: `After <num>${FUSE}</num> rounds, deal <num>${HITS}</num> hits of {damageSelf.amount} damage.`,
    combatImage: {
      position: 'ground',
      image: icon,
      scale: 0.4,
    },
    onRoundEffects: [
      ...clusterHits,
      {
        kind: 'add',
        amount: { value: -1, stat: undefined },
      },
    ],
    stacks: 1,
  };
};

const description = tr(
  'A bundle of small sub-bombs lashed together with waxed twine, each one with its own tiny fuse threaded back to a shared cord. When the main fuse burns through the whole bundle comes apart in a rolling sequence of small blasts.',
);

export const clusterBombs: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 0.35),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Cluster Bomb (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const clusterBombsPlus: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 0.55),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Cluster Bomb+ (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const clusterBombsS: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 0.85),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Cluster Bomb S (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: e,
}));

const toMap = (arr: ConcoctionItem[]): Record<Realm, ConcoctionItem> =>
  arr.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ConcoctionItem>,
  );

export const clusterBombMap = toMap(clusterBombs);
export const clusterBombPlusMap = toMap(clusterBombsPlus);
export const clusterBombSMap = toMap(clusterBombsS);
