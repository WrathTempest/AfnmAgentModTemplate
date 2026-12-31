import { bladeCut } from '../creations/bladeCut';
import type { BattleCreation } from '../../../types/battle';
import idle from '../../../assets/item/combatConsumable/formationBlade.png';

export const flyingSword = {
  name: 'Flying Sword',
  school: 'weapon',
  image: { idle },
  arts: { martial: bladeCut },
  behaviour: 'pursue',
  family: 'flyingBlades',
  familyLimit: 8,
  scale: 0.5,
  yieldsToUnits: true,
  targetableIndividually: false,
  targetableByAllies: false,
  stats: {
    maxhp: { value: 0.4, stat: 'power' },
    power: { value: 0.045, stat: 'power' },
    maxbarrier: { value: 0, stat: undefined },
    speed: { value: 3.5, stat: undefined },
  },
} satisfies BattleCreation;
