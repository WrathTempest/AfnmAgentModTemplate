// Short-fuse, modest single-target detonation. Trades raw power for tempo.
import icon from '../../../assets/item/concoction/quickfuseBomb.png';
import { Buff, ConcoctionItem, Realm, realms, realmToTier } from '../../../types';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { tr } from '../../../util/translation';

const FUSE = 1;

const createBuff = (e: Realm, damageMult: number): Buff => ({
  name: `Quickfuse Bomb (${realmToTier[e]})`,
  icon,
  canStack: true,
  allowMultipleInstances: true,
  stats: {},
  tooltip: `After <num>${FUSE}</num> round, deal {damageSelf.amount} damage.`,
  combatImage: {
    position: 'ground',
    image: icon,
    scale: 0.35,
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
  'A palm-sized bomb with a fuse already cut down to a stub. Light it and throw fast, because it goes off almost the moment it lands. The casing is thin and the blast is small, but you do not have to wait for it.',
);

export const quickfuseBombs: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 0.8),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Quickfuse Bomb (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const quickfuseBombsPlus: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 1.3),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Quickfuse Bomb+ (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const quickfuseBombsS: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 2.2),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Quickfuse Bomb S (${realmToTier[e]})`,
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

export const quickfuseBombMap = toMap(quickfuseBombs);
export const quickfuseBombPlusMap = toMap(quickfuseBombsPlus);
export const quickfuseBombSMap = toMap(quickfuseBombsS);
