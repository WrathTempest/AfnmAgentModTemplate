import type { BattleCreation } from '../../../types/battle';
import { blightSpores } from '../creations/blightSpores';
import idle from '../../../assets/techniques/blossom/fungalBlight3.png';

export const blightFungus = {
  name: 'Blight Fungus',
  school: 'blossom',
  image: { idle },
  arts: { martial: blightSpores },
  behaviour: 'stationary',
  family: 'fungalSites',
  familyLimit: 3,
  targetableByAllies: false,
  diesWithoutTargets: true,
  stats: {
    maxhp: { value: 2, stat: 'power' },
    power: { value: 0.3, stat: 'power' },
    maxbarrier: { value: 0, stat: undefined },
    speed: { value: 0, stat: undefined },
  },
} satisfies BattleCreation;
