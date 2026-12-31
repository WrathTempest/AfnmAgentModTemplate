import { CraftingPillItem, Realm, realms, realmToTier } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/pill/toxinCleansingPill.png';

export const toxinCleansingPillsBase: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: 0,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Toxin Cleansing Pill (${realmToTier[e]})`,
        icon: icon,
        canStack: true,
        stats: undefined,
        effects: [
          {
            kind: 'changeToxicity',
            amount: {
              value: Math.floor(getToxicity(e, 0.3) / 8),
              stat: undefined,
            },
          },
          {
            kind: 'addStack',
            stacks: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'avatar',
      },
      stacks: {
        value: 8,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Toxin Cleansing Pill (${realmToTier[e]})`,
  description:
    "A pill that targets the accumulated toxicity built up in the consumer's body. This pill slowly breaks down and ejects the toxins, allowing the consumer to utilize other pills once more.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const toxinCleansingPillsPlus: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: 0,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Toxin Cleansing Pill+ (${realmToTier[e]})`,
        icon: icon,
        canStack: true,
        stats: undefined,
        effects: [
          {
            kind: 'changeToxicity',
            amount: {
              value: Math.floor(getToxicity(e, 0.3) / 6),
              stat: undefined,
            },
          },
          {
            kind: 'addStack',
            stacks: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'avatar',
      },
      stacks: {
        value: 8,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Toxin Cleansing Pill+ (${realmToTier[e]})`,
  description:
    "A pill that targets the accumulated toxicity built up in the consumer's body. This pill slowly breaks down and ejects the toxins, allowing the consumer to utilize other pills once more.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
  valueTier: 1.5,
}));

export const toxinCleansingPillsS: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: 0,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Toxin Cleansing Pill S (${realmToTier[e]})`,
        icon: icon,
        canStack: true,
        stats: undefined,
        effects: [
          {
            kind: 'changeToxicity',
            amount: {
              value: Math.floor(getToxicity(e, 0.3) / 4),
              stat: undefined,
            },
          },
          {
            kind: 'addStack',
            stacks: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'avatar',
      },
      stacks: {
        value: 8,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Toxin Cleansing Pill S (${realmToTier[e]})`,
  description:
    "A pill that targets the accumulated toxicity built up in the consumer's body. This pill slowly breaks down and ejects the toxins, allowing the consumer to utilize other pills once more.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  valueTier: 2.5,
}));

export const toxinCleansingPillMap: Record<Realm, CraftingPillItem> =
  toxinCleansingPillsBase.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingPillItem>,
  );

export const toxinCleansingPillPlusMap: Record<Realm, CraftingPillItem> =
  toxinCleansingPillsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingPillItem>,
  );

export const toxinCleansingPillSMap: Record<Realm, CraftingPillItem> = toxinCleansingPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const toxinCleansingPills = [
  ...toxinCleansingPillsBase,
  ...toxinCleansingPillsPlus,
  ...toxinCleansingPillsS,
];
