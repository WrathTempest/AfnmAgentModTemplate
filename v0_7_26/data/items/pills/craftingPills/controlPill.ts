import { CraftingPillItem } from '../../../../types/item';
import { expectedControlPerMeridian } from '../../../../types/stat';
import { getScaledStat } from '../../../../util/entityUtils';
import { getToxicity } from '../../../../util/getToxicity';

import icon from '../../../../assets/item/pill/controlPill.png';
import { Realm, realmToTier, realms } from '../../../../types/realm';
import { getRealmCraftSkillMult } from '../../../../util/deriveRecipeDifficulty';

export const controlPills: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Control Pill (${realmToTier[e]})`,
        icon: icon,
        canStack: true,
        stats: {
          control: {
            value: Math.floor(
              getScaledStat(e, e === 'bodyForging' ? 'Late' : 'Early', expectedControlPerMeridian) *
                getRealmCraftSkillMult(e, 'Late'),
            ),
            stat: undefined,
            isItem: true,
            roundToInteger: true,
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
        value: 4,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Control Pill (${realmToTier[e]})`,
  description:
    'A pill that temporarily heightens the consumers Qi Control. Often used by crafters with more power than control, to aid them in completing the finer details of a fusion.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
  valueTier: 4,
}));

export const controlPillMap: Record<Realm, CraftingPillItem> = controlPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const craftedControlPills: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Refined Control Pill (${realmToTier[e]})`,
        icon: icon,
        canStack: true,
        stats: {
          control: {
            value: Math.floor(
              (getScaledStat(
                e,
                e === 'bodyForging' ? 'Late' : 'Early',
                expectedControlPerMeridian,
              ) *
                getRealmCraftSkillMult(e, 'Late')) /
                2,
            ),
            stat: undefined,
            isItem: true,
            roundToInteger: true,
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
        value: 8,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Refined Control Pill (${realmToTier[e]})`,
  description:
    'A crafted pill that temporarily heightens the consumers Qi Control. Often used by crafters with more power than control, to aid them in completing the finer details of a fusion.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const craftedControlPillsPlus: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Refined Control Pill+ (${realmToTier[e]})`,
        icon: icon,
        canStack: true,
        stats: {
          control: {
            value: Math.floor(
              (getScaledStat(
                e,
                e === 'bodyForging' ? 'Late' : 'Early',
                expectedControlPerMeridian,
              ) *
                getRealmCraftSkillMult(e, 'Late')) /
                1.5,
            ),
            stat: undefined,
            isItem: true,
            roundToInteger: true,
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
        value: 10,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Refined Control Pill+ (${realmToTier[e]})`,
  description:
    'A crafted pill that temporarily heightens the consumers Qi Control. Often used by crafters with more power than control, to aid them in completing the finer details of a fusion.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
  valueTier: 1.5,
}));

export const craftedControlPillsS: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Refined Control Pill S (${realmToTier[e]})`,
        icon: icon,
        canStack: true,
        stats: {
          control: {
            value: Math.floor(
              getScaledStat(e, e === 'bodyForging' ? 'Late' : 'Early', expectedControlPerMeridian) *
                getRealmCraftSkillMult(e, 'Late'),
            ),
            stat: undefined,
            isItem: true,
            roundToInteger: true,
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
        value: 12,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Refined Control Pill S (${realmToTier[e]})`,
  description:
    'A crafted pill that temporarily heightens the consumers Qi Control. Often used by crafters with more power than control, to aid them in completing the finer details of a fusion.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  valueTier: 2.5,
}));

export const craftedControlPillMap: Record<Realm, CraftingPillItem> = craftedControlPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const craftedControlPillPlusMap: Record<Realm, CraftingPillItem> =
  craftedControlPillsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingPillItem>,
  );

export const craftedControlPillSMap: Record<Realm, CraftingPillItem> = craftedControlPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const mysticControlPills: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Control Pill (${realmToTier[e]})`,
        icon: icon,
        canStack: true,
        stats: {
          control: {
            value: Math.floor(
              getScaledStat(e, e === 'bodyForging' ? 'Late' : 'Early', expectedControlPerMeridian) *
                getRealmCraftSkillMult(e, 'Late'),
            ),
            stat: undefined,
            isItem: true,
            roundToInteger: true,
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
        value: 6,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Mystic Control Pill (${realmToTier[e]})`,
  description:
    'A pill that temporarily heightens the consumers Qi Control, infused with the energies of a Mystical Region. Often used by crafters with more power than control, to aid them in completing the finer details of a fusion.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  valueTier: 4,
}));

export const mysticControlPillMap: Record<Realm, CraftingPillItem> = mysticControlPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const allControlPills = [
  ...controlPills,
  ...craftedControlPills,
  ...craftedControlPillsPlus,
  ...craftedControlPillsS,
  ...mysticControlPills,
];
