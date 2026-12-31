import { CraftingPillItem } from '../../../../types/item';
import { getScaledStat } from '../../../../util/entityUtils';
import { getToxicity } from '../../../../util/getToxicity';

import icon from '../../../../assets/item/pill/intensityPill.png';
import { expectedIntensityPerMuscle } from '../../../../types/stat';
import { Realm, realmToTier, realms } from '../../../../types/realm';
import { getRealmCraftSkillMult } from '../../../../util/deriveRecipeDifficulty';

export const intensityPills: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Intensity Pill (${realmToTier[e]})`,
        icon: icon,
        canStack: true,
        stats: {
          intensity: {
            value: Math.floor(
              getScaledStat(e, e === 'bodyForging' ? 'Late' : 'Early', expectedIntensityPerMuscle) *
                getRealmCraftSkillMult(e, 'Late'),
            ),
            stat: undefined,
            isItem: true,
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
        displayLocation: 'completionRight',
      },
      stacks: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Intensity Pill (${realmToTier[e]})`,
  description:
    'A pill that temporarily heightens the consumers Qi Intensity. Though some crafters can remove even the faintest of impurities, such skill does not matter if they cannot bring the final fusion to a close. This pill aids them.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
  valueTier: 4,
}));

export const intensityPillMap: Record<Realm, CraftingPillItem> = intensityPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const craftedIntensityPills: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Refined Intensity Pill (${realmToTier[e]})`,
        icon: icon,
        canStack: true,
        stats: {
          intensity: {
            value: Math.floor(
              (getScaledStat(
                e,
                e === 'bodyForging' ? 'Late' : 'Early',
                expectedIntensityPerMuscle,
              ) *
                getRealmCraftSkillMult(e, 'Late')) /
                2,
            ),
            stat: undefined,
            isItem: true,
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
        displayLocation: 'completionRight',
      },
      stacks: {
        value: 8,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Refined Intensity Pill (${realmToTier[e]})`,
  description:
    'A crafted pill that temporarily heightens the consumers Qi Intensity. Though some crafters can remove even the faintest of impurities, such skill does not matter if they cannot bring the final fusion to a close. This pill aids them.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const craftedIntensityPillsPlus: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Refined Intensity Pill+ (${realmToTier[e]})`,
        icon: icon,
        canStack: true,
        stats: {
          intensity: {
            value: Math.floor(
              (getScaledStat(
                e,
                e === 'bodyForging' ? 'Late' : 'Early',
                expectedIntensityPerMuscle,
              ) *
                getRealmCraftSkillMult(e, 'Late')) /
                1.5,
            ),
            stat: undefined,
            isItem: true,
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
        displayLocation: 'completionRight',
      },
      stacks: {
        value: 10,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Refined Intensity Pill+ (${realmToTier[e]})`,
  description:
    'A crafted pill that temporarily heightens the consumers Qi Intensity. Though some crafters can remove even the faintest of impurities, such skill does not matter if they cannot bring the final fusion to a close. This pill aids them.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
  valueTier: 1.5,
}));

export const craftedIntensityPillsS: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Refined Intensity Pill S (${realmToTier[e]})`,
        icon: icon,
        canStack: true,
        stats: {
          intensity: {
            value: Math.floor(
              getScaledStat(e, e === 'bodyForging' ? 'Late' : 'Early', expectedIntensityPerMuscle) *
                getRealmCraftSkillMult(e, 'Late'),
            ),
            stat: undefined,
            isItem: true,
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
        displayLocation: 'completionRight',
      },
      stacks: {
        value: 12,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Refined Intensity Pill S (${realmToTier[e]})`,
  description:
    'A crafted pill that temporarily heightens the consumers Qi Intensity. Though some crafters can remove even the faintest of impurities, such skill does not matter if they cannot bring the final fusion to a close. This pill aids them.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  valueTier: 2.5,
}));

export const craftedIntensityPillMap: Record<Realm, CraftingPillItem> =
  craftedIntensityPills.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingPillItem>,
  );

export const craftedIntensityPillPlusMap: Record<Realm, CraftingPillItem> =
  craftedIntensityPillsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingPillItem>,
  );

export const craftedIntensityPillSMap: Record<Realm, CraftingPillItem> =
  craftedIntensityPillsS.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingPillItem>,
  );

export const mysticIntensityPills: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Intensity Pill (${realmToTier[e]})`,
        icon: icon,
        canStack: true,
        stats: {
          intensity: {
            value: Math.floor(
              getScaledStat(e, e === 'bodyForging' ? 'Late' : 'Early', expectedIntensityPerMuscle) *
                getRealmCraftSkillMult(e, 'Late'),
            ),
            stat: undefined,
            isItem: true,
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
        displayLocation: 'completionRight',
      },
      stacks: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Mystic Intensity Pill (${realmToTier[e]})`,
  description:
    'A pill that temporarily heightens the consumers Qi Intensity, infused with Mystical power. Though some crafters can remove even the faintest of impurities, such skill does not matter if they cannot bring the final fusion to a close. This pill aids them.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  valueTier: 4,
}));

export const mysticIntensityPillMap: Record<Realm, CraftingPillItem> = mysticIntensityPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const allIntensityPills = [
  ...intensityPills,
  ...craftedIntensityPills,
  ...craftedIntensityPillsPlus,
  ...craftedIntensityPillsS,
  ...mysticIntensityPills,
];
