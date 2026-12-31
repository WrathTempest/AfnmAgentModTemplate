import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { dongTiangRewards } from '../festivalRewards';
import { dongTiangLiangTiaoIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentBlossomI } from '../../monsters/tournament/blossomI/tournamentBlossomI';
import { onlySchool } from './onlySchool';

/**
 * The Dong Tiang festival's body forging bracket, fought at Liang Tiao village.
 * The platform allows blossom alone, which is the progenitor's own art.
 */
export const dongTiangLiangTiaoI: TournamentConfig = {
  id: 'dong-tiang-liangtiao-1',
  title: 'Dong Tiang Tournament (I)',
  realm: 'bodyForging',
  entryFee: getNumericReward(1000, 'bodyForging', 'Early'),
  rewards: dongTiangRewards('bodyForging'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: dongTiangLiangTiaoIntro('bodyForging'),
  participantBuffs: [onlySchool('Dong Tiang', 'blossom')],
  roster: () => tournamentBlossomI,
};
