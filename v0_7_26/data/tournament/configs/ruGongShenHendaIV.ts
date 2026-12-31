import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { ruGongRewards } from '../festivalRewards';
import { ruGongShenHendaIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentBloodIV } from '../../monsters/tournament/bloodIV/tournamentBloodIV';
import { onlySchool } from './onlySchool';

/**
 * The Ru Gong festival's core formation bracket, fought at Shen Henda city.
 * The platform allows blood alone, which is the progenitor's own art.
 */
export const ruGongShenHendaIV: TournamentConfig = {
  id: 'ru-gong-shenhenda-4',
  title: 'Ru Gong Tournament (IV)',
  realm: 'coreFormation',
  entryFee: getNumericReward(1000, 'coreFormation', 'Early'),
  rewards: ruGongRewards('coreFormation'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: ruGongShenHendaIntro('coreFormation'),
  participantBuffs: [onlySchool('Ru Gong', 'blood')],
  roster: () => tournamentBloodIV,
};
