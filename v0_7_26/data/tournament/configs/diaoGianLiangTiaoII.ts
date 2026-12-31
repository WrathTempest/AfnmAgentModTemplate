import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { diaoGianRewards } from '../festivalRewards';
import { diaoGianLiangTiaoIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentCloudII } from '../../monsters/tournament/cloudII/cloudII';
import { onlySchool } from './onlySchool';

/**
 * The Diao Gian festival's meridian opening bracket, fought at Liang Tiao village.
 * The platform allows cloud alone, which is the progenitor's own art.
 */
export const diaoGianLiangTiaoII: TournamentConfig = {
  id: 'diao-gian-liangtiao-2',
  title: 'Diao Gian Tournament (II)',
  realm: 'meridianOpening',
  entryFee: getNumericReward(1000, 'meridianOpening', 'Early'),
  rewards: diaoGianRewards('meridianOpening'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: diaoGianLiangTiaoIntro('meridianOpening'),
  participantBuffs: [onlySchool('Diao Gian', 'cloud')],
  roster: () => tournamentCloudII,
};
