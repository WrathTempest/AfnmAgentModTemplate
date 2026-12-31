//increase crit chance

import { CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/reagents/critChanceReagent.png';

export const critChanceReagents: CraftingReagentItem[] = realms.map((e) => ({
  toxicity: getToxicity(e, 0.35),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Focusing Reagent`,
        icon,
        canStack: false,
        stats: {
          critchance: {
            value: (realms.indexOf(e) + 1) * 3,
            stat: undefined,
            isItem: true,
          },
          critmultiplier: {
            value: (realms.indexOf(e) + 1) * 8,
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
  name: `Focusing Reagent (${realmToTier[e]})`,
  description: `A blended powder reagent to be applied at the start of an alchemist's craft. When placed in the bottom of the cauldron this reagent draws fragments of the heavens toward itself which, on occasion, carries with it purer energies.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const critChanceReagentMap: Record<Realm, CraftingReagentItem> = critChanceReagents.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingReagentItem>,
);
