import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { diaoGianRewards } from '../festivalRewards';
import { diaoGianShenHendaIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentCloudIII } from '../../monsters/tournament/cloudIII/cloudIII';
import { onlySchool } from './onlySchool';

/**
 * The Diao Gian festival's qi condensation bracket, fought at Shen Henda city.
 * The platform allows cloud alone, which is the progenitor's own art.
 */
export const diaoGianShenHendaIII: TournamentConfig = {
  id: 'diao-gian-shenhenda-3',
  title: 'Diao Gian Tournament (III)',
  realm: 'qiCondensation',
  entryFee: getNumericReward(1000, 'qiCondensation', 'Early'),
  rewards: diaoGianRewards('qiCondensation'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: diaoGianShenHendaIntro('qiCondensation'),
  participantBuffs: [onlySchool('Diao Gian', 'cloud')],
  roster: () => tournamentCloudIII,
};
