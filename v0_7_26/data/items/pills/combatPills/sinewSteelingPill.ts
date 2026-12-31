import { getFlatHealth } from '../../../../util/battleLengthToTTK';
import { CombatPillItem } from '../../../../types/item';
import { Realm, realmToTier, realms } from '../../../../types/realm';
import { Buff } from '../../../../types/buff';

import { getToxicity } from '../../../../util/getToxicity';
import { getPillRealmMultiplier } from '../../../../util/getPillRealmMultiplier';

import icon from '../../../../assets/item/pill/sinewSteelingPill.png';

const description =
  'A pill bound around strands of spirit sinew drawn out of a fractured soul. The sinew snaps tight across the consumers skin on consumption, and for some time after, any further protective qi they raise hardens thicker than usual.';

const getBarrierAmount = (realm: Realm, multiplier: number): number => {
  return Math.floor(getFlatHealth(realm, 'Early') * getPillRealmMultiplier(realm) * multiplier);
};

const createBuff = (realm: Realm, barrierBoost: number): Buff => ({
  name: `Sinew Steeling (${realmToTier[realm]})`,
  icon,
  canStack: true,
  buffType: 'Pill',
  stats: {
    barrierBoost: {
      value: barrierBoost,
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
});

export const sinewSteelingPills: CombatPillItem[] = realms.map((e) => {
  const name = `Sinew Steeling Pill (${realmToTier[e]})`;
  return {
    pillKind: 'combat',
    toxicity: getToxicity(e, 0.3),
    effects: [
      {
        kind: 'barrier',
        amount: {
          value: getBarrierAmount(e, 0.5),
          stat: undefined,
          isItem: true,
        },
      },
      {
        kind: 'buffSelf',
        buff: createBuff(e, 10),
        amount: { value: 4, stat: undefined },
      },
    ],
    kind: 'pill',
    name,
    description,
    icon,
    stacks: 1,
    rarity: 'qitouched',
    realm: e,
  };
});

export const sinewSteelingPillsPlus: CombatPillItem[] = realms.map((e) => {
  const name = `Sinew Steeling Pill+ (${realmToTier[e]})`;
  return {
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
        kind: 'buffSelf',
        buff: createBuff(e, 15),
        amount: { value: 4, stat: undefined },
      },
    ],
    kind: 'pill',
    name,
    description,
    icon,
    stacks: 1,
    rarity: 'empowered',
    realm: e,
    valueTier: 1.5,
  };
});

export const sinewSteelingPillsS: CombatPillItem[] = realms.map((e) => {
  const name = `Sinew Steeling Pill S (${realmToTier[e]})`;
  return {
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
        kind: 'buffSelf',
        buff: createBuff(e, 20),
        amount: { value: 4, stat: undefined },
      },
    ],
    kind: 'pill',
    name,
    description,
    icon,
    stacks: 1,
    rarity: 'resplendent',
    realm: e,
    valueTier: 2.5,
  };
});

export const sinewSteelingPillMap: Record<Realm, CombatPillItem> = sinewSteelingPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const sinewSteelingPillPlusMap: Record<Realm, CombatPillItem> =
  sinewSteelingPillsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CombatPillItem>,
  );

export const sinewSteelingPillSMap: Record<Realm, CombatPillItem> = sinewSteelingPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const allSinewSteelingPills = [
  ...sinewSteelingPills,
  ...sinewSteelingPillsPlus,
  ...sinewSteelingPillsS,
];
