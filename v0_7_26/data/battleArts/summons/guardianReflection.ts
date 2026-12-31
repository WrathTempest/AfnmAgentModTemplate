import { guardianSlash } from '../creations/guardianSlash';
import { guardianIntercession } from '../creations/utility/guardianIntercession';
import type { BattleCreation } from '../../../types/battle';
import idle from '../../../assets/player/current/female/variants/ColdSwordVotary/idle.png';
import hit from '../../../assets/player/current/female/variants/ColdSwordVotary/hit.png';
import offensive from '../../../assets/player/current/female/variants/ColdSwordVotary/offensive.png';
import aggressive from '../../../assets/player/current/female/variants/ColdSwordVotary/aggressive.png';
import support from '../../../assets/player/current/female/variants/ColdSwordVotary/support.png';
import defensive from '../../../assets/player/current/female/variants/ColdSwordVotary/defensive.png';
import utility from '../../../assets/player/current/female/variants/ColdSwordVotary/utility.png';

export const guardianReflection: BattleCreation = {
  name: 'Guardian Reflection',
  reflection: {
    source: 'target', hits: 2,
    resourceGain: { trigger: 'damageTaken', every: 1, amount: 1 },
  },
  scale: 1.45,
  yieldsToUnits: true,
  targetableByAllies: false,
  school: 'illusion',
  image: { idle, hit, offensive, aggressive, support, defensive, utility },
  arts: { martial: guardianSlash, utility: guardianIntercession },
  behaviour: 'guard',
  stats: {
    maxhp: { value: 1, stat: 'power' },
    power: { value: 0.12, stat: 'power' },
    maxbarrier: { value: 0, stat: undefined },
    speed: { value: 2.5, stat: undefined },
  },
  additionalVariables: { guardShare: 50 },
};
