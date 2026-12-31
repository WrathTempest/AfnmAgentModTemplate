import { greatSwordCleave } from '../creations/greatSwordCleave';
import type { BattleCreation } from '../../../types/battle';
import idle from '../../../assets/techniques/weapon/forgeFatecleaver.png';

export const greatSword = {
  name: 'Great Sword',
  school: 'weapon',
  image: { idle },
  arts: { martial: greatSwordCleave },
  behaviour: 'pursue',
  placement: 'atTarget',
  family: 'flyingBlades',
  familyLimit: 8,
  scale: 1.5,
  yieldsToUnits: true,
  targetableByAllies: false,
  stats: {
    maxhp: { value: 2.5, stat: 'power' },
    power: { value: 0.4, stat: 'power' },
    maxbarrier: { value: 0, stat: undefined },
    speed: { value: 2.7, stat: undefined },
  },
} satisfies BattleCreation;
