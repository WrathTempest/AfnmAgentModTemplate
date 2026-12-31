import { Buff, CombatPillItem, Realm, realms, realmToTier } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';

import icon from '../../../../assets/item/pill/jadeBodyPill.png';

import { bloomSaturation } from '../../../mine/yuMai/bloomSaturation';

const createBuff = (e: Realm): Buff => {
  return {
    name: `Jade Body (${realmToTier[e]})`,
    icon: icon,
    canStack: true,
    buffType: 'Pill',
    stats: {
      dr: {
        value: realms.indexOf(e) * 3,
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

export const jadeBodyPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.25),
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
  name: `Jade Body Pill (${realmToTier[e]})`,
  description:
    'A pill that partially transmutes vulnerable parts of a cultivators body into hardy jade, deflecting damage that could otherwise prove lethal.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const jadeBodyPillsPlus: CombatPillItem[] = realms.map((e) => ({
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
  name: `Jade Body Pill+ (${realmToTier[e]})`,
  description:
    'A pill that partially transmutes vulnerable parts of a cultivators body into hardy jade, deflecting damage that could otherwise prove lethal.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const jadeBodyPillsS: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.25),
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
  name: `Jade Body Pill S (${realmToTier[e]})`,
  description:
    'A pill that partially transmutes vulnerable parts of a cultivators body into hardy jade, deflecting damage that could otherwise prove lethal.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const bloomedJadeBodyPills: CombatPillItem[] = realms.map((e) => ({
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
  name: `Bloomed Jade Body Pill (${realmToTier[e]})`,
  description:
    'A pill that partially transmutes vulnerable parts of a cultivators body into hardy jade, deflecting damage that could otherwise prove lethal. This particular pill has been saturated with the jade corruption, and pulses with a bloom-tainted energy.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: e,
}));

export const jadeBodyPillMap: Record<Realm, CombatPillItem> = jadeBodyPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const jadeBodyPillPlusMap: Record<Realm, CombatPillItem> = jadeBodyPillsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const jadeBodyPillSMap: Record<Realm, CombatPillItem> = jadeBodyPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const bloomedJadeBodyPillMap: Record<Realm, CombatPillItem> = bloomedJadeBodyPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const allJadeBodyPills = [
  ...jadeBodyPills,
  ...jadeBodyPillsPlus,
  ...jadeBodyPillsS,
  ...bloomedJadeBodyPills,
];
