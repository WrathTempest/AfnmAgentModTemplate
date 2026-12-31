import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { ruGongRewards } from '../festivalRewards';
import { ruGongShenHendaIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentBloodIII } from '../../monsters/tournament/bloodIII/tournamentBloodIII';
import { onlySchool } from './onlySchool';

/**
 * The Ru Gong festival's qi condensation bracket, fought at Shen Henda city.
 * The platform allows blood alone, which is the progenitor's own art.
 */
export const ruGongShenHendaIII: TournamentConfig = {
  id: 'ru-gong-shenhenda-3',
  title: 'Ru Gong Tournament (III)',
  realm: 'qiCondensation',
  entryFee: getNumericReward(1000, 'qiCondensation', 'Early'),
  rewards: ruGongRewards('qiCondensation'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: ruGongShenHendaIntro('qiCondensation'),
  participantBuffs: [onlySchool('Ru Gong', 'blood')],
  roster: () => tournamentBloodIII,
};
