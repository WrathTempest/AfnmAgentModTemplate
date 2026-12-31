import { Buff, RecipeHarmonyType, TalismanItem } from '../../../types';
import { flag } from '../../../util/flag';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/artefact/StarbreakingWedge.png';

export const splinteringFault: Buff = {
  name: 'Splintering Fault',
  icon,
  canStack: true,
  stats: undefined,
  tooltip: 'At the end of each round, lose half the stacks.',
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: {
        value: -0.5,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const wedgeEffect: Buff = {
  name: 'Starbreaking Wedge',
  icon,
  canStack: false,
  stats: undefined,
  tooltip:
    'Each time you deal damage, inflict {buffTarget.amount} <name>Splintering Fault</name>, then deal {damage.amount} damage based on its current stacks.',
  triggeredBuffEffects: [
    {
      trigger: 'use.damage',
      effects: [
        {
          kind: 'buffTarget',
          buff: splinteringFault,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'damage',
          amount: {
            value: 0.02,
            stat: 'power',
            eqn: `target.${flag(splinteringFault.name)}`,
            upgradeKey: 'wedgeDamage',
          },
        },
      ],
    },
  ],
  stacks: 1,
};

// Resonance is the per-X upgrade authored for the rank-5 shop wedge; other
// harmonies fall through to the default per-tier stat scaling.
const starbreakingWedgeHarmonies: Partial<Record<RecipeHarmonyType, ReturnType<typeof harmonyStatUpgrade>>> = {
  resonance: harmonyStatUpgrade('wedgeDamage', 'Wedge Damage', {
      tooltip:
        'Increase the damage dealt by <name>Starbreaking Wedge</name> per <name>Splintering Fault</name> stack by <num>{change}%</num>',
    }),
};

export const starbreakingWedge: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: wedgeEffect,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Starbreaking Wedge',
  description:
    'The palm-length talisman is made from dark metal, with a broad striking face and an edge thin enough to catch beneath a fingernail. Fine formations cut across both sides converge at the edge, carrying the force of each impact into fractures already opened in the target.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  upgradeHarmonies: starbreakingWedgeHarmonies,
};
