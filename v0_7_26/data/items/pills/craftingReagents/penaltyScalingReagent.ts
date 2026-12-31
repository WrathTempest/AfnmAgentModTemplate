//increase crit chance - increase stability cost

import { CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/reagents/penaltyScalingReagent.png';
import { getRealmCraftSkillMult } from '../../../../util/deriveRecipeDifficulty';
import { getExpectedControl, getExpectedIntensity } from '../../../../util/entityUtils';

export const penaltyScalingReagents: CraftingReagentItem[] = realms.map((e) => ({
  toxicity: getToxicity(e, 0.15),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Rushing Fate Reagent`,
        icon,
        canStack: false,
        stats: {
          control: {
            value: Math.floor(
              getExpectedControl(e, 'Late') * getRealmCraftSkillMult(e, 'Late') * 2,
            ),
            stat: undefined,
            eqn: 'stabilitypenalty / maxstability',
            isItem: true,
          },
          intensity: {
            value: Math.floor(
              getExpectedIntensity(e, 'Late') * getRealmCraftSkillMult(e, 'Late') * 2,
            ),
            stat: undefined,
            eqn: 'stabilitypenalty / maxstability',
            isItem: true,
          },
          stabilityCostPenalty: {
            value: 15,
            stat: undefined,
          },
        },
        tooltip:
          'The effect scales with the percentage of maximum stability lost, reaching its greatest effect when all maximum stability is lost.',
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
  name: `Rushing Fate Reagent (${realmToTier[e]})`,
  description: `A blended powder reagent to be applied at the start of an alchemist's craft. This is designed to feed upon the destabilizing energies of a cauldron, growing more and more powerful the more chaotic the craft becomes.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const penaltyScalingReagentMap: Record<Realm, CraftingReagentItem> =
  penaltyScalingReagents.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingReagentItem>,
  );
