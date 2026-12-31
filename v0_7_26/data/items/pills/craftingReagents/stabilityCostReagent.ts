//decrease stability cost - reduce control & insight

import { CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import icon from '../../../../assets/item/reagents/stabilityCostReagent.png';
import { getRealmCraftSkillMult } from '../../../../util/deriveRecipeDifficulty';
import { getExpectedIntensity } from '../../../../util/entityUtils';
import { getToxicity } from '../../../../util/getToxicity';

export const stabilityCostReagents: CraftingReagentItem[] = realms.map((e) => ({
  kind: 'reagent',
  toxicity: getToxicity(e, 0.35),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Bolstering Reagent`,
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
          stabilityCostReduction: {
            value: 10,
            stat: undefined,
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
  name: `Bolstering Reagent (${realmToTier[e]})`,
  description: `A blended powder reagent to be applied at the start of an alchemist's craft. When applied to the lining of the cauldron it acts like a sieve, helping assist the alchemist expunge impurities and achieve a more perfect result.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const stabilityCostReagentMap: Record<Realm, CraftingReagentItem> =
  stabilityCostReagents.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingReagentItem>,
  );
