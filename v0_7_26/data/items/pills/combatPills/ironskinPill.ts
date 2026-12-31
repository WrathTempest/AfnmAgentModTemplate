import icon from '../../../../assets/item/pill/ironskinPill.png';
import { Buff } from '../../../../types/buff';
import { CombatPillItem } from '../../../../types/item';
import { Realm, realmToTier, realms } from '../../../../types/realm';
import { expectedDefensePerSkin } from '../../../../types/stat';
import { getScaledStat } from '../../../../util/entityUtils';
import { getPillRealmMultiplier } from '../../../../util/getPillRealmMultiplier';
import { getToxicity } from '../../../../util/getToxicity';

const createBuff = (e: Realm): Buff => {
  return {
    name: `Ironskin (${realmToTier[e]})`,
    icon: icon,
    canStack: true,
    buffType: 'Pill',
    stats: {
      defense: {
        value: Math.floor(
          getScaledStat(e, 'Early', expectedDefensePerSkin) * getPillRealmMultiplier(e),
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

export const ironskinPills: CombatPillItem[] = realms.map((e) => ({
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
  name: `Ironskin Pill (${realmToTier[e]})`,
  description: 'A pill that hardens the consumers skin, increasing their resistance to damage.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const ironskinPillsPlus: CombatPillItem[] = realms.map((e) => ({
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
  name: `Ironskin Pill+ (${realmToTier[e]})`,
  description: 'A pill that hardens the consumers skin, increasing their resistance to damage.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const ironskinPillsS: CombatPillItem[] = realms.map((e) => ({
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
  name: `Ironskin Pill S (${realmToTier[e]})`,
  description: 'A pill that hardens the consumers skin, increasing their resistance to damage.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const mysticIronskinPills: CombatPillItem[] = realms.map((e) => ({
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
  name: `Mystic Ironskin Pill (${realmToTier[e]})`,
  description: 'A pill that hardens the consumers skin, increasing their resistance to damage.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const ironskinPillMap: Record<Realm, CombatPillItem> = ironskinPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const ironskinPillPlusMap: Record<Realm, CombatPillItem> = ironskinPillsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const ironskinPillSMap: Record<Realm, CombatPillItem> = ironskinPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const mysticIronskinPillMap: Record<Realm, CombatPillItem> = mysticIronskinPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);
