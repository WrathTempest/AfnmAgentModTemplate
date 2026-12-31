//increase intensity

import { CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import { getExpectedControl, getExpectedIntensity } from '../../../../util/entityUtils';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/reagents/intensityReagent.png';
import { getRealmCraftSkillMult } from '../../../../util/deriveRecipeDifficulty';

export const intensityReagents: CraftingReagentItem[] = realms.map((e) => ({
  toxicity: getToxicity(e, 0.15),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Intensifying Reagent`,
        icon,
        canStack: false,
        stats: {
          control: {
            value: -Math.floor(getExpectedControl(e, 'Late') * getRealmCraftSkillMult(e, 'Late')),
            stat: undefined,
            isItem: true,
          },
          intensity: {
            value: Math.floor(getExpectedIntensity(e, 'Late') * getRealmCraftSkillMult(e, 'Late')),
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
  name: `Intensifying Reagent (${realmToTier[e]})`,
  description: `A blended powder reagent to be applied at the start of an alchemist's craft. When applied to the lining of the cauldron it acts as a catalyst, helping trap energies within the items, simplifying completion of the craft.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const intensityReagentMap: Record<Realm, CraftingReagentItem> = intensityReagents.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingReagentItem>,
);
