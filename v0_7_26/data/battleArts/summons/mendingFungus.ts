import type { BattleCreation } from '../../../types/battle';
import { mendingSpores } from '../creations/mendingSpores';
import idle from '../../../assets/techniques/blossom/FungalVitality1.png';

export const mendingFungus: BattleCreation = {
  name: 'Mending Fungus',
  school: 'blossom',
  image: { idle },
  arts: { martial: mendingSpores },
  behaviour: 'stationary',
  family: 'fungalSites',
  familyLimit: 3,
  targetableByAllies: false,
  diesWithoutTargets: true,
  stats: {
    maxhp: { value: 0.772, stat: 'power' },
    power: { value: 0.15, stat: 'power' },
    maxbarrier: { value: 0, stat: undefined },
    speed: { value: 0, stat: undefined },
  },
};
