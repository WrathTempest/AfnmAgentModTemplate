import { Buff } from '../../../../types/buff';
import { CombatPillItem } from '../../../../types/item';
import { Realm, realmToTier, realms } from '../../../../types/realm';
import { expectedPowerPerMuscle } from '../../../../types/stat';
import { getScaledStat } from '../../../../util/entityUtils';
import { getToxicity } from '../../../../util/getToxicity';

import icon from '../../../../assets/item/pill/copperedgePill.png';
import { getPillRealmMultiplier } from '../../../../util/getPillRealmMultiplier';

const createBuff = (e: Realm): Buff => {
  return {
    name: `Copperedge (${realmToTier[e]})`,
    icon: icon,
    canStack: true,
    buffType: 'Pill',
    stats: {
      power: {
        value: Math.floor(
          getScaledStat(e, 'Early', expectedPowerPerMuscle) * getPillRealmMultiplier(e) * 0.75,
        ),
        stat: undefined,
        isItem: true,
      },
      vulnerability: {
        value: 30,
        stat: undefined,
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

export const copperedgePills: CombatPillItem[] = realms.map((e) => ({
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
  name: `Copperedge Pill (${realmToTier[e]})`,
  description:
    'By flooding the consumers body with power derived from qi-enhanced copper, this pill allows for the delivery of a deadly flurry of destruction. However, such strength leaves the body vulnerable to damage, and even the slightest hit can prove devastating.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const copperedgePillsPlus: CombatPillItem[] = realms.map((e) => ({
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
  name: `Copperedge Pill+ (${realmToTier[e]})`,
  description:
    'By flooding the consumers body with power derived from qi-enhanced copper, this pill allows for the delivery of a deadly flurry of destruction. However, such strength leaves the body vulnerable to damage, and even the slightest hit can prove devastating.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const copperedgePillMap: Record<Realm, CombatPillItem> = copperedgePills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const copperedgePillPlusMap: Record<Realm, CombatPillItem> = copperedgePillsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const copperedgePillsS: CombatPillItem[] = realms.map((e) => ({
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
  name: `Copperedge Pill S (${realmToTier[e]})`,
  description:
    'By flooding the consumers body with power derived from qi-enhanced copper, this pill allows for the delivery of a deadly flurry of destruction. However, such strength leaves the body vulnerable to damage, and even the slightest hit can prove devastating.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const copperedgePillSMap: Record<Realm, CombatPillItem> = copperedgePillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);
