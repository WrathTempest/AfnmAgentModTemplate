import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { yingMeihuaRewards } from '../festivalRewards';
import { yingMeihuaShenHendaIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentFistIII } from '../../monsters/tournament/fistIII/fistIII';
import { onlySchool } from './onlySchool';

/**
 * The Ying Meihua festival's qi condensation bracket, fought at Shen Henda city.
 * The platform allows fist alone, which is the progenitor's own art.
 */
export const yingMeihuaShenHendaIII: TournamentConfig = {
  id: 'ying-meihua-shenhenda-3',
  title: 'Ying Meihua Tournament (III)',
  realm: 'qiCondensation',
  entryFee: getNumericReward(1000, 'qiCondensation', 'Early'),
  rewards: yingMeihuaRewards('qiCondensation'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: yingMeihuaShenHendaIntro('qiCondensation'),
  participantBuffs: [onlySchool('Ying Meihua', 'fist')],
  roster: () => tournamentFistIII,
};
