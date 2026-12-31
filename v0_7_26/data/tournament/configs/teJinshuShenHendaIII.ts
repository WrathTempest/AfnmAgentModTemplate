import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { teJinshuRewards } from '../festivalRewards';
import { teJinshuShenHendaIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentWeaponIII } from '../../monsters/tournament/weaponIII/weaponIII';
import { onlySchool } from './onlySchool';

/**
 * The Te Jinshu festival's qi condensation bracket, fought at Shen Henda city.
 * The platform allows weapon alone, which is the progenitor's own art.
 */
export const teJinshuShenHendaIII: TournamentConfig = {
  id: 'te-jinshu-shenhenda-3',
  title: 'Te Jinshu Tournament (III)',
  realm: 'qiCondensation',
  entryFee: getNumericReward(1000, 'qiCondensation', 'Early'),
  rewards: teJinshuRewards('qiCondensation'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: teJinshuShenHendaIntro('qiCondensation'),
  participantBuffs: [onlySchool('Te Jinshu', 'weapon')],
  roster: () => tournamentWeaponIII,
};
