import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/fate/finalReckoning.png';
import { fateVfx } from '../../../vfx/techniques/fate';
import { cutThreadVfx } from '../../../vfx/actions/cut-thread';
import { finalReckoningStatus } from '../buffs/finalReckoning';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';

export const finalReckoning: BattleArt = {
  name: 'Final Reckoning',
  icon,
  school: 'fate',
  type: 'finisher',
  role: 'striker',
  vfx: [{ ...fateVfx, attack: [cutThreadVfx], support: fateVfx.support }],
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
      buff: finalReckoningStatus,
      amount: { value: 1, stat: undefined },
      linked: true,
    },
  ],
};
