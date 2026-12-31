import { qiVfx } from '../../../vfx/techniques/qi';
import { qiContactVfx } from '../../../vfx/actions/qi-contact';
import { sharedFortuneVfx } from '../../../vfx/actions/shared-fortune';
import type { BattleArt } from '../../../../types/battleArt';
import { battleFinishersUnlocked } from '../../../../battle/progressionFlags';
import icon from '../../../../assets/battleArts/none/unitedResolve.png';

export const unitedResolve: BattleArt = {
  name: 'United Resolve',
  icon,
  unlockFlag: battleFinishersUnlocked,
  vfx: [{ ...qiVfx, attack: [qiContactVfx], support: [sharedFortuneVfx] }],
  type: 'utility',
  school: 'none',
  role: 'enhancer',
  targetting: {
    target: 'ally',
    range: 'far',
    count: 1,
    selection: {
      lowest: 'finisherQiPercent',
    },
    condition: {
      kind: 'condition',
      condition:
        'target.maxFinisherQi > 0 && target.finisherQi < target.maxFinisherQi',
    },
  },
  castTime: 0.3,
  cooldown: 8,
  effects: [
    {
      kind: 'finisherQi',
      amount: { value: 7.71, stat: undefined },
    },
  ],
};
