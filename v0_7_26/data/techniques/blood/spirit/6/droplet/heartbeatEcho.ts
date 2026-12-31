import { Technique } from '../../../../../../types';
import { heartbeatEchoBuff } from '../../../bloodEcho';

import icon from '../../../../../../assets/techniques/blood/HeartbeatEcho.png';

export const heartbeatEcho: Technique = {
  name: 'Heartbeat Echo',
  icon: icon,
  type: 'blood',
  realm: 'lifeFlourishing',
  dropletCost: 3,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: heartbeatEchoBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
