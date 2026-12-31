import {
  CraftingPillItem,
  expectedControlPerMeridian,
  expectedIntensityPerMuscle,
  Realm,
  realms,
  realmToTier,
} from '../../../../types';
import { getRealmCraftSkillMult } from '../../../../util/deriveRecipeDifficulty';
import { getScaledStat } from '../../../../util/entityUtils';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/pill/insightPill.png';

export const insightPillsBase: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Insight Pill (${realmToTier[e]})`,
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
                3.5,
            ),
            stat: undefined,
            isItem: true,
          },
          intensity: {
            value: Math.floor(
              (getScaledStat(
                e,
                e === 'bodyForging' ? 'Late' : 'Early',
                expectedIntensityPerMuscle,
              ) *
                getRealmCraftSkillMult(e, 'Late')) /
                4,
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
  name: `Insight Pill (${realmToTier[e]})`,
  description:
    "A pill that temporarily heightens both the consumers Qi Control and Intensity. Often used by crafters looking for a slight edge bundled together. However, this pill's effects are delicate, resulting in power lesser than either of its singular components.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const insightPillsPlus: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Insight Pill+ (${realmToTier[e]})`,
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
                3.5,
            ),
            stat: undefined,
            isItem: true,
          },
          intensity: {
            value: Math.floor(
              (getScaledStat(
                e,
                e === 'bodyForging' ? 'Late' : 'Early',
                expectedIntensityPerMuscle,
              ) *
                getRealmCraftSkillMult(e, 'Late')) /
                4,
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
        value: 11,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Insight Pill+ (${realmToTier[e]})`,
  description:
    "A pill that temporarily heightens both the consumers Qi Control and Intensity. Often used by crafters looking for a slight edge bundled together. However, this pill's effects are delicate, resulting in power lesser than either of its singular components.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
  valueTier: 1.5,
}));

export const insightPillsS: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Insight Pill S (${realmToTier[e]})`,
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
                3.5,
            ),
            stat: undefined,
            isItem: true,
          },
          intensity: {
            value: Math.floor(
              (getScaledStat(
                e,
                e === 'bodyForging' ? 'Late' : 'Early',
                expectedIntensityPerMuscle,
              ) *
                getRealmCraftSkillMult(e, 'Late')) /
                4,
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
        value: 15,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Insight Pill S (${realmToTier[e]})`,
  description:
    "A pill that temporarily heightens both the consumers Qi Control and Intensity. Often used by crafters looking for a slight edge bundled together. However, this pill's effects are delicate, resulting in power lesser than either of its singular components.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  valueTier: 2.5,
}));

export const insightPillMap: Record<Realm, CraftingPillItem> = insightPillsBase.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const insightPillPlusMap: Record<Realm, CraftingPillItem> = insightPillsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const insightPillSMap: Record<Realm, CraftingPillItem> = insightPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const insightPills = [...insightPillsBase, ...insightPillsPlus, ...insightPillsS];
