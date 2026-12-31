//increase control & intensity - increase stability cost

import { CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/reagents/penaltyBonusReagent.png';

export const penaltyBonusReagents: CraftingReagentItem[] = realms.map((e) => ({
  toxicity: getToxicity(e, 0.15),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Rushed Insight Reagent`,
        icon,
        canStack: false,
        stats: {
          critchance: {
            value: (realms.indexOf(e) + 1) * 4,
            stat: undefined,
            eqn: 'stabilitypenalty / maxstability',
            isItem: true,
          },
          critmultiplier: {
            value: (realms.indexOf(e) + 1) * 10,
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
  name: `Rushed Insight Reagent (${realmToTier[e]})`,
  description: `A blended powder reagent to be applied at the start of an alchemist's craft. This is designed to feed upon the destabilizing energies of a cauldron, growing more and more powerful the more chaotic the craft becomes.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const penaltyBonusReagentMap: Record<Realm, CraftingReagentItem> =
  penaltyBonusReagents.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingReagentItem>,
  );
