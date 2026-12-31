import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { dongTiangRewards } from '../festivalRewards';
import { dongTiangLiangTiaoIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentBlossomII } from '../../monsters/tournament/blossomII/tournamentBlossomII';
import { onlySchool } from './onlySchool';

/**
 * The Dong Tiang festival's meridian opening bracket, fought at Liang Tiao village.
 * The platform allows blossom alone, which is the progenitor's own art.
 */
export const dongTiangLiangTiaoII: TournamentConfig = {
  id: 'dong-tiang-liangtiao-2',
  title: 'Dong Tiang Tournament (II)',
  realm: 'meridianOpening',
  entryFee: getNumericReward(1000, 'meridianOpening', 'Early'),
  rewards: dongTiangRewards('meridianOpening'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: dongTiangLiangTiaoIntro('meridianOpening'),
  participantBuffs: [onlySchool('Dong Tiang', 'blossom')],
  roster: () => tournamentBlossomII,
};
