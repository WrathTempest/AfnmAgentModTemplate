// Delayed-detonation bomb: applies a fused buff that explodes for big damage
// when the fuse ticks down to 1. Each instance carries its own fuse.
import icon from '../../../assets/item/concoction/firecrackerBomb.png';
import { Buff, ConcoctionItem, Realm, realms, realmToTier } from '../../../types';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { tr } from '../../../util/translation';

const FUSE = 2;

const createBuff = (e: Realm, damageMult: number): Buff => ({
  name: `Firecracker Bomb (${realmToTier[e]})`,
  icon,
  canStack: true,
  allowMultipleInstances: true,
  stats: {},
  tooltip: `After <num>${FUSE}</num> rounds, take {damageSelf.amount} damage and gain {buffSelf.amount} of {buffSelf.buff}.`,
  combatImage: {
    position: 'ground',
    image: icon,
    scale: 0.4,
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
      kind: 'buffSelf',
      buff: {
        name: 'Firecracker Concussion',
        icon: icon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
            isItem: true,
          },
        },
        stacks: 1,
        onRoundEffects: [
          {
            kind: 'add',
            amount: { value: -1, stat: undefined },
          },
        ],
      },
      amount: {
        value: 3,
        stat: undefined,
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
  'A clay sphere packed tight with volatile reagents and capped with a slow-burning fuse. Hurled at a target it sticks to them, hisses for a moment, then bursts apart in a single concussive blast.',
);

export const firecrackerBombs: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 1.5),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Firecracker Bomb (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const firecrackerBombsPlus: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 2.2),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Firecracker Bomb+ (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const firecrackerBombsS: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e, 3.5),
      amount: { value: FUSE, stat: undefined, cantUpgrade: true },
    },
  ],
  kind: 'concoction',
  name: `Firecracker Bomb S (${realmToTier[e]})`,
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

export const firecrackerBombMap = toMap(firecrackerBombs);
export const firecrackerBombPlusMap = toMap(firecrackerBombsPlus);
export const firecrackerBombSMap = toMap(firecrackerBombsS);
