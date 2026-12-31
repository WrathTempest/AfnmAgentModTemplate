import { isolationState } from '../../../../vfx/states/combatStates';
import { Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/none/isolationSpace.png';
import { flag } from '../../../../../util/flag';

export const isolationSpace: Technique = {
  name: 'Isolation Space',
  icon: icon,
  type: 'none',
  noneType: 'Star Observers',
  dropletCost: 6,
  maxInstances: 1,
  realm: 'pillarCreation',
  tooltip: `Gain <name>Isolated Space</name>.<br>Cannot be activated if <name>Fractured Space</name> is present.`,
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag('Fractured Space')} == 0`,
      },
      buff: {
        vfxState: isolationState,
        name: 'Isolated Space',
        icon: icon,
        canStack: false,
        tooltip: `Removed at the end of the round and gain <num>3</num> stacks of <name>Fractured Space</name>.`,
        statsTooltip: `Reduce taken damage and inflicted effects (<i><name>Damage, Barrier, Healing</name></i>) to <num>0</num>, except <name>True Damage</name>.`,
        setupPercent: 0,
        stats: {},
        priority: -1000, // Run last so other end of round effects are blocked while active
        onRoundEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Fractured Space',
              icon: icon,
              canStack: false,
              stats: undefined,
              tooltip: `Prevents <name>Isolated Space</name> usage while present.<br>At the end of each round lose a stack.`,
              onRoundEffects: [
                {
                  kind: 'add',
                  amount: {
                    value: -1,
                    stat: undefined,
                  },
                },
              ],
              stacks: 1,
            },
            amount: {
              value: 3,
              stat: undefined,
            },
          },
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
