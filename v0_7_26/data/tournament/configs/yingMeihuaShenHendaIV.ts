import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { yingMeihuaRewards } from '../festivalRewards';
import { yingMeihuaShenHendaIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentFistIV } from '../../monsters/tournament/fistIV/fistIV';
import { onlySchool } from './onlySchool';

/**
 * The Ying Meihua festival's core formation bracket, fought at Shen Henda city.
 * The platform allows fist alone, which is the progenitor's own art.
 */
export const yingMeihuaShenHendaIV: TournamentConfig = {
  id: 'ying-meihua-shenhenda-4',
  title: 'Ying Meihua Tournament (IV)',
  realm: 'coreFormation',
  entryFee: getNumericReward(1000, 'coreFormation', 'Early'),
  rewards: yingMeihuaRewards('coreFormation'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: yingMeihuaShenHendaIntro('coreFormation'),
  participantBuffs: [onlySchool('Ying Meihua', 'fist')],
  roster: () => tournamentFistIV,
};
