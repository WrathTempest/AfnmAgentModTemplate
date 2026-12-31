//use a technique slot to trigger once

import { Technique } from '../../../../../types';
import { formationCoreFlag } from '../../../../items/combatConsumables/formationParts/formationFlag';
import icon from '../../../../../assets/techniques/none/focusedWill.png';
import { formationTooltip } from '../../../../items/combatConsumables/formationParts/formationTooltip';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';

export const focusedWill: Technique = {
  name: 'Focused Will',
  realm: 'meridianOpening',
  icon,
  type: 'none',
  noneType: 'Formation',
  tooltip: `Activate your <name>Formation</name> {trigger.amount} {trigger.amount.times}.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'trigger',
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
