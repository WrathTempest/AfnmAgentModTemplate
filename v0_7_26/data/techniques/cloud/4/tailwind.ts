import { Technique } from '../../../../types/technique';
import { clouds } from '../cloud';
import { tr } from '../../../../util/translation';

import icon from '../../../../assets/techniques/cloud/tailwind.png';

const maxCloudBoost = 100;

export const tailwind: Technique = {
  name: 'Tailwind',
  icon: icon,
  type: 'cloud',
  realm: 'coreFormation',
  dropletCost: 3,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',

      buff: {
        name: 'Tailwind',
        icon: icon,
        canStack: false,
        statsTooltip: tr(
          'Cloud Boost: {cloudBoost} per stack of <name>Clouds</name> up to a maximum of <num>{maximum}%</num>',
          { maximum: maxCloudBoost },
        ),
        stats: {
          cloudBoost: {
            value: 1,
            stat: undefined,
            scaling: clouds.name,
            max: {
              value: maxCloudBoost,
              stat: undefined,
            },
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
};
