import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { yingMeihuaRewards } from '../festivalRewards';
import { yingMeihuaLiangTiaoIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentFistII } from '../../monsters/tournament/fistII/fistII';
import { onlySchool } from './onlySchool';

/**
 * The Ying Meihua festival's meridian opening bracket, fought at Liang Tiao village.
 * The platform allows fist alone, which is the progenitor's own art.
 */
export const yingMeihuaLiangTiaoII: TournamentConfig = {
  id: 'ying-meihua-liangtiao-2',
  title: 'Ying Meihua Tournament (II)',
  realm: 'meridianOpening',
  entryFee: getNumericReward(1000, 'meridianOpening', 'Early'),
  rewards: yingMeihuaRewards('meridianOpening'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: yingMeihuaLiangTiaoIntro('meridianOpening'),
  participantBuffs: [onlySchool('Ying Meihua', 'fist')],
  roster: () => tournamentFistII,
};
