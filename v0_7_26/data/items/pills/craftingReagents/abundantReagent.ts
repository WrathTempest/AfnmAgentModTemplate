import { CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/reagents/abundantReagent.png';

export const abundantReagents: CraftingReagentItem[] = realms.map((realm) => ({
  kind: 'reagent',
  toxicity: getToxicity(realm, 0.15),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Abundant Reagent',
        icon,
        canStack: false,
        stats: {
          production: {
            value: realms.indexOf(realm) * 10,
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
  name: `Abundant Reagent (${realmToTier[realm]})`,
  maximumRecipeRealm: realm,
  description:
    'Gold flecks glint in the ivory powder as you tip the jar. Stirring a pinch into your cauldron traps the essence that would escape with the steam, so the same measure of ingredients yields a larger batch.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm,
}));

export const abundantReagentMap: Record<Realm, CraftingReagentItem> = abundantReagents.reduce(
  (map, reagent) => {
    map[reagent.realm] = reagent;
    return map;
  },
  {} as Record<Realm, CraftingReagentItem>,
);
