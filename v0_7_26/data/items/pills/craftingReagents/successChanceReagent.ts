//increase success chance

import { CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/reagents/successChanceReagent.png';
import { getRealmCraftSkillMult } from '../../../../util/deriveRecipeDifficulty';
import { getExpectedControl } from '../../../../util/entityUtils';

export const successChanceReagents: CraftingReagentItem[] = realms.map((e) => ({
  toxicity: getToxicity(e, 0.15),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Lucky Reagent`,
        icon,
        canStack: false,
        stats: {
          successChanceBonus: {
            value: 0.1,
            stat: undefined,
            isItem: true,
          },
          control: {
            value: Math.floor(
              getExpectedControl(e, 'Late') * getRealmCraftSkillMult(e, 'Late') * 0.5,
            ),
            stat: undefined,
            isItem: true,
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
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
  name: `Lucky Reagent (${realmToTier[e]})`,
  description: `A blended powder reagent to be applied at the start of an alchemist's craft. When thrown into the alchemist's flame it softens the harshest edges of the blaze, allowing for far greater precision in the crafters work.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const successChanceReagentMap: Record<Realm, CraftingReagentItem> =
  successChanceReagents.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingReagentItem>,
  );
