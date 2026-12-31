import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { arenaRewards } from '../arenaRewards';
import { shenHendaArenaIntro } from '../tournamentAnnouncerIntro';
import { ARENA_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentBloodI } from '../../monsters/tournament/bloodI/tournamentBloodI';
import { tournamentBlossomI } from '../../monsters/tournament/blossomI/tournamentBlossomI';
import { tournamentCelestialI } from '../../monsters/tournament/celestialI/celestialI';
import { tournamentCloudI } from '../../monsters/tournament/cloudI/cloudI';
import { tournamentFistI } from '../../monsters/tournament/fistI/fistI';
import { tournamentWeaponI } from '../../monsters/tournament/weaponI/weaponI';

/**
 * The Chenmai Auction House's body forging bracket, run at the Shen Henda arena
 * once a year. Every school is permitted, and the gate is three times a festival's.
 */
export const shenHendaArenaI: TournamentConfig = {
  id: 'shen-henda-arena-1',
  title: 'Shen Henda Open Bracket (I)',
  realm: 'bodyForging',
  entryFee: getNumericReward(3000, 'bodyForging', 'Early'),
  rewards: arenaRewards('bodyForging'),
  crowdChatter: ARENA_CROWD_CHATTER,
  announcerIntro: shenHendaArenaIntro('bodyForging'),
  participantBuffs: [],
  roster: () => [
    ...tournamentBloodI,
    ...tournamentBlossomI,
    ...tournamentCelestialI,
    ...tournamentCloudI,
    ...tournamentFistI,
    ...tournamentWeaponI,
  ],
};
