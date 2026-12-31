import { Buff } from '../../../../types/buff';
import { CombatPillItem } from '../../../../types/item';
import { expectedPowerPerMuscle } from '../../../../types/stat';

import icon from '../../../../assets/item/pill/innerFuryPill.png';
import { getScaledStat } from '../../../../util/entityUtils';
import { getToxicity } from '../../../../util/getToxicity';
import { Realm, realmToTier, realms } from '../../../../types/realm';
import { getPillRealmMultiplier } from '../../../../util/getPillRealmMultiplier';

const createBuff = (e: Realm): Buff => {
  return {
    name: `Inner Fury (${realmToTier[e]})`,
    icon: icon,
    canStack: true,
    buffType: 'Pill',
    stats: {
      power: {
        value: Math.floor(
          getScaledStat(e, 'Early', expectedPowerPerMuscle) * getPillRealmMultiplier(e) * 0.5,
        ),
        stat: undefined,
        isItem: true,
      },
    },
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

export const innerFuryPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.25),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e),
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Inner Fury Pill (${realmToTier[e]})`,
  description:
    'A pill that floods the consumers body with raging yang energy, temporarily increasing their power.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const innerFuryPillsPlus: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.25),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e),
      amount: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Inner Fury Pill+ (${realmToTier[e]})`,
  description:
    'A pill that floods the consumers body with raging yang energy, temporarily increasing their power.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const innerFuryPillsS: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.25),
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
  name: `Inner Fury Pill S (${realmToTier[e]})`,
  description:
    'A pill that floods the consumers body with raging yang energy, temporarily increasing their power.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const mysticInnerFuryPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.25),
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
  name: `Mystic Inner Fury Pill (${realmToTier[e]})`,
  description:
    'A pill that floods the consumers body with raging yang energy, temporarily increasing their power.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const innerFuryPillMap: Record<Realm, CombatPillItem> = innerFuryPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const innerFuryPillPlusMap: Record<Realm, CombatPillItem> = innerFuryPillsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const innerFuryPillSMap: Record<Realm, CombatPillItem> = innerFuryPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const mysticInnerFuryPillMap: Record<Realm, CombatPillItem> = mysticInnerFuryPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);
