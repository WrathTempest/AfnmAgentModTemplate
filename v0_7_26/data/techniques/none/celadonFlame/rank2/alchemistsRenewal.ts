import { Technique } from '../../../../../types/technique';

import icon from '../../../../../assets/techniques/none/alchemistsRenewal.png';

export const alchemistsRenewal: Technique = {
  name: "Alchemist's Renewal",
  icon,
  type: 'none',
  noneType: 'Celadon Flame',
  realm: 'coreFormation',
  toxicityCost: 15,
  stanceRestriction: 'finisher',
  tooltip: 'Add <num>1</num> stack to every <name>Pill</name> buff currently on you.',
  effects: [
    {
      kind: 'modifyBuffGroup',
      group: 'Pill',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
