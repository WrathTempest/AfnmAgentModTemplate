import type { BattleBuff } from '../../../../types/battleArt';
import corruptingCutIcon from '../../../../assets/battleArts/blood/corruptingCut.png';

export const crimsonBurden: BattleBuff = {
  name: 'Crimson Burden',
  icon: corruptingCutIcon,
  school: 'blood',
  tooltip:
    'Each time you sacrifice health, heal the nearest wounded <name>Close</name> ally for {heal.amount.percent} of the health lost per stack, up to {heal.amount.max.percent}.',

  canStack: true,

  targetting: {
    target: 'ally',
    range: 'close',
    count: 1,
    selection: 'closest',
    condition: { kind: 'condition', condition: 'target.hp < target.maxhp' },
  },
  triggeredEffects: [
    {
      trigger: 'selfHarm',
      effects: [
        {
          kind: 'heal',
          amount: {
            value: 0.1,
            stat: undefined,
            scaling: 'stacks',
            eqn: 'event.healthLost',
            max: { value: 0.8, stat: undefined, eqn: 'event.healthLost' },
          },
        },
      ],
    },
  ],
};
