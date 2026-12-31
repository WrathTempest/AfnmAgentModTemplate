//increase toxin resistance - decrease stability

import { CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/reagents/resistanceReagent.png';

export const resistanceReagents: CraftingReagentItem[] = realms.map((e) => ({
  toxicity: getToxicity(e, 0.35),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Resistance Reagent`,
        icon,
        canStack: false,
        stats: {
          resistance: {
            value: realms.indexOf(e) * 3,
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
  name: `Resistance Reagent (${realmToTier[e]})`,
  description: `A blended powder reagent to be applied at the start of an alchemist's craft. When thrown into the alchemist's flame, it tames the flame in a way to be easily split for use. A portion is used to cleanse the user's body of pill toxins, while the other is used to concoct.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const resistanceReagentMap: Record<Realm, CraftingReagentItem> = resistanceReagents.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingReagentItem>,
);
