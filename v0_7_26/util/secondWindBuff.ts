/**
 * The Second Wind buff `endureDefeat` grants.
 *
 * Authored as a literal inside `endureDefeat` rather than in the buff data, so
 * nothing in the bake's transitive walk would ever reach it: the walk follows
 * effects that REFERENCE a definition, and this one is constructed at the moment
 * it is applied. Hoisted here so both the engine and the bake use the same object,
 * which also means the sim's copy cannot drift from the one the game creates.
 */
import type { Buff } from '../types/buff';
import { tr } from './translation';

export const secondWindBuff: Buff = {
  name: 'Second Wind',
  displayName: tr('Second Wind'),
  // Filled in per entity by the engine, which uses the enduring entity's image.
  icon: '',
  canStack: false,
  stats: {
    dr: {
      value: 100,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};
