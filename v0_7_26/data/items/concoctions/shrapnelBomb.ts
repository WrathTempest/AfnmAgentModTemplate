// Multi-hit detonation bomb: when the fuse expires it tears the target with
// four shrapnel hits. Each hit is small and bites harder against flat DR.
import icon from '../../../assets/item/concoction/shrapnelBomb.png';
import { Buff, BuffEffect, ConcoctionItem, Realm, realms, realmToTier } from '../../../types';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { tr } from '../../../util/translation';

const FUSE = 2;
const HITS = 4;

const createBuff = (e: Realm, hitMult: number): Buff => {
  const hitDamage = getExpectedPlayerPower(e, 'Early') * hitMult;
  const shrapnelHits: BuffEffect[] = Array.from({ length: HITS }, () => ({
    kind: 'damageSelf',
    amount: { value: hitDamage, stat: undefined, isItem: true },
    condition: { kind: 'buff', buff: 'self', count: 1, mode: 'equal' },
    statChanges: {
      critchance: {
        value: 30,
        stat: undefined,
      },
    },
  }));
  return {
    name: `Shrapnel Bomb (${realmToTier[e]})`,
    icon,
    canStack: true,
    allowMultipleInstances: true,
    stats: {},
    tooltip: `After <num>${FUSE}</num> rounds, deal <num>${HITS}</num> hits of {damageSelf.amount} damage. This damage has <num>+30%</num> critical chance.`,
    combatImage: {
      position: 'ground',
      image: icon,
      scale: 0.4,
    },
    onRoundEffects: [
      ...shrapnelHits,
      {
        kind: 'add',
        amount: { value: -1, stat: undefined },
      },
    ],
    stacks: 1,
  };
};

const description = tr(
  'A bomb wrapped in iron filings, broken pottery, and twisted scraps of wire. When it bursts it scatters a storm of cutting fragments, each one biting deeper through armor than a single hammer-blow could.',
);

export const shrapnelBombs: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 0.6),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Shrapnel Bomb (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const shrapnelBombsPlus: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 0.9),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Shrapnel Bomb+ (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const shrapnelBombsS: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 1.4),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Shrapnel Bomb S (${realmToTier[e]})`,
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

export const shrapnelBombMap = toMap(shrapnelBombs);
export const shrapnelBombPlusMap = toMap(shrapnelBombsPlus);
export const shrapnelBombSMap = toMap(shrapnelBombsS);
