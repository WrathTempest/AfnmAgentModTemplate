import { Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../../../../items/combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../../../../items/combatConsumables/formationParts/formationTooltip';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/none/buildingMomentum.png';

export const buildingMomentum: Technique = {
  name: 'Building Momentum',
  realm: 'pillarCreation',
  icon,
  type: 'none',
  noneType: 'Formation',
  stanceRestriction: 'opener',
  tooltip: `Activate your <name>Formation</name> {trigger.amount} {trigger.amount.times} if you have at least <num>10</num> <name>Formation Parts</name> in your <name>Formation</name>.`,
  effects: [
    {
      kind: 'trigger',
      condition: {
        kind: 'condition',
        condition: `${flag(formationPartFlag)} >= 10`,
      },
      triggerKey: formationCoreFlag,
      triggerTooltip: formationTooltip,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'triggers',
      },
    },
  ],
  upgradeMasteries: {
    triggers: createUpgradeMapSimple(
      'triggers',
      'empowered',
      'Increase activations of your <name>Formation</name> by <num>{change}</num>.',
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
