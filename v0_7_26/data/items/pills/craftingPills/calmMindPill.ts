import { CraftingPillItem } from '../../../../types';
import { Realm, realmToTier, realms } from '../../../../types/realm';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/pill/calmMindPill.png';

export const calmMindPills: CraftingPillItem[] = realms.map((e) => {
  const toxicity = getToxicity(e, 0.3);

  return {
    pillKind: 'crafting',
    toxicity,
    effects: [
      {
        kind: 'createBuff',
        buff: {
          name: `Calming Mind Pill (${realmToTier[e]})`,
          icon: icon,
          canStack: true,
          stats: {
            stabilityCostReduction: {
              value: 15,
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
          displayLocation: 'avatar',
        },
        stacks: {
          value: 4,
          stat: undefined,
          isItem: true,
        },
      },
    ],
    kind: 'pill',
    name: `Calming Mind Pill (${realmToTier[e]})`,
    description:
      'A pill the puts the consumer into a trance like calm. By relaxing the mind you relax the movements, resulting in slower and less rushed actions.',
    icon: icon,
    stacks: 1,
    rarity: 'qitouched',
    realm: e,
  };
});

export const calmMindPillPluses: CraftingPillItem[] = realms.map((e) => {
  const toxicity = getToxicity(e, 0.3);

  return {
    pillKind: 'crafting',
    toxicity,
    effects: [
      {
        kind: 'createBuff',
        buff: {
          name: `Calming Mind Pill+ (${realmToTier[e]})`,
          icon: icon,
          canStack: true,
          stats: {
            stabilityCostReduction: {
              value: 20,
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
          displayLocation: 'avatar',
        },
        stacks: {
          value: 10,
          stat: undefined,
          isItem: true,
        },
      },
    ],
    kind: 'pill',
    name: `Calming Mind Pill+ (${realmToTier[e]})`,
    description:
      'A pill the puts the consumer into a trance like calm. By relaxing the mind you relax the movements, resulting in slower and less rushed actions.',
    icon: icon,
    stacks: 1,
    rarity: 'empowered',
    realm: e,
    valueTier: 1.5,
  };
});

export const calmMindPillSs: CraftingPillItem[] = realms.map((e) => {
  const toxicity = getToxicity(e, 0.3);

  return {
    pillKind: 'crafting',
    toxicity,
    effects: [
      {
        kind: 'createBuff',
        buff: {
          name: `Calming Mind Pill S (${realmToTier[e]})`,
          icon: icon,
          canStack: true,
          stats: {
            stabilityCostReduction: {
              value: 25,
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
          displayLocation: 'avatar',
        },
        stacks: {
          value: 12,
          stat: undefined,
          isItem: true,
        },
      },
    ],
    kind: 'pill',
    name: `Calming Mind Pill S (${realmToTier[e]})`,
    description:
      'A pill the puts the consumer into a trance like calm. By relaxing the mind you relax the movements, resulting in slower and less rushed actions.',
    icon: icon,
    stacks: 1,
    rarity: 'resplendent',
    realm: e,
    valueTier: 2.5,
  };
});

export const calmMindPillMap: Record<Realm, CraftingPillItem> = calmMindPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const calmMindPillPlusMap: Record<Realm, CraftingPillItem> = calmMindPillPluses.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const calmMindPillSMap: Record<Realm, CraftingPillItem> = calmMindPillSs.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const allCalmMindPills = [...calmMindPills, ...calmMindPillPluses, ...calmMindPillSs];
