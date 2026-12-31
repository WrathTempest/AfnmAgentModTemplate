import { Buff } from '../../../types/buff';

import { bloomSaturation } from './bloomSaturation';

/**
 * Applier buff pushed onto the player at the start of a Yu Mai delve. On the
 * player's first technique it grants `stacks` of Bloom Saturation to itself
 * and then consumes its own stacks, so the dose is applied exactly once per
 * fight. Items can intercept this buff (via `interceptBuffEffects`) to block
 * the application without touching the persistent Bloom Saturation already
 * carried by the player.
 */
export const bloomExposure: Buff = {
  name: 'Bloom Exposure',
  icon: bloomSaturation.icon,
  canStack: true,
  stats: undefined,
  tooltip: 'At the start of combat, convert all stacks to {buffSelf.buff}.',
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: bloomSaturation,
      amount: { value: 1, stat: undefined, scaling: 'stacks' },
    },
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const bloomResistance: Buff = {
  name: 'Bloom Resistance',
  icon: bloomSaturation.icon,
  canStack: true,
  stats: undefined,
  tooltip: `At the start of combat, negates one stack of <name>${bloomExposure.name}</name> per stack of Bloom Resistance.`,
  onCombatStartEffects: [
    {
      kind: 'consumeSelf',
      buff: bloomExposure,
      amount: {
        value: 1,
        stat: undefined,
        scaling: 'stacks',
      },
    },
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};
