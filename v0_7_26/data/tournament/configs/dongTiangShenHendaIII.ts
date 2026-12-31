import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { dongTiangRewards } from '../festivalRewards';
import { dongTiangShenHendaIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentBlossomIII } from '../../monsters/tournament/blossomIII/tournamentBlossomIII';
import { onlySchool } from './onlySchool';

/**
 * The Dong Tiang festival's qi condensation bracket, fought at Shen Henda city.
 * The platform allows blossom alone, which is the progenitor's own art.
 */
export const dongTiangShenHendaIII: TournamentConfig = {
  id: 'dong-tiang-shenhenda-3',
  title: 'Dong Tiang Tournament (III)',
  realm: 'qiCondensation',
  entryFee: getNumericReward(1000, 'qiCondensation', 'Early'),
  rewards: dongTiangRewards('qiCondensation'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: dongTiangShenHendaIntro('qiCondensation'),
  participantBuffs: [onlySchool('Dong Tiang', 'blossom')],
  roster: () => tournamentBlossomIII,
};
