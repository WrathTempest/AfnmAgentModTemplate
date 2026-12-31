import { CraftingBuff, CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import icon from '../../../../assets/item/reagents/celestialReagent.png';

export const celestialInfusionReagents: CraftingReagentItem[] = realms.map(
  (e): CraftingReagentItem => {
    // Single buff instance to be referenced by all actions
    const heavenlyResonanceBuff: CraftingBuff = {
      name: `Heavenly Resonance`,
      icon,
      canStack: true,
      maxStacks: 20,
      stats: {
        critmultiplier: {
          value: realms.indexOf(e) * 1,
          stat: undefined,
          scaling: 'stacks',
          isItem: true,
        },
      },
      onRefine: [
        {
          kind: 'perfection',
          amount: {
            value: 0.07,
            stat: 'control',
            scaling: 'stacks',
            isItem: true,
          },
        },
      ],
      onFusion: [],
      effects: [],
      stacks: 1,
      displayLocation: 'avatar',
    };

    return {
      toxicity: getToxicity(e, 0.4),
      effects: [
        {
          kind: 'createBuff',
          buff: {
            name: `Celestial Infusion`,
            icon,
            canStack: false,
            stats: {},
            effects: [],
            onFusion: [],
            onRefine: [
              {
                kind: 'createBuff',
                buff: heavenlyResonanceBuff,
                stacks: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
            onSupport: [],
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
      name: `Celestial Infusion Reagent (${realmToTier[e]})`,
      description: `A blended powder reagent to be applied at the start of an alchemist's craft. When scattered into the cauldron it infuses the craft with celestial qi, building resonance with each action taken. The resonance strengthens the work, improving both its precision and power as the craft progresses.`,
      icon,
      stacks: 1,
      rarity: 'resplendent',
      realm: e,
    };
  },
);

export const celestialInfusionReagentMap: Record<Realm, CraftingReagentItem> =
  celestialInfusionReagents.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CraftingReagentItem>,
  );
