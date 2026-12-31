//increase control

import { CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import { getExpectedControl, getExpectedIntensity } from '../../../../util/entityUtils';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/reagents/controlReagent.png';
import { getRealmCraftSkillMult } from '../../../../util/deriveRecipeDifficulty';

export const controlReagents: CraftingReagentItem[] = realms.map((e) => ({
  kind: 'reagent',
  toxicity: getToxicity(e, 0.35),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Controlling Reagent`,
        icon,
        canStack: false,
        stats: {
          control: {
            value: Math.floor(getExpectedControl(e, 'Late') * getRealmCraftSkillMult(e, 'Late')),
            stat: undefined,
            isItem: true,
          },
          intensity: {
            value: -Math.floor(getExpectedIntensity(e, 'Late') * getRealmCraftSkillMult(e, 'Late')),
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
  name: `Controlling Reagent (${realmToTier[e]})`,
  description: `A blended powder reagent to be applied at the start of an alchemist's craft. When applied to the lining of the cauldron it acts like a sieve, helping assist the alchemist expunge impurities and achieve a more perfect result.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const controlReagentMap: Record<Realm, CraftingReagentItem> = controlReagents.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingReagentItem>,
);
