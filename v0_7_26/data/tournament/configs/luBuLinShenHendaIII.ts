import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { luBuLinRewards } from '../festivalRewards';
import { luBuLinShenHendaIntro } from '../tournamentAnnouncerIntro';
import { FESTIVAL_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentCelestialIII } from '../../monsters/tournament/celestialIII/celestialIII';
import { onlySchool } from './onlySchool';

/**
 * The Lu Bu Lin festival's qi condensation bracket, fought at Shen Henda city.
 * The platform allows celestial alone, which is the progenitor's own art.
 */
export const luBuLinShenHendaIII: TournamentConfig = {
  id: 'lu-bu-lin-shenhenda-3',
  title: 'Lu Bu Lin Tournament (III)',
  realm: 'qiCondensation',
  entryFee: getNumericReward(1000, 'qiCondensation', 'Early'),
  rewards: luBuLinRewards('qiCondensation'),
  crowdChatter: FESTIVAL_CROWD_CHATTER,
  announcerIntro: luBuLinShenHendaIntro('qiCondensation'),
  participantBuffs: [onlySchool('Lu Bu Lin', 'celestial')],
  roster: () => tournamentCelestialIII,
};
