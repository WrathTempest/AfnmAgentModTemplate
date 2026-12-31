//increase success - increase pool cost

import { CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/reagents/methodicalReagent.png';
import { getRealmCraftSkillMult } from '../../../../util/deriveRecipeDifficulty';
import { getExpectedControl, getExpectedIntensity } from '../../../../util/entityUtils';

export const methodicalReagents: CraftingReagentItem[] = realms.map((e): CraftingReagentItem => ({
  toxicity: getToxicity(e, 0.35),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Methodical Reagent`,
        icon,
        canStack: false,
        stats: {},
        effects: [],
        onFusion: [],
        onRefine: [],
        onSupport: [
          {
            kind: 'createBuff',
            buff: {
              name: `Methodical Reagent Enhancement`,
              icon,
              canStack: true,
              stats: {
                control: {
                  value: Math.floor(
                    getExpectedControl(e, 'Late') * getRealmCraftSkillMult(e, 'Late') * 0.5,
                  ),
                  stat: undefined,
                  isItem: true,
                },
                intensity: {
                  value: Math.floor(
                    getExpectedIntensity(e, 'Late') * getRealmCraftSkillMult(e, 'Late') * 0.5,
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
              stacks: 1,
              displayLocation: 'none',
            },
            stacks: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
        displayLocation: 'none',
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  kind: 'reagent',
  name: `Methodical Reagent (${realmToTier[e]})`,
  description: `A blended powder reagent to be applied at the start of an alchemist's craft. When thrown into the alchemist's flame, it infuses it with a building energy that can be harnessed to greatly increase the power of an alchemist's actions.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const methodicalReagentMap: Record<Realm, CraftingReagentItem> = methodicalReagents.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingReagentItem>,
);
