import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { ruGongRewards } from '../festivalRewards';
import { ruGongLiangTiaoIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentBloodII } from '../../monsters/tournament/bloodII/tournamentBloodII';
import { onlySchool } from './onlySchool';

/**
 * The Ru Gong festival's meridian opening bracket, fought at Liang Tiao village.
 * The platform allows blood alone, which is the progenitor's own art.
 */
export const ruGongLiangTiaoII: TournamentConfig = {
  id: 'ru-gong-liangtiao-2',
  title: 'Ru Gong Tournament (II)',
  realm: 'meridianOpening',
  entryFee: getNumericReward(1000, 'meridianOpening', 'Early'),
  rewards: ruGongRewards('meridianOpening'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: ruGongLiangTiaoIntro('meridianOpening'),
  participantBuffs: [onlySchool('Ru Gong', 'blood')],
  roster: () => tournamentBloodII,
};
