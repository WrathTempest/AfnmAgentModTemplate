import { Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import { formationPartFlag } from '../../../../items/combatConsumables/formationParts/formationFlag';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/none/invokeArray.png';
import buffIcon from '../../../../../assets/techniques/none/formationArray.png';
import buffIcon2 from '../../../../../assets/techniques/none/toolEmpowerment.png';

export const invokeArray: Technique = {
  name: 'Invoke Array',
  realm: 'pillarCreation',
  icon,
  type: 'none',
  noneType: 'Formation',
  maxInstances: 1,
  tooltip: `Gain <name>Formation Array</name>.<br>Gain <name>Tool Empowerment</name> if you have between <num>1</num> and <num>7</num> <name>Formation Parts</name> in your <name>Formation</name>.<br>Gain {buffSelf.buff} if you have at least <num>7</num> <name>Formation Parts</name> in your <name>Formation</name>.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: `Formation Array`,
        icon: buffIcon,
        canStack: false,
        stats: {
          itemEffectiveness: {
            value: 10,
            stat: undefined,
          },
        },
        onRoundEffects: [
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
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(formationPartFlag)} > 0 && ${flag(formationPartFlag)} < 7`,
      },
      buff: {
        name: `Tool Empowerment`,
        icon: buffIcon2,
        canStack: false,
        stats: {
          artefactpower: {
            value: 0.15,
            stat: 'artefactpower',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(formationPartFlag)} >= 7`,
      },
      buff: {
        name: `Complete Array`,
        icon,
        canStack: false,
        stats: {
          pillsPerRound: {
            value: 1,
            stat: undefined,
            upgradeKey: 'pillsKey',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    triggers: createUpgradeMapSimple(
      'pillsKey',
      'empowered',
      'Increase items per round by <num>{change}</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: undefined,
        transcendent: 1,
      },
      (change: number) => change,
    ),
  },
};
