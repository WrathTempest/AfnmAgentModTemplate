// Long-fuse, very high single-target damage. The trade is patience: the fuse
// burns for four rounds before detonation, leaving time for the target to
// finish the fight first.
import icon from '../../../assets/item/concoction/slowburnBomb.png';
import { Buff, ConcoctionItem, Realm, realms, realmToTier } from '../../../types';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { tr } from '../../../util/translation';

const FUSE = 4;

const createBuff = (e: Realm, damageMult: number): Buff => ({
  name: `Slowburn Bomb (${realmToTier[e]})`,
  icon,
  canStack: true,
  allowMultipleInstances: true,
  stats: {},
  tooltip: `After <num>${FUSE}</num> rounds, deal {damageSelf.amount} damage.`,
  combatImage: {
    position: 'ground',
    image: icon,
    scale: 0.45,
  },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: getExpectedPlayerPower(e, 'Early') * damageMult,
        stat: undefined,
        isItem: true,
      },
      condition: { kind: 'buff', buff: 'self', count: 1, mode: 'equal' },
    },
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  stacks: 1,
});

const description = tr(
  'A dense iron casing welded shut around a slow-burning core. The fuse glows dull and steady, drawing low for a long while before the casing finally tears itself apart with a sound that carries through stone.',
);

export const slowburnBombs: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 3.0),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Slowburn Bomb (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const slowburnBombsPlus: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 4.5),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Slowburn Bomb+ (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const slowburnBombsS: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 7.0),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Slowburn Bomb S (${realmToTier[e]})`,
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

export const slowburnBombMap = toMap(slowburnBombs);
export const slowburnBombPlusMap = toMap(slowburnBombsPlus);
export const slowburnBombSMap = toMap(slowburnBombsS);
