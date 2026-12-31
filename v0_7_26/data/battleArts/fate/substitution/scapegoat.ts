import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/techniques/omen/WovenShield.png';
import { fateVfx } from '../../../vfx/techniques/fate';
import { boundBurdenVfx } from '../../../vfx/actions/bound-burden';
import { threadsOfShelterVfx } from '../../../vfx/actions/threads-of-shelter';
import { fateThreads } from './fateThreads';

export const scapegoat: BattleArt = {
  name: 'Scapegoat',
  icon,
  school: 'fate',
  type: 'special',
  role: 'protector',
  vfx: [
    { ...fateVfx, attack: [boundBurdenVfx], support: [threadsOfShelterVfx] },
  ],
  targetting: {
    target: 'ally',
    range: 'far',
    count: 1,
    selection: { lowest: 'healthPercent' },
    named: {
      scapegoat: {
        target: 'enemy',
        range: 'far',
        count: 1,
        selection: { highest: 'healthPercent' },
      },
    },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: fateThreads.name,
      amount: { value: 4, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'intercept',
      interceptor: 'selected',
      interceptorTargetting: 'scapegoat',
      percent: { value: 17.8, stat: undefined },
      duration: { value: 5, stat: undefined },
      budget: { value: 1.27, stat: 'power' },
    },
  ],
};
