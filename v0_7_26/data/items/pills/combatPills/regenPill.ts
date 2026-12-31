import { getFlatHealth } from '../../../../util/battleLengthToTTK';
import { CombatPillItem } from '../../../../types/item';
import image from '../../../../assets/item/pill/regenPill.png';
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
    name: `Regeneration (${realmToTier[realm]})`,
    icon: image,
    canStack: true,
    buffType: 'Pill',
    stats: undefined,
    beforeTechniqueEffects: [
      {
        kind: 'heal',
        amount: {
          value: getHealingAmount(realm, 0.3 / (getTechniqueSlots(realm) * 3)),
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

export const regenPills: CombatPillItem[] = realms.map((e) => ({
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
  name: `Regeneration Pill (${realmToTier[e]})`,
  description:
    'A pill with healing properties, that allows damaged flesh and broken bones to rapidly knit themselves back together.',
  icon: image,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const regenPillsPlus: CombatPillItem[] = realms.map((e) => ({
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
  name: `Regeneration Pill+ (${realmToTier[e]})`,
  description:
    'A pill with healing properties, that allows damaged flesh and broken bones to rapidly knit themselves back together.',
  icon: image,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const regenPillsS: CombatPillItem[] = realms.map((e) => ({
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
  name: `Regeneration Pill S (${realmToTier[e]})`,
  description:
    'A pill with healing properties, that allows damaged flesh and broken bones to rapidly knit themselves back together.',
  icon: image,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const ancientRegenPills: CombatPillItem[] = realms.map((e) => ({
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
  name: `Ancient Regeneration Pill (${realmToTier[e]})`,
  description:
    'A pill with healing properties, that allows damaged flesh and broken bones to rapidly knit themselves back together. This pill was concocted eons ago, and has absorbed centuries of qi to enhance its effects.',
  icon: image,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const regenPillMap: Record<Realm, CombatPillItem> = regenPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const regenPillPlusMap: Record<Realm, CombatPillItem> = regenPillsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const regenPillSMap: Record<Realm, CombatPillItem> = regenPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const ancientRegenPillMap: Record<Realm, CombatPillItem> = ancientRegenPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);
