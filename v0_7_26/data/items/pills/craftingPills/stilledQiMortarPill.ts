import { CraftingPillItem, Realm, realms, realmToTier } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/pill/stilledQiMortarPill.png';

const description =
  'A pill ground from dead-qi crystal harvested out of a fractured soul. While held in the hand, the inert qi within smothers stray fluctuations in the consumers craft, steadying every refinement they attempt.';

const makeStilledQiMortarPill = (
  realm: Realm,
  variant: '' | '+' | ' S',
  successChanceBonus: number,
  rarity: CraftingPillItem['rarity'],
  valueTier?: number,
): CraftingPillItem => {
  const name = `Stilled-Qi Mortar Pill${variant} (${realmToTier[realm]})`;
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
            successChanceBonus: {
              value: successChanceBonus,
              stat: undefined,
            },
          },
          effects: [],
          onFusion: [],
          onRefine: [
            {
              kind: 'addStack',
              stacks: {
                value: -1,
                stat: undefined,
              },
            },
          ],
          stacks: 1,
          displayLocation: 'completionRight',
        },
        stacks: {
          value: 4,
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

export const stilledQiMortarPills: CraftingPillItem[] = realms.map((e) =>
  makeStilledQiMortarPill(e, '', 0.25, 'qitouched'),
);

export const stilledQiMortarPillsPlus: CraftingPillItem[] = realms.map((e) =>
  makeStilledQiMortarPill(e, '+', 0.35, 'empowered', 1.5),
);

export const stilledQiMortarPillsS: CraftingPillItem[] = realms.map((e) =>
  makeStilledQiMortarPill(e, ' S', 0.5, 'resplendent', 2.5),
);

export const stilledQiMortarPillMap: Record<Realm, CraftingPillItem> = stilledQiMortarPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const stilledQiMortarPillPlusMap: Record<Realm, CraftingPillItem> =
  stilledQiMortarPillsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingPillItem>,
  );

export const stilledQiMortarPillSMap: Record<Realm, CraftingPillItem> =
  stilledQiMortarPillsS.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingPillItem>,
  );

export const allStilledQiMortarPills = [
  ...stilledQiMortarPills,
  ...stilledQiMortarPillsPlus,
  ...stilledQiMortarPillsS,
];
