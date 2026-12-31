import type { BattleBuff } from '../../../../types/battleArt';
import venom from '../../../../assets/monster/techniques/buff4.png';

export const stoneBeeSwarm: BattleBuff = {
  name: 'Stone Bee Swarm',
  icon: venom,
  canStack: true,
  stats: undefined,
  duration: { value: 10, stat: undefined },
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
          amount: { value: 0.0472, stat: 'power', scaling: 'stacks' },
        },
      ],
    },
  ],
};
