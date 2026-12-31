import type { BattleBuff } from '../../../../types/battleArt';
import venom from '../../../../assets/monster/techniques/buff4.png';

export const lingfengVenom: BattleBuff = {
  name: 'Lingfeng Venom',
  icon: venom,
  canStack: true,
  stats: undefined,
  duration: { value: 6, stat: undefined },
  maxStacks: { value: 8, stat: undefined },
  targetting: { target: 'self' },
  intervalEffects: [
    {
      interval: 1,
      source: 'applier',
      effects: [
        {
          kind: 'damage',
          damageType: 'corrupt',
          amount: { value: 0.0441, stat: 'power', scaling: 'stacks' },
        },
      ],
    },
  ],
};
