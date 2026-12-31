import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { teJinshuRewards } from '../festivalRewards';
import { teJinshuLiangTiaoIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentWeaponI } from '../../monsters/tournament/weaponI/weaponI';
import { onlySchool } from './onlySchool';

/**
 * The Te Jinshu festival's body forging bracket, fought at Liang Tiao village.
 * The platform allows weapon alone, which is the progenitor's own art.
 */
export const teJinshuLiangTiaoI: TournamentConfig = {
  id: 'te-jinshu-liangtiao-1',
  title: 'Te Jinshu Tournament (I)',
  realm: 'bodyForging',
  entryFee: getNumericReward(1000, 'bodyForging', 'Early'),
  rewards: teJinshuRewards('bodyForging'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: teJinshuLiangTiaoIntro('bodyForging'),
  participantBuffs: [onlySchool('Te Jinshu', 'weapon')],
  roster: () => tournamentWeaponI,
};
