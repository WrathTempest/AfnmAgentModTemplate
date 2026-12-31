// Detonation applies a sustained burning DoT rather than landing one large
// hit. Quality scales the per-tick damage of the resulting fire.
import icon from '../../../assets/item/concoction/incendiaryBomb.png';
import { Buff, ConcoctionItem, Realm, realms, realmToTier } from '../../../types';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { tr } from '../../../util/translation';

const FUSE = 2;
const BURN_DURATION = 4;

const createBurningBuff = (e: Realm, tickMult: number): Buff => ({
  name: `Burning (${realmToTier[e]})`,
  icon,
  canStack: true,
  stats: {},
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: getExpectedPlayerPower(e, 'Early') * tickMult,
        stat: undefined,
        isItem: true,
      },
    },
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  stacks: 1,
});

const createBuff = (e: Realm, tickMult: number): Buff => {
  const burning = createBurningBuff(e, tickMult);
  return {
    name: `Incendiary Bomb (${realmToTier[e]})`,
    icon,
    canStack: true,
    allowMultipleInstances: true,
    stats: {},
    tooltip: `After <num>${FUSE}</num> rounds, apply <num>${BURN_DURATION}</num> [[${BURN_DURATION} | 1 : stack | stacks]] of <name>${burning.name}</name>.`,
    combatImage: {
      position: 'ground',
      image: icon,
      scale: 0.4,
    },
    onRoundEffects: [
      {
        kind: 'buffSelf',
        buff: burning,
        amount: { value: BURN_DURATION, stat: undefined },
        condition: { kind: 'buff', buff: 'self', count: 1, mode: 'equal' },
      },
      {
        kind: 'add',
        amount: { value: -1, stat: undefined },
      },
    ],
    stacks: 1,
  };
};

const description = tr(
  'A glass orb of pale yellow oil suspended above a slow-burning wick. The casing cracks before the wick reaches the oil, so the detonation is more of a long, clinging spill of flame than a single bang. Whatever it lands on stays alight.',
);

export const incendiaryBombs: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 0.7),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Incendiary Bomb (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const incendiaryBombsPlus: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 1.1),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Incendiary Bomb+ (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const incendiaryBombsS: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 1.8),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Incendiary Bomb S (${realmToTier[e]})`,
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

export const incendiaryBombMap = toMap(incendiaryBombs);
export const incendiaryBombPlusMap = toMap(incendiaryBombsPlus);
export const incendiaryBombSMap = toMap(incendiaryBombsS);
