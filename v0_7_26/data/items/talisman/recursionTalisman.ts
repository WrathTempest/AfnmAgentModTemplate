import { Buff, TalismanItem } from '../../../types';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../combatConsumables/formationParts/formationTooltip';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { flag } from '../../../util/flag';
import icon from '../../../assets/item/talisman/RecursionTalisman.png';

/**
 * The three tiers share one buff shape and differ only in Item Effectiveness
 * and, on the sublime tier, the keys a harmony scales: `procs` for the extra
 * activations and `recursionLimit` for how many Formation Parts the recursion
 * tolerates. Both are plain numbers on the effect that uses them, so the harmony
 * walk moves them the same way it moves a Breaker Mallet vial requirement.
 */
const makeRecursionBuff = (
  name: string,
  itemEffectiveness: number,
  upgradeKeys?: { procs: string; limit: string },
): Buff => ({
  name,
  icon,
  tooltip: `Each activation of your <name>Formation</name> activates {trigger.amount} additional time(s). Removed at the end of the round if you have more than <num>{round.[0].condition.count}</num> <name>Formation Part</name>.`,
  canStack: false,
  stats: {
    itemEffectiveness: {
      value: itemEffectiveness,
      stat: undefined,
      upgradeKey: 'itemEffectiveness',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
      condition: {
        kind: 'condition',
        condition: `${flag(formationPartFlag)} > count`,
        count: 1,
        upgradeKey: upgradeKeys?.limit,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'trigger',
          triggerKey: formationCoreFlag,
          triggerTooltip: formationTooltip,
          amount: {
            value: 1,
            stat: undefined,
            upgradeKey: upgradeKeys?.procs,
          },
        },
      ],
    },
  ],
  stacks: 1,
});

const perfectedDescription = `Core Formation has always been the most impactful of the realms. Standing at the cusp of the physical and metaphysical, it is truly the realm of manifestation, and the inventions of this realm have always stood markedly above those below. It has long been an avenue of research to elevate such items to even higher realms, building on what came before. This talisman is one result of such work, a perfected version of the original that allows the enhanced power to extend indefinitely, as long as the wielder does not overtax its energies.`;

export const recursionTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeRecursionBuff('Recursion', 4),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Recursion Talisman',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const recursionTalismanPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeRecursionBuff('Recursion+', 7),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Recursion Talisman+',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const recursionTalismanS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeRecursionBuff('Recursion S', 10, { procs: 'procs', limit: 'recursionLimit' }),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Recursion Talisman S',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    eccentricDecree: harmonyStatUpgrade('itemEffectiveness', 'Item Effectiveness', {
        tooltip: 'Increase <name>Item Effectiveness</name> by <num>{change}%</num>',
      }),
    alchemical: harmonyStatStep('procs', 'Activations', 13, {
        step: 1,
        tooltip: 'Each <name>Formation</name> activation repeats <num>{change}</num> more time(s)',
      }),
    enhancingEcho: harmonyStatStep('recursionLimit', 'Formation Part Limit', 13, {
        step: 1,
      }),
  },
};
