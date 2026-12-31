import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { arenaRewards } from '../arenaRewards';
import { shenHendaArenaIntro } from '../tournamentAnnouncerIntro';
import { ARENA_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentBloodII } from '../../monsters/tournament/bloodII/tournamentBloodII';
import { tournamentBlossomII } from '../../monsters/tournament/blossomII/tournamentBlossomII';
import { tournamentCelestialII } from '../../monsters/tournament/celestialII/celestialII';
import { tournamentCloudII } from '../../monsters/tournament/cloudII/cloudII';
import { tournamentFistII } from '../../monsters/tournament/fistII/fistII';
import { tournamentWeaponII } from '../../monsters/tournament/weaponII/weaponII';

/**
 * The Chenmai Auction House's meridian opening bracket, run at the Shen Henda arena
 * once a year. Every school is permitted, and the gate is three times a festival's.
 */
export const shenHendaArenaII: TournamentConfig = {
  id: 'shen-henda-arena-2',
  title: 'Shen Henda Open Bracket (II)',
  realm: 'meridianOpening',
  entryFee: getNumericReward(3000, 'meridianOpening', 'Early'),
  rewards: arenaRewards('meridianOpening'),
  crowdChatter: ARENA_CROWD_CHATTER,
  announcerIntro: shenHendaArenaIntro('meridianOpening'),
  participantBuffs: [],
  roster: () => [
    ...tournamentBloodII,
    ...tournamentBlossomII,
    ...tournamentCelestialII,
    ...tournamentCloudII,
    ...tournamentFistII,
    ...tournamentWeaponII,
  ],
};
