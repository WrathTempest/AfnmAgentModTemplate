import { cloudVfx } from '../../../vfx/techniques/cloud';
import { lightningOrbVfx } from '../../../vfx/actions/lightning-orb';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/cloud/thunderhead.png';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
import { stormMantle } from '../sharedBuffs/stormMantle';
import { flag } from '../../../../util/flag';
export const thunderhead: BattleArt = {
  name: 'Thunderhead',
  icon,
  vfx: [
    {
      ...cloudVfx,
      attack: [
        { ...lightningOrbVfx, name: 'Thunderhead Judgement', size: 90, hold: 0.55, duration: 0.6 },
      ],
      support: [],
    },
  ],
  type: 'finisher',
  school: 'cloud',
  role: 'striker',
  tracking: 'reacquire',
  targetting: { target: 'enemy', range: 'far', count: 3, selection: { highest: 'power' } },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: stormMantle,
      amount: { value: 3, stat: undefined },
    },
    {
      kind: 'damage',
      amount: { value: 0.45, stat: 'power' },
      hits: { value: 3, stat: undefined, additiveEqn: flag(stormMantle.name) },
      interval: 0.35,
    },
  ],
};
