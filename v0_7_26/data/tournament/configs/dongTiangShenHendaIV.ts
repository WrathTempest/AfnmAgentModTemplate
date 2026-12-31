import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { dongTiangRewards } from '../festivalRewards';
import { dongTiangShenHendaIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentBlossomIV } from '../../monsters/tournament/blossomIV/tournamentBlossomIV';
import { onlySchool } from './onlySchool';

/**
 * The Dong Tiang festival's core formation bracket, fought at Shen Henda city.
 * The platform allows blossom alone, which is the progenitor's own art.
 */
export const dongTiangShenHendaIV: TournamentConfig = {
  id: 'dong-tiang-shenhenda-4',
  title: 'Dong Tiang Tournament (IV)',
  realm: 'coreFormation',
  entryFee: getNumericReward(1000, 'coreFormation', 'Early'),
  rewards: dongTiangRewards('coreFormation'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: dongTiangShenHendaIntro('coreFormation'),
  participantBuffs: [onlySchool('Dong Tiang', 'blossom')],
  roster: () => tournamentBlossomIV,
};
