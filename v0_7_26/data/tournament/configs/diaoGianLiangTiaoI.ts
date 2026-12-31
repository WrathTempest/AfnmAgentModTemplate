import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { diaoGianRewards } from '../festivalRewards';
import { diaoGianLiangTiaoIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentCloudI } from '../../monsters/tournament/cloudI/cloudI';
import { onlySchool } from './onlySchool';

/**
 * The Diao Gian festival's body forging bracket, fought at Liang Tiao village.
 * The platform allows cloud alone, which is the progenitor's own art.
 */
export const diaoGianLiangTiaoI: TournamentConfig = {
  id: 'diao-gian-liangtiao-1',
  title: 'Diao Gian Tournament (I)',
  realm: 'bodyForging',
  entryFee: getNumericReward(1000, 'bodyForging', 'Early'),
  rewards: diaoGianRewards('bodyForging'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: diaoGianLiangTiaoIntro('bodyForging'),
  participantBuffs: [onlySchool('Diao Gian', 'cloud')],
  roster: () => tournamentCloudI,
};
