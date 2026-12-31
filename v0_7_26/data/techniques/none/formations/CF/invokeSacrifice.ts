import { formationSacrificeVfx } from '../../../../vfx/signatures/formation-sacrifice';
//remove formation parts for BIG damage - modifyBuffGroup - Formation

import { Technique } from '../../../../../types';
import { formationPartFlag } from '../../../../items/combatConsumables/formationParts/formationFlag';
import icon from '../../../../../assets/techniques/none/invokeSacrifice.png';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';

export const invokeSacrifice: Technique = {
  vfx: [formationSacrificeVfx],
  name: 'Invoke Sacrifice',
  realm: 'coreFormation',
  icon,
  type: 'none',
  noneType: 'Formation',
  stanceRestriction: 'finisher',
  tooltip: `Deal {damage.amount} damage per <name>Formation Part</name>. Remove all <name>Formation Parts</name>.`,
  additionalTooltip: 'This technique scales with <name>Artefact Power</name>.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.1,
        stat: 'artefactpower',
        scaling: formationPartFlag,
      },
    },
    {
      kind: 'modifyBuffGroup',
      group: 'Formation',
      amount: {
        value: -9999,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'resplendent'),
  },
};
