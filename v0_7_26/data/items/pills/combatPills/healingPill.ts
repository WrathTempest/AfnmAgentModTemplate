import { getFlatHealth } from '../../../../util/battleLengthToTTK';
import { CombatPillItem } from '../../../../types/item';
import { Realm, realmToTier, realms } from '../../../../types/realm';

import icon from '../../../../assets/item/pill/healingPill.png';

import { getToxicity } from '../../../../util/getToxicity';
import { getPillRealmMultiplier } from '../../../../util/getPillRealmMultiplier';

const getHealingAmount = (realm: Realm, multiplier: number): number => {
  return Math.floor(getFlatHealth(realm, 'Early') * getPillRealmMultiplier(realm) * multiplier);
};

export const healingPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'heal',
      amount: {
        value: getHealingAmount(e, 0.15),
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'pill',
  name: `Healing Pill (${realmToTier[e]})`,
  description:
    'A pill with fast healing properties, suitable for consumption during combat. Has a high toxicity, so only a few can be consumed at once.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const healingPillsPlus: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'heal',
      amount: {
        value: getHealingAmount(e, 0.25),
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'pill',
  name: `Healing Pill+ (${realmToTier[e]})`,
  description:
    'A pill with fast healing properties, suitable for consumption during combat. Has a high toxicity, so only a few can be consumed at once.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const healingPillsS: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'heal',
      amount: {
        value: getHealingAmount(e, 0.35),
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'pill',
  name: `Healing Pill S (${realmToTier[e]})`,
  description:
    'A pill with fast healing properties, suitable for consumption during combat. Has a high toxicity, so only a few can be consumed at once.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const ancientHealingPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'heal',
      amount: {
        value: getHealingAmount(e, 0.35),
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'pill',
  name: `Ancient Healing Pill (${realmToTier[e]})`,
  description:
    'A pill with fast healing properties, suitable for consumption during combat. Has a high toxicity, so only a few can be consumed at once. This pill was concocted eons ago, and has absorbed centuries of qi to enhance its effects.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const mysticHealingPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.5),
  effects: [
    {
      kind: 'heal',
      amount: {
        value: getHealingAmount(e, 0.5),
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'pill',
  name: `Mystic Healing Pill (${realmToTier[e]})`,
  description:
    'A pill with fast healing properties, suitable for consumption during combat. Has a high toxicity, so only a few can be consumed at once. This pill was formed from the strange energies of a Mystical Region, and consumption has wonderous but corruptive effects.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const healingPillMap: Record<Realm, CombatPillItem> = healingPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const healingPillPlusMap: Record<Realm, CombatPillItem> = healingPillsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const healingPillSMap: Record<Realm, CombatPillItem> = healingPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const ancientHealingPillMap: Record<Realm, CombatPillItem> = ancientHealingPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const mysticHealingPillMap: Record<Realm, CombatPillItem> = mysticHealingPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);
