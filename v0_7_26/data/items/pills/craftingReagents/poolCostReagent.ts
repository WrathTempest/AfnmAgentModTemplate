//increase crit multiplier - increased qi pool cost

import { CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/reagents/poolCostReagent.png';

export const poolCostReagents: CraftingReagentItem[] = realms.map((e) => ({
  toxicity: getToxicity(e, 0.15),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Fate Snatching Reagent`,
        icon,
        canStack: false,
        stats: {
          critmultiplier: {
            value: realms.indexOf(e) * 10,
            stat: undefined,
            isItem: true,
          },
          qiCostReduction: {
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
  kind: 'reagent',
  name: `Fate Snatching Reagent (${realmToTier[e]})`,
  description: `A blended powder reagent to be applied at the start of an alchemist's craft. It allows for a crafter to substitute a portion of the qi required to shape the craft with an energy drawn from some unknown place. This phenomenon has given the powder its name, as many consider the energy to be stolen from the heavens.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const poolCostReagentMap: Record<Realm, CraftingReagentItem> = poolCostReagents.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingReagentItem>,
);
