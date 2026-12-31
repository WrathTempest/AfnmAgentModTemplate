import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { teJinshuRewards } from '../festivalRewards';
import { teJinshuLiangTiaoIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentWeaponII } from '../../monsters/tournament/weaponII/weaponII';
import { onlySchool } from './onlySchool';

/**
 * The Te Jinshu festival's meridian opening bracket, fought at Liang Tiao village.
 * The platform allows weapon alone, which is the progenitor's own art.
 */
export const teJinshuLiangTiaoII: TournamentConfig = {
  id: 'te-jinshu-liangtiao-2',
  title: 'Te Jinshu Tournament (II)',
  realm: 'meridianOpening',
  entryFee: getNumericReward(1000, 'meridianOpening', 'Early'),
  rewards: teJinshuRewards('meridianOpening'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: teJinshuLiangTiaoIntro('meridianOpening'),
  participantBuffs: [onlySchool('Te Jinshu', 'weapon')],
  roster: () => tournamentWeaponII,
};
