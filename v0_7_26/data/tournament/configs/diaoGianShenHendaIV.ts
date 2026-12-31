import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { diaoGianRewards } from '../festivalRewards';
import { diaoGianShenHendaIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentCloudIV } from '../../monsters/tournament/cloudIV/cloudIV';
import { onlySchool } from './onlySchool';

/**
 * The Diao Gian festival's core formation bracket, fought at Shen Henda city.
 * The platform allows cloud alone, which is the progenitor's own art.
 */
export const diaoGianShenHendaIV: TournamentConfig = {
  id: 'diao-gian-shenhenda-4',
  title: 'Diao Gian Tournament (IV)',
  realm: 'coreFormation',
  entryFee: getNumericReward(1000, 'coreFormation', 'Early'),
  rewards: diaoGianRewards('coreFormation'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: diaoGianShenHendaIntro('coreFormation'),
  participantBuffs: [onlySchool('Diao Gian', 'cloud')],
  roster: () => tournamentCloudIV,
};
