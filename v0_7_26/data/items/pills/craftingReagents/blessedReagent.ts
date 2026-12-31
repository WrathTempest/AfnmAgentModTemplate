//increase crit multiplier
import { CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/reagents/blessedReagent.png';

export const blessedReagents: CraftingReagentItem[] = realms.map((e) => ({
  toxicity: getToxicity(e, 0.35),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Blessed Reagent`,
        icon,
        canStack: false,
        stats: {
          critchance: {
            value: 3 + realms.indexOf(e),
            stat: undefined,
            isItem: true,
          },
          successChanceBonus: {
            value: 0.03 + realms.indexOf(e) * 0.01,
            stat: undefined,
            isItem: true,
          },
          critmultiplier: {
            value: realms.indexOf(e) * 6,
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
  name: `Blessed Reagent (${realmToTier[e]})`,
  description: `A blended powder reagent to be applied at the start of an alchemist's craft. Infused with shavings from a combination of herbs, this reagent improves every element of a craft. Using it leaves the crafter with a sense of euphoria, like every action they take is one blessed by the heavens.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const blessedReagentMap: Record<Realm, CraftingReagentItem> = blessedReagents.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingReagentItem>,
);
