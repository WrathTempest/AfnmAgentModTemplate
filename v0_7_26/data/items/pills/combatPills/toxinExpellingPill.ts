import { CombatPillItem } from '../../../../types/item';
import image from '../../../../assets/item/pill/toxinExpellingPill.png';
import { Realm, realmToTier, realms } from '../../../../types/realm';
import { Buff } from '../../../../types/buff';
import { getToxicity } from '../../../../util/getToxicity';

const createBuff = (realm: Realm): Buff => {
  return {
    name: `Toxin Expelling (${realmToTier[realm]})`,
    icon: image,
    canStack: true,
    buffType: 'Pill',
    stats: undefined,
    onRoundStartEffects: [
      {
        kind: 'cleanseToxicity',
        amount: {
          value: Math.floor(getToxicity(realm, 0.1)),
          stat: undefined,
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

export const toxinExpellingPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: 0,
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
  name: `Toxin Expelling Pill (${realmToTier[e]})`,
  description:
    'A fascinating pill, when imbibed it reacts with the existing toxins within the body and burns them back into qi. The byproducts of this reaction are pushed to the surface and expelled, leaving the user with a faint stinking sheen of impurities.',
  icon: image,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const toxinExpellingPillsPlus: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: 0,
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
  name: `Toxin Expelling Pill+ (${realmToTier[e]})`,
  description:
    'A fascinating pill, when imbibed it reacts with the existing toxins within the body and burns them back into qi. The byproducts of this reaction are pushed to the surface and expelled, leaving the user with a faint stinking sheen of impurities.',
  icon: image,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const toxinExpellingPillsS: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: 0,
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
  name: `Toxin Expelling Pill S (${realmToTier[e]})`,
  description:
    'A fascinating pill, when imbibed it reacts with the existing toxins within the body and burns them back into qi. The byproducts of this reaction are pushed to the surface and expelled, leaving the user with a faint stinking sheen of impurities.',
  icon: image,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const toxinExpellingPillMap: Record<Realm, CombatPillItem> = toxinExpellingPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const toxinExpellingPillPlusMap: Record<Realm, CombatPillItem> =
  toxinExpellingPillsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CombatPillItem>,
  );

export const toxinExpellingPillSMap: Record<Realm, CombatPillItem> = toxinExpellingPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const allToxinExpellingPills = [
  ...toxinExpellingPills,
  ...toxinExpellingPillsPlus,
  ...toxinExpellingPillsS,
];
