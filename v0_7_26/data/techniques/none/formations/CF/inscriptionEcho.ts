import { enlightenmentVfx } from '../../../../vfx/techniques/enlightenment';
import { Buff, Technique } from '../../../../../types';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../../../../items/combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../../../../items/combatConsumables/formationParts/formationTooltip';
import { flag } from '../../../../../util/flag';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/none/inscriptionEcho.png';

const triggersCounter: Buff = {
  name: 'Formation: Inscription Echo - Remaining Triggers',
  icon,
  canStack: true,
  stats: undefined,
  tooltip:
    'Each time you activate your <name>Formation</name>, activate it an additional time if you have at least <num>8</num> <name>Formation Parts</name> in your <name>Formation</name> and remove a stack. Removed at the end of the round.',
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  onRoundStartEffects: [],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'trigger',
          condition: {
            kind: 'condition',
            condition: `${flag(formationPartFlag)} >= 8`,
          },
          triggerKey: formationCoreFlag,
          triggerTooltip: formationTooltip,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'add',
          condition: {
            kind: 'condition',
            condition: `${flag(formationPartFlag)} >= 8`,
          },
          amount: {
            value: -1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
  priority: -99,
};

const inscriptionEchoBuff: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Formation: Inscription Echo',
  icon,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  flag: formationPartFlag,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  canStack: false,
  stats: undefined,
  tooltip: `Each time you activate your <name>Formation</name>, activate it an additional time if you have at least <num>8</num> <name>Formation Parts</name> in your <name>Formation</name>. Can activate up to {buffSelf.amount.value} times per round.`,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: triggersCounter,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'maxTriggers',
      },
      hideBuff: true,
    },
  ],
  triggeredBuffEffects: [],
  stacks: 1,
};

export const inscriptionEcho: Technique = {
  name: 'Inscription Echo',
  realm: 'coreFormation',
  icon,
  type: 'none',
  noneType: 'Formation',
  dropletCost: 4,
  maxInstances: 1,
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: inscriptionEchoBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    maxTriggers: createUpgradeMapSimple(
      'maxTriggers',
      'incandescent',
      'Increase maximum activations per round by <num>{change}</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: 1,
        transcendent: 2,
      },
      (change: number) => change,
    ),
  },
};
