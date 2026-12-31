//increase control - costs intensity

import { CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import { getExpectedControl } from '../../../../util/entityUtils';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/reagents/passivePerfectionReagent.png';
import { getRealmCraftSkillMult } from '../../../../util/deriveRecipeDifficulty';

export const passivePerfectionReagents: CraftingReagentItem[] = realms.map(
  (e): CraftingReagentItem => ({
    toxicity: getToxicity(e, 0.15),
    effects: [
      {
        kind: 'createBuff',
        buff: {
          name: `Perfectionist Reagent`,
          icon,
          canStack: false,
          stats: {
            control: {
              value: Math.floor(
                getExpectedControl(e, 'Late') * getRealmCraftSkillMult(e, 'Late') * 0.5,
              ),
              stat: undefined,
              isItem: true,
            },
          },
          onFusion: [
            {
              kind: 'stability',
              amount: {
                value: -1,
                stat: undefined,
              },
            },
            {
              kind: 'perfection',
              amount: {
                value: 0.3,
                stat: 'control',
                isItem: true,
              },
            },
          ],
          effects: [],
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
    name: `Perfectionist Reagent (${realmToTier[e]})`,
    description: `A blended powder reagent to be applied at the start of an alchemist's craft. When thrown into the alchemist's flame it passively refines the solution within even without the interference of the crafter, allowing attention to be focused elsewhere whilst it works.`,
    icon,
    stacks: 1,
    rarity: 'resplendent',
    realm: e,
  }),
);

export const passivePerfectionReagentMap: Record<Realm, CraftingReagentItem> =
  passivePerfectionReagents.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingReagentItem>,
  );
