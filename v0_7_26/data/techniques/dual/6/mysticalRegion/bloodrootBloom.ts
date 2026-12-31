import { Technique } from '../../../../../types/technique';
import { lifeforceCorruption } from '../../../blood/blood';
import { rot } from '../../../blossom/blossom';

import icon from '../../../../../assets/techniques/dual/BloodrootBloom.png';

export const bloodrootBloom: Technique = {
  name: 'Bloodroot Bloom',
  icon,
  type: ['blood', 'blossom'],
  realm: 'lifeFlourishing',
  maxInstances: 1,
  childBuffs: [
    { condition: '1', buff: lifeforceCorruption },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: rot,
      amount: {
        value: 3,
        stat: undefined,
        scaling: lifeforceCorruption.name,
      },
    },
  ],
};
