import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { yingMeihuaRewards } from '../festivalRewards';
import { yingMeihuaLiangTiaoIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentFistI } from '../../monsters/tournament/fistI/fistI';
import { onlySchool } from './onlySchool';

/**
 * The Ying Meihua festival's body forging bracket, fought at Liang Tiao village.
 * The platform allows fist alone, which is the progenitor's own art.
 */
export const yingMeihuaLiangTiaoI: TournamentConfig = {
  id: 'ying-meihua-liangtiao-1',
  title: 'Ying Meihua Tournament (I)',
  realm: 'bodyForging',
  entryFee: getNumericReward(1000, 'bodyForging', 'Early'),
  rewards: yingMeihuaRewards('bodyForging'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: yingMeihuaLiangTiaoIntro('bodyForging'),
  participantBuffs: [onlySchool('Ying Meihua', 'fist')],
  roster: () => tournamentFistI,
};
