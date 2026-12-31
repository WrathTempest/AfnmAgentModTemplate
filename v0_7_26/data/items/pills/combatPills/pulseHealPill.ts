import { getFlatHealth } from '../../../../util/battleLengthToTTK';
import { CombatPillItem } from '../../../../types/item';
import image from '../../../../assets/item/pill/pulseHealPill.png';
import { Realm, realmToTier, realms } from '../../../../types/realm';

import { Buff } from '../../../../types/buff';

import { getToxicity } from '../../../../util/getToxicity';
import { getPillRealmMultiplier } from '../../../../util/getPillRealmMultiplier';

const getHealingAmount = (realm: Realm, multiplier: number): number => {
  return Math.floor(getFlatHealth(realm, 'Early') * getPillRealmMultiplier(realm) * multiplier);
};

const createBuff = (realm: Realm): Buff => {
  return {
    name: `Pulsed Healing (${realmToTier[realm]})`,
    icon: image,
    canStack: true,
    buffType: 'Pill',
    stats: undefined,
    onRoundEffects: [
      {
        kind: 'heal',
        amount: {
          value: getHealingAmount(realm, 0.15),
          stat: undefined,
          isItem: true,
        },
      },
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

export const pulseHealPills: CombatPillItem[] = realms.map((e) => ({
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
  name: `Pulsed Healing Pill (${realmToTier[e]})`,
  description:
    'A pill with healing properties, designed to release its power in waves that restore great swathes of damage.',
  icon: image,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const pulseHealPillsPlus: CombatPillItem[] = realms.map((e) => ({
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
  name: `Pulsed Healing Pill+ (${realmToTier[e]})`,
  description:
    'A pill with healing properties, designed to release its power in waves that restore great swathes of damage.',
  icon: image,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const pulseHealPillsS: CombatPillItem[] = realms.map((e) => ({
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
  name: `Pulsed Healing Pill S (${realmToTier[e]})`,
  description:
    'A pill with healing properties, designed to release its power in waves that restore great swathes of damage.',
  icon: image,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const ancientPulseHealPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e),
      amount: {
        value: 8,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Ancient Pulsed Healing Pill (${realmToTier[e]})`,
  description:
    'A pill with healing properties, designed to release its power in waves that restore great swathes of damage. This pill was concocted eons ago, and has absorbed centuries of qi to enhance its effects.',
  icon: image,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const pulseHealPillMap: Record<Realm, CombatPillItem> = pulseHealPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const pulseHealPillPlusMap: Record<Realm, CombatPillItem> = pulseHealPillsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const pulseHealPillSMap: Record<Realm, CombatPillItem> = pulseHealPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const ancientPulseHealPillMap: Record<Realm, CombatPillItem> = ancientPulseHealPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);
