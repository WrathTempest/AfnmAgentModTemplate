import { Buff, Technique } from '../../../../../types';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../../../../items/combatConsumables/formationParts/formationFlag';
import coreIcon from '../../../../../assets/techniques/none/spectralDesignsCounter.png';
import icon from '../../../../../assets/techniques/none/spectralDesigns.png';
import { formationTooltip } from '../../../../items/combatConsumables/formationParts/formationTooltip';
import { flag } from '../../../../../util/flag';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';

const spectralBuff: Buff = {
  name: 'Spectral Core',
  tooltip:
    'At the end of each round, activate your <name>Formation</name>. With <num>8</num> or fewer <name>Formation Parts</name>, activates once more. With <num>4</num> or fewer, activates a third time. Then, lose a stack.',
  icon: coreIcon,
  canStack: true,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'trigger',
      triggerKey: formationCoreFlag,
      triggerTooltip: formationTooltip,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'trigger',
      condition: {
        kind: 'condition',
        condition: `${flag(formationPartFlag)} <= 8`,
      },
      triggerKey: formationCoreFlag,
      triggerTooltip: formationTooltip,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'trigger',
      condition: {
        kind: 'condition',
        condition: `${flag(formationPartFlag)} <= 4`,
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
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const spectralDesigns: Technique = {
  name: 'Spectral Designs',
  realm: 'coreFormation',
  icon: icon,
  type: 'none',
  noneType: 'Formation',
  effects: [
    {
      kind: 'buffSelf',
      buff: spectralBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'duration',
      },
    },
  ],
  upgradeMasteries: {
    duration: createStacksUpgradeMap('duration', 'incandescent', spectralBuff.name, 1),
  },
};
