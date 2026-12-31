import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/fate/webOfInevitability.png';
import { fateVfx } from '../../../vfx/techniques/fate';
import { boundBurdenVfx } from '../../../vfx/actions/bound-burden';
import { webOfInevitabilityStatus } from '../buffs/webOfInevitability';
import { misfortune, direMisfortune } from '../affliction/misfortune';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';

export const webOfInevitability: BattleArt = {
  name: 'Web of Inevitability',
  icon,
  school: 'fate',
  type: 'finisher',
  role: 'controller',
  vfx: [{ ...fateVfx, attack: [boundBurdenVfx], support: fateVfx.support }],
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      enemies: { target: 'enemy', type: 'circle', center: 'target', range: 'close' },
    },
  },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    {
      kind: 'createBuff',
      targetting: 'enemies',
      buff: webOfInevitabilityStatus,
      amount: { value: 1, stat: undefined },
      linked: true,
    },
    {
      kind: 'createBuff',
      targetting: 'enemies',
      buff: misfortune,
      amount: { value: 3, stat: undefined },
    },
    {
      kind: 'createBuff',
      targetting: 'enemies',
      buff: direMisfortune,
      amount: { value: 2, stat: undefined },
    },
  ],
};
