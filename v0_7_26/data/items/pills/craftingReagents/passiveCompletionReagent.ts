//increase intensity - costs control

import { CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import { getExpectedIntensity } from '../../../../util/entityUtils';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/reagents/passiveCompletionReagent.png';
import { getRealmCraftSkillMult } from '../../../../util/deriveRecipeDifficulty';

export const passiveCompletionReagents: CraftingReagentItem[] = realms.map((e) => ({
  toxicity: getToxicity(e, 0.35),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Fulfillment Reagent`,
        icon,
        canStack: false,
        stats: {
          intensity: {
            value: Math.floor(
              getExpectedIntensity(e, 'Late') * getRealmCraftSkillMult(e, 'Late') * 0.5,
            ),
            stat: undefined,
            isItem: true,
          },
        },
        onRefine: [
          {
            kind: 'stability',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
          {
            kind: 'completion',
            amount: {
              value: 0.3,
              stat: 'intensity',
              isItem: true,
            },
          },
        ],
        effects: [],
        onFusion: [],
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
  name: `Fulfillment Reagent (${realmToTier[e]})`,
  description: `A blended powder reagent to be applied at the start of an alchemist's craft. When thrown into the alchemist's flame it passively fuses the solution within even without the interference of the crafter, allowing attention to be focused elsewhere whilst it works.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const passiveCompletionReagentMap: Record<Realm, CraftingReagentItem> =
  passiveCompletionReagents.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingReagentItem>,
  );
