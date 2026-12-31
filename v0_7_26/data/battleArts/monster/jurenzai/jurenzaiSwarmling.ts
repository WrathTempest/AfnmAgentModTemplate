import type { BattleCreation } from '../../../../types/battle';
import swarmlingImage from '../../../../assets/monster/jurenzaiSwarmling.png';
import { swarmlingNibble } from './swarmlingNibble';

export const jurenzaiSwarmling: BattleCreation = {
  name: 'Jurenzai Swarmling',
  image: { idle: swarmlingImage },
  school: 'none',
  arts: { martial: swarmlingNibble },
  behaviour: 'pursue',
  family: 'jurenzai-swarm',
  familyLimit: 3,
  stats: {
    maxhp: { value: 0.642, stat: 'power' },
    power: { value: 0.187, stat: 'power' },
    maxbarrier: { value: 0, stat: undefined },
    speed: { value: 2.6, stat: undefined },
  },
};
