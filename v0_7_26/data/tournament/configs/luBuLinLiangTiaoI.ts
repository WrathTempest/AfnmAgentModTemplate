import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { luBuLinRewards } from '../festivalRewards';
import { luBuLinLiangTiaoIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentCelestialI } from '../../monsters/tournament/celestialI/celestialI';
import { onlySchool } from './onlySchool';

/**
 * The Lu Bu Lin festival's body forging bracket, fought at Liang Tiao village.
 * The platform allows celestial alone, which is the progenitor's own art.
 */
export const luBuLinLiangTiaoI: TournamentConfig = {
  id: 'lu-bu-lin-liangtiao-1',
  title: 'Lu Bu Lin Tournament (I)',
  realm: 'bodyForging',
  entryFee: getNumericReward(1000, 'bodyForging', 'Early'),
  rewards: luBuLinRewards('bodyForging'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: luBuLinLiangTiaoIntro('bodyForging'),
  participantBuffs: [onlySchool('Lu Bu Lin', 'celestial')],
  roster: () => tournamentCelestialI,
};
