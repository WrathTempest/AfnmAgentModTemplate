import { CraftingPillItem, Realm, realms, realmToTier } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/pill/bonePrecisionPill.png';

const description =
  'A pill ground from soulbone sliver harvested out of a fractured soul. The bone fragments lend the consumers hands an uncanny accuracy across each action of a craft, finding the precise points where qi must be guided.';

const makeBonePrecisionPill = (
  realm: Realm,
  variant: '' | '+' | ' S',
  critchance: number,
  rarity: CraftingPillItem['rarity'],
  valueTier?: number,
): CraftingPillItem => {
  const name = `Bone-Precision Pill${variant} (${realmToTier[realm]})`;
  const pill: CraftingPillItem = {
    pillKind: 'crafting',
    toxicity: getToxicity(realm, 0.3),
    effects: [
      {
        kind: 'createBuff',
        buff: {
          name,
          icon,
          canStack: true,
          stats: {
            critchance: {
              value: critchance,
              stat: undefined,
            },
          },
          effects: [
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
          displayLocation: 'perfectionRight',
        },
        stacks: {
          value: 5,
          stat: undefined,
          isItem: true,
        },
      },
    ],
    kind: 'pill',
    name,
    description,
    icon,
    stacks: 1,
    rarity,
    realm,
  };
  if (valueTier !== undefined) {
    pill.valueTier = valueTier;
  }
  return pill;
};

export const bonePrecisionPills: CraftingPillItem[] = realms.map((e) =>
  makeBonePrecisionPill(e, '', 25, 'qitouched'),
);

export const bonePrecisionPillsPlus: CraftingPillItem[] = realms.map((e) =>
  makeBonePrecisionPill(e, '+', 35, 'empowered', 1.5),
);

export const bonePrecisionPillsS: CraftingPillItem[] = realms.map((e) =>
  makeBonePrecisionPill(e, ' S', 50, 'resplendent', 2.5),
);

export const bonePrecisionPillMap: Record<Realm, CraftingPillItem> = bonePrecisionPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const bonePrecisionPillPlusMap: Record<Realm, CraftingPillItem> =
  bonePrecisionPillsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingPillItem>,
  );

export const bonePrecisionPillSMap: Record<Realm, CraftingPillItem> = bonePrecisionPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const allBonePrecisionPills = [
  ...bonePrecisionPills,
  ...bonePrecisionPillsPlus,
  ...bonePrecisionPillsS,
];
