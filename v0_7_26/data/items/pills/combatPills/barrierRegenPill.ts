import { getFlatHealth } from '../../../../util/battleLengthToTTK';
import { CombatPillItem } from '../../../../types/item';
import image from '../../../../assets/item/pill/barrierRegenPill.png';
import { Realm, realmToTier, realms } from '../../../../types/realm';

import { Buff } from '../../../../types/buff';

import { getToxicity } from '../../../../util/getToxicity';
import { getTechniqueSlots } from '../../../../util/getTechniqueSlots';
import { getPillRealmMultiplier } from '../../../../util/getPillRealmMultiplier';

const getHealingAmount = (realm: Realm, multiplier: number): number => {
  return Math.floor(getFlatHealth(realm, 'Early') * getPillRealmMultiplier(realm) * multiplier);
};

const createBuff = (realm: Realm): Buff => {
  return {
    name: `Replenishment (${realmToTier[realm]})`,
    icon: image,
    canStack: true,
    buffType: 'Pill',
    stats: undefined,
    beforeTechniqueEffects: [
      {
        kind: 'barrier',
        amount: {
          value: Math.round(getHealingAmount(realm, 0.6 / (getTechniqueSlots(realm) * 3))),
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

export const replenishmentPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e),
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Replenishment Pill (${realmToTier[e]})`,
  description:
    'A pill that promotes the replenishment of qi, allowing for the continual emission of protective barriers.',
  icon: image,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const replenishmentPillsPlus: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e),
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Replenishment Pill+ (${realmToTier[e]})`,
  description:
    'A pill that promotes the replenishment of qi, allowing for the continual emission of protective barriers.',
  icon: image,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const replenishmentPillsS: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e),
      amount: {
        value: 7,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Replenishment Pill S (${realmToTier[e]})`,
  description:
    'A pill that promotes the replenishment of qi, allowing for the continual emission of protective barriers.',
  icon: image,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const replenishmentPillMap: Record<Realm, CombatPillItem> = replenishmentPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const replenishmentPillPlusMap: Record<Realm, CombatPillItem> =
  replenishmentPillsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CombatPillItem>,
  );

export const replenishmentPillSMap: Record<Realm, CombatPillItem> = replenishmentPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const allReplenishmentPills = [
  ...replenishmentPills,
  ...replenishmentPillsPlus,
  ...replenishmentPillsS,
];
