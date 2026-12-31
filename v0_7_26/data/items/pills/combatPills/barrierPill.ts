import { getFlatHealth } from '../../../../util/battleLengthToTTK';
import { CombatPillItem } from '../../../../types/item';
import { Realm, realmToTier, realms } from '../../../../types/realm';

import icon from '../../../../assets/item/pill/barrierPill.png';

import { getToxicity } from '../../../../util/getToxicity';
import { getPillRealmMultiplier } from '../../../../util/getPillRealmMultiplier';

const getBarrierAmount = (realm: Realm, multiplier: number): number => {
  return Math.floor(getFlatHealth(realm, 'Early') * getPillRealmMultiplier(realm) * multiplier);
};

export const barrierPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: getBarrierAmount(e, 0.75),
        stat: undefined,
        isItem: true,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
  ],
  kind: 'pill',
  name: `Barrier Pill (${realmToTier[e]})`,
  description:
    'A pill that disperses qi throughout the consumers body, diffusing out of their pores to form a short-lived barrier just around their skin, temporarily protecting them from harm.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const barrierPillsPlus: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: getBarrierAmount(e, 1),
        stat: undefined,
        isItem: true,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
  ],
  kind: 'pill',
  name: `Barrier Pill+ (${realmToTier[e]})`,
  description:
    'A pill that disperses qi throughout the consumers body, diffusing out of their pores to form a short-lived barrier just around their skin, temporarily protecting them from harm.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const barrierPillsS: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: getBarrierAmount(e, 1.25),
        stat: undefined,
        isItem: true,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
  ],
  kind: 'pill',
  name: `Barrier Pill S (${realmToTier[e]})`,
  description:
    'A pill that disperses qi throughout the consumers body, diffusing out of their pores to form a short-lived barrier just around their skin, temporarily protecting them from harm.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const ancientBarrierPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: getBarrierAmount(e, 1.25),
        stat: undefined,
        isItem: true,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
  ],
  kind: 'pill',
  name: `Ancient Barrier Pill (${realmToTier[e]})`,
  description:
    'A pill that disperses qi throughout the consumers body, diffusing out of their pores to form a short-lived barrier just around their skin, temporarily protecting them from harm.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const mysticBarrierPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.5),
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: getBarrierAmount(e, 1.5),
        stat: undefined,
        isItem: true,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
  ],
  kind: 'pill',
  name: `Mystic Barrier Pill (${realmToTier[e]})`,
  description:
    'A pill that disperses qi throughout the consumers body, diffusing out of their pores to form a short-lived barrier just around their skin, temporarily protecting them from harm.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const barrierPillMap: Record<Realm, CombatPillItem> = barrierPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const barrierPillPlusMap: Record<Realm, CombatPillItem> = barrierPillsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const barrierPillSMap: Record<Realm, CombatPillItem> = barrierPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const ancientBarrierPillMap: Record<Realm, CombatPillItem> = ancientBarrierPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const mysticBarrierPillMap: Record<Realm, CombatPillItem> = mysticBarrierPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const allBarrierPills = [
  ...barrierPills,
  ...barrierPillsPlus,
  ...barrierPillsS,
  ...ancientBarrierPills,
  ...mysticBarrierPills,
];
