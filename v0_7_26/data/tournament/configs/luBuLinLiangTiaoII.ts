import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { luBuLinRewards } from '../festivalRewards';
import { luBuLinLiangTiaoIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentCelestialII } from '../../monsters/tournament/celestialII/celestialII';
import { onlySchool } from './onlySchool';

/**
 * The Lu Bu Lin festival's meridian opening bracket, fought at Liang Tiao village.
 * The platform allows celestial alone, which is the progenitor's own art.
 */
export const luBuLinLiangTiaoII: TournamentConfig = {
  id: 'lu-bu-lin-liangtiao-2',
  title: 'Lu Bu Lin Tournament (II)',
  realm: 'meridianOpening',
  entryFee: getNumericReward(1000, 'meridianOpening', 'Early'),
  rewards: luBuLinRewards('meridianOpening'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: luBuLinLiangTiaoIntro('meridianOpening'),
  participantBuffs: [onlySchool('Lu Bu Lin', 'celestial')],
  roster: () => tournamentCelestialII,
};
