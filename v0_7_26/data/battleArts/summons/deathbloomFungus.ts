import type { BattleCreation } from '../../../types/battle';
import { deathbloomGuard } from '../creations/deathbloomGuard';
import idle from '../../../assets/techniques/blossom/fungalDeathbloom3.png';

export const deathbloomFungus: BattleCreation = {
  name: 'Deathbloom Fungus',
  school: 'blossom',
  image: { idle },
  arts: { martial: deathbloomGuard },
  behaviour: 'stationary',
  placement: 'betweenTargetAndEnemy',
  family: 'fungalSites',
  familyLimit: 3,
  targetableByAllies: false,
  diesWithoutTargets: true,
  stats: {
    maxhp: { value: 1.1, stat: 'power' },
    power: { value: 0.368, stat: 'power' },
    maxbarrier: { value: 0, stat: undefined },
    speed: { value: 0, stat: undefined },
  },
};
