import type { BattleArt } from '../../../../types/battleArt';
import { caojingGremlinFlurry } from './caojingGremlinFlurry';

export const caojingRavagingFlurry: BattleArt = {
  ...caojingGremlinFlurry,
  name: 'Caojing Ravaging Flurry',
  targetting: {
    target: 'enemy',
    type: 'cone',
    center: 'self',
    range: 'close',
    angle: 120,
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.55, stat: 'power' },
      hits: { value: 4, stat: undefined },
      interval: 0.15,
      damageType: 'normal',
    },
  ],
  castTime: 1.4,
};
