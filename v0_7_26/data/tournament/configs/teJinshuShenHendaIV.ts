import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { teJinshuRewards } from '../festivalRewards';
import { teJinshuShenHendaIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentWeaponIV } from '../../monsters/tournament/weaponIV/weaponIV';
import { onlySchool } from './onlySchool';

/**
 * The Te Jinshu festival's core formation bracket, fought at Shen Henda city.
 * The platform allows weapon alone, which is the progenitor's own art.
 */
export const teJinshuShenHendaIV: TournamentConfig = {
  id: 'te-jinshu-shenhenda-4',
  title: 'Te Jinshu Tournament (IV)',
  realm: 'coreFormation',
  entryFee: getNumericReward(1000, 'coreFormation', 'Early'),
  rewards: teJinshuRewards('coreFormation'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: teJinshuShenHendaIntro('coreFormation'),
  participantBuffs: [onlySchool('Te Jinshu', 'weapon')],
  roster: () => tournamentWeaponIV,
};
