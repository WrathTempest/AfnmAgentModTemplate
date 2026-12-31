import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { luBuLinRewards } from '../festivalRewards';
import { luBuLinShenHendaIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentCelestialIV } from '../../monsters/tournament/celestialIV/celestialIV';
import { onlySchool } from './onlySchool';

/**
 * The Lu Bu Lin festival's core formation bracket, fought at Shen Henda city.
 * The platform allows celestial alone, which is the progenitor's own art.
 */
export const luBuLinShenHendaIV: TournamentConfig = {
  id: 'lu-bu-lin-shenhenda-4',
  title: 'Lu Bu Lin Tournament (IV)',
  realm: 'coreFormation',
  entryFee: getNumericReward(1000, 'coreFormation', 'Early'),
  rewards: luBuLinRewards('coreFormation'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: luBuLinShenHendaIntro('coreFormation'),
  participantBuffs: [onlySchool('Lu Bu Lin', 'celestial')],
  roster: () => tournamentCelestialIV,
};
