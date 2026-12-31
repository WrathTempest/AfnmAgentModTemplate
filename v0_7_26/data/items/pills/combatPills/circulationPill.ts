import { getFlatHealth } from '../../../../util/battleLengthToTTK';
import { Realm, Buff, realmToTier, CombatPillItem, realms } from '../../../../types';

import { getPillRealmMultiplier } from '../../../../util/getPillRealmMultiplier';
import { getTechniqueSlots } from '../../../../util/getTechniqueSlots';
import iconAsset from '../../../../assets/item/item/circulationPill.png';
import { getToxicity } from '../../../../util/getToxicity';
import { bloomSaturation } from '../../../mine/yuMai/bloomSaturation';

const getHealingAmount = (realm: Realm, multiplier: number): number => {
  return Math.floor(getFlatHealth(realm, 'Early') * getPillRealmMultiplier(realm) * multiplier);
};

const createBuff = (realm: Realm, overhealPercent: number): Buff => {
  return {
    name: `Circulation (${realmToTier[realm]})`,
    icon: iconAsset,
    canStack: true,
    buffType: 'Pill',
    stats: {
      overheal: {
        value: overhealPercent,
        stat: undefined,
      },
    },
    beforeTechniqueEffects: [
      {
        kind: 'heal',
        amount: {
          value: getHealingAmount(realm, 0.15 / (getTechniqueSlots(realm) * 3)),
          stat: undefined,
          isItem: true,
        },
      },
    ],
    onRoundEffects: [
      {
        kind: 'add',
        amount: {
          value: -1,
          stat: undefined,
        },
      },
    ],
    stacks: 1,
  };
};

export const circulationPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e, 10),
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Circulation Pill (${realmToTier[e]})`,
  description:
    'A pill that circulates qi through the body, mending flesh and expelling the excess as a repulsive aura of qi.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const circulationPillsPlus: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e, 20),
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Circulation Pill+ (${realmToTier[e]})`,
  description:
    'A pill that circulates qi through the body, mending flesh and expelling the excess as a repulsive aura of qi.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const circulationPillsS: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e, 30),
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Circulation Pill S (${realmToTier[e]})`,
  description:
    'A pill that circulates qi through the body, mending flesh and expelling the excess as a repulsive aura of qi.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const bloomedCirculationPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e, 30),
      amount: {
        value: 9,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: bloomSaturation,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Bloomed Circulation Pill (${realmToTier[e]})`,
  description:
    'A pill that circulates qi through the body, mending flesh and expelling the excess as a repulsive aura of qi. This particular pill has been saturated with the jade corruption, and pulses with a bloom-tainted energy.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: e,
}));

export const circulationPillMap: Record<Realm, CombatPillItem> = circulationPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const circulationPillPlusMap: Record<Realm, CombatPillItem> = circulationPillsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const circulationPillSMap: Record<Realm, CombatPillItem> = circulationPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const bloomedCirculationPillMap: Record<Realm, CombatPillItem> =
  bloomedCirculationPills.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CombatPillItem>,
  );

export const allCirculationPills: CombatPillItem[] = [
  ...circulationPills,
  ...circulationPillsPlus,
  ...circulationPillsS,
  ...bloomedCirculationPills,
];
