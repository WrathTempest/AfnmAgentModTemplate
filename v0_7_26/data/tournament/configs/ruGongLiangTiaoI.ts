import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { ruGongRewards } from '../festivalRewards';
import { ruGongLiangTiaoIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentBloodI } from '../../monsters/tournament/bloodI/tournamentBloodI';
import { onlySchool } from './onlySchool';

/**
 * The Ru Gong festival's body forging bracket, fought at Liang Tiao village.
 * The platform allows blood alone, which is the progenitor's own art.
 */
export const ruGongLiangTiaoI: TournamentConfig = {
  id: 'ru-gong-liangtiao-1',
  title: 'Ru Gong Tournament (I)',
  realm: 'bodyForging',
  entryFee: getNumericReward(1000, 'bodyForging', 'Early'),
  rewards: ruGongRewards('bodyForging'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: ruGongLiangTiaoIntro('bodyForging'),
  participantBuffs: [onlySchool('Ru Gong', 'blood')],
  roster: () => tournamentBloodI,
};
