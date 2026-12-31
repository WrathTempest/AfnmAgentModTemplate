import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/fate/loomNeedle.png';
import { fateVfx } from '../../../vfx/techniques/fate';
import { boundBurdenVfx } from '../../../vfx/actions/bound-burden';
import { threadsOfShelterVfx } from '../../../vfx/actions/threads-of-shelter';
import { fateThreads } from './fateThreads';

export const fateStitch: BattleArt = {
  name: 'Fate Stitch',
  icon,
  school: 'fate',
  type: 'martial',
  role: 'protector',
  vfx: [
    { ...fateVfx, attack: [boundBurdenVfx], support: [threadsOfShelterVfx] },
  ],
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      protected: {
        target: 'ally',
        range: 'far',
        count: 1,
        selection: { lowest: 'healthPercent' },
      },
    },
  },
  tooltip:
    'Deal {damage.amount} damage and gain {createBuff.amount} [[{createBuff.amount} | 1 : stack | stacks]] of <name>Fate Threads</name>. For {intercept.duration.seconds}, redirect {intercept.percent.percentage} of incoming damage from the ally with the lowest <name>health</name> within <name>Far</name> range onto the enemy, up to {intercept.budget} damage.',
  castTime: 0.25,
  cooldown: 0,
  effects: [
    { kind: 'damage', amount: { value: 0.0851, stat: 'power' } },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: fateThreads,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'intercept',
      targetting: 'protected',
      interceptor: 'selected',
      percent: { value: 4.26, stat: undefined },
      duration: { value: 2, stat: undefined },
      budget: { value: 0.149, stat: 'power' },
    },
  ],
};
